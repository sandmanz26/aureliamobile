// The fifth need, foggy head (SF-MEN-04), as READY pieces (J452; the before-9th list, M11). NOT in any run, no engine
// reads it: a persona with biography, voice bank, Big Five / MBTI / AI profile on J448's scales, data sources, a plan of
// three stages with named practices from the graph's reviewed edges, check-in chips and the coach's own first lines.
// `node lib/world/ready/fog-check.mjs` gates every line (persona voice rules, the coach's tone, the J452 checks N56/N57)
// before any run may use it; the phrasebook review happens in the 9th's words step (run.mjs `words`).
export const NEED = { id: 'fog', flip: 'SF-MEN-04', label: 'Foggy head → clear head', severities: ['mild', 'moderate', 'severe'] }

export const PERSONA = {
  id: 'noor', name: 'Noor', age: 38, job: 'project manager, one child (6)',
  badState: { need: 'fog', severity: 'moderate', trigger: 'afternoon-overload', triggerLabel: 'Foggy after lunch on meeting-heavy days', why: 'Most weekdays her head goes foggy by mid-afternoon after broken sleep and back-to-back meetings: real, not extreme, and worst on long days.' },
  traits: ['Busy calendar', 'Apple Watch connected', 'Wants it short and practical'],
  routine: { wake: 6 * 60 + 15, bed: 23 * 60, chat: 13 * 60 + 40, play: 14 * 60 + 15, reminder: 14 * 60, busy: { from: 9 * 60, to: 12 * 60 + 30, label: 'morning meetings' } },
  sources: ['apple-health', 'google-calendar'],
  sourcesWhy: 'A watch for sleep and steps, the work calendar for meeting-heavy days; nothing about her child or her home.',
  // J448 scales (Big Five 0–100, MBTI as a lens, AI profile 0–1); consistent with the voice below.
  psych: {
    mbti: 'ESTJ', why: 'Organised, direct, time-boxed; types in short practical sentences and wants the next step, not the reasons.',
    bigFive: { O: 45, C: 75, E: 55, A: 55, N: 50 },
    ai: { trust: 0.5, disclosure: 0.4, longWords: 25, repetition: 0.35, triggers: ['long explanations', 'being told to rest when she cannot'], writesFirst: 0.1, note: 'Uses tools for a job; discloses little unless the reply is useful (task-oriented AI users, J448 research).' },
  },
  voice: {
    line: 'Short, practical, sentence case, no emoji',
    profile: { length: '2–10 words', case: 'sentence case', punctuation: 'full stops, the odd dash', emoji: 'none', formality: 'brisk, friendly', typical: 'meetings, lunch, head, coffee' },
    noteRate: 0.35,
    typed: {
      pos: ['Clearer after the walk.', 'Head fine today.', 'Got through the afternoon.', 'Fewer meetings, easier day.', 'Better after lunch outside.', 'Sharp enough today.'],
      neu: ['Usual afternoon.', 'Bit slow after lunch.', 'Busy, nothing new.', 'Coffee and push on.', 'Normal day.', 'Middling.'],
      neg: ['Total fog by three.', 'Back to back all day.', 'Head like cotton wool.', 'Couldn’t think straight.', 'Slept badly, foggy all day.', 'Too many meetings.'],
    },
    // A check-in note answers "how do you feel now", never yes or no (N57).
    note: { pos: ['Clearer.', 'Bit sharper.', 'Less foggy.', 'Lighter head.', 'Easier.'], neu: ['Same.', 'Much the same.', 'Can’t say yet.', 'So-so.', 'Not sure.'], neg: ['Still foggy.', 'Heavy head.', 'Worse.', 'Still slow.', 'Tired.'] },
  },
}

/** The plan: three stages, each with three or more named practices (reviewed need → practice edges in graph/). */
export const PLAN = {
  key: 'fog|moderate|afternoon-overload', goal: 'fog', flip: 'SF-MEN-04', title: 'Foggy head → clear head', severity: 'moderate',
  planChapters: 20, flipChapter: 20, planStages: { mood: 3, habit: 9, skill: 20 },
  leads: {
    mood: ['WS-H2', 'WS-SK1', 'WS-TQ008'],
    habit: ['WS-TQ068', 'WS-F8', 'WS-M3'],
    skill: ['WS-SK4', 'WS-S1', 'WS-S8', 'WS-F12'],
  },
}

/** Plain names still to add to PLAIN_NAME for this need (read here, entered into the phrasebook at the 9th's words step). */
export const NEW_PLAIN_NAMES = { 'WS-M3': 'One thing at a time', 'WS-S8': 'Thinking clearly', 'WS-TQ008': 'A slow body scan' }

/** Check-in chips: the same before/now faces as every need, and two fog questions whose chips answer them (N7). */
export const CHIPS = {
  'fog-when': { q: [{ t: 'When does your head feel foggiest: the morning, after lunch, or late afternoon?', tone: 'any' }, { t: 'Foggiest when: morning, after lunch, or late afternoon?', tone: 'short' }], chips: ['Morning', 'After lunch', 'Late afternoon'] },
  'fog-clears': { q: [{ t: 'What clears your head a little, if anything: a walk, water, or a short break?', tone: 'any' }, { t: 'What clears your head most, if anything?', tone: 'short' }], chips: ['A walk', 'Water', 'A short break', 'Nothing yet'] },
}

/** The coach's first lines for her (C7: her day is the afternoon; no evening or sleep words). */
export const COACH = {
  firstQ: 'If you want to say: what does a foggy afternoon look like?',
  reminders: ['A few minutes after lunch, if it suits.', 'Between meetings, if there’s a gap.', 'Something short this afternoon, only if you want.', 'Whenever the afternoon allows.', 'No pressure today.', 'A quick one before the next call, if you like.'],
  ack: { pos: ['Clearer today, good.', 'A sharper afternoon, nice.'], neu: ['A usual afternoon, then.', 'Same as usual, then.'], neg: ['A foggy one, then. Sorry it didn’t lift.', 'Still foggy, then. Go easy on the rest of the day.'] },
}
