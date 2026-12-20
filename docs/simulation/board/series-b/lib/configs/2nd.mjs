import { SECOND } from './products.mjs'
// Iteration 2nd (J416): an insight on a card after the chapter it fires in. Legacy template (its own generator).
export default {
  id: 'series-b-iteration-2', key: '2', n: 2, label: 'Iteration 2nd', folder: 'iteration2', template: 'legacy', script: 'iteration2/simulate.mjs',
  request: 'J416', power: 'seriesB-power.json', rule: 'v2', baseline: '1', product: [...SECOND, 'learner-v1'], world: ['personas', 'needs', 'data-sources'], changed: ['insight-card'],
  reality: { judged: 'asIs', other: 'A-card' },
}
