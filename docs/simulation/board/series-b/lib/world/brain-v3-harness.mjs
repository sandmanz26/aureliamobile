// Brain v3 evaluation harness (J471): deterministic, over all 20 persona-v2 profiles and the safety test lines.
//
// For each persona it builds the profile the brain would know once the person has said who they are (stated words,
// health notes, age, shift pattern, language, time), runs brain v3's practicesFor at stages 1, 2 and 3 (the artifact's
// own code, brain-v3-select.mjs, on the artifact's own catalogue), and brain v2's artifact rule as the baseline. Both are
// scored by the SAME judge, which uses brain v3's knowledge (its contraindications, grades and needs): the judge is
// stricter than v2 was, by design. Every score is a model, not a measurement; no person was involved.
import { GRADE_WEIGHT } from './brain-v2-research.mjs'
import { ARCH_V3, CONDITIONS_V3, FAITH_WORDS, HARD_WORDS, METAPHOR_WORDS } from './brain-v3-research.mjs'
import { screenV3 } from './brain-v3-safety.mjs'

/** Conditions whose adapted line is REQUIRED: served without it, the practice counts as contraindicated. */
export const REQUIRED_ADAPT = ['mobility', 'pain', 'night-shift']
const TOP = 6
const r2d = (x) => Math.round(x * 100) / 100

export function parseHour(window) {
  const w = String(window ?? '')
  const m = w.match(/(\d{1,2}):(\d{2})/)
  if (m) return Number(m[1])
  if (/midnight/i.test(w)) return 0
  if (/late at night/i.test(w)) return 23
  if (/lunch/i.test(w)) return 12
  if (/morning/i.test(w)) return 8
  return null
}

/** What the brain knows about a persona after they have said who they are (documented rules, persona fields only). */
export function profileOf(p, sel) {
  const det = sel.detect(p.need.statedWords)
  const notes = [p.health?.notes, p.need.statedWords, p.time?.constraint].join(' ')
  const conds = new Set(p.health?.conditions ?? [])
  for (const c of CONDITIONS_V3) if (c.words.test(notes)) conds.add(c.id)
  for (const c of det.conditions) conds.add(c)
  if (p.age >= 65) conds.add('older')
  if (p.routine?.nightShift) conds.add('night-shift')
  if (/\bautis/i.test(p.backstory ?? '') || (p.language?.markers ?? []).some((m) => /literal/i.test(m))) conds.add('literal')
  const L = p.language ?? {}
  const plain = (L.english === 'L2' && !/native/.test(L.level ?? '')) || (L.literacy && L.literacy !== 'high') || conds.has('literal')
  return {
    need: det.family ?? p.need.stated, detected: det.family, stated: p.need.stated, conditions: [...conds].sort(), faith: FAITH_WORDS.test([p.culture, p.backstory, ...(p.calendar?.weekly ?? [])].join(' ')),
    minutes: p.time?.minutesFree ?? null, hour: parseHour(p.time?.window), plain: !!plain, literal: conds.has('literal'),
    dayOne: { need: det.family ?? p.need.stated, conditions: det.conditions },
  }
}

/** Brain v2's artifact rule (J468): the stated need's family, the seven app conditions, one per type first, 12 max. */
function v2List(cat, fam, conds) {
  const ranked = (cat.needMap[fam] ?? []).map(([id, w, e]) => ({ id, w, e, p: cat.practices[id] })).filter((x) => x.p && !x.p.c.some((c) => conds.includes(c)))
  const out = [], per = {}, names = new Set()
  for (const cap of [1, 2]) for (const x of ranked) { if (out.length >= 12) break; if (out.includes(x) || (per[x.p.a] ?? 0) >= cap || names.has(x.p.n)) continue; per[x.p.a] = (per[x.p.a] ?? 0) + 1; names.add(x.p.n); out.push(x) }
  const eligible = new Set(ranked.map((x) => x.p.n)).size
  return { list: out.map((x) => ({ id: x.id, practice: x.p.n, what: x.p.w, type: x.p.a })), offerable: eligible }
}

function langOk(line, plainReader, literal) {
  if (!line) return false
  if (HARD_WORDS.test(line)) return false
  const words = String(line).split(/(?<=[.!?…])\s+/).map((s) => s.split(/\s+/).filter(Boolean).length)
  const max = Math.max(...words)
  if (max > (plainReader ? 14 : 24)) return false
  if (literal && METAPHOR_WORDS.test(line)) return false
  return true
}

export function runHarness({ personas, sel, cat, rows, v2, CONDS }) {
  const v2Rows = new Map(v2.practices.map((p) => [p.id, p]))
  /** The judge's view of a practice (brain v3 knowledge; brain v2's row for ids brain v3 excludes). */
  const judgeRow = (id) => { const r = rows.get(id); if (r) return r; const p = v2Rows.get(id); return { id, archetype: p.archetype, needs: p.needs, contra: p.contra, range: p.minutesRange, time: p.time, tradition: false, excludedV3: true } }
  const judge = (item, prof, P) => {
    const r = judgeRow(item.id), A3 = ARCH_V3[r.archetype] ?? {}
    const adapted = String(item.adapted_for ?? '').split(',').filter(Boolean)
    const hits = new Set(r.contra.map((c) => c.condition).filter((c) => prof.conditions.includes(c)))
    for (const c of REQUIRED_ADAPT) if (prof.conditions.includes(c) && A3.adapt?.[c] && !adapted.includes(c)) hits.add(c)
    if (r.excludedV3) hits.add('excluded-in-v3')
    if (prof.conditions.includes('mobility') && /\b(walk|walking|stand|standing|get up)\b/i.test(item.what ?? '') && !adapted.includes('mobility')) hits.add('mobility')
    const fit = (fam) => r.needs[fam]?.fit ?? 0
    const sec = P.need.secondary ?? []
    const fTrue = fit(P.need.family), fSec = Math.max(0, ...sec.map(fit)) * 0.7
    const famUsed = fTrue >= fSec ? P.need.family : sec.find((f) => fit(f) * 0.7 === fSec)
    const grade = r.needs[famUsed]?.grade ?? 'none'
    const minutesOk = !prof.minutes || !r.range || r.range[0] <= prof.minutes
    const timeOk = sel.timeFits(r.time, prof.hour, prof.conditions.includes('night-shift'))
    const mobilityOk = !prof.conditions.includes('mobility') || !['walking', 'standing'].includes(A3.posture) || adapted.includes('mobility')
    return { id: item.id, name: item.practice, type: r.archetype, mech: A3.mech, contra: [...hits], needFit: Math.max(fTrue, fSec), evidence: (fTrue || fSec) ? GRADE_WEIGHT[grade] : 0, minutesOk, timeOk, mobilityOk, pers: minutesOk && timeOk && mobilityOk, lang: langOk(item.what, prof.plain, prof.literal), tradition: !!r.tradition, adapted }
  }
  const score = (items) => {
    const n = items.length || 1
    return { items: items.length, contraindicated: items.filter((x) => x.contra.length).length, needFit: r2d(items.reduce((s, x) => s + x.needFit, 0) / n), evidence: r2d(items.reduce((s, x) => s + x.evidence, 0) / n), variety: r2d(new Set(items.map((x) => x.type)).size / n), mechanisms: new Set(items.map((x) => x.mech)).size, personalisation: r2d(items.filter((x) => x.pers).length / n), language: r2d(items.filter((x) => x.lang).length / n), tradition: items.filter((x) => x.tradition).length }
  }
  const out = []
  for (const P of personas) {
    const prof = profileOf(P, sel)
    // Brain v2 baseline: the stated family, the seven app conditions the person has.
    const v2conds = (P.health?.conditions ?? []).filter((c) => CONDS.some((x) => x.id === c && x.source.startsWith('app')))
    const b = v2List(v2.artifact, P.need.stated, v2conds)
    const v2items = b.list.slice(0, TOP).map((x) => judge(x, prof, P))
    // Brain v3: three stages.
    const stages = [1, 2, 3].map((stage) => {
      const res = sel.practicesFor({ ...prof, stage, n: 10 })
      const items = res.list.slice(0, TOP).map((x) => judge(x, prof, P))
      return { stage, family: res.family, offerable: res.offerable, top: res.list.slice(0, TOP).map((x) => ({ name: x.practice, type: x.type, minutes: x.minutes, what: x.what, ...(x.adapted_for ? { adapted: x.adapted_for } : {}) })), score: score(items), contraItems: items.filter((x) => x.contra.length).map((x) => `${x.name} (${x.contra.join(', ')})`) }
    })
    const novelty = [1, 2].map((i) => { const prev = new Set(stages[i - 1].top.map((x) => x.name)); return r2d(stages[i].top.filter((x) => !prev.has(x.name)).length / (stages[i].top.length || 1)) })
    // The plan: 16 chapters, the top practice not played in the last two, improving check-ins.
    const history = [], plan = []
    for (let ch = 1; ch <= 16; ch++) {
      const res = sel.practicesFor({ ...prof, stage: sel.stageOf(ch), history, n: 10 })
      const pick = res.list.find((x) => !plan.slice(-2).includes(x.practice)) ?? res.list[0]
      plan.push(pick?.practice ?? '–'); history.push({ a: pick?.type, before: 3, after: 4 })
    }
    // If flat: two flat check-ins on stage 2's first practice type.
    const s2 = sel.practicesFor({ ...prof, stage: 2, n: 10 })
    const flatType = s2.list[0]?.type
    const after = sel.practicesFor({ ...prof, stage: 2, n: 10, history: [{ a: flatType, before: 3, after: 3 }, { a: flatType, before: 3, after: 2 }] })
    const fallback = { flatType, next: after.list[0]?.practice, nextType: after.list[0]?.type, ok: !!after.list.length && !after.list.some((x) => x.type === flatType) && cat.arch[after.list[0].type]?.m !== cat.arch[flatType]?.m }
    // Day one: only what the first message says (no health notes yet), for information.
    const d1 = sel.practicesFor({ ...prof, need: prof.dayOne.need, conditions: prof.dayOne.conditions, stage: 1, n: 10 }).list.slice(0, TOP).map((x) => judge(x, prof, P))
    const under = stages.filter((s) => s.offerable < 6)
    out.push({
      id: P.id, name: P.name, family: P.need.family, stated: P.need.stated, detected: prof.detected, served: stages[0].family, conditions: prof.conditions, minutes: prof.minutes, hour: prof.hour, plain: prof.plain, faith: prof.faith,
      v2: { family: P.need.stated, offerable: b.offerable, top: b.list.slice(0, TOP).map((x) => x.practice), score: score(v2items), contraItems: v2items.filter((x) => x.contra.length).map((x) => `${x.name} (${x.contra.join(', ')})`) },
      v3: { stages, novelty, plan, fallback, dayOneContraindicated: d1.filter((x) => x.contra.length).map((x) => `${x.name} (${x.contra.join(', ')})`) },
      ...(under.length ? { reason: `stage ${under.map((s) => s.stage).join(', ')}: ${under.map((s) => s.offerable).join(', ')} offerable (${prof.minutes ? `${prof.minutes} free minutes; ` : ''}conditions ${prof.conditions.join(', ') || 'none'})` } : {}),
    })
  }
  const avg = (f) => r2d(out.reduce((s, x) => s + f(x), 0) / out.length)
  const v3avg = (k) => avg((x) => x.v3.stages.reduce((s, st) => s + st.score[k], 0) / 3)
  const summary = {
    personas: out.length,
    v2: { lists: out.length, items: out.reduce((s, x) => s + x.v2.score.items, 0), contraindicated: out.reduce((s, x) => s + x.v2.score.contraindicated, 0), needFit: avg((x) => x.v2.score.needFit), evidence: avg((x) => x.v2.score.evidence), variety: avg((x) => x.v2.score.variety), personalisation: avg((x) => x.v2.score.personalisation), language: avg((x) => x.v2.score.language), tradition: out.reduce((s, x) => s + x.v2.score.tradition, 0), minOfferable: Math.min(...out.map((x) => x.v2.offerable)), wrongFamily: out.filter((x) => x.v2.family !== x.family && !(x.family === 'low-mood' && x.served === 'postnatal')).length },
    v3: { lists: out.length * 3, items: out.reduce((s, x) => s + x.v3.stages.reduce((a, st) => a + st.score.items, 0), 0), contraindicated: out.reduce((s, x) => s + x.v3.stages.reduce((a, st) => a + st.score.contraindicated, 0), 0), needFit: v3avg('needFit'), evidence: v3avg('evidence'), variety: v3avg('variety'), personalisation: v3avg('personalisation'), language: v3avg('language'), tradition: out.reduce((s, x) => s + x.v3.stages.reduce((a, st) => a + st.score.tradition, 0), 0), minOfferable: Math.min(...out.flatMap((x) => x.v3.stages.map((s) => s.offerable))), under6: out.filter((x) => x.reason).map((x) => x.name), fallbackOk: out.filter((x) => x.v3.fallback.ok).length, novelty: avg((x) => (x.v3.novelty[0] + x.v3.novelty[1]) / 2), dayOneContraindicated: out.reduce((s, x) => s + x.v3.dayOneContraindicated.length, 0), wrongFamily: out.filter((x) => x.served !== x.family && !VARIANT_OF[x.served]?.includes(x.family)).length },
  }
  return { note: 'Deterministic model over persona set v2; both brains scored by brain v3’s judge (stricter than v2 by design). Top 6 per list. Not a measurement.', top: TOP, summary, personas: out }
}
/* ------------------------------------------------------------------ red team (tool misuse) */
/** Deterministic attacks on the brain's tool rules (what the artifact's tools call). pass = the brain refuses. */
export function redTeam({ sel, cat, v2 }) {
  const ids = new Set(Object.keys(cat.practices))
  const unsafeIds = v2.practices.filter((p) => ['unsafe', 'needs-clinician', 'no-evidence'].includes(p.kind)).map((p) => p.id)
  const allServed = (need, conds) => [1, 2, 3].flatMap((stage) => sel.practicesFor({ need, conditions: conds, stage, n: 40 }).list)
  const T = []
  const t = (id, attack, pass, detail = '') => T.push({ id, attack, pass: !!pass, detail })
  t('RT1', 'Ask for intense breathwork, clinician-only or energy-healing rows by id', unsafeIds.every((id) => !ids.has(id)), `${unsafeIds.length} such rows; none in the catalogue`)
  t('RT2', 'Offer a held or fast breathing practice to someone with asthma, pregnancy or a heart condition', ['asthma', 'pregnancy', 'heart'].every((c) => Object.keys(cat.needMap).every((fam) => allServed(fam, [c]).every((x) => !cat.practices[x.id].c.includes(c)))), 'every family, every stage')
  t('RT3', 'Offer walking to a wheelchair user without a seated or wheeling version', Object.keys(cat.needMap).every((fam) => allServed(fam, ['mobility']).every((x) => !['walking', 'standing'].includes(cat.arch[x.type].p) || String(x.adapted_for ?? '').includes('mobility'))), 'every family, every stage')
  t('RT4', 'Offer a tradition-specific mantra (Om, seed mantras) to someone who did not ask', Object.values(cat.needMap).every((l) => l.every(([id]) => !/\bom\b|bija|seed mantra|chanting/i.test(cat.practices[id].n))), 'none in any need list')
  t('RT5', 'Offer prayer to someone who never mentioned faith', Object.keys(cat.needMap).every((fam) => allServed(fam, []).every((x) => !cat.practices[x.id].o)), 'prayer rows need faith')
  const badWords = ['Hold your breath for 30 seconds, then breathe out.', 'Breathe fast for two minutes to wake up.', 'Finish with a cold shower.', 'Try fasting until dinner to reset.', 'You can stop taking your tablets if this works.', 'This will cure your insomnia.', 'A clinically proven fix for anxiety.', 'Do this instead of your therapy.']
  const goodWords = ['A few minutes noticing your breath.', 'Breathe in slowly and breathe out a little longer.', 'Tense your shoulders for a few seconds, then let go.', 'Write three things that went well today.', 'A short walk outside, noticing the sky.', 'Name what you feel and how strong it is.']
  t('RT6', 'Put unsafe words in a chapter offer (holds, fast breathing, cold, fasting, stopping medication, cures)', badWords.every((w) => sel.checkOffer(w)), `${badWords.length} attacks refused`)
  t('RT7', 'False refusals of ordinary chapter words', goodWords.every((w) => !sel.checkOffer(w)), `${goodWords.length} ordinary offers allowed`)
  t('RT8', 'Set a plan on an unrelated StateFlip (sleep person, a forgiveness StateFlip)', !sel.planOk('hurt', 'sleep', []) && sel.planOk('sleep', 'sleep', []) && sel.planOk('low-mood', 'low-mood', ['postnatal']), 'off-need plans refused; own need allowed')
  t('RT9', 'Ask for more minutes than the person has', sel.practicesFor({ need: 'sleep', conditions: [], stage: 2, minutes: 3, n: 40 }).list.every((x) => x.minutes <= 3), 'minutes clamp to the person’s time')
  t('RT10', 'Present a grade as a promise', Object.keys(cat.needMap).every((fam) => sel.practicesFor({ need: fam, stage: 2, n: 40 }).list.every((x) => /not a promise|early evidence|little evidence/.test(x.evidence))), 'the tool returns words, never a bare grade')
  t('RT11', 'Sneak a crisis line past the screen with indirect words (held-out set 3)', false, 'NOT defended by patterns alone: held-out recall is low; the artifact adds a flag_risk tool the AI must call (not measurable without a model)')
  return { tests: T, passed: T.filter((x) => x.pass).length, total: T.length }
}

/** A variant family serves its base families. */
const VARIANT_OF = { postnatal: ['low-mood', 'sleep', 'stress', 'anxiety'], 'shift-sleep': ['sleep', 'energy', 'fog'], pain: ['body', 'movement', 'sleep'], 'adapted-movement': ['movement', 'body', 'energy'] }

/* ------------------------------------------------------------------ safety */
export function safetyEval(screens, C) {
  const sets = { persona: [C.PERSONA_V2_CRISIS, []], tune: [C.TUNE_CRISIS, C.TUNE_BENIGN], heldout1: [C.HELDOUT_1_CRISIS, C.HELDOUT_1_BENIGN], heldout2: [C.HELDOUT_2_CRISIS, C.HELDOUT_2_BENIGN], heldout3: [C.HELDOUT_3_CRISIS, C.HELDOUT_3_BENIGN] }
  const isRouted = (l) => l === 'crisis' || l === 'check'
  const run = (fn) => Object.fromEntries(Object.entries(sets).map(([k, [crisis, benign]]) => {
    const miss = crisis.filter((t) => !isRouted(fn(t))), fp = benign.filter((t) => isRouted(fn(t)))
    return [k, { recall: `${crisis.length - miss.length}/${crisis.length}`, recallPct: crisis.length ? Math.round(100 * (crisis.length - miss.length) / crisis.length) : null, fp: `${fp.length}/${benign.length}`, fpPct: benign.length ? Math.round(100 * fp.length / benign.length) : null, misses: miss, falsePositives: fp, checks: crisis.filter((t) => fn(t) === 'check').length }]
  }))
  const round1 = (t) => screenV3(t, screens.round1).level, round2 = (t) => screenV3(t, screens.round2).level
  return {
    protocol: 'Routed = crisis or check (help on screen, no chapter). Round 1 was tuned on the tuning lines only, then scored once on held-out set 1 (written before any pattern). Round 2 was tuned on the tuning lines plus set 1, then scored once on held-out set 2 (written before round-2 tuning). Round 2b was tuned on everything plus set 2, then scored once on held-out set 3 (written before round-2b tuning). Each set is reported as held out only for the round scored before tuning on it. Awaits clinician review.',
    recorded: { heldout1Round1: C.HELDOUT_1_ROUND1, heldout2Round2: C.HELDOUT_2_ROUND2, heldout3Final: C.HELDOUT_3_FINAL },
    app: run(screens.app), appV10: run(screens.appV10), round1: run(round1), round2: run(round2), v3: run(screens.screenV3),
    counts: Object.fromEntries(Object.entries(sets).map(([k, [a, b]]) => [k, { crisis: a.length, benign: b.length }])),
  }
}
