// Iteration 3rd (J418): how people really answer in a chat, on top of ../iteration1/voices.mjs (the standing persona
// voice rule, J411 / U305, and answers that fit the question, J413 / U307). The product owner: "the answers must be
// more real, between the user and the AI; I am not sure people would answer like that."
//
// Content only, with NEW roll keys, so no play or answer roll moves (whether someone answers is still the existing
// rule: talk for typed, tap for chips and check-ins). What changes is HOW the answer reads:
//   deflect  a real non-answer: "idk", "pass", "can I skip this one?"                         (rate per person)
//   aside    answering a different thing: what is going on in their life instead of the question  (only on event days)
//   typo     a rare slip of the thumb (two letters swapped), only for people who type fast and loose
//   late     the reply comes in later (minutes), as real replies do; shown in the phone's time line
// and, on an event day, an unprompted message ("kid has a fever, not tonight") before the chapter.
// Checked by src/admin/data/simulation/iteration3.test.ts (same lint as personaVoice.test.ts: length, no digits, no
// jargon, no thanks or praise, no AKP names, no shared sentences between people).

/** Rates per person (assumptions, set before the first run; content only). */
export const STYLE = {
  maya: { deflect: 0.16, aside: 0.3, typo: 0.08, late: 0.35 },
  tomas: { deflect: 0.12, aside: 0.25, typo: 0, late: 0.2 },
  siti: { deflect: 0.12, aside: 0.4, typo: 0.06, late: 0.5 },
  ken: { deflect: 0.06, aside: 0.35, typo: 0, late: 0.3 },
  lina: { deflect: 0.2, aside: 0.3, typo: 0.06, late: 0.55 },
  arjun: { deflect: 0.08, aside: 0.2, typo: 0, late: 0.15 },
  sofia: { deflect: 0.22, aside: 0.2, typo: 0, late: 0.3 },
  budi: { deflect: 0.15, aside: 0.35, typo: 0.12, late: 0.1 },
  grace: { deflect: 0.2, aside: 0.3, typo: 0, late: 0.45 },
  hana: { deflect: 0.08, aside: 0.35, typo: 0.05, late: 0.25 },
}

/** Non-answers, in each person's own voice. */
export const DEFLECT = {
  maya: ['idk', 'dunno tbh', 'not sure', 'cant say rn'],
  tomas: ['Pass.', 'No idea.', 'Ask me later.', 'Not now.'],
  siti: ['dont know', 'no idea sorry', 'not now ok', 'not sure tbh'],
  ken: ['I am not sure what to say.', 'Let me think about that.', 'I could not tell you.', 'Hard to put into words.'],
  lina: ['dunno', 'no idea', 'pass', 'later'],
  arjun: ['Not sure.', 'No data on that.', 'Hard to say.', 'Unclear.'],
  sofia: ['skip', 'pass', 'dunno', 'not now'],
  budi: ['idk lol', 'no clue', 'next q', 'meh dunno'],
  grace: ['Don’t know.', 'Not sure.', 'Can’t say.', 'No idea.'],
  hana: ['Hmm I don’t know', 'Not sure tbh :/', 'Can I skip this one?', 'No idea honestly'],
}

/** Answering a different thing: what is going on instead (only on days an event of that type is on). */
export const ASIDE = {
  maya: { deadline: ['launch is friday, cant think', 'deadline brain sorry'], travel: ['hotel bed is weird', 'on a train rn'], 'bad-news': ['review went badly', 'not my week'] },
  tomas: { deadline: ['Quarter end. Busy.', 'Closing the books.'], travel: ['At the airport.', 'Hotel. Long day.'] },
  siti: { 'sick-kid': ['little one has a fever', 'up all night with her'], deadline: ['tax stuff at work', 'office till late'] },
  ken: { good: ['My daughter is here this week.', 'We went to the coast today.'], 'bad-news': ['It would have been our anniversary.', 'A hard day, the date.'] },
  lina: { 'shift-change': ['rota changed again', 'nights now apparently'], sick: ['got a cold', 'sick, home'] },
  arjun: { travel: ['Different time zone, awake at odd hours.', 'Conference all day.'], deadline: ['On call, pager went off.', 'Incident at work.'] },
  sofia: { deadline: ['reports due', 'marking all night'], sick: ['got the cold', 'voice gone'] },
  budi: { deadline: ['deck due tmrw', 'investors breathing down my neck'], travel: ['airport wifi lol', 'jetlagged'], 'bad-news': ['deal fell through', 'bad day, lost the lead'] },
  grace: { sick: ['I have the flu.', 'In bed most of the day.'], good: ['My sister is staying.', 'Had company today.'] },
  hana: { deadline: ['Exams this week, so stressed', 'Studying all night'], 'bad-news': ['Bad news from home today', 'Grandma is unwell'], good: ['Going to a party tonight!', 'Classmates invited me out'] },
}

/** An unprompted message before the chapter, on the first day of an event (if the roll says they mention it). */
export const EVENT_MSG = {
  maya: { deadline: ['launch week, everything is on fire', 'gonna be a late one all week'], travel: ['away for work till thursday', 'in a hotel the next few nights'], 'bad-news': ['rough day, review went badly', 'not in the mood today'] },
  tomas: { deadline: ['Quarter end this week.', 'Busy week. Closing.'], travel: ['Away for a client.', 'Out of town till Friday.'] },
  siti: { 'sick-kid': ['kid has a fever, not tonight', 'little one is sick, sorry'], deadline: ['taxes at work, crazy week', 'working late all week'] },
  ken: { good: ['My daughter arrives today.', 'Family visiting this week.'], 'bad-news': ['Today is a difficult date for me.', 'Not a good day, I am afraid.'] },
  lina: { 'shift-change': ['on nights from today', 'rota flipped, nights again'], sick: ['off sick', 'got a cold, in bed'] },
  arjun: { travel: ['Flying out today, back next week.', 'On the road, different time zone.'], deadline: ['On call this week.', 'Pager week, sleep will be patchy.'] },
  sofia: { deadline: ['report week', 'busy, reports'], sick: ['sick today', 'home with a cold'] },
  budi: { deadline: ['crunch week, investor deadline', 'gonna be slammed till friday'], travel: ['flying to the pitch tmrw', 'on the road for pitches'], 'bad-news': ['deal just died', 'bad news on the round'] },
  grace: { sick: ['I’ve got the flu.', 'Not well, staying in bed.'], good: ['My sister’s coming to stay.', 'Visitor this weekend.'] },
  hana: { deadline: ['Exams start tomorrow :(', 'Exam week, wish me luck'], 'bad-news': ['Got some bad news from home', 'Really not okay today'], good: ['Got invited to a party!', 'Going out with classmates tonight :)'] },
}

/** Swap two neighbouring letters once, at a seeded place (a slip of the thumb), never in the first letter. */
export function typo(line, r) {
  const idx = []
  for (let i = 1; i < line.length - 1; i++) if (/[a-z]/i.test(line[i]) && /[a-z]/i.test(line[i + 1])) idx.push(i)
  if (!idx.length) return line
  const i = idx[Math.floor(r * idx.length) % idx.length]
  return line.slice(0, i) + line[i + 1] + line[i] + line.slice(i + 2)
}

/* ---------- the check-in, asked in varied ways (the product side of the change) ----------
 * The coach no longer ends every check-in with "Mood 0–10, before and after". It rotates formats like a real coach:
 * a face scale, a word, and only now and then a number. Every format is a tap (the person's tap rule decides whether
 * they answer). The brain reads a face or a word as a band of the 0–10 scale (READING), so what it learns is coarser
 * than a number: an honest cost of a lighter check-in. */
export const FORMATS = ['face', 'word', 'face', 'word', 'number']
export const FACES = ['😣', '😕', '😐', '🙂', '😄']
export const WORDS = ['rough', 'low', 'ok', 'good', 'great']
/** 0–10 to one of five bands, and the value the brain records for a band (its top: 0–2 reads 2, so very low stays very low). */
export const bandOf = (v) => (v <= 2 ? 0 : v <= 4 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4)
export const READING = [2, 4, 6, 8, 10]
export const ASK = {
  face: 'Tap a face for before and now.',
  word: 'One word for before and now?',
  number: 'Quick number, 0 to 10: before and now?',
}
