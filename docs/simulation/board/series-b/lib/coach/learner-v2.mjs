import { countBy, chose } from '../read.mjs'
// J430: learner L-v2 (personLearner.ts), the same in both arms of every iteration from the 4th's re-run to 5th·2.
export default {
  id: 'learner-v2', title: 'Learner L-v2: per person and shared estimate, Thompson draw, stays two chapters', since: '4th (re-run, J430)', request: 'J430',
  coachKind: 'learner', learner: 'L-v2', what: 'src/admin/data/simulation/personLearner.ts',
  record: { id: 'L-v2', file: 'src/admin/data/simulation/personLearner.ts', preregistered: 'docs/simulation/board/series-b/prereg/J430.json' },
  fired: (ps) => countBy(ps, (c) => (chose(c) ? 1 : 0)), firedLabel: 'choices among 2+ practices', seedField: 'choices',
}
