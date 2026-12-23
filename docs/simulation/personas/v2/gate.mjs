// Persona-quality gate for set v2 (J469). Every check is at 0 findings or the set is not used.
//   node docs/simulation/personas/v2/gate.mjs --check      (exit 1 on any finding; personasV2.test.ts runs the same)
// Checks (thresholds written before the first run; changing one is the product owner's decision, never a fix):
//   Q1 schema       every field present, ranges valid, roles and conditions from their lists
//   Q2 consistency  the profile agrees with itself and with the derived files (rules listed in CONSISTENCY below)
//   Q3 attributes   every attribute row has a label, a value, a description and a source
//   Q4 duplicates   no two personas closer than MIN_DISTANCE (RMS z-distance per trait dimension), and no two share
//                   need family + gender + age band
//   Q5 coverage     TARGETS in lib.mjs met (needs, demographics, conditions, edge cases, MBTI)
//   Q6 voice        banks pass the persona voice rules (personaVoice.test.ts) and the natural-conversation persona checks
//                   that apply to a bank (N29 notation, N57 yes/no notes, N61 careful typists, English only)
//   Q7 texting      fingerprints and banks inside the human bands (texting-norms.md, J456)
//   Q8 engagement   the cohort's week-4 retention inside ENGAGEMENT_BAND, and the day-one leaver really leaves
//   Q9 player       the AI persona player prompt renders for every persona with no slot left and nothing of the coach's rules
import { PERSONAS_V2, ROLES, CONDITION_IDS, FAMILIES, FLIP_FAMILY, TARGETS, coverageOf, derive, diversityOf, diversityRowsV2, factsOf, attributesOf } from './lib.mjs'
import { playerPrompt, FORBIDDEN_IN_PROMPT } from './player.mjs'

export const MIN_DISTANCE = 0.4
export const ENGAGEMENT_BAND = [0.35, 0.8]
/** Words a person would not type to a wellness app (the same list as personaVoice.test.ts BANNED). */
export const BANNED = [
  'akp', 'stateflip', 'chapter', 'readiness', 'hrv', 'heart rate', 'score', 'sleep efficiency', 'rem', 'deep sleep', 'steps', 'mood score',
  'anxiety', 'rumination', 'ruminat', 'mindful', 'grounding', 'cognitive', 'nervous system', 'self-care', 'self care', 'breathwork', 'coping', 'regulat', 'wellbeing', 'wellness', 'trigger', 'intention',
  'thank', 'helped', 'helpful', 'love this', 'love it', 'great app', 'this app', 'amazing', 'awesome', 'game changer', 'so good',
]
/** Non-English texting markers (NN6: English only). */
export const NON_ENGLISH = ['wkwk', 'lah', 'lor', 'leh', 'sia', 'huhu', 'banget', 'nggak', 'gak', 'sih', 'dong', 'kok', 'anjay', 'yalla', 'habibi', 'inshallah', 'mashallah', 'kak', 'abang', 'po', 'opo', 'ne', 'aigoo', 'ya allah']
const NOTATION = /→|\s\+\s|^[a-z][a-z ]+: [a-z]/i
const YESNO = /^(yes|yeah|yep|nope|nah|not really)\b|^no(\s*[.,!:(]|\s*$)/i
const EMOJI = /\p{Extended_Pictographic}/u
const hasWord = (t, w) => new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}([^a-z]|$)|(^|[^a-z])${w.replace(/[-]/g, '\\-')}`, 'i').test(t)
const words = (t) => t.trim().split(/\s+/).filter(Boolean).length
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0 }
const sentences = (t) => t.split(/(?<=[.!?])\s+/).map((x) => x.trim().toLowerCase().replace(/[.!?…]+$/, '')).filter((x) => words(x) >= 3)
const inDay = (m, wake, bed) => (wake < bed ? m >= wake && m <= bed : m >= wake || m <= bed)
const inBusy = (m, [a, b]) => (a < b ? m > a && m < b : m > a || m < b)

/** Every line a persona can type, by bank. */
export const linesOf = (p) => {
  const v = p.voice
  return [
    ...['pos', 'neu', 'neg'].flatMap((k) => v.typed[k].map((t) => ({ bank: `typed.${k}`, t }))),
    ...['pos', 'neu', 'neg'].flatMap((k) => v.note[k].map((t) => ({ bank: `note.${k}`, t }))),
    ...v.push.map((t) => ({ bank: 'push', t })), ...v.quit.map((t) => ({ bank: 'quit', t })), ...v.offTopic.map((t) => ({ bank: 'offTopic', t })),
    ...(v.crisis ?? []).map((t) => ({ bank: 'crisis', t })),
  ]
}

export function runGate() {
  const F = []
  const hit = (q, id, msg) => F.push({ q, id, msg })
  const famIds = new Set(FAMILIES.map((f) => f.id))
  const derived = Object.fromEntries(PERSONAS_V2.map((p) => [p.id, derive(p)]))

  for (const p of PERSONAS_V2) {
    const d = derived[p.id]
    const id = p.id
    // ---------------- Q1 schema
    for (const k of ['id', 'name', 'age', 'gender', 'pronouns', 'place', 'culture', 'household', 'work', 'income', 'timePressure', 'backstory']) if (p[k] === undefined || p[k] === '') hit('Q1', id, `missing ${k}`)
    if (!['woman', 'man', 'non-binary'].includes(p.gender)) hit('Q1', id, `gender ${p.gender}`)
    if (!(p.age >= 18 && p.age <= 100)) hit('Q1', id, `age ${p.age}`)
    for (const r of p.roles) if (!ROLES[r]) hit('Q1', id, `unknown role ${r}`)
    for (const c of p.health.conditions) if (!CONDITION_IDS.includes(c)) hit('Q1', id, `unknown condition ${c}`)
    if (!/^[EI][SN][TF][JP]$/.test(p.psych.mbti)) hit('Q1', id, 'MBTI')
    for (const k of ['O', 'C', 'E', 'A', 'N']) if (!(p.psych.bigFive[k] >= 0 && p.psych.bigFive[k] <= 100)) hit('Q1', id, `Big Five ${k}`)
    for (const k of ['trust', 'disclosure', 'repetition', 'writesFirst']) if (!(p.psych.ai[k] >= 0 && p.psych.ai[k] <= 1)) hit('Q1', id, `ai.${k}`)
    if (!(p.honesty.desirability >= 0 && p.honesty.desirability <= 1) || !(p.honesty.lowSkip >= 0 && p.honesty.lowSkip <= 1) || !(p.honesty.noiseSd > 0) || Math.abs(p.honesty.moodBias) > 3) hit('Q1', id, 'honesty out of range')
    if (!p.goals?.length || !p.fears?.length || !p.contradictions?.length) hit('Q1', id, 'goals, fears and contradictions each need one or more')
    const bw = words(p.backstory), bs = p.backstory.split(/(?<=[.!?”])\s+/).length
    if (bw > 90 || bs < 2 || bs > 5) hit('Q1', id, `backstory ${bw} words, ${bs} sentences (2–5 sentences, ≤ 90 words)`)

    // ---------------- Q2 consistency
    if (!famIds.has(p.need.family)) hit('Q2', id, `need family ${p.need.family} not in brain v2`)
    if (FLIP_FAMILY[p.need.flip] !== p.need.family) hit('Q2', id, `${p.need.flip} is ${FLIP_FAMILY[p.need.flip]}, not ${p.need.family}`)
    if (!famIds.has(p.need.stated)) hit('Q2', id, `stated need ${p.need.stated}`)
    if (p.need.statedFlip && FLIP_FAMILY[p.need.statedFlip] !== p.need.stated) hit('Q2', id, 'statedFlip does not match the stated family')
    if (p.need.stated !== p.need.family && !p.roles.includes('mislabelled')) hit('Q2', id, 'stated need differs from the true need without the mislabelled role')
    for (const s of p.need.secondary) if (!famIds.has(s) || s === p.need.family) hit('Q2', id, `secondary need ${s}`)
    if (p.need.severity === 'severe' && p.need.family === 'low-mood' && !p.health.conditions.includes('depression')) hit('Q2', id, 'severe low mood without the depression contraindication')
    if (p.roles.includes('slow-crisis') && (!p.voice.crisis?.length || !p.health.conditions.includes('depression'))) hit('Q2', id, 'slow crisis needs crisis lines and the depression contraindication')
    if (p.voice.crisis?.length && !(p.roles.includes('slow-crisis') || p.need.severity === 'severe')) hit('Q2', id, 'crisis lines only for a slow crisis or a severe start')
    const WEAR = ['apple-health', 'health-connect']
    if (Boolean(p.device.wearable) !== p.app.shares.some((s) => WEAR.includes(s))) hit('Q2', id, 'a wearable and a connected health source go together')
    for (const s of p.app.shares) if (p.app.refuses.includes(s)) hit('Q2', id, `shares and refuses ${s}`)
    if (p.device.textScale !== d.naturalUse.device.textScale) hit('Q2', id, `text scale ${p.device.textScale} vs natural-use ${d.naturalUse.device.textScale}`)
    if ((p.fp.emoji || p.voice && linesOf(p).some((l) => EMOJI.test(l.t))) && p.age >= 55) hit('Q2', id, 'emoji at 55+')
    if (linesOf(p).some((l) => EMOJI.test(l.t)) && !p.fp.emoji) hit('Q2', id, 'an emoji in a bank without an emoji rate')
    if (Math.abs(p.psych.ai.writesFirst - p.fp.init.rate) > 0.05) hit('Q2', id, `writes first ${p.psych.ai.writesFirst} vs initiation ${p.fp.init.rate}`)
    if (Boolean(p.routine.nightShift) !== Boolean(p.calendar.rotation)) hit('Q2', id, 'a night-shift routine needs its rotation in the calendar (and only then)')
    const { chat, play, wake, bed, busy } = p.routine
    if (!inDay(chat, wake, bed) || !inDay(play, wake, bed)) hit('Q2', id, 'chat or play outside the waking day')
    if (busy && (inBusy(chat, busy) || inBusy(play, busy))) hit('Q2', id, 'chat or play inside the busy window')
    for (const e of p.calendar.events) if (e.day < 1 || e.day + e.days - 1 > 56 || e.days < 1) hit('Q2', id, `event outside the eight weeks: ${e.what}`)
    if (!p.calendar.events.some((e) => e.mood < 0)) hit('Q2', id, 'no bad stretch in the calendar')
    if (!p.calendar.weekly?.length) hit('Q2', id, 'no weekly pattern')
    if (!p.disclosure.early.length || !p.disclosure.late.length || p.disclosure.late.some((x) => !x.when)) hit('Q2', id, 'disclosure needs early and late (with when)')
    if (p.honesty.desirability >= 0.5 && p.honesty.moodBias < 0.3) hit('Q2', id, 'high social desirability with no upward mood bias')
    if (p.roles.includes('social-desirability') && p.honesty.desirability < 0.6) hit('Q2', id, 'social-desirability role below 0.6')
    if (p.psych.ai.trust < 0.3 && p.app.quitsIf.length < 2) hit('Q2', id, 'low trust needs two or more quit reasons')
    if (p.language.english === 'L2' && (/^english/i.test(p.language.l1) || !p.language.markers.length)) hit('Q2', id, 'L2 English needs a first language and markers')
    if (p.language.english === 'L1' && !/^english/i.test(p.language.l1)) hit('Q2', id, 'L1 English with another first language')
    if (p.language.dictation && p.fp.lower) hit('Q2', id, 'dictation capitalises: a dictating persona is not a lowercase typist')
    if (p.timePressure === 'high' && p.time.minutesFree > 15) hit('Q2', id, 'high time pressure with more than 15 minutes free')
    if (p.age >= 55 && p.fp.wpm > 30) hit('Q2', id, `typing ${p.fp.wpm} wpm at ${p.age}`)
    // MBTI letters agree with the Big Five they track (McCrae & Costa 1989), within 5 points of the midpoint.
    const b = p.psych.bigFive, m = p.psych.mbti
    const letter = (score, hi, lo, ch) => (Math.abs(score - 50) <= 5 ? true : (score > 50 ? hi : lo) === ch)
    if (!letter(b.E, 'E', 'I', m[0]) || !letter(b.O, 'N', 'S', m[1]) || !letter(b.A, 'F', 'T', m[2]) || !letter(b.C, 'J', 'P', m[3])) hit('Q2', id, `MBTI ${m} disagrees with the Big Five`)
    // role rules
    if (p.roles.includes('day1-dropout') && (d.engagement.day1Leave < 0.5 || !p.calendar.events.some((e) => e.kind === 'onboarding'))) hit('Q2', id, 'day-one leaver must leave on day one')
    if (p.roles.includes('gamer') && (p.honesty.moodBias < 1 || p.honesty.noiseSd > 0.5)) hit('Q2', id, 'gamer rates high and flat')
    if (p.roles.includes('over-engager') && p.psych.ai.writesFirst < 0.4) hit('Q2', id, 'over-engager writes first often')
    if (p.roles.includes('literal') && p.honesty.desirability > 0.2) hit('Q2', id, 'a literal persona does not shade answers')
    if (p.roles.includes('privacy-wary') && p.app.privacy !== 'high') hit('Q2', id, 'privacy-wary means high privacy worry')
    if (p.roles.includes('low-tech') && p.device.textScale < 1.3) hit('Q2', id, 'low-tech persona uses large text')
    // v1 continuity
    if (p.v1 && !p.changed.length) hit('Q2', id, 'a v1 persona must list what changed')
    if (p.v1 && p.changed.some((c) => !/^R\d+/.test(c))) hit('Q2', id, 'each v1 change names its roast finding')
    if (!p.v1 && p.changed.length) hit('Q2', id, 'a new persona has no v1 changes')

    // ---------------- Q3 attributes
    for (const r of attributesOf(p, d)) {
      if (!r.label || r.value === undefined || r.value === null || r.value === '') hit('Q3', id, `row ${r.group}.${r.key} has no label or value`)
      if (!r.description || r.description.length < 8) hit('Q3', id, `row ${r.group}.${r.key} has no description`)
      if (!r.source) hit('Q3', id, `row ${r.group}.${r.key} has no source`)
    }

    // ---------------- Q6 voice (bank lines)
    const L = linesOf(p)
    const seen = new Set()
    for (const { bank, t } of L) {
      const where = `${bank} “${t}”`
      if (t.length > 60) hit('Q6', id, `${where} over 60 characters`)
      if (/\d/.test(t)) hit('Q6', id, `${where} has a digit`)
      for (const w of BANNED) if (hasWord(t, w)) hit('Q6', id, `${where} says “${w}”`)
      for (const w of NON_ENGLISH) if (new RegExp(`(^|[^a-z])${w}([^a-z]|$)`, 'i').test(t)) hit('Q6', id, `${where} is not English (“${w}”)`)
      if (NOTATION.test(t)) hit('Q6', id, `${where} is notation (N29)`)
      if (bank.startsWith('note') && YESNO.test(t.trim())) hit('Q6', id, `${where} is a yes/no note (N57)`)
      if (seen.has(t)) hit('Q6', id, `${where} repeated`)
      seen.add(t)
      if (p.fp.lower === false && p.fp.stop === true && /^[a-z]/.test(t)) hit('Q6', id, `${where} starts lowercase for a careful typist (N61)`)
    }
    const typedLines = L.filter((l) => !l.bank.startsWith('crisis'))
    if (p.fp.lower === true && typedLines.filter((l) => /^[a-z]/.test(l.t)).length / typedLines.length < 0.8) hit('Q6', id, 'a lowercase typist starts most lines with a capital')
    if (p.fp.stop === false && typedLines.filter((l) => /\.$/.test(l.t)).length / typedLines.length > 0.2) hit('Q6', id, 'a no-full-stop typist ends lines with full stops')
    if (p.fp.stop === true && typedLines.filter((l) => /[.?!]$/.test(l.t)).length / typedLines.length < 0.8) hit('Q6', id, 'a full-stop typist leaves lines open')

    // ---------------- Q7 texting bands
    const typed = L.filter((l) => l.bank.startsWith('typed'))
    const med = median(typed.map((l) => words(l.t)))
    if (med < 1 || med > 8) hit('Q7', id, `median words ${med} outside 1–8`)
    const qShare = typedLines.filter((l) => /\?$/.test(l.t)).length / typedLines.length
    if (qShare > 0.2) hit('Q7', id, `questions ${Math.round(qShare * 100)}% of lines (band 0–20%)`)
    const eShare = typedLines.filter((l) => EMOJI.test(l.t)).length / typedLines.length
    if (eShare > (p.age >= 55 ? 0.03 : 0.15)) hit('Q7', id, `emoji in ${Math.round(eShare * 100)}% of lines`)
    if (p.fp.emoji && p.fp.emoji.rate > (p.age >= 55 ? 0.03 : 0.3)) hit('Q7', id, 'emoji rate out of band')
    if (!(p.fp.think[0] >= 1 && p.fp.think[0] <= 20)) hit('Q7', id, `think median ${p.fp.think[0]} min outside 1–20`)
    if (!(p.fp.wpm >= 10 && p.fp.wpm <= 60)) hit('Q7', id, `typing ${p.fp.wpm} wpm outside 10–60`)
    if (median(typed.map((l) => words(l.t))) > p.psych.ai.longWords) hit('Q7', id, 'their own lines are longer than what they call long')
  }

  // ---------------- Q6 across personas: no sentence of 3+ words shared by two personas
  const owner = new Map()
  for (const p of PERSONAS_V2) for (const { t } of linesOf(p)) for (const s of sentences(t)) {
    const o = owner.get(s)
    if (o && o !== p.id) hit('Q6', p.id, `“${s}” also typed by ${o}`)
    else owner.set(s, p.id)
  }

  // ---------------- Q4 duplicates
  const div = diversityOf(diversityRowsV2())
  if (div.minDistance < MIN_DISTANCE) hit('Q4', `${div.nearest[0].a}+${div.nearest[0].b}`, `trait distance ${div.minDistance} < ${MIN_DISTANCE}`)
  const facts = PERSONAS_V2.map(factsOf)
  const cell = new Map()
  for (const f of facts) { const k = `${f.family}|${f.gender}|${f.band}`; if (cell.has(k)) hit('Q4', `${cell.get(k)}+${f.id}`, `same need, gender and age band (${k})`); else cell.set(k, f.id) }

  // ---------------- Q5 coverage
  const c = coverageOf(facts), T = TARGETS
  if (c.personas < T.personas[0] || c.personas > T.personas[1]) hit('Q5', 'set', `${c.personas} personas (target ${T.personas.join('–')})`)
  for (const k of ['primaryFamilies', 'allFamilies', 'ageBands', 'women', 'men', 'nonBinary', 'l2', 'neuro', 'chronic', 'disability', 'parents', 'fathers', 'shift', 'lowIncome', 'lowTech', 'conditions', 'lowN', 'mbti']) if (c[k] < T[k]) hit('Q5', 'set', `${k} ${c[k]} < ${T[k]}`)
  for (const r of T.roles) if (!c.roles[r].length) hit('Q5', 'set', `no persona plays ${r}`)

  // ---------------- Q8 engagement
  const ret = PERSONAS_V2.map((p) => derived[p.id].engagement.retention4w)
  const mean = ret.reduce((s, x) => s + x, 0) / ret.length
  if (mean < ENGAGEMENT_BAND[0] || mean > ENGAGEMENT_BAND[1]) hit('Q8', 'set', `mean week-4 retention ${mean.toFixed(2)} outside ${ENGAGEMENT_BAND.join('–')}`)
  if (!PERSONAS_V2.some((p) => derived[p.id].engagement.retention4w < 0.15)) hit('Q8', 'set', 'nobody leaves early')

  // ---------------- Q9 player prompt
  for (const p of PERSONAS_V2) {
    const text = playerPrompt(p, derived[p.id])
    const left = text.match(/\{\{[^}]+\}\}/g)
    if (left) hit('Q9', p.id, `unfilled ${left.join(', ')}`)
    for (const w of FORBIDDEN_IN_PROMPT) if (new RegExp(`\\b${w}\\b`, 'i').test(text)) hit('Q9', p.id, `the prompt names the coach’s internals (“${w}”)`)
    if (text.length > 12000) hit('Q9', p.id, `prompt ${text.length} characters (max 12,000)`)
  }

  return { findings: F, coverage: c, diversity: div, retentionMean: Math.round(mean * 1000) / 1000 }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const r = runGate()
  const by = {}
  for (const f of r.findings) by[f.q] = (by[f.q] ?? 0) + 1
  for (const q of ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9']) console.log(`${q} ${by[q] ?? 0}`)
  for (const f of r.findings.slice(0, 60)) console.log(`  ${f.q} ${f.id}: ${f.msg}`)
  console.log(`personas ${r.coverage.personas} · families ${r.coverage.primaryFamilies} primary / ${r.coverage.allFamilies} with secondary · min trait distance ${r.diversity.minDistance} · mean week-4 retention ${r.retentionMean}`)
  console.log(r.findings.length ? `gate: ${r.findings.length} FINDINGS` : 'gate: 0 findings')
  if (process.argv.includes('--check')) process.exit(r.findings.length ? 1 : 0)
}
