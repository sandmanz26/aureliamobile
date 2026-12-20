import { EIGHTH_1, WORLD_3 } from './products.mjs'
// A dry-run config (J444): the current best product (the 8th's attempt 1) against itself on a few development seeds, so
// the whole pipeline can be exercised end to end without a pre-registration or a verdict. Never on the board; writes
// only to the scratch folder `run.mjs --dry-run` names. The bridge check of LIBRARY.md's worked example has this shape.
export default {
  id: 'series-b-dry-run', key: 'dry', n: 9, attempt: 0, label: 'Dry run (the 8th’s product against itself)', folder: 'iteration8',
  template: 'attempt-vs-best', request: 'J444', rule: 'v3.1', dry: true,
  baseline: '8a1', product: EIGHTH_1, world: [...WORLD_3, 'A-cohort'], changed: [],
  reality: { judged: 'A-resp', null: 'asIs' },
  seeds: { discovery: 'dev9dry', confirmation: 'dev9dryc', n: 4 },
  change: 'Nothing: the current best product against itself (a dry run of the pipeline).',
  text: { against: 'the 8th’s attempt 1', judgedNote: 'Dry run.', assumptions: [], asIsNote: 'Dry run.', assumedNote: 'Dry run.' },
}
