import { logOf } from '../read.mjs'
// Iteration 3rd (J418, change b): AI replies like the app's chat (plan card, weekly data card, ranking bars, titled cards).
export default {
  id: 'reply-variety', title: 'Replies like the app’s chat: plan, weekly data, ranking and insight cards', since: '3rd', request: 'J418',
  coachKind: 'mode', mode: 'variety',
  fired: (ps) => logOf(ps).filter(({ e }) => e.card).length, firedLabel: 'cards in replies',
}
