import { THIRD, WORLD_3 } from './products.mjs'
// Iteration 4th (J419, re-run J430): the learner chooses the lead from catalogue practices. Legacy template.
export default {
  id: 'series-b-iteration-4', key: '4', n: 4, label: 'Iteration 4th', folder: 'iteration4', template: 'legacy', script: 'iteration4/simulate.mjs',
  request: 'J430', power: 'seriesB-power.json', rule: 'v2', baseline: '3', product: [...THIRD, 'learner-v2', 'catalogue-pool'], world: WORLD_3, changed: ['catalogue-pool'],
  reality: { judged: 'A-resp', null: 'asIs' },
}
