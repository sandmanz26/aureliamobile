import { countBy, chose } from '../read.mjs'
// Iterations 1st to 4th's learner (Beta weights, Thompson draws; registry L-v1).
export default {
  id: 'learner-v1', title: 'Learner L-v1: Beta weight per practice, Thompson draw', since: '1st (variant)', request: 'J414',
  coachKind: 'learner', learner: 'L-v1', what: 'src/brain/akpWeights.ts, learningLoop.ts',
  fired: (ps) => countBy(ps, (c) => (chose(c) ? 1 : 0)), firedLabel: 'choices among 2+ practices', seedField: 'choices',
}
