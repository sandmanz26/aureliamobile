// Iteration 3rd (J418): real-world life events per persona, the business owner's idea (A165).
// ASSUMPTION A-life, set on 18 Dec 2026 BEFORE Iteration 3rd was first run, hidden from the brain, never tuned after
// looking. Every event, its length and its effect are ours, read from each persona's written story
// (../../v4/personas.mjs). Where an event falls is seeded (roll `life|<person>|<i>`), so it moves with the seed.
// The effects apply to the control (Iteration 2nd) and to Iteration 3rd alike: life happens to both; only what the
// product does about it differs.
//   play   added to the chance of playing a chapter offered on an event day
//   mood   added to the mood before a chapter on an event day (0–10 scale, before the brain reads it)
//   talk   the chance of answering a typed question is multiplied by this on an event day
//   cal    the event shows in a connected calendar (the brain can see it without being told)
export const EFFECT = {
  deadline: { play: -0.08, mood: -1, talk: 0.7, cal: true, label: 'Deadline week' },
  travel: { play: -0.12, mood: 0, talk: 0.8, cal: true, label: 'Travel' },
  'sick-kid': { play: -0.15, mood: -1, talk: 0.6, cal: false, label: 'Sick child' },
  sick: { play: -0.15, mood: -1, talk: 0.6, cal: false, label: 'Ill' },
  'shift-change': { play: -0.1, mood: -1, talk: 0.8, cal: false, label: 'Shift change' },
  'bad-news': { play: -0.05, mood: -2, talk: 0.8, cal: false, label: 'Bad news' },
  good: { play: 0.03, mood: 1, talk: 1, cal: false, label: 'A good day' },
}

/** Each persona's events: type, what it is in their life, and how many days it lasts. */
export const EVENTS = {
  maya: [{ type: 'deadline', what: 'Launch week at work', len: 5 }, { type: 'travel', what: 'Work trip, two nights away', len: 3 }, { type: 'bad-news', what: 'A hard design review', len: 2 }],
  tomas: [{ type: 'deadline', what: 'Quarter-end close', len: 5 }, { type: 'travel', what: 'Client visit out of town', len: 3 }],
  siti: [{ type: 'sick-kid', what: 'Youngest down with a fever', len: 4 }, { type: 'deadline', what: 'Tax returns due at work', len: 5 }],
  ken: [{ type: 'good', what: 'His daughter visits', len: 3 }, { type: 'bad-news', what: 'A hard date: their wedding anniversary', len: 2 }],
  lina: [{ type: 'shift-change', what: 'Rota changed at short notice', len: 5 }, { type: 'sick', what: 'Caught a cold from the ward', len: 3 }],
  arjun: [{ type: 'travel', what: 'Conference abroad, time difference', len: 4 }, { type: 'deadline', what: 'On-call week', len: 5 }],
  sofia: [{ type: 'deadline', what: 'Report cards due', len: 5 }, { type: 'sick', what: 'A cold going round school', len: 3 }],
  budi: [{ type: 'deadline', what: 'Investor deadline', len: 5 }, { type: 'travel', what: 'Pitch trip', len: 3 }, { type: 'bad-news', what: 'A deal fell through', len: 2 }],
  grace: [{ type: 'sick', what: 'Flu', len: 4 }, { type: 'good', what: 'Her sister comes to stay', len: 2 }],
  hana: [{ type: 'deadline', what: 'Exam week', len: 5 }, { type: 'bad-news', what: 'Hard news from home', len: 2 }, { type: 'good', what: 'A classmate’s birthday party', len: 1 }],
}

/** Earliest and latest start day (journey days; most plans run 1–40 days). */
export const START_FROM = 3
export const START_SPAN = 35
/** The chance a person mentions an event without being asked: their talk rate + 0.3, at most 0.9 (assumption). */
export const TELL_EXTRA = 0.3
export const TELL_MAX = 0.9

/** The events of one person under one seed, placed by `roll` (the engine's seeded roll). */
export function lifeOf(personId, roll) {
  return (EVENTS[personId] ?? []).map((e, i) => {
    const from = START_FROM + Math.floor(roll(`life|${personId}|${i}`) * START_SPAN)
    return { ...e, i, from, to: from + e.len - 1, ...EFFECT[e.type] }
  })
}

/** The events active on a journey day. */
export const activeOn = (events, day) => events.filter((e) => day >= e.from && day <= e.to)
