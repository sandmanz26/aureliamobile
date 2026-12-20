import { countBy } from '../read.mjs'
// Iteration 2nd (J416): every new insight on an insight card after the chapter it fires in.
export default {
  id: 'insight-card', title: 'Insight on a card after the chapter it fires in', since: '2nd', request: 'J416',
  coachKind: 'mode', mode: 'every', assumption: 'A-card',
  fired: (ps) => countBy(ps, (c) => (c.data?.decisions ?? []).filter((d) => d.type === 'insight' && d.shown).length), firedLabel: 'insight cards shown', seedField: 'insightsSeen',
}
