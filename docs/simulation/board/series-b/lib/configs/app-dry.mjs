import { EIGHTH_1, WORLD_3 } from './products.mjs'
// J457 / U350: the app-exploration DRY RUN, labelled "dry run, not the 9th". The 8th's product (EIGHTH_1, unchanged) and
// its chat thread, plus the app layer (lib/app/) on a handful of development seeds, end to end through run.mjs, to prove
// the 9th can run. No pre-registration, no verdict; never an iteration on the board's list (it is selected on the board
// with ?app=app-dry, an app-exploration run).
export default {
  id: 'series-b-app-dry', key: 'app-dry', n: 9, attempt: 0, label: 'App exploration · dry run, not the 9th', folder: 'iteration8',
  template: 'attempt-vs-best', request: 'J457', rule: 'v3.1', dry: true,
  baseline: '8a1', product: EIGHTH_1, world: [...WORLD_3, 'A-cohort'], changed: [],
  reality: { judged: 'A-resp', null: 'asIs' },
  seeds: { discovery: 'dev9dry', confirmation: 'dev9dryc', n: 4 },
  app: {
    chatExport: 'src/admin/data/simulation/seriesB-iteration8a1.json', // the chat side: the 8th's board seed, read only
    seeds: ['devapp1', 'devapp2', 'devapp3', 'devapp4'], boardSeed: 'devapp1',
    personas: ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana'], days: 14,
    out: 'docs/reports/app-explore/app-dry',
  },
  change: 'Nothing in the coach: the 8th’s product with the app layer on (a dry run of the app-exploration pipeline).',
  text: { against: 'the 8th’s attempt 1', judgedNote: 'Dry run.', assumptions: [], asIsNote: 'Dry run.', assumedNote: 'Dry run.' },
}
