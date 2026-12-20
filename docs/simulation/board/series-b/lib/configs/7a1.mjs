import { SEVENTH_1, WORLD_3 } from './products.mjs'
// Iteration 7th, attempt 1 (J439): learner L-v3 against 5th attempt 2. Regenerates seriesB-iteration7a1.json byte for byte.
export default {
  id: 'series-b-iteration-7a1', key: '7a1', n: 7, attempt: 1, label: 'Iteration 7th, attempt 1', folder: 'iteration7',
  template: 'attempt-vs-best', request: 'J439', prereg: 'J439-iteration7-attempt1', rule: 'v3.1', power: 'seriesB-power7a1.json', powerNull: 'bootstrap',
  baseline: '5b', product: SEVENTH_1, world: WORLD_3, changed: ['learner-v3'],
  reality: { judged: 'A-resp', null: 'asIs' },
  change: 'Learner L-v3: the coach keeps the practice that is doing best for the person (L-v2’s own estimate, highest mean plus a small optimism bonus, no stay rule) instead of a Thompson draw that keeps the last practice for two chapters.',
  text: {
    against: '5th attempt 2',
    judgedNote: 'Judged under A-resp (pre-registered: the change acts only through which practice leads, which only A-resp reads); as our rules are, reported beside it.',
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }, { id: 'A-resp', set: 'U308', note: 'Each person reacts to each practice; unchanged.' }],
    asIsNote: 'Our rules: no rule reads which practice leads a chapter, so the attempt ends exactly as 5th attempt 2 (checked on every seed).',
    assumedNote: 'Under A-resp: 5th attempt 2 against the attempt, the same seeds, keys and hooks.',
  },
}
