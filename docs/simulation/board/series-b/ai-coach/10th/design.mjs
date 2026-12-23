// Iteration 10th (J478): the 9th's frozen design (9th/design.mjs: people, windows, carry-ins, life, talk roll), unchanged,
// with the 10th's runs: the same twenty people on the same seed '9d', and a fresh seed 'f10' for 9d's seven people on
// which both coaches (the 9th's and the 10th's) are new, because the 10th was written after reading the lives of seed '9d'.
export * from '../9th/design.mjs'
import { PEOPLE, PAIRED, SEED } from '../9th/design.mjs'
export const FRESH = 'f10'
export const RUNS = [
  ...PEOPLE.map((p) => ({ seed: SEED, person: p.id, arm: 'c-aibrain4', iter: '10th' })),
  ...PAIRED.map((id) => ({ seed: FRESH, person: id, arm: 'c-aibrain4', iter: '10th' })),
]
/** The 9th's coach on the fresh seed (run by `run-9th-fresh.mjs` with the 9th's own frozen files). */
export const RUNS_9TH_FRESH = PAIRED.map((id) => ({ seed: FRESH, person: id, arm: 'c-aibrain4', iter: '9th' }))
export const runId = (r) => (r.seed === FRESH ? `${r.iter}-${FRESH}-${r.person}` : `${r.iter}-${r.person}`)
export const runFile = (r) => `runs/${runId(r)}.json`
