import { countBy, chose } from '../read.mjs'
// Iteration 8th, attempt 1 (J440): start each person from what earlier people with the same needs taught the coach.
export default {
  id: 'population-prior', title: 'Population prior: start from what earlier people with the same needs taught it', since: '8th', request: 'J440', assumption: 'A-cohort',
  coachKind: 'prior', options: { cohorts: 3 }, what: 'iteration8/attempts.mjs warmed()',
  fired: (ps) => countBy(ps, (c) => (chose(c) ? 1 : 0)), firedLabel: 'choices made with the prior', seedField: 'choices',
}
