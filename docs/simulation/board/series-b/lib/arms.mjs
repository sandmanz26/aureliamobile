// Arms on the frozen engine for a baseline product and an attempt product (J444), generalising the 7th's and the 8th's
// makeArms (../iteration7/attempts.mjs, ../iteration8/attempts.mjs) so the same code runs every attempt from configs.
// The 10 people in list order, the plan's own leads, the product's learner, hooks, mode and earlier cohorts.
import { hooksOf, learnerOf } from './products.mjs'
import { OFF } from '../chain.mjs'
import { applyPsych } from './world/persona-psychology.mjs'

export function makeArms(L, products) {
  const { E, A, LL } = L
  // The frozen engine has no seed getter: the current seed is tracked by wrapping its setter (once per engine object).
  if (!E.__seedOf) { const set = E.setSeed; let cur = 'iter1'; E.setSeed = (s) => { cur = s; set(s) }; E.__seedOf = () => cur }
  const OWNIDS = [...new Set(Object.values(E.PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => a.id)))]
  const prep = (p) => {
    if (p.cands !== 'own') throw new Error('the attempt template chooses among the plan’s own leads; a catalogue pool runs on its own template')
    return { ...p, hooks: hooksOf(p, L), Learner: learnerOf(p, L) }
  }
  const P = Object.fromEntries(Object.entries(products).map(([k, p]) => [k, prep(p)]))
  // J448: with the persona psychology module on, the engine personas carry the mapped talk / tap / maxMin for the arm.
  let psychNow = null
  const go = (mode, hooks, PLx, reality, salt, extra = null) => {
    globalThis.__SIM_HOOKS__ = hooks
    const restore = psychNow ? applyPsych(E.PERSONAS, psychNow) : null
    try { return A.runArm2(E, PLx, mode, OFF, { salt, reality, cands: A.ownCands, extra }).ps } finally { globalThis.__SIM_HOOKS__ = null; restore?.() }
  }
  /** One learner through `cohorts` earlier cohorts, then the measured people (the seed set by the caller, restored after). */
  const warmed = (p, reality, salt, transfer) => {
    const seed = E.__seedOf()
    const Lr = new p.Learner()
    // The world's shared part of each practice (A-resp), read under the measured seed.
    const akp = Object.fromEntries(OWNIDS.map((id) => [id, E.roll(`resp|akp|${id}`)]))
    for (let k = 1; k <= p.cohorts; k++) {
      E.setSeed(`${seed}~w${k}`)
      const tag = `~w${k}`
      const proxy = { PersonLearner: function Earlier() { return { choose: (q, ...a) => Lr.choose(q + tag, ...a), learn: (q, ch) => Lr.learn(q + tag, ch) } } }
      const extra = transfer ? (Pp, id) => (id in akp ? LL.responsiveness(akp[id], E.roll(`resp|${Pp.id}|${id}`)) - E.respOf(Pp, id) : 0) : null
      go(p.mode, p.hooks(), proxy, reality, salt, extra)
    }
    E.setSeed(seed)
    return go(p.mode, p.hooks(), { PersonLearner: function Same() { return Lr } }, reality, salt)
  }
  const run = (k, reality, { salt = '', transfer = true, oracle = false } = {}) => {
    const p = P[k]
    psychNow = p.psych
    if (oracle) return go(p.mode, p.hooks(), oracleLearner(E), reality, salt)
    return p.cohorts ? warmed(p, reality, salt, transfer) : go(p.mode, p.hooks(), { PersonLearner: p.Learner }, reality, salt)
  }
  return { base: (reality, salt = '') => run('base', reality, { salt }), attempt: (reality, opts = {}) => run('attempt', reality, opts), run, products: P }
}

/**
 * The oracle learner (J444, the headroom ceiling, never a verdict): it always picks the practice the person truly
 * responds to best under A-resp (E.respOf), among the same candidates, and learns nothing. Under our rules no rule reads
 * the lead, so its outcome equals any other learner's by construction.
 */
export function oracleLearner(E) {
  return {
    PersonLearner: function Oracle() {
      const byId = new Map(E.PERSONAS.map((x) => [x.id, x]))
      return {
        choose: (pid, layer, chapters, list) => {
          const P = byId.get(pid)
          let best = list[0]
          for (const a of list) if (E.respOf(P, a.id) > E.respOf(P, best.id)) best = a
          return { pick: best.id, draws: list.map((a) => ({ id: a.id, mean: E.respOf(P, a.id), sd: 0, draw: E.respOf(P, a.id) })), stayed: false, rule: 'oracle: the truly best practice for this person (A-resp), for the ceiling only' }
        },
        learn: () => {},
      }
    },
  }
}
