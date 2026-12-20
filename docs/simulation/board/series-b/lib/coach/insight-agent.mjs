import { countBy } from '../read.mjs'
// Iteration 3rd (J418, change e): an Insight agent owns insights (card, hold, plan, reminder), scored.
export default {
  id: 'insight-agent', title: 'Insight agent: decides when an insight is shown, held or acted on', since: '3rd', request: 'J418',
  coachKind: 'mode', mode: 'agent',
  fired: (ps) => countBy(ps, (c) => (Array.isArray(c.agent) ? c.agent.length : 0)), firedLabel: 'agent actions',
}
