import { countBy } from '../read.mjs'
// 5th, attempt 2 (J438): the plan never offers two chapters on one day.
export default {
  id: 'one-a-day', title: 'One chapter a day', since: '5th·2', request: 'J438', assumption: 'A-day',
  coachKind: 'hook', hook: { group: 'chat-engine', options: { oneADay: true } },
  fired: (ps) => countBy(ps, (c) => (c.oneADay ? 1 : 0)), firedLabel: 'chapters moved to the next day', seedField: 'movedDays',
}
