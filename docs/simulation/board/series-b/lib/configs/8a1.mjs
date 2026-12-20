import { EIGHTH_1, WORLD_3 } from './products.mjs'
// Iteration 8th, attempt 1 (J440): a population prior against the 7th's attempt 1. Regenerates seriesB-iteration8a1.json
// byte for byte. The current best product: a 9th's baseline is '8a1'.
export default {
  id: 'series-b-iteration-8a1', key: '8a1', n: 8, attempt: 1, label: 'Iteration 8th, attempt 1', folder: 'iteration8',
  template: 'attempt-vs-best', request: 'J440', prereg: 'J440-iteration8-attempt1', rule: 'v3.1', power: 'seriesB-power8a1.json',
  baseline: '7a1', product: EIGHTH_1, world: [...WORLD_3, 'A-cohort'], changed: ['population-prior'],
  reality: { judged: 'A-resp', null: 'asIs' },
  sensitivity: { assumption: 'A-cohort', at: 'zero: earlier people share nothing with this world', options: { transfer: false } },
  change: 'A population prior: the coach starts each person from what the 30 earlier people with the same needs taught it (three earlier cohorts through the same product), instead of from nothing; the learner itself (L-v3) unchanged.',
  text: {
    against: 'the 7th’s attempt 1',
    judgedNote: 'Judged under A-resp (O84, decided J440: the primary reading from the 8th, an assumption the real pilot must verify); as our rules are, reported beside it as the null check.',
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }, { id: 'A-resp', set: 'U308', note: 'Each person reacts to each practice; unchanged.' }, { id: 'A-cohort', set: 'J440 (pre-registered)', note: 'The 30 earlier people are like these ten (the same needs and profiles, their own responses re-rolled) and live in the same world (a practice’s shared part of A-resp). Sensitivity: at zero (nothing they taught carries here), reported.' }],
    asIsNote: 'Our rules: no rule reads which practice leads a chapter, so the attempt ends exactly as the 7th’s attempt 1 (checked on every seed).',
    assumedNote: 'Under A-resp: the 7th’s attempt 1 against the attempt, the same seeds, keys and hooks.',
  },
}
