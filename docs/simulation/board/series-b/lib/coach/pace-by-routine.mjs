import { countBy } from '../read.mjs'
// 5th, attempt 2 (J438): a reminder never lands in the person's busy window (A-pace undoes the clash term for Siti).
export default {
  id: 'pace-by-routine', title: 'Pace by routine: no reminder inside the person’s busy window', since: '5th·2', request: 'J438', assumption: 'A-pace',
  coachKind: 'hook', hook: { group: 'chat-engine', options: { pace: true } },
  fired: (ps) => countBy(ps, (c) => c.paced ?? 0), firedLabel: 'reminders moved',
  /** The part that can move an outcome: a retry day whose play chance the moved reminder lifted (A-pace). */
  acted: (ps) => countBy(ps, (c) => c.play.attempts.filter((x) => x.paced).length), actedLabel: 'retry days lifted (A-pace)', actedSeedField: 'pacedDays',
}
