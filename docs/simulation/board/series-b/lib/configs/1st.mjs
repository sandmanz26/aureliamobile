import { ENGINE_ON } from './products.mjs'
// Iteration 1st (J406): the baseline, data sources as the new input. Its own generator (legacy template).
export default {
  id: 'series-b-iteration-1', key: '1', n: 1, label: 'Iteration 1st', folder: 'iteration1', template: 'legacy', script: 'iteration1/simulate.mjs',
  request: 'J406', rule: 'none', baseline: null, product: [...ENGINE_ON, 'learner-v1'], world: ['personas', 'needs', 'data-sources'], changed: [],
  reality: { judged: 'asIs' },
}
