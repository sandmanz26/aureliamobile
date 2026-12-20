import { THIRD, WORLD_3 } from './products.mjs'
// Iteration 3rd (J418): five changes at once (real exchanges, the app's cards, life events, once, the Insight agent).
export default {
  id: 'series-b-iteration-3', key: '3', n: 3, label: 'Iteration 3rd', folder: 'iteration3', template: 'legacy', script: 'iteration3/simulate.mjs',
  request: 'J418', power: 'seriesB-power.json', rule: 'v2', baseline: '2', product: [...THIRD, 'learner-v1'], world: WORLD_3, changed: ['check-in-formats', 'reply-variety', 'insight-once', 'insight-agent'],
  reality: { judged: 'asIs' },
}
