import { logOf } from '../read.mjs'
// J408 (the business owner's meaning of the chat's + sheet, A144): the person picks what goes into the next build.
export default {
  id: 'change-sheet', title: 'Change sheet: the person picks what goes into the next chapter', since: '1st', request: 'J408', aRow: 'A144',
  coachKind: 'engine', what: 'LogEntry.sheet on every change action',
  fired: (ps) => logOf(ps).filter(({ e }) => e.sheet).length, firedLabel: 'change sheets shown',
}
