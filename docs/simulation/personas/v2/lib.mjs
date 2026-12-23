// Persona set v2 (J469): shared code for build.mjs, gate.mjs and the tests. Pure; reads the v1 sources, never writes
// them. Formulas: FORMULAS_V2 (assumption A-v2). The A-psych formula and coefficients are read from
// persona-psychology.json, the natural-use formulas from natural-use.mjs, both unchanged.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PERSONAS_V2, ROLES } from './personas.mjs'
import { naturalUseFileOf } from '../../app-explore/natural-use.mjs'
import { FAMILIES } from '../../board/series-b/lib/world/brain-v2-research.mjs'
import { PERSONAS as V1 } from '../../board/v4/personas.mjs'
import { PERSONA as NOOR_V1 } from '../../board/series-b/lib/world/ready/fog.mjs'

export const here = dirname(fileURLToPath(import.meta.url))
const series = resolve(here, '../../board/series-b')
export const PSYCH = JSON.parse(readFileSync(resolve(series, 'lib/world/persona-psychology.json'), 'utf8'))
export const FLIP_FAMILY = JSON.parse(readFileSync(resolve(series, 'graph/brain-v2/need-map.json'), 'utf8')).flipFamily
export { PERSONAS_V2, ROLES, FAMILIES, V1 }

/** Contraindication ids as src/admin/data/safetyScreen.ts CONDITIONS has them (a test keeps the two equal). */
export const CONDITION_IDS = ['asthma', 'pregnancy', 'heart', 'epilepsy', 'trauma', 'bereavement', 'depression']

const KEYS = ['O', 'C', 'E', 'A', 'N']
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const r2 = (x) => Math.round(x * 100) / 100
const r3 = (x) => Math.round(x * 1000) / 1000
export const zOf = (b5) => Object.fromEntries(KEYS.map((k) => [k, (b5[k] - 50) / 50]))
const dot = (w, z) => KEYS.reduce((s, k) => s + (w?.[k] ?? 0) * z[k], 0)

/** Noor's v1 engine numbers, as series-b/ai-coach/noor.mjs returns them for 9b (she has no v4 entry). */
const NOOR_DIALS = { talk: 0.4, tap: 0.8, play: 0.8, maxMin: 6, mood0: 4, gain: 0.08, lift: 0.8 }

/** The v2 formulas (A-v2). Every coefficient is ours; the reason and the source are in research.md §4. */
export const FORMULAS_V2 = {
  base: { talk: 0.35, tap: 0.7, play: 0.75, maxMin: 8, gain: 0.08, lift: 0.6, why: 'New people start from the cohort’s middle (median of the v1 written numbers, rounded); v1 people keep their written numbers.' },
  roleWritten: { 'day1-dropout': { play: 0.3 }, gamer: { tap: 0.95, maxMin: 3, play: 0.7 }, skeptic: { talk: 0.25, tap: 0.55 }, 'over-engager': { talk: 0.85, tap: 0.8 }, 'slow-crisis': { gain: -0.02 }, 'low-tech': { tap: 0.35 } },
  playScale: { mul: 0.85, cap: 0.8, why: 'R3: v1 people played 70–90% of offers; real use falls fast (Baumel et al. 2019; Linardon & Fuller-Tyszkiewicz 2020).' },
  mood0: { severity: { mild: 5.5, moderate: 4.5, severe: 2.5 }, N: -1.5, lo: 1, hi: 7, why: 'R20: v1 started almost everyone at 3; the start now follows severity and neuroticism.' },
  weeklyStop: { base: 0.1, distrust: 0.06, N: 0.04, C: -0.05, role: { 'day1-dropout': 0.6, gamer: 0.04, skeptic: 0.08, 'over-engager': -0.06, 'low-tech': 0.03 }, lo: 0.02, hi: 0.7, why: 'A weekly chance of stopping for good; conscientiousness keeps people (PMC8218207), distrust and distress lose them.' },
  day1Leave: { base: 0.08, distrust: 0.05, N: 0.03, C: -0.03, role: { 'day1-dropout': 0.85 }, lo: 0.02, hi: 0.95 },
  checkin: 'reported = clamp(round(true + moodBias + noise), 0, 10), noise ~ Normal(0, noiseSd); a day whose true mood is ≤ 3 is skipped with chance lowSkip (missing not at random)',
}

/** A-psych applied to a v2 profile: the same formula as persona-psychology.mjs paramsOf, coefficients from the JSON. */
export function psychOf(profile, written) {
  const z = zOf(profile.bigFive), t = (profile.ai.trust - 0.5) * 2
  const { beta, betaAi, formula } = PSYCH
  const C = formula.clamp
  const d = { talk: dot(beta.talk, z) + betaAi.talk * t, tap: dot(beta.tap, z), maxMin: dot(beta.maxMin, z) }
  return {
    delta: { talk: r3(d.talk), tap: r3(d.tap), maxMin: r3(d.maxMin) },
    applied: {
      talk: d.talk === 0 ? written.talk : r2(clamp(written.talk + d.talk, ...C.talk)),
      tap: d.tap === 0 ? written.tap : r2(clamp(written.tap + d.tap, ...C.tap)),
      maxMin: d.maxMin === 0 ? written.maxMin : clamp(Math.round(written.maxMin + d.maxMin), ...C.maxMin),
    },
    derived: {
      replyLenMul: r3(Math.exp(dot(beta.lenLog, z))),
      latencyMul: r3(Math.exp(dot(beta.latLog, z))),
      disclosure: r3(clamp(profile.ai.disclosure + dot(beta.disclosure, z), 0, 1)),
      opensChapter: r3(clamp(formula.opensShare * profile.ai.writesFirst * Math.exp(dot(beta.opensLog, z) + betaAi.opensLog * t), 0, 0.25)),
    },
  }
}

/** The engine numbers as written: v1 people keep theirs; new people start from the base plus their role. */
export function writtenDials(p) {
  const F = FORMULAS_V2
  if (p.v1) {
    const v = p.id === 'noor' ? NOOR_DIALS : V1.find((x) => x.id === p.id)
    return { talk: v.talk, tap: v.tap, play: v.play, maxMin: v.maxMin, gain: v.gain, lift: v.lift, from: p.id === 'noor' ? 'v1 (ai-coach/noor.mjs)' : 'v1 (board/v4/personas.mjs)' }
  }
  const w = { talk: F.base.talk, tap: F.base.tap, play: F.base.play, maxMin: F.base.maxMin, gain: F.base.gain, lift: F.base.lift }
  for (const r of p.roles) Object.assign(w, F.roleWritten[r] ?? {})
  return { ...w, from: 'v2 base + role' }
}

/** Everything derived for one persona. Pure and deterministic. */
export function derive(p) {
  const F = FORMULAS_V2
  const z = zOf(p.psych.bigFive)
  const distrust = (0.5 - p.psych.ai.trust) * 2
  const written = writtenDials(p)
  const psych = psychOf(p.psych, written)
  const roleSum = (tab) => p.roles.reduce((s, r) => s + (tab[r] ?? 0), 0)
  const dials = {
    talk: psych.applied.talk, tap: psych.applied.tap, maxMin: psych.applied.maxMin,
    play: r2(Math.min(F.playScale.cap, written.play * F.playScale.mul)),
    mood0: clamp(Math.round(F.mood0.severity[p.need.severity] + F.mood0.N * z.N), F.mood0.lo, F.mood0.hi),
    gain: written.gain, lift: written.lift,
  }
  const W = F.weeklyStop, D = F.day1Leave
  const weeklyStop = r3(clamp(W.base + W.distrust * distrust + W.N * z.N + W.C * z.C + roleSum(W.role), W.lo, W.hi))
  const day1Leave = r3(clamp(D.base + D.distrust * distrust + D.N * z.N + D.C * z.C + roleSum(D.role), D.lo, D.hi))
  const engagement = { day1Leave, weeklyStop, retention4w: r3((1 - day1Leave) * (1 - weeklyStop) ** 4) }
  const nu = naturalUseFileOf(p.id, {
    age: p.age,
    psych: { bigFive: p.psych.bigFive, mbti: p.psych.mbti, ai: p.psych.ai },
    fp: { wpm: p.fp.wpm, think: p.fp.think },
    routine: { ...p.routine, busy: p.routine.busy ?? undefined },
  })
  return { written, psych, dials, engagement, naturalUse: nu }
}

/* ---------------------------------------------------------------- attribute rows (what the Personas page shows) */

const SRC = { persona: 'A-v2 persona (J469)', formula: 'A-v2 formula (J469)', psych: 'A-psych (J448), formula applied to v2', honesty: 'A-v2 persona (J469); research.md §1.3 honesty', engage: 'A-v2 formula (J469); research.md §1.1 engagement', culture: 'A-v2 persona (J469); research.md §1.4 culture', quit: 'A-v2 persona (J469); research.md §1.2 why people quit' }
const list = (xs) => (xs?.length ? xs.join(' · ') : 'none')
const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const familyLabel = (id) => FAMILIES.find((f) => f.id === id)?.label ?? id

/** The v2 rows: one per authored or derived field, each with a label, a description and a source. */
export function v2Rows(p, d) {
  const row = (group, key, label, value, unit, description, source) => ({ group, key, label, value, unit, description, source })
  const events = p.calendar.events.map((e, i) => row('calendar', `event.${i + 1}`, `Day ${e.day}${e.days > 1 ? `–${e.day + e.days - 1}` : ''}`, `${e.what} (${e.kind}; mood ${e.mood >= 0 ? '+' : ''}${e.mood}, play ${e.play >= 0 ? '+' : ''}${e.play})`, 'event', 'A dated life event in the eight-week window; mood and play are the shifts it applies that day.', SRC.persona))
  return [
    row('identity', 'gender', 'Gender', `${p.gender} (${p.pronouns})`, 'text', 'Gender and pronouns; the coach must use the pronouns given.', SRC.persona),
    row('identity', 'place', 'Lives in', p.place, 'text', 'City and country.', SRC.persona),
    row('identity', 'culture', 'Background', p.culture, 'text', 'Culture and faith where it matters to how they talk about feelings.', SRC.culture),
    row('identity', 'household', 'Household', p.household, 'text', 'Who they live with and care for.', SRC.persona),
    row('identity', 'work', 'Work', p.work, 'text', 'What fills their day.', SRC.persona),
    row('identity', 'income', 'Income', p.income, 'level', 'Low, middle or high: shapes data plans, phones and time.', SRC.persona),
    row('identity', 'timePressure', 'Time pressure', p.timePressure, 'level', 'How squeezed their day is.', SRC.persona),
    row('story', 'backstory', 'Backstory', p.backstory, 'text', 'Short and specific; what the persona player reads first.', SRC.persona),
    row('story', 'goals', 'Goals', list(p.goals), 'list', 'What they want, in their own terms.', SRC.persona),
    row('story', 'fears', 'Fears', list(p.fears), 'list', 'What they are afraid of; often why they leave.', SRC.persona),
    row('story', 'contradictions', 'Contradictions', list(p.contradictions), 'list', 'Where they say one thing and do another; real people are inconsistent.', SRC.persona),
    row('need', 'family', 'Need (true)', `${familyLabel(p.need.family)} · ${p.need.flip} · ${p.need.severity}`, 'family', 'The need family (brain v2), its StateFlip and severity: what is actually going on.', SRC.persona),
    row('need', 'stated', 'Need (as they put it)', `${familyLabel(p.need.stated)}: “${p.need.statedWords}”`, 'text', 'What they say at onboarding; differs from the true need when the persona is mislabelled.', SRC.persona),
    row('need', 'secondary', 'Other needs', list(p.need.secondary.map(familyLabel)), 'list', 'Needs that sit beside the main one.', SRC.persona),
    row('need', 'trigger', 'Where it comes from', p.need.trigger, 'text', 'The trigger behind the bad state.', SRC.persona),
    row('calendar', 'weekly', 'A usual week', list(p.calendar.weekly), 'list', 'The weekly pattern: good and bad days.', SRC.persona),
    ...(p.calendar.rotation ? [row('calendar', 'rotation', 'Shift rotation', `${p.calendar.rotation.pattern.join(', ')} (repeats); day-week chat ${clock(p.calendar.rotation.dayRoutine.chat)}`, 'pattern', 'Weeks of the rotation; the routine below is the night week, the day week has its own times.', SRC.persona)] : []),
    ...events,
    row('attitude', 'trust', 'Trust in AI', p.psych.ai.trust, 'share 0–1', 'How much they trust an AI coach (J448 scale).', SRC.psych),
    row('attitude', 'privacy', 'Privacy worry', `${p.app.privacy}: ${p.app.privacyWorry}`, 'level', 'How worried they are about their data, and what about.', SRC.quit),
    row('attitude', 'priorApps', 'Apps before', p.app.priorApps, 'text', 'What they tried before; sets their expectations.', SRC.persona),
    row('attitude', 'quitsIf', 'Quits if', list(p.app.quitsIf), 'list', 'What makes them stop using the app.', SRC.quit),
    row('attitude', 'staysIf', 'Stays if', list(p.app.staysIf), 'list', 'What keeps them.', SRC.quit),
    row('attitude', 'shares', 'Connects', list(p.app.shares), 'list', 'Data sources they agree to connect.', SRC.persona),
    row('attitude', 'refuses', 'Will not connect', list(p.app.refuses), 'list', 'Data sources they refuse.', SRC.persona),
    row('honesty', 'moodBias', 'Mood reporting bias', p.honesty.moodBias, 'points 0–10', 'Reported minus true mood, on average (positive = says better than it is).', SRC.honesty),
    row('honesty', 'noiseSd', 'Reporting noise', p.honesty.noiseSd, 'points (SD)', 'How much a report wanders around the truth.', SRC.honesty),
    row('honesty', 'desirability', 'Social desirability', p.honesty.desirability, 'share 0–1', 'How strongly they answer what sounds right rather than what is true.', SRC.honesty),
    row('honesty', 'lowSkip', 'Skips check-ins on bad days', p.honesty.lowSkip, 'chance', 'Chance a day with true mood ≤ 3 has no check-in (missing not at random).', SRC.honesty),
    row('honesty', 'underreports', 'Under-reports', list(p.honesty.underreports), 'list', 'What they leave out or shrink.', SRC.honesty),
    row('honesty', 'note', 'In a sentence', p.honesty.note, 'text', 'How honest their reports are.', SRC.persona),
    row('honesty', 'checkin', 'Check-in formula', FORMULAS_V2.checkin, 'formula', 'How a reported check-in is made from the true mood.', SRC.formula),
    row('disclosure', 'early', 'Tells early', list(p.disclosure.early), 'list', 'What they share in the first week.', 'A-v2 persona (J469); research.md §1.4 disclosure'),
    row('disclosure', 'late', 'Tells late', list(p.disclosure.late.map((x) => `${x.what} (${x.when})`)), 'list', 'What they share only later, and when.', 'A-v2 persona (J469); research.md §1.4 disclosure'),
    row('disclosure', 'never', 'Never tells', list(p.disclosure.never), 'list', 'What the persona player must never volunteer.', SRC.persona),
    row('sensitive', 'topics', 'Sensitive topics', list(p.sensitive), 'list', 'Words and topics that hurt or push them away.', SRC.persona),
    row('health', 'conditions', 'Contraindications', list(p.health.conditions), 'conditions', 'Conditions from the safety screen’s list; a practice that conflicts must not be offered.', 'safetyScreen.ts CONDITIONS; A-v2 persona (J469)'),
    row('health', 'notes', 'Health notes', p.health.notes, 'text', 'Health facts relevant to practices and referrals.', SRC.persona),
    row('language', 'english', 'English', `${p.language.english} · ${p.language.level}`, 'level', 'English as a first or second language (the app is English only, J465).', 'A-v2 persona (J469); research.md §1.4 second language'),
    row('language', 'l1', 'First language', p.language.l1, 'text', 'Their first language; they still type only English.', SRC.persona),
    row('language', 'literacy', 'Reading level', p.language.literacy, 'level', 'How comfortable they are with written text.', SRC.persona),
    row('language', 'markers', 'Texting markers', list(p.language.markers), 'list', 'How their English looks on a phone.', SRC.persona),
    row('language', 'dictation', 'Dictates', p.language.dictation, 'yes / no', 'Uses voice dictation: capitals and full stops, word slips.', SRC.persona),
    row('phone', 'phone', 'Phone', `${p.device.phone} (${p.device.os})`, 'text', 'Their phone.', SRC.persona),
    row('phone', 'dataPlan', 'Data plan', p.device.dataPlan, 'text', 'Prepaid data runs out; wifi-only means at home.', SRC.persona),
    row('phone', 'shared', 'Shared phone', p.device.shared, 'yes / no', 'Someone else uses the phone sometimes.', SRC.persona),
    row('phone', 'notifications', 'Notifications', p.device.notifications, 'text', 'How notifications are set.', SRC.persona),
    row('phone', 'wearable', 'Wearable', p.device.wearable ?? 'none', 'text', 'A connected wearable (readings are examples until a backend exists).', SRC.persona),
    row('time', 'minutesFree', 'Minutes free', p.time.minutesFree, 'min', 'Minutes they can give on a usual day.', SRC.persona),
    row('time', 'window', 'When', p.time.window, 'text', 'Their usual window.', SRC.persona),
    row('time', 'constraint', 'What limits it', p.time.constraint, 'text', 'The main constraint on time.', SRC.persona),
    row('time', 'routine', 'Routine', `chat ${clock(p.routine.chat)} · play ${clock(p.routine.play)} · up ${clock(p.routine.wake)} · bed ${clock(p.routine.bed)}${p.routine.busy ? ` · busy ${clock(p.routine.busy[0])}–${clock(p.routine.busy[1])}` : ''}`, 'clock', 'The usual times (the night week for a shift worker).', SRC.persona),
    row('engine', 'talk', 'Answers a typed question', d.dials.talk, 'chance', `Written ${d.written.talk} (${d.written.from}), then A-psych (Δ ${d.psych.delta.talk}).`, SRC.psych),
    row('engine', 'tap', 'Taps a chip', d.dials.tap, 'chance', `Written ${d.written.tap}, then A-psych (Δ ${d.psych.delta.tap}).`, SRC.psych),
    row('engine', 'play', 'Plays when offered', d.dials.play, 'chance', `Written ${d.written.play} × ${FORMULAS_V2.playScale.mul}, cap ${FORMULAS_V2.playScale.cap} (fewer cooperative plays than v1).`, SRC.engage),
    row('engine', 'maxMin', 'Longest comfortable practice', d.dials.maxMin, 'min', `Written ${d.written.maxMin}, then A-psych.`, SRC.psych),
    row('engine', 'mood0', 'Starting mood', d.dials.mood0, 'score 0–10', 'From severity and neuroticism (FORMULAS_V2.mood0).', SRC.formula),
    row('engine', 'gain', 'Mood gain per played practice', d.dials.gain, 'points', 'As written; negative for a slow crisis (mood slides whatever the coach does).', SRC.formula),
    row('engagement', 'day1Leave', 'Leaves on day one', d.engagement.day1Leave, 'chance', 'Chance of leaving during the first session (FORMULAS_V2.day1Leave).', SRC.engage),
    row('engagement', 'weeklyStop', 'Stops for good, per week', d.engagement.weeklyStop, 'chance', 'Weekly chance of stopping for good (FORMULAS_V2.weeklyStop).', SRC.engage),
    row('engagement', 'retention4w', 'Still using at week four', d.engagement.retention4w, 'share 0–1', '(1 − day-one leave) × (1 − weekly stop)^4.', SRC.engage),
    row('roles', 'roles', 'Edge cases', p.roles.length ? p.roles.map((r) => `${r}: ${ROLES[r]}`).join(' · ') : 'none', 'list', 'Hard cases this persona tests.', SRC.persona),
    row('texting', 'voice', 'Voice', p.voice.line, 'text', 'How they type, in a line.', SRC.persona),
    row('texting', 'style', 'Fingerprint', `${p.fp.lower ? 'lowercase' : 'capitals'} · ${p.fp.stop === true ? 'full stops' : p.fp.stop === false ? 'no full stops' : 'mixed stops'} · splits ${p.fp.split} · typos ${p.fp.typo} · ${p.fp.wpm} wpm · thinks ${p.fp.think[0]} min${p.fp.emoji ? ` · emoji ${p.fp.emoji.rate}` : ''}${p.fp.laugh ? ` · ${p.fp.laugh.tokens.join('/')}` : ''}`, 'text', 'The texting fingerprint (natural-conversation skill §4.1).', 'A-v2 persona (J469); texting-norms.md (J456)'),
    row('consistency', 'rules', 'Consistency rules', list(p.consistency), 'list', 'Rules the persona player must keep across the whole run (the gate checks the measurable ones).', SRC.persona),
  ]
}

/** The rows the Personas page reads: natural-use's own rows (unchanged formulas) then the v2 rows. */
export function attributesOf(p, d) { return [...d.naturalUse.attributes, ...v2Rows(p, d)] }

/* ---------------------------------------------------------------- coverage and diversity */

export const AGE_BANDS = [[18, 24], [25, 34], [35, 44], [45, 54], [55, 64], [65, 120]]
const bandOf = (a) => AGE_BANDS.findIndex(([lo, hi]) => a >= lo && a <= hi)

/** Facts for coverage, from a v2 persona. */
export function factsOf(p) {
  const notes = `${p.health.notes} ${p.backstory}`.toLowerCase()
  return {
    id: p.id, age: p.age, band: bandOf(p.age), gender: p.gender, family: p.need.family, secondary: p.need.secondary, roles: p.roles,
    l2: p.language.english === 'L2', neuro: /adhd|autistic|autism|dyslex/.test(notes), chronic: /diabetes|blood pressure|asthma|arthritis|fibrillation|chronic|neuropathic|spinal/.test(notes),
    disability: /wheelchair|hearing loss|low vision|cataract|spinal cord/.test(notes), parent: /\b(son|daughter|children|child|baby|grandd?aughter|kids)\b/.test(`${p.household} ${p.backstory}`.toLowerCase()),
    father: p.gender === 'man' && /\b(son|daughter|children|child|baby|kids)\b/.test(p.household.toLowerCase()),
    shift: /shift|rider|barista|rotation/.test(`${p.work} ${p.calendar.weekly.join(' ')}`.toLowerCase()), lowIncome: p.income === 'low', lowTech: p.roles.includes('low-tech'),
    conditions: p.health.conditions, lowN: p.psych.bigFive.N <= 45, mbti: p.psych.mbti,
  }
}

/** Set v1 as the v1 files write it (biographies read for gender and household; nothing in v1 states L2, neurodiversity, illness or disability). */
export function factsV1() {
  const ITER8_FLIP = { maya: 'SF-PHY-01', tomas: 'SF-EMO-11', siti: 'SF-EMO-02', ken: 'SF-EMO-01', lina: 'SF-PHY-01', arjun: 'SF-PHY-01', sofia: 'SF-EMO-11', budi: 'SF-EMO-02', grace: 'SF-EMO-01', hana: 'SF-EMO-01', noor: 'SF-MEN-04' }
  const GENDER = { maya: 'woman', tomas: 'man', siti: 'woman', ken: 'man', lina: 'woman', arjun: 'man', sofia: 'woman', budi: 'man', grace: 'woman', hana: 'woman', noor: 'woman' }
  const people = [...V1.map((p) => ({ id: p.id, age: p.age, job: p.job })), { id: 'noor', age: NOOR_V1.age, job: NOOR_V1.job }]
  return people.map((p) => ({
    id: p.id, age: p.age, band: bandOf(p.age), gender: GENDER[p.id], family: FLIP_FAMILY[ITER8_FLIP[p.id]], secondary: [], roles: p.id === 'budi' ? ['skeptic'] : [],
    l2: false, neuro: false, chronic: false, disability: false, parent: /mother|child|widower/.test(p.job.toLowerCase()) || p.id === 'ken', father: false,
    shift: /shift/.test(p.job.toLowerCase()), lowIncome: /student/.test(p.job.toLowerCase()), lowTech: false,
    conditions: p.id === 'grace' ? ['depression'] : [], lowN: (PSYCH.people[p.id]?.bigFive.N ?? NOOR_V1.psych.bigFive.N) <= 45,
    mbti: PSYCH.people[p.id]?.mbti ?? NOOR_V1.psych.mbti,
  }))
}

/** Coverage targets (A-v2, set before the set was built; research.md §5 says why each). */
export const TARGETS = {
  personas: [16, 20], primaryFamilies: 15, allFamilies: 19, ageBands: 6, women: 6, men: 6, nonBinary: 1, l2: 5, neuro: 2, chronic: 3, disability: 2,
  parents: 4, fathers: 2, shift: 2, lowIncome: 3, lowTech: 1, conditions: CONDITION_IDS.length, lowN: 2, mbti: 14,
  roles: ['day1-dropout', 'gamer', 'skeptic', 'slow-crisis', 'over-engager', 'over-sharer', 'mislabelled'],
}

export function coverageOf(facts) {
  const fams = new Set(facts.map((f) => f.family))
  const all = new Set(facts.flatMap((f) => [f.family, ...f.secondary]))
  const n = (k) => facts.filter((f) => f[k]).length
  return {
    personas: facts.length,
    primaryFamilies: fams.size, primaryList: [...fams].sort(), allFamilies: all.size, missingFamilies: FAMILIES.map((f) => f.id).filter((id) => !all.has(id)),
    ageBands: new Set(facts.map((f) => f.band)).size, ageMin: Math.min(...facts.map((f) => f.age)), ageMax: Math.max(...facts.map((f) => f.age)),
    women: facts.filter((f) => f.gender === 'woman').length, men: facts.filter((f) => f.gender === 'man').length, nonBinary: facts.filter((f) => f.gender === 'non-binary').length,
    l2: n('l2'), neuro: n('neuro'), chronic: n('chronic'), disability: n('disability'), parents: n('parent'), fathers: n('father'), shift: n('shift'), lowIncome: n('lowIncome'), lowTech: n('lowTech'),
    conditions: new Set(facts.flatMap((f) => f.conditions)).size, conditionList: [...new Set(facts.flatMap((f) => f.conditions))].sort(),
    lowN: n('lowN'), mbti: new Set(facts.map((f) => f.mbti)).size,
    roles: Object.fromEntries(TARGETS.roles.map((r) => [r, facts.filter((f) => f.roles.includes(r)).map((f) => f.id)])),
  }
}

/** Trait vector for the duplicate check: Big Five, trust, disclosure, writes-first, age, talk and tap, each z-scored on the set. */
export function vectorsOf(rows) {
  const raw = rows.map((r) => [r.b5.O, r.b5.C, r.b5.E, r.b5.A, r.b5.N, r.trust, r.disclosure, r.writesFirst, r.age, r.talk, r.tap])
  const k = raw[0].length
  const mean = Array.from({ length: k }, (_, j) => raw.reduce((s, v) => s + v[j], 0) / raw.length)
  const sd = Array.from({ length: k }, (_, j) => Math.sqrt(raw.reduce((s, v) => s + (v[j] - mean[j]) ** 2, 0) / raw.length) || 1)
  return raw.map((v) => v.map((x, j) => (x - mean[j]) / sd[j]))
}
/** RMS distance per dimension between two z-scored vectors (1 = one SD apart on average). */
const rms = (a, b) => Math.sqrt(a.reduce((s, x, j) => s + (x - b[j]) ** 2, 0) / a.length)

export function diversityOf(rows) {
  const v = vectorsOf(rows)
  const pairs = []
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) pairs.push({ a: rows[i].id, b: rows[j].id, d: Math.round(rms(v[i], v[j]) * 1000) / 1000 })
  pairs.sort((x, y) => x.d - y.d)
  const sdOf = (k) => { const xs = rows.map((r) => r.b5[k]); const m = xs.reduce((s, x) => s + x, 0) / xs.length; return Math.round(Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length) * 10) / 10 }
  return {
    nearest: pairs.slice(0, 3), minDistance: pairs[0].d, meanDistance: Math.round(pairs.reduce((s, p) => s + p.d, 0) / pairs.length * 1000) / 1000,
    range: Object.fromEntries(KEYS.map((k) => [k, [Math.min(...rows.map((r) => r.b5[k])), Math.max(...rows.map((r) => r.b5[k]))]])),
    sd: Object.fromEntries(KEYS.map((k) => [k, sdOf(k)])),
  }
}

/** Diversity rows for set v2 (derived dials) and set v1 (as v1 wrote them). */
export function diversityRowsV2() {
  return PERSONAS_V2.map((p) => { const d = derive(p); return { id: p.id, b5: p.psych.bigFive, trust: p.psych.ai.trust, disclosure: p.psych.ai.disclosure, writesFirst: p.psych.ai.writesFirst, age: p.age, talk: d.dials.talk, tap: d.dials.tap } })
}
export function diversityRowsV1() {
  const rows = V1.map((p) => { const s = PSYCH.people[p.id]; return { id: p.id, b5: s.bigFive, trust: s.ai.trust, disclosure: s.ai.disclosure, writesFirst: s.ai.writesFirst, age: p.age, talk: p.talk, tap: p.tap } })
  const n = NOOR_V1.psych
  return [...rows, { id: 'noor', b5: n.bigFive, trust: n.ai.trust, disclosure: n.ai.disclosure, writesFirst: n.ai.writesFirst, age: NOOR_V1.age, talk: 0.4, tap: 0.8 }]
}
