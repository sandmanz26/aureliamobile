import { THIRD, WORLD_3 } from './products.mjs'
// Iteration 5th (J431): a way back after missed days. Legacy template.
export default {
  id: 'series-b-iteration-5', key: '5', n: 5, label: 'Iteration 5th', folder: 'iteration5', template: 'legacy', script: 'iteration5/simulate.mjs',
  request: 'J431', power: 'seriesB-power5.json', rule: 'v2', baseline: '3', product: [...THIRD, 'way-back', 'learner-v2'], world: WORLD_3, changed: ['way-back'],
  reality: { judged: 'asIs' },
}
