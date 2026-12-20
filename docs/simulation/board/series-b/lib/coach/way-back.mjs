import { countBy } from '../read.mjs'
// Iteration 5th (J431): after two missed days, a shorter way back on the third.
export default {
  id: 'way-back', title: 'A shorter way back after two missed days', since: '5th', request: 'J431',
  coachKind: 'hook', hook: { group: 'wayback', options: { wayback: true } },
  fired: (ps) => countBy(ps, (c) => (c.wayBack ? 1 : 0)), firedLabel: 'way backs offered', seedField: 'wayBacks',
}
