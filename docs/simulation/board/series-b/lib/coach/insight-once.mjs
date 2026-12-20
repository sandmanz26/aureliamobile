import { countBy } from '../read.mjs'
// Iteration 3rd (J418, change d): an insight once, again only when it changes.
export default {
  id: 'insight-once', title: 'An insight said once, again only when it changes', since: '3rd', request: 'J418',
  coachKind: 'mode', mode: 'once',
  fired: (ps) => countBy(ps, (c) => (c.data?.decisions ?? []).filter((d) => d.type === 'insight' && !d.shown).length), firedLabel: 'repeat insights held back',
}
