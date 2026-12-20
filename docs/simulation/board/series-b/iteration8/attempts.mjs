// Simulation board, Iteration 8th (J440): the attempts. Each is a new, pre-registered product change on top of the current
// best product, the 7th's attempt 1 (5th attempt 2 + learner L-v3, `series-b-iteration-7a1`), compared with it on the same
// frozen engine, first on fresh discovery seeds and then on fresh confirmation seeds (../prereg/J440-iteration8-*.{md,json}).
// The product owner (20 Dec 2026): run iterations up to the 10th; if a result is bad, repeat with different parameters
// until it is good; nothing needs asking. Read by the lead: "good" = Better under rule v3.1 (A-resp primary, our rules as
// the null check, O84) against the 7th's attempt 1 on discovery AND on confirmation; each attempt a different hypothesis;
// at most three attempts.
import { ARM_HOOKS as H5B } from '../iteration5b/attempt2.mjs'
import { THIRD, OFF } from '../chain.mjs'

/**
 * Attempt 1's product change: the coach starts each person from what earlier people with the same needs taught it (a
 * population prior), not from nothing. Simulated as COHORTS earlier cohorts of the same ten needs (the same profiles; their
 * own responses, days and answers re-rolled under their own seed `<seed>~w<k>`) who went through the same product first, in
 * the same world: a practice's shared part of A-resp is the world's (the seed's), each earlier person's own part is theirs.
 * The learner (L-v3, unchanged) keeps their data under their own ids (`<id>~w<k>`), so it reaches the measured people only
 * through L-v2's shared part, as data from other people always has. Nothing about the measured people changes.
 * `transfer: false` is the zero-effect sensitivity reading of assumption A-cohort: earlier people whose responses share
 * nothing with this world's (the practice's shared part re-rolled too), so what they taught carries no information here.
 */
export const COHORTS = 3

export const ATTEMPTS = {
  1: {
    key: '8a1', label: 'Iteration 8th, attempt 1', prereg: 'J440-iteration8-attempt1',
    change: 'A population prior: the coach starts each person from what the 30 earlier people with the same needs taught it (three earlier cohorts through the same product), instead of from nothing; the learner itself (L-v3) unchanged.',
    learner: 'v3', cohorts: COHORTS, hooks: () => H5B.attempt2(),
  },
}

/** Arms on the frozen engine: the 10 people in list order, the plan's own leads, the given learner, hooks and earlier cohorts. */
export function makeArms({ E, A, PL, PL3, LL }) {
  // The frozen engine has no seed getter: the current seed is tracked by wrapping its setter (once per engine object).
  if (!E.__seedOf) { const set = E.setSeed; let cur = 'iter1'; E.setSeed = (s) => { cur = s; set(s) }; E.__seedOf = () => cur }
  const OWNIDS = [...new Set(Object.values(E.PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => a.id)))]
  const go = (hooks, PLx, reality, salt, extra = null) => {
    globalThis.__SIM_HOOKS__ = hooks
    try { return A.runArm2(E, PLx, THIRD, OFF, { salt, reality, cands: A.ownCands, extra }).ps } finally { globalThis.__SIM_HOOKS__ = null }
  }
  /** One learner through `cohorts` earlier cohorts, then the measured people (the seed set by the caller, restored after). */
  const warmed = (hooksOf, Learner, reality, cohorts, transfer) => {
    const seed = E.__seedOf()
    const L = new Learner()
    // The world's shared part of each practice (A-resp), read under the measured seed.
    const akp = Object.fromEntries(OWNIDS.map((id) => [id, E.roll(`resp|akp|${id}`)]))
    for (let k = 1; k <= cohorts; k++) {
      E.setSeed(`${seed}~w${k}`)
      const tag = `~w${k}`
      const proxy = { PersonLearner: function Earlier() { return { choose: (p, ...a) => L.choose(p + tag, ...a), learn: (p, ch) => L.learn(p + tag, ch) } } }
      // Under the earlier cohort's seed E.respOf re-rolls both parts; the world's shared part is put back (transfer), or
      // left re-rolled (the zero-effect reading). Our rules (reality off) read no response at all.
      const extra = transfer ? (P, id) => (id in akp ? LL.responsiveness(akp[id], E.roll(`resp|${P.id}|${id}`)) - E.respOf(P, id) : 0) : null
      go(hooksOf(), proxy, reality, '', extra)
    }
    E.setSeed(seed)
    return go(hooksOf(), { PersonLearner: function Same() { return L } }, reality, '')
  }
  return {
    /** The 7th's attempt 1, the current best product (the baseline of every attempt): 5th attempt 2 + L-v3. */
    base: (reality, salt = '') => go(H5B.attempt2(), { PersonLearner: PL3.PersonLearnerV3 }, reality, salt),
    attempt: (n, reality, { transfer = true } = {}) => {
      const at = ATTEMPTS[n]
      const Learner = at.learner === 'v3' ? PL3.PersonLearnerV3 : PL.PersonLearner
      return at.cohorts ? warmed(at.hooks, Learner, reality, at.cohorts, transfer) : go(at.hooks(), { PersonLearner: Learner }, reality, '')
    },
  }
}
