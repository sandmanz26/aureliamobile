// Iteration 11th (J492): the 9th's frozen design (people, windows, carry-ins, life, talk roll) on the same seed '9d', so the
// 11th pairs with the 10th's saved runs person by person. New: the people move through the whole app (app.mjs, walk.mjs).
export * from '../9th/design.mjs'
import { PEOPLE, SEED } from '../9th/design.mjs'
export const RUNS = PEOPLE.map((p) => ({ seed: SEED, person: p.id, arm: 'c-aibrain4', iter: '11th' }))
export const runId = (r) => `${r.iter}-${r.person}`
export const runFile = (r) => `runs/${runId(r)}.json`
export const RUNS_9TH_FRESH = []
/** The app the map was read from: the real app at design version 15, 402 × 874 (app-explore/app-map.json). */
export const APP_VERSION = 15
