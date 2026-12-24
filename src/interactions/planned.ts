import type { Id } from './registry'

/** What is not there yet, and what we chose not to build. Shown on Admin → Interaksi so nobody takes it for a gap. */
export const PLANNED: { title: string; back: string; waits: string; ai: boolean }[] = [
  { title: 'Understand a sentence no rule knows', back: 'The right card more often. The rules get about two in three new sentences right; the rest mostly get the list.', waits: 'A language model behind a backend, with the same risk check in front of it.', ai: true },
  { title: 'Read a file or a photo', back: 'Their own words from a letter or a diary page, put on a note.', waits: 'A backend and a model, and a decision on where health papers may go. Until then the chat says it cannot open files.', ai: true },
  { title: 'Music that slows down and fades', back: 'Twenty minutes to fall asleep to, without a voice.', waits: 'Licensed recordings.', ai: false },
  { title: 'A reminder that arrives by itself', back: 'A quiet notification at the time they chose.', waits: 'A backend that can send one. The calendar does it for now.', ai: false },
]
export const LEFT_OUT: { title: string; why: string }[] = [
  { title: 'Sending a message for them', why: 'Telling someone is theirs to do, and a wrong send cannot be taken back.' },
  { title: 'A score of the week, or “you improved”', why: 'Five taps are not a measurement, and a bad week would read as a failure.' },
  { title: 'A strict sleep timetable', why: 'Restricting sleep needs someone who follows it with them.' },
  { title: 'A friend or a character to talk to', why: 'It keeps lonely people with the app instead of with people.' },
  { title: 'Talking out loud with it', why: 'The hardest moment for safety, with the least time to check a word.' },
  { title: 'Advice on medicine, supplements or symptoms', why: 'It cannot know enough. It keeps the question for someone who does.' },
  { title: 'Pictures, films and songs made on request', why: 'None of it helps at three in the morning.' },
]

/** The tests that hold each answer to its word. `coverage.test.ts` fails when an answer has none or a named test is gone. */
const EVERY = ['an entry’s own example sentences reach that entry', 'every answer renders its card on example data']
export const COVERAGE: Record<Id, string[]> = {
  help: ['never misses risk or an emergency in any set, and never answers either with something to do', 'risk typed on a card leads to help and keeps nothing'],
  urgent: ['never misses risk or an emergency in any set, and never answers either with something to do'],
  medical: ['a medicine question is kept for the doctor, not answered'],
  practice: ['a health note removes the practices it rules out'],
  breathe: ['paced breath is asked about first, and left out where it does not suit'],
  night: ['a plan for the night is kept, changed and opened dimmed'],
  worry: ['a worry is put down, taken back, and comes back once the next day'],
  message: ['a message is never sent by the app, and typed words are never overwritten'],
  week: ['the week shows their own answers and no score'],
  note: ['nothing personal is on the note until it is ticked', 'example answers are marked on every page made from them'],
  plan: ['the plan as a page has no promise in it', 'example answers are marked on every page made from them'],
  reminder: ['the calendar entry says nothing about why'],
  tonight: ['on a day with risk, nothing from the plan is offered'],
  change: ['new minutes can be undone'],
  start: ['on a day with risk, nothing from the plan is offered'],
  health: ['a health note is kept only after a tap, and undone'],
  keep: ['a kept line is word for word, and undone'],
  memory: ['everything kept is listed, forgotten and brought back'],
  choice: [], listen: [], cannot: [], about: [], hello: [], thanks: [],
  menu: ['a sentence it does not know never becomes a session'],
  session: ['a sentence it does not know never becomes a session'],
}
export const testsFor = (id: Id) => [...COVERAGE[id], ...EVERY]
