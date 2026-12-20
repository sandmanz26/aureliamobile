import { countBy, chose } from '../read.mjs'
// Iteration 7th, attempt 1 (J439): keep what works (L-v2's estimate, highest mean plus a small optimism bonus).
export default {
  id: 'learner-v3', title: 'Learner L-v3: keeps the practice doing best for the person', since: '7th', request: 'J439',
  coachKind: 'learner', learner: 'L-v3', what: 'src/admin/data/simulation/personLearner3.ts',
  record: { id: 'L-v3', file: 'src/admin/data/simulation/personLearner3.ts', preregistered: 'docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.json', optimism: 'PL3.OPTIMISM' },
  fired: (ps) => countBy(ps, (c) => (chose(c) ? 1 : 0)), firedLabel: 'choices among 2+ practices', seedField: 'choices',
}
