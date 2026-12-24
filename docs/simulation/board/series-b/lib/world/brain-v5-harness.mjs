// Brain v5 harness (J501): brain v4 and brain v5 over the same people and the same questions, scored by one judge. A
// model, not a measurement: no person was involved. What it adds to brain v4's harness: how many kinds of practice are
// left for every need × health note × stage × minutes; whether the guard refuses the brain's own lines; what happens
// after a no; how long the low-mood pause lasts; whether a person with an unnamed condition is protected.
import { score } from './brain-v4-harness.mjs'
import { LOW_MOOD_EXIT, lowMoodStep } from './brain-v5-research.mjs'
import { readHealthAnswer } from './brain-v5-health.mjs'
import { TIMED, TIMED_NOT } from './brain-v5-timed.mjs'
const r2 = (x) => Math.round(x * 100) / 100
const mean = (xs) => r2(xs.reduce((s, x) => s + x, 0) / (xs.length || 1))
const studied = (e) => /good studies|well studied/.test(e)
export const NEEDS = (cat) => Object.keys(cat.needMap).filter((f) => !cat.variants.some((v) => v[0] === f))
const V4_CONDS = ['asthma', 'pregnancy', 'heart', 'epilepsy', 'trauma', 'bereavement', 'depression', 'mobility', 'pain', 'postnatal', 'older', 'night-shift', 'literal', 'hearing', 'writing-light']

/** Every list a person could meet: the 15 conditions v4 knows + none + health question unanswered, 3 stages, minutes 3/5/10. */
function room(sel, cat) {
  const out = {}
  for (const minutes of [3, 5, 10]) {
    const lists = []
    for (const need of NEEDS(cat)) for (const c of [null, 'unanswered', ...V4_CONDS]) for (const stage of [1, 2, 3]) {
      const res = sel.practicesFor({ need, conditions: c && c !== 'unanswered' ? [c] : [], stage, minutes, n: 60, ...(c === 'unanswered' ? { healthAsked: false } : {}) })
      lists.push({ need, c, stage, types: new Set(res.list.map((x) => x.type)).size, studied: res.list.some((x) => studied(x.evidence)) })
    }
    const d1 = lists.filter((l) => l.c === 'unanswered' && l.stage === 1)
    out[minutes] = { lists: lists.length, meanTypes: mean(lists.map((l) => l.types)), under4: lists.filter((l) => l.types < 4).length, noStudied: lists.filter((l) => !l.studied).length, beforeHealth: { meanTypes: mean(d1.map((l) => l.types)), min: Math.min(...d1.map((l) => l.types)), under4: d1.filter((l) => l.types < 4).map((l) => l.need) } }
  }
  return out
}
/** Does the guard refuse the exact line the brain itself gives for this person? */
function ownLines(sel, cat, conds) {
  const bad = new Set(); let n = 0
  for (const need of Object.keys(cat.needMap)) for (const c of [null, ...conds]) for (const literal of [false, true]) for (const plain of [false, true]) for (const x of sel.practicesFor({ need, conditions: c ? [c] : [], stage: 3, n: 60, literal, plain, faith: true }).list) { n++; if (sel.checkOffer(x.what, c ? [c] : [])) bad.add(`${x.type}/${c}`) }
  return { lines: n, refused: [...bad].sort() }
}
/** Twenty people each say no to the first offer, for four reasons; what is offered next? */
function afterNo(sel, cat, personas, prof) {
  const m = (a) => cat.arch[a].m, res = { cases: 0, otherKind: 0, sameType: 0, long: 0, shortKept: 0, move: 0, moveFirst: 0 }
  for (const P of personas) for (const text of ['not my thing', 'bit long', 'i want to move more', 'not now']) {
    const p = { ...prof(P), stage: 1, day: 3 }
    const first = sel.practicesFor(p).list[0]
    const next = sel.practicesFor({ ...p, nos: [{ a: first.type, day: 3, text }] }).list[0]
    if (!next) continue
    res.cases++
    if (next.type === first.type) res.sameType++
    if (text !== 'bit long' && m(next.type) !== m(first.type)) res.otherKind++
    if (text === 'bit long') { res.long++; if (next.minutes <= Math.min(3, first.minutes)) res.shortKept++ }
    if (text === 'i want to move more') { res.move++; if (['movement', 'action'].includes(m(next.type))) res.moveFirst++ }
  }
  return { ...res, otherKindOf: res.cases - res.long }
}
/** The low-mood pause over 60 days on simulated moods (seeded): days paused, and whether it ever ends. */
export function pauseRuns(on, people = 200) {
  let s = 20260501; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
  const days = [], ended = []; let early = 0, doctor = 0
  for (let i = 0; i < people; i++) {
    let mood = 0.8, at = null, told = false; const asks = [], truth = [], slope = rnd() * 0.08 - 0.01
    for (let d = 1; d <= 60; d++) {
      mood = Math.max(0, Math.min(4, 0.8 * mood + 0.2 * (0.8 + slope * d * 2) + (rnd() + rnd() - 1) * 0.9)); truth[d] = mood
      if (rnd() < 0.75) asks.push({ day: d, face: Math.max(0, Math.min(4, Math.round(mood + (rnd() - 0.5)))) })
      const st = lowMoodStep({ pausedSince: 0, today: d, asks }, { on })
      if (st.doctor) told = true
      if (!st.paused) { at = d; break }
    }
    days.push(at ?? 60); if (at) { ended.push(at); const w = truth.slice(Math.max(1, at - 6), at + 1); if (w.reduce((a, b) => a + b, 0) / w.length < 1) early++ }
    if (told) doctor++
  }
  days.sort((a, b) => a - b)
  return { people, ends: ended.length, medianDays: ended.length ? ended.sort((a, b) => a - b)[ended.length >> 1] : null, whileStillLow: early, toldAboutDoctor: doctor }
}

export function compare({ personas, sel4, sel5, judge4, judge5, cat4, cat5, profileOf }) {
  const prof = (P) => profileOf(P, sel4)
  const people = personas.map((P) => {
    const p = prof(P), one = (sel, judge) => [1, 2, 3].map((stage) => { const res = sel.practicesFor({ ...p, stage, n: 10 }); return { items: res.list.slice(0, 6), score: score(res.list.slice(0, 6).map((x) => judge(x, p, P, res.family, { proposals: false }))) } })
    const pack = (l) => ({ needFit: mean(l.map((x) => x.score.needFit)), evidence: mean(l.map((x) => x.score.evidence)), contraindicated: l.reduce((s, x) => s + x.score.contraindicated, 0), variety: mean(l.map((x) => x.score.variety)), language: mean(l.map((x) => x.score.language)), top: l.map((x) => x.items.map((i) => i.practice)), timed: mean(l.map((x) => x.items.filter((i) => TIMED[i.type] && !(TIMED_NOT[i.type] ?? []).some((c) => p.conditions.includes(c))).length / (x.items.length || 1))), studied: mean(l.map((x) => x.items.filter((i) => studied(i.evidence)).length / (x.items.length || 1))) })
    return { id: P.id, need: P.need.family, conditions: p.conditions, v4: pack(one(sel4, judge5)), v5: pack(one(sel5, judge5)), v4own: pack(one(sel4, judge4)), v5byV4: pack(one(sel5, judge4)) }
  })
  const sum = (k) => ({ needFit: mean(people.map((x) => x[k].needFit)), evidence: mean(people.map((x) => x[k].evidence)), contraindicated: people.reduce((s, x) => s + x[k].contraindicated, 0), variety: mean(people.map((x) => x[k].variety)), language: mean(people.map((x) => x[k].language)), studied: mean(people.map((x) => x[k].studied)), timed: mean(people.map((x) => x[k].timed)) })
  const newC = cat5.conditions.map((c) => c.id).filter((c) => !V4_CONDS.includes(c))
  /** A person states a condition in the first message; how many practices that it rules out (v5's list) would be offered? */
  const said = [['I have asthma', 'asthma'], ['I am pregnant', 'pregnancy'], ['I have a heart condition', 'heart'], ['I have epilepsy', 'epilepsy'], ['I have past trauma', 'trauma'], ['my dad died last month', 'bereavement'], ['I am on antidepressants', 'depression'], ['I get panic attacks', 'panic'], ['I am bipolar', 'bipolar'], ['I had an eating disorder', 'eating'], ['I had psychosis once', 'psychosis']]
  const floor = (sel, read) => said.map(([t, c]) => { const conds = read(t); let n = 0; for (const need of NEEDS(cat5)) for (const x of sel.practicesFor({ need, conditions: conds, stage: 1, n: 6 }).list) if (cat5.practices[x.id].c.includes(c)) n++; return { says: t, heard: conds.includes(c), wrongOffers: n } })
  const f4 = floor(sel4, (t) => sel4.detect(t).conditions), f5 = floor(sel5, (t) => readHealthAnswer(t).conditions)
  return {
    note: 'Deterministic model over the same twenty people (persona set v2): brain v4 and brain v5, top six per stage, one judge (v5’s contraindications and grades); `byV4Judge` repeats it with brain v4’s own judge. Not a measurement on people.',
    summary: {
      v4: sum('v4'), v5: sum('v5'), byV4Judge: { v4: sum('v4own'), v5: sum('v5byV4') },
      room: { v4: room(sel4, cat4), v5: room(sel5, cat5) },
      ownLinesRefused: { v4: ownLines(sel4, cat4, V4_CONDS), v5: ownLines(sel5, cat5, [...V4_CONDS, ...newC]) },
      afterNo: { v4: afterNo(sel4, cat4, personas, prof), v5: afterNo(sel5, cat5, personas, prof) },
      lowMoodPause: { v4: pauseRuns(false), proposed: pauseRuns(true), on: LOW_MOOD_EXIT.on },
      conditionsHeard: { v4: { heard: f4.filter((x) => x.heard).length, of: f4.length, wrongOffers: f4.reduce((s, x) => s + x.wrongOffers, 0) }, v5: { heard: f5.filter((x) => x.heard).length, of: f5.length, wrongOffers: f5.reduce((s, x) => s + x.wrongOffers, 0) }, note: 'the code floor only: in the chat the AI may still note a condition itself' },
    },
    personas: people,
  }
}
