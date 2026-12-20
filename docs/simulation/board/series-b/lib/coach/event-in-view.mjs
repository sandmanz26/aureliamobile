import { logOf } from '../read.mjs'
// Iteration 6th (J432): a life event the person told the coach stays in view while it is on.
export default {
  id: 'event-in-view', title: 'A told life event kept in view while it is on', since: '6th', request: 'J432',
  coachKind: 'hook', hook: { group: 'lifeview', options: { lifeView: true } },
  fired: (ps) => logOf(ps).filter(({ e }) => e.lifeView || e.id === 'LV-ask').length, firedLabel: 'event lines and end questions', seedField: 'keptChapters',
}
