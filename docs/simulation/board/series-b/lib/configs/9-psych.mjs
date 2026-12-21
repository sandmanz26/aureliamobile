import { EIGHTH_1, WORLD_3 } from './products.mjs'
// A READY config for a future iteration that turns the persona psychology on (J448). NOT RUN: no pre-registration, no
// power check, no seeds yet. Before running it: register the run's pre-registration (prereg/J###-….{md,json}) with the
// mapping in persona-psychology.json frozen, take fresh seeds, and keep the bridge check green (configs/psych-bridge.mjs).
// The psychology is the world, so BOTH arms (the 8th's product and the attempt) live with the mapped personas; the
// comparison stays the product's change. With no product change this reads only what A-psych does to the 8th's numbers.
export default {
  id: 'series-b-iteration-9psych', key: '9psych', n: 9, attempt: 1, label: 'Iteration 9th (ready, not run): the personas with psychology', folder: 'iteration9',
  template: 'attempt-vs-best', request: 'J448', rule: 'v3.1', notRun: true, dry: true,
  // Until pre-registered it can only be exercised as a dry run on development seeds (never on the board):
  seeds: { discovery: 'dev9psy', confirmation: 'dev9psyc', n: 4 },
  baseline: '8a1', product: EIGHTH_1, world: [...WORLD_3, 'A-cohort', 'persona-psychology'], changed: [], worldChanged: ['persona-psychology'],
  psych: { beta: 'registered' },
  reality: { judged: 'A-resp', null: 'asIs' },
  change: 'The ten personas carry their Big Five traits into how often they answer (talk, tap) and how long a chapter can be before it feels long (maxMin), by the formula in persona-psychology.json (A-psych).',
  text: { against: 'the 8th’s attempt 1', judgedNote: 'Not run.', assumptions: [{ id: 'A-psych', set: 'J448', note: 'Traits map to communication parameters by the registered formula; sensitivity: every mapping at zero (byte-identical to the 8th, checked by psych-bridge).' }], asIsNote: 'Not run.', assumedNote: 'Not run.' },
}
