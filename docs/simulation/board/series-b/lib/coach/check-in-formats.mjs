import { logOf } from '../read.mjs'
// Iteration 3rd (J418, change a): the check-in rotates formats (a face, a word, now and then a number).
export default {
  id: 'check-in-formats', title: 'Check-in in rotating formats: a face, a word, now and then a number', since: '3rd', request: 'J418',
  coachKind: 'mode', mode: 'formats',
  fired: (ps) => logOf(ps).filter(({ e }) => e.checkin && e.format && e.format !== 'number').length, firedLabel: 'face or word check-ins',
}
