// Scale benchmarks (J444), one unit of work per call on a worker: a cohort of the ten profiles through one arm, or one
// arm whose coach chooses among k practices from the AKP graph. Never a verdict; timings and memory only.
import { resolveProduct, hooksOf, learnerOf } from '../products.mjs'
import { akpGraph, EXPORT } from '../world/akp-graph.mjs'
import { OFF } from '../../chain.mjs'
import { checkinsPerPractice } from '../reports/why.mjs'
import { PLAIN_NAME } from '../../iteration1/coach.mjs'

let S = null
export async function prepare(L, args) { if (args.gate) S = await import('../../audit/seedArms.mjs') }
const tagged = (Lr, tag) => ({ PersonLearner: function Tagged() { return { choose: (q, ...a) => Lr.choose(q + tag, ...a), learn: (q, ch) => Lr.learn(q + tag, ch) } } })

/** One cohort (people `<id>~p<k>`) of the product through one arm under A-resp, on the cohort's own seed. */
export function cohortArm(L, { seed, cohort }, { product }) {
  const { E, A, C } = L
  const p = resolveProduct(...product)
  const t0 = performance.now()
  E.setSeed(cohort ? `${seed}~p${cohort}` : seed)
  globalThis.__SIM_HOOKS__ = hooksOf(p, L)()
  let ps
  try { ps = A.runArm2(E, tagged(new (learnerOf(p, L))(), cohort ? `~p${cohort}` : ''), p.mode, OFF, { salt: '', reality: true, cands: A.ownCands }).ps } finally { globalThis.__SIM_HOOKS__ = null }
  const m = C.measure(ps)
  const out = { cohort, ms: performance.now() - t0, rss: process.memoryUsage().rss, heap: process.memoryUsage().heapUsed, played: m.played, mood: m.moodPerPerson }
  if (S) { const t1 = performance.now(); S.G.lintRun({ personas: ps }, S.h); S.G.lintNatural({ personas: ps }, S.hn); out.lintMs = performance.now() - t1; out.ps = ps }
  return out
}

/** Practices the phone may show: those with a reviewed plain name (coach.mjs PLAIN_NAME); the engine refuses any other. */
export const named = () => new Set(Object.keys(PLAIN_NAME))
/** One arm where the coach chooses among k named practices from the AKP graph (the need's StateFlip first, then its area). */
export function poolArm(L, { seed, k }, { product }) {
  const { E, A, C } = L
  const p = resolveProduct(...product)
  const g = akpGraph(EXPORT)
  const ok = named()
  const cands = (P, plan) => g.poolFor(plan.flip, g.wellnessTotal).filter((a) => ok.has(a.id)).slice(0, k).map((a) => ({ id: a.id, name: a.name, family: a.family, dim: a.dim }))
  const t0 = performance.now()
  E.setSeed(seed)
  globalThis.__SIM_HOOKS__ = hooksOf(p, L)()
  let ps
  try { ps = A.runArm2(E, { PersonLearner: learnerOf(p, L) }, p.mode, OFF, { salt: '', reality: true, cands }).ps } finally { globalThis.__SIM_HOOKS__ = null }
  const m = C.measure(ps)
  return { k, seed, ms: performance.now() - t0, rss: process.memoryUsage().rss, heap: process.memoryUsage().heapUsed, distinct: m.distinct, mood: m.moodPerPerson, perPractice: checkinsPerPractice(ps)?.now ?? null }
}

/** The learner's choice step alone at k candidates (every wellness strategy at 943): the part of a chapter that grows with
 *  the number of practices. A chapter of 40 choices for 10 people, L-v2's estimate and Thompson draws from seeded uniforms. */
export function chooseOnly(L, { k, seed }) {
  const { E, PL } = L
  const g = akpGraph(EXPORT)
  const list = g.wellness.slice(0, k).map((a) => ({ id: a.id, name: a.name }))
  E.setSeed(seed)
  const Lr = new PL.PersonLearner()
  const t0 = performance.now()
  let n = 0
  for (const pid of ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana']) {
    const chapters = []
    for (let c = 1; c <= 40; c++) {
      const keys = (id) => [E.roll(`bench|${pid}|${c}|${id}|1`), E.roll(`bench|${pid}|${c}|${id}|2`)]
      const t = Lr.choose(pid, 'mood', chapters, list, keys)
      chapters.push({ n: c, play: { ok: true }, akps: [{ id: t.pick, src: 'lead' }], log: [{ ui: 'rating', checkin: { before: 4, after: 5 + (E.roll(`bench|m|${pid}|${c}`) < 0.5 ? 1 : 0) } }], choice: { pick: t.pick } })
      Lr.learn(pid, chapters)
      n++
    }
  }
  return { k, ms: performance.now() - t0, choices: n }
}
