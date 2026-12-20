// Simulation board, Iteration 7th (J439): the attempts. Each is a new, pre-registered product change on top of the current
// best product, 5th attempt 2 (the way back, pace by routine, one chapter a day; learner L-v2), compared with it on the same
// frozen engine, first on fresh discovery seeds and then on fresh confirmation seeds (../prereg/J439-iteration7-*.{md,json}).
// The product owner (20 Dec 2026): go on to the 7th; if the result is bad, repeat with different parameters until it is
// good. Read by the lead: "good" = Better under rule v3.1 against 5th attempt 2 on discovery AND on confirmation; each
// attempt a different hypothesis; at most three attempts for the 7th.
import { ARM_HOOKS as H5B } from '../iteration5b/attempt2.mjs'
import { THIRD, OFF } from '../chain.mjs'

export const ATTEMPTS = {
  1: {
    key: '7a1', label: 'Iteration 7th, attempt 1', prereg: 'J439-iteration7-attempt1',
    change: 'Learner L-v3: the coach keeps the practice that is doing best for the person (L-v2’s own estimate, highest mean plus a small optimism bonus, no stay rule) instead of a Thompson draw that keeps the last practice for two chapters.',
    learner: 'v3', hooks: () => H5B.attempt2(),
  },
}

/** Arms on the frozen engine: the 10 people in list order, the plan's own leads, the given learner and hooks. */
export function makeArms({ E, A, PL, PL3 }) {
  const run = (hooks, learner, reality, salt = '') => {
    globalThis.__SIM_HOOKS__ = hooks
    try { return A.runArm2(E, learner === 'v3' ? { PersonLearner: PL3.PersonLearnerV3 } : PL, THIRD, OFF, { salt, reality, cands: A.ownCands }).ps } finally { globalThis.__SIM_HOOKS__ = null }
  }
  return {
    /** 5th attempt 2, the current best product (the baseline of every attempt). */
    base: (reality, salt = '') => run(H5B.attempt2(), 'v2', reality, salt),
    attempt: (n, reality) => run(ATTEMPTS[n].hooks(), ATTEMPTS[n].learner, reality),
  }
}
