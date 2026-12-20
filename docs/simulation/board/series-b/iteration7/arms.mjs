// J439: Iteration 7th's attempts, for the every-seed naturalness gate (../audit/seeds.mjs): the arm each attempt's file
// shows (the attempt as our rules are, the board's convention), rebuilt seed by seed (discovery and confirmation seeds).
import { ATTEMPTS, makeArms } from './attempts.mjs'

export const SEED_GATE = Object.keys(ATTEMPTS).map((k) => ({ E, A, PL, PL3 }) => ({ n: ATTEMPTS[k].key, arm: () => makeArms({ E, A, PL, PL3 }).attempt(Number(k), false) }))
