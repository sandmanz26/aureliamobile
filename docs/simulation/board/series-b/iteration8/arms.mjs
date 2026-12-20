// J440: Iteration 8th's attempts, for the every-seed naturalness gate (../audit/seeds.mjs): the arm each attempt's file
// shows (the attempt as our rules are, the board's convention), rebuilt seed by seed (discovery and confirmation seeds).
// The arms are made when the gate imports this (makeArms tracks the engine's seed from then on).
import { ATTEMPTS, makeArms } from './attempts.mjs'

export const SEED_GATE = Object.keys(ATTEMPTS).map((k) => ({ E, A, PL, PL3, LL }) => { const M = makeArms({ E, A, PL, PL3, LL }); return { n: ATTEMPTS[k].key, arm: () => M.attempt(Number(k), false) } })
