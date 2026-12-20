// The coach's words under MODE.natural (J429, rules C1–C12 of .claude/skills/natural-conversation/reference/research.md
// §5). The composer (./compose.mjs, J423) still decides the SHAPE of every turn: how many bubbles, which question, the
// one consent, what waits. This file decides the WORDS: a coach who listens, remembers, fits the person and the hour,
// and never says a practice's catalogue name. Words only: no roll is read here except through `pick`, which spreads
// lines across people and within a person, deterministically.
//
// The banks are ours, written before the regeneration (pre-registered in docs/requests/J429-simulator-natural-conversation.md): calm, plain, no
// exclamation marks, no therapy-speak, no diagnosis words, no claims of the coach's own feelings, no outcome promises.

import { META } from './reflect.mjs'

export const PEOPLE = ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana']
const pIdx = (id) => Math.max(0, PEOPLE.indexOf(id))

/** C7: each person's register. `max` = words per bubble the gate holds the median to; `tone`: short, plain or warm. */
export const REGISTER = {
  sofia: { max: 10, tone: 'short' }, lina: { max: 12, tone: 'short' }, siti: { max: 12, tone: 'short' },
  tomas: { max: 14, tone: 'short' }, budi: { max: 14, tone: 'short' }, grace: { max: 14, tone: 'short' },
  arjun: { max: 18, tone: 'plain' }, maya: { max: 16, tone: 'plain' }, hana: { max: 20, tone: 'warm' }, ken: { max: 24, tone: 'warm' },
}
const wordsN = (t) => (t ?? '').trim().split(/\s+/).filter(Boolean).length
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/**
 * C3: a line for this person from a shared bank: each line is offered to 4 of the 10 people only (a fixed slice), the
 * person's own least-used line first, lines that fit their register before the rest. `bank` items are strings or
 * { t, tone } (tone short / warm / any). Deterministic.
 */
export function pick(bank, id, used, salt = 0, fill = (x) => x) {
  const p = pIdx(id)
  const tone = REGISTER[id]?.tone ?? 'plain'
  const items = bank.map((x, i) => ({ i, t: typeof x === 'string' ? x : x.t, tone: typeof x === 'string' ? 'any' : x.tone ?? 'any' }))
  const slice = bank.length >= 10 ? items.filter((x) => (x.i * 7 + p * 3) % 10 < 4) : items
  const fits = (x) => x.tone === 'any' || x.tone === tone || (tone === 'plain' && x.tone === 'short')
  const pool = slice.filter(fits).length ? slice.filter(fits) : slice
  const key = bank
  const seen = used.get(key) ?? new Map()
  used.set(key, seen)
  let best = null, bn = Infinity
  for (let k = 0; k < pool.length; k++) {
    const x = pool[(k + salt) % pool.length]
    // Least used first; on a tie, a line written for this person's register before a general one.
    // A line this person has had three times already waits while there are others (the gate's reuse cap).
    const c0 = seen.get(x.i) ?? 0
    const n = (c0 >= 3 ? 1000 : 0) + c0 * 2 + (x.tone === tone ? 0 : 1)
    if (n < bn) { best = x; bn = n }
  }
  bn = Math.floor((bn % 1000) / 2)
  seen.set(best.i, bn + 1)
  return fill(best.t)
}

/* ---------- time of day (C7): what a chapter is called, for evening people and the rest ---------- */
const NOUN = { sleep: 'wind-down', stress: 'reset', anxiety: 'breather', 'low-mood': 'session' }
/** Lina sleeps after night shifts; Tomás's reset is at his 16:00 desk break: neither hears "tonight" or "bed". */
export function daypartOf(id, playAt) {
  if (id === 'lina') return { when: 'after your shift', When: 'After your shift', poss: 'this morning’s', evening: false }
  if (playAt < 12 * 60) return { when: 'this morning', When: 'This morning', poss: 'this morning’s', evening: false }
  if (playAt < 17 * 60) return { when: 'this afternoon', When: 'This afternoon', poss: 'this afternoon’s', evening: false }
  return { when: 'tonight', When: 'Tonight', poss: 'tonight’s', evening: true }
}
/** How the chapter is referred to, and the label on its card ("Tonight · 3 min wind-down"). */
export function chapterRef(id, flip, minutes, playAt, kind) {
  const d = daypartOf(id, playAt)
  const noun = flip === 'sleep' && !d.evening ? 'rest' : NOUN[flip] ?? 'session'
  const ref = kind === 'deload' ? `${d.poss} lighter ${minutes}-minute one` : `${d.poss} ${minutes}-minute ${noun}`
  const label = `${d.When} · ${minutes} min ${kind === 'deload' ? `lighter ${noun}` : noun}`
  return { ...d, noun, minutes, ref, Ref: cap(ref), label, short: `${minutes} minutes` }
}

/* ---------- chapter 1 (C1, C2): the opener in the person's own words from onboarding, and the first question ---------- */
export const OPENER = {
  maya: 'Hi Maya. You said work follows you to bed and it’s often past one before you’re out. Here’s a plan for that.',
  tomas: 'Hi Tomás. Tense jaw by four and the inbox at five, you said. Here’s a plan for it.',
  siti: 'Hi Siti. The worry comes once the kids are down, and you’ve ten minutes at most. Here’s a short plan.',
  ken: 'Hello Ken. You told me the days have felt flat since your wife passed, and that you like the radio and long walks. Here’s a plan I made with that in mind.',
  lina: 'Hi Lina. Shifts all over the place, wiped but wired after nights. Here’s a plan.',
  arjun: 'Hi Arjun. About six hours, awake at three, and the ring’s score every morning, you said. Here’s a plan for that.',
  sofia: 'Hi Sofia. Few words, as asked. Your plan:',
  budi: 'Hi Budi. Restless, and you test everything, which is fair. Here’s the plan.',
  grace: 'Hi Grace. A gentle plan, for when starting is hard.',
  hana: 'Hi Hana. You said the evenings are the hardest since you moved. Here’s a plan for those.',
}
/** The first question, optional, in each person's terms; with the chapter offered either way (no answer needed). */
export const FIRST_Q = {
  maya: 'If you feel like saying: what does a bad night usually look like for you?',
  tomas: 'If you want to say: what does a bad afternoon look like?',
  siti: 'If you want: what does a worried night look like?',
  ken: 'If you feel like telling me, what is a hard day like for you these days?',
  lina: 'If you want: what’s the worst bit after nights?',
  arjun: 'If you’d like to say: what does a bad night look like, roughly?',
  sofia: 'If you want: a bad day, in a few words?',
  budi: 'If you want: what does a bad night look like for you?',
  grace: 'Only if you want: a hard day, in a few words?',
  hana: 'If you feel like sharing: what’s a lonely evening like for you?',
}
/** After the optional question, the chapter is there anyway (said in the same bubble when nothing is answered). */
export const EITHER_WAY = [
  { t: 'Either way, {ref} is there whenever suits.', tone: 'any' },
  { t: 'Either way, it’s ready.', tone: 'short' },
  { t: 'Either way, {ref} is ready when you are, no answer needed.', tone: 'warm' },
]

/* ---------- C5: every chip question phrased so each chip answers it (the gate keeps its own copy) ---------- */
export const CHIP_Q = {
  '006': [{ t: 'When things wind you up, is it more in your body or your thoughts?', tone: 'any' }, { t: 'Body or thoughts, where does it sit most?', tone: 'short' }, { t: 'When the day winds you up, does it sit more in your body or in your thoughts?', tone: 'warm' }],
  '016': [{ t: 'Where do you notice the bracing most?', tone: 'any' }, { t: 'Where does it sit in your body?', tone: 'short' }, { t: 'Where in your body do you notice the heaviness most?', tone: 'warm' }, { t: 'Where do you hold it most, would you say?', tone: 'any' }, { t: 'Where do you feel it?', tone: 'short' }],
  '021': [{ t: 'Is it more the clock or tomorrow’s worries that keep you up?', tone: 'any' }, { t: 'More the clock, or tomorrow?', tone: 'short' }, { t: 'What keeps you on more: watching the clock, or worries about tomorrow?', tone: 'warm' }],
  '021d': [{ t: 'Is it more the clock or tomorrow’s worries that keep you switched on?', tone: 'any' }, { t: 'More the clock, or tomorrow?', tone: 'short' }],
  '026': [{ t: 'What mostly keeps you wired before you sleep?', tone: 'any' }, { t: 'What wires you most before sleep?', tone: 'short' }],
  '036': [{ t: 'What could be your cue to wind down?', tone: 'any' }, { t: 'Which cue would you use?', tone: 'short' }, { t: 'What small thing could be your cue to wind down?', tone: 'warm' }],
  '041': [{ t: 'What eats into your {noun} most, if anything?', tone: 'any' }, { t: 'What eats into it most, if anything?', tone: 'short' }],
  '041d': [{ t: 'What eats into your {noun} most, if anything?', tone: 'any' }, { t: 'What eats into it most, if anything?', tone: 'short' }],
  '046': [{ t: 'Are you thinking about one rough {night}, or the bigger picture?', tone: 'any' }, { t: 'One rough {night}, or the bigger picture?', tone: 'short' }],
  '051': [{ t: 'When you wake at night, what usually happens first?', tone: 'any' }, { t: 'Woken at night, what happens first?', tone: 'short' }],
  '051o': [{ t: 'When it flares up, what usually happens first?', tone: 'any' }, { t: 'When it flares, what happens first?', tone: 'short' }],
  '056': [{ t: 'Which of these could shift a little in your day?', tone: 'any' }, { t: 'Which could shift a little?', tone: 'short' }],
  '061': [{ t: 'How is today: busy, normal or calm?', tone: 'any' }, { t: 'Today: busy, normal or calm?', tone: 'short' }],
  '066': [{ t: 'Which step feels easiest to keep?', tone: 'any' }, { t: 'Which is easiest to keep?', tone: 'short' }],
  '071': [{ t: 'What’s the earliest sign you’re winding up?', tone: 'any' }, { t: 'What do you notice first?', tone: 'short' }],
  '076': [{ t: 'How would you like it from here: fewer prompts, the same as now, or silence at the end?', tone: 'any' }, { t: 'Fewer prompts, same as now, or silence at the end?', tone: 'short' }],
  '081': [{ t: 'How are tomorrow’s worries these days?', tone: 'any' }, { t: 'How are tomorrow’s worries now?', tone: 'short' }, { t: 'How do you handle tomorrow’s worries these days?', tone: 'warm' }],
  '086': [{ t: 'After a {short}, what do you usually do now?', tone: 'any' }, { t: 'After a {short}, what do you do now?', tone: 'short' }],
  '091': [{ t: 'Where else do these skills help you?', tone: 'any' }, { t: 'Where else does it help?', tone: 'short' }],
  '100': [{ t: 'From here, keep a light version, or start a new goal?', tone: 'any' }, { t: 'A light version from here, or a new goal?', tone: 'short' }],
}
/** The typed questions, plainly. */
export const TYPED_Q = {
  '011': [{ t: 'What would you call the loudest thought, in a few words?', tone: 'any' }, { t: 'If the loudest thought had a name, what would it be?', tone: 'short' }, { t: 'If the loudest thought had a short label, what would it be?', tone: 'warm' }],
  '072': [{ t: 'What could your own reset cue be, in a word or two?', tone: 'any' }, { t: 'Your own cue, in a word or two?', tone: 'short' }, { t: 'What small thing could be your own reset cue, in a word or two?', tone: 'warm' }],
  '082': [{ t: 'Have you got a phrase of your own for it, something like “that’s for tomorrow”?', tone: 'any' }, { t: 'Your own phrase for it? Like “that’s for tomorrow”.', tone: 'short' }, { t: 'Some people keep a short phrase for it, something like “that’s for tomorrow”. Have you got one of your own?', tone: 'warm' }],
}
/** The data ask (the brain's "missing" rule), plainly. */
export const MISSING_Q = [
  { t: 'Nothing has synced for a few days. How have your nights been?', tone: 'any' }, { t: 'No readings lately. How are nights?', tone: 'short' },
  { t: 'Your readings have been quiet for a few days, which is fine. How have things been?', tone: 'warm' }, { t: 'No data for a few days. Sleeping alright?', tone: 'short' },
  { t: 'The readings stopped a few days ago. How have you been sleeping?', tone: 'any' },
]

/* ---------- framing lines (the playbook's, C6 / C7: only what follows from what was said, at the right hour) ---------- */
// {When} {when} {poss} come from daypartOf; [[sleep||other]] as in the playbook. Lines with evening words are skipped
// for people whose chapter is not in the evening.
export const FRAME = {
  '002': [{ t: '[[{When} isn’t about forcing sleep, just somewhere quiet to land.||{When} isn’t about fixing anything, just somewhere quiet to land.]]', tone: 'any' }, { t: 'Nothing to fix {when}.', tone: 'short' }, { t: 'No goal {when}, just a quiet few minutes.', tone: 'short' }, { t: '[[Sleep can come when it comes. This is just somewhere quiet to land.||Nothing needs fixing. This is just somewhere quiet to land.]]', tone: 'any' }, { t: '[[{When} isn’t about forcing sleep. It’s about giving yourself a quiet place to land.||{When} isn’t about fixing anything. It’s about giving yourself a quiet place to land.]]', tone: 'warm' }],
  // J435: a frame says what the chapter is like, never an order for the body sent hours before it plays
  // ("Let the mattress and pillow hold you" at 21:12 for a chapter played the next night read as a lecture).
  '007': [{ t: 'It’s mostly a slow out-breath. Nothing to get right.', tone: 'any' }, { t: 'Mostly slow breathing. Nothing to get right.', tone: 'short' }, { t: 'It’s mostly a slow out-breath, a brake for your body. Nothing to get right.', tone: 'warm' }],
  '012': [{ t: 'Anything still unsolved can wait for daytime.', tone: 'any' }, { t: 'Whatever’s unsolved can wait.', tone: 'short' }],
  '012d': [{ t: 'Anything still unsolved can wait for later.', tone: 'any' }, { t: 'Whatever’s unsolved can wait.', tone: 'short' }],
  '017': [{ t: '[[It’s mostly about letting the bed take your weight.||It’s mostly about letting the chair take your weight.]]', tone: 'any' }, { t: '[[Lying down is fine for this one.||Sitting is fine for this one.]]', tone: 'short' }],
  '017d': [{ t: 'It’s mostly about letting yourself be heavy for a few minutes.', tone: 'any' }, { t: 'Sitting or lying, either is fine.', tone: 'short' }],
  '022': [{ t: '[[Just resting counts, even if sleep takes a while.||Just resting counts, even if calm takes a while.]]', tone: 'any' }, { t: 'Resting counts too.', tone: 'short' }],
  '032': [{ t: 'This one is about keeping the calm you’ve found.', tone: 'any' }, { t: 'It’s about keeping what you’ve found.', tone: 'short' }],
  '037': [{ t: 'Small and repeatable beats perfect. The same cue most days is enough.', tone: 'any', needs: 'cue' }, { t: 'The same cue most days is enough.', tone: 'short', needs: 'cue' }, { t: 'Any small cue works, even switching a lamp off.', tone: 'any' }, { t: 'Any small, repeatable cue works.', tone: 'short' }],
  '047': [{ t: '[[One rough night doesn’t undo the trend. Your check-ins so far:||One rough day doesn’t undo the trend. Your check-ins so far:]]', tone: 'any' }],
  '052': [{ t: '[[If you wake, keeping it dim and quiet helps sleepiness come back.||If it flares, keeping things slow and quiet helps it pass.]]', tone: 'any' }, { t: '[[If you wake, keep it dim.||If it flares, go slow.]]', tone: 'short' }],
  '067': [{ t: 'Here’s how it’s gone so far:', tone: 'any' }, { t: 'How it’s gone so far:', tone: 'short' }],
  '077': [{ t: 'Your own pace now. The voice is there if you want it.', tone: 'any' }, { t: 'Your own pace from here.', tone: 'short' }, { t: 'Trust your own pace now. The voice is there if you want it, not to keep you in line.', tone: 'warm' }],
  '087': [{ t: '[[One off night is just one. No need to make up for it.||One off day is just one. No need to make up for it.]]', tone: 'any' }, { t: 'One off day is just one.', tone: 'short' }],
  '092': [{ t: '[[Good sleep is what a steady day leaves behind, not something you force.||Feeling better is what a steady day leaves behind, not something you force.]]', tone: 'any' }, { t: 'It comes from steady days, not force.', tone: 'short' }],
  '031': [{ t: 'Here’s how your check-ins have moved since the start.', tone: 'any' }, { t: 'Your check-ins since the start:', tone: 'short' }],
  '096': [{ t: 'You at the start and you now, from your own check-ins:', tone: 'any' }, { t: 'Start and now:', tone: 'short' }],
  'bigger': [{ t: 'Here’s the bigger picture, from your own check-ins:', tone: 'any' }],
}
/** The change sheet's line. */
export const CHANGE = {
  '027': [{ t: 'One small buffer to go with {poss} one. Pick one, or keep it as is:', tone: 'any' }, { t: 'Add something small, or keep it as is:', tone: 'short' }, { t: 'A small buffer could go with {poss} one. Choose one if you like, or leave it:', tone: 'any' }, { t: 'Something small to go with it, if you like. Any of these, or none:', tone: 'warm' }],
  '042': [{ t: 'One small boundary to protect it. Pick one, or keep it as is:', tone: 'any' }, { t: 'A small boundary, or keep it as is:', tone: 'short' }, { t: 'A small boundary could protect it. Take one, or leave things as they are:', tone: 'any' }, { t: 'If you’d like, one small boundary to keep it safe. Any of these, or none:', tone: 'warm' }],
  '057': [{ t: 'One gentle change to test over a few days. Pick one, or keep it as is:', tone: 'any' }, { t: 'One thing to test, or keep it as is:', tone: 'short' }, { t: 'Something gentle to try for a few days. Choose one, or leave it:', tone: 'any' }, { t: 'One gentle change to test over the next few days, if you like. Any of these, or none:', tone: 'warm' }],
  '062': [{ t: 'On a heavy day, a lighter version still counts. Pick one, or keep it as is:', tone: 'any' }, { t: 'A lighter version, or keep it as is:', tone: 'short' }, { t: 'A lighter version still counts on a day like this. Take one, or leave it:', tone: 'any' }],
  '062n': [{ t: 'A normal day, then. Keep it as it is, or pick one small change:', tone: 'any' }, { t: 'Keep it, or change one thing:', tone: 'short' }, { t: 'Then no need to change much. Choose one small thing, or leave it:', tone: 'any' }],
  '097': [{ t: 'These helped you most so far. Keep the one that fits from here:', tone: 'any' }, { t: 'Pick the one to keep from here:', tone: 'short' }, { t: 'These helped most so far. Which one would you keep?', tone: 'warm' }],
}
/** C5: "Nothing" eats into the wind-down. */
export const NOTHING = [{ t: 'Good, then let’s keep it that way.', tone: 'any' }, { t: 'Good. Keep it that way.', tone: 'short' }]

/* ---------- C9: the "next" line opens the next chapter as a preview, never a dawn monologue ---------- */
export const PREVIEW = {
  // J435: "This one …", never "Today …": the preview opens a chapter that may be played the next day.
  '005': ['Don’t worry if nothing’s shifted yet. It often comes slowly.', 'No need for anything to have shifted yet.'],
  '010': ['This one uses slow breathing on the busy thoughts.', 'This one turns the breathing on the thought loops.'],
  '015': ['This one is about letting your body settle.', 'This one moves from your head into your body.'],
  '020': ['[[This one is for restless nights, without watching the clock.||This one is for restless moments, without checking the time.]]', '[[This one is for restless nights, clock face down.||This one is for when you’re restless, without looking at the time.]]'],
  '025': ['This one comes a little earlier, to take the edge off before things wind you up.', 'This one moves the practice a little earlier.'],
  '030': ['One more like this and the first part is done.', 'This one rounds off the first part.'],
  '035': ['From here it’s about doing it most days.', 'This is where it becomes a habit, most days around the same time.'],
  '040': ['{cue} first, then this one.', 'Your cue, {cue}, starts this one.'],
  '040n': ['This one is about doing it around the same time most days.', 'This one is about a steady time, most days.'],
  '045': ['[[This one is about the morning after, and looking at it calmly.||This one is about looking back on the day, calmly.]]', '[[This one is for the morning after.||This one looks back on the day, calmly.]]'],
  '050': ['[[This one is about waking in the night, and not fighting it.||This one is about the moments it flares up, without fighting it.]]', '[[This one is for waking at night.||This one is for when it flares up.]]'],
  '055': ['This one is about small things in your day that help.', 'This one is about small anchors in the day.'],
  '060': ['This one is for the busy days.', 'This is a version for busy days.'],
  '065': ['This one is about making it part of your routine.', 'This one helps it settle into your routine.'],
  '070': ['From here, you lead more of it yourself.', 'This part is about doing it on your own.'],
  '075': ['This time you lead, and the voice follows.', 'You lead this one, and the voice follows.', 'You set the pace in this one, and the voice keeps up.', 'This one is yours to lead.'],
  '080': ['This one is about a phrase of your own to close the day.', 'This one is about drawing a line under your thoughts.', 'This one is about putting your thoughts down for the day.', 'This one is about a phrase that closes the day.'],
  '085': ['[[This one is about bouncing back after an off night.||This one is about bouncing back after an off day.]]', 'This one is for the day after a bad one.'],
  '090': ['This one takes it into the rest of your day.', 'This one carries it into the rest of the day.'],
  '095': ['This is the last one, and then your plan from here.', 'Last one, then what comes after.'],
}

/* ---------- the consent (one per chapter; a callback can ride in it) ---------- */
export const CONSENT_Q = [
  { t: '{Ref} is ready. Start now?', tone: 'any' }, { t: 'Up for {ref}?', tone: 'short' }, { t: '{Ref} is all set. Start now?', tone: 'short' },
  { t: 'Shall we start {ref}?', tone: 'any' }, { t: '{Ref} is ready when you are. Would now suit?', tone: 'warm' }, { t: 'Ready for {ref}?', tone: 'short' },
  { t: 'Want to do {ref} now?', tone: 'any' }, { t: 'Want {ref} now, or later?', tone: 'short' }, { t: 'When you’re settled, shall we start {ref}?', tone: 'warm' },
  { t: 'Okay to start {ref}?', tone: 'any' }, { t: '{Ref} now, or later?', tone: 'short' }, { t: 'Is now a good moment for {ref}?', tone: 'warm' },
  { t: 'Fancy {ref} now?', tone: 'any' }, { t: 'Shall we do {ref}?', tone: 'short' }, { t: 'Would you like to begin {ref} now?', tone: 'warm' },
  { t: 'Time for {ref}?', tone: 'any' }, { t: 'Want to go for {ref}?', tone: 'short' }, { t: 'Shall we do {ref} together now?', tone: 'warm' },
  { t: '{Ref} is good to go. Start?', tone: 'any' }, { t: 'Feel like {ref} now?', tone: 'short' }, { t: 'Whenever you’re ready, {ref} is waiting. Now?', tone: 'warm' },
  { t: 'Start {ref}?', tone: 'short' }, { t: 'Shall I start {ref}?', tone: 'any' }, { t: 'Would {ref} suit now?', tone: 'warm' },
  { t: 'Got a few minutes for {ref}?', tone: 'any' }, { t: '{Ref} now?', tone: 'short' }, { t: 'If you have a quiet moment, shall we do {ref}?', tone: 'warm' },
  { t: 'Is now good for {ref}?', tone: 'any' }, { t: 'Up for it now?', tone: 'short' }, { t: 'Would you like {ref} now, or a little later?', tone: 'warm' },
  { t: 'Shall we go with {ref}?', tone: 'any' }, { t: 'Ready when you are. Want to start?', tone: 'short' }, { t: 'There’s {ref} waiting. Shall we begin?', tone: 'warm' },
  { t: 'How about {ref} now?', tone: 'any' }, { t: 'Quick one now?', tone: 'short' }, { t: 'When it suits you, shall we start {ref}?', tone: 'warm' },
]
export const CONSENT_S = [
  { t: '{Ref} is ready whenever you are.', tone: 'any' }, { t: '{Ref} is there when you want it.', tone: 'short' },
  { t: 'No rush. {Ref} is there whenever suits.', tone: 'any' }, { t: '{Ref} is waiting, no rush at all.', tone: 'warm' }, { t: '{Ref} can wait till you’re ready.', tone: 'short' },
]
export const FIRST_CONSENT_Q = [{ t: 'Your first one is short: {ref}. Want to try it now?', tone: 'any' }, { t: 'The first one’s short: {ref}. Try it now?', tone: 'short' }, { t: 'The first one is short, {ref}. Would you like to try it now?', tone: 'warm' }]
export const FIRST_CONSENT_S = [{ t: 'Your first one is short: {ref}. It’s here whenever you want it.', tone: 'any' }, { t: 'The first one is short: {ref}, whenever you like.', tone: 'short' }]

/** C2: what the coach says back, once, about a cue, a phrase or a life event the person told it. */
export const CALLBACK = {
  cue: ['{Said} first, then {ref}?', '{Said}, then {ref}?', 'Start with {said}, then {ref}?'],
  cueS: ['{Said} first, if you like.', 'Start with {said} again.'],
  boundary: ['“{said}”, then {ref}?', 'Your phrase, “{said}”, then {ref}?'],
  boundaryS: ['“{said}” still works here.', 'Your phrase, “{said}”, is there if you need it.'],
  event: ['Hope {gist} went alright.', 'Thinking of you after {gist}.', 'Hope {gist} has eased off.'],
  eventGood: ['Hope {gist} was a good one.', 'Hope you enjoyed {gist}.'],
  eventBusy: ['Hope {gist} went alright.', 'Hope {gist} wasn’t too much.', 'Hope you’re through {gist} now.'],
}

/* ---------- the check-in (C4): one neutral question; the format is the caption over the chips ---------- */
export const CHECKIN = [
  // J435 (the product owner's screenshot, "How has that left you, against before?"): plain questions people text; the
  // before/now format stays the caption over the chips.
  { t: 'How do you feel now, compared with before?', tone: 'any' }, { t: 'How do you feel now?', tone: 'short' }, { t: 'How do you feel now, compared with before you began? No rush.', tone: 'warm' },
  { t: 'How are you feeling after that?', tone: 'any' }, { t: 'How are you now?', tone: 'short' }, { t: 'How are you feeling now, compared with when you started?', tone: 'warm' },
  { t: 'How do you feel after that one?', tone: 'any' }, { t: 'How are you feeling?', tone: 'short' }, { t: 'Take your time. How are you feeling now, compared with before?', tone: 'warm' },
  { t: 'How are you doing now, compared with before?', tone: 'any' }, { t: 'All done. How do you feel?', tone: 'short' }, { t: 'However it went, how do you feel now?', tone: 'warm' },
  { t: 'How are you now, compared with when you started?', tone: 'any' }, { t: 'Done. How are you feeling?', tone: 'short' }, { t: 'Now that it’s done, how do you feel, compared with before?', tone: 'warm' },
  { t: 'How did that leave you feeling?', tone: 'any' }, { t: 'And how do you feel now?', tone: 'short' }, { t: 'How are you finding things now, compared with before you began?', tone: 'warm' },
  { t: 'How’s that left you feeling?', tone: 'any' }, { t: 'How are you after that?', tone: 'short' }, { t: 'No rush. How are you feeling after that one?', tone: 'warm' },
  { t: 'How do you feel, now that it’s done?', tone: 'any' }, { t: 'How’s it gone?', tone: 'short' }, { t: 'How are you feeling, now that you’ve done it?', tone: 'warm' },
  { t: 'How are you feeling now?', tone: 'any' }, { t: 'How do you feel after it?', tone: 'short' }, { t: 'Whenever you’re ready: how do you feel now, compared with before?', tone: 'warm' },
  { t: 'How is it now, compared with before?', tone: 'any' }, { t: 'How are things now?', tone: 'short' }, { t: 'How are you, now it’s over? No rush.', tone: 'warm' },
  { t: 'How do you feel now, compared with when you started?', tone: 'any' }, { t: 'All done. How are you?', tone: 'short' }, { t: 'How are you feeling, compared with when you sat down?', tone: 'warm' },
]
/** J435: a check-in close to the person's sleep is short and lets them go (no "tonight" or "bed": Lina sleeps in the morning). */
export const CHECKIN_LATE = [
  { t: 'Before you sleep: how do you feel now?', tone: 'any' }, { t: 'Quick one before sleep: how are you feeling?', tone: 'short' }, { t: 'A quick one before you sleep: how do you feel?', tone: 'warm' },
  { t: 'How do you feel now? Then sleep.', tone: 'short' }, { t: 'One quick one, then sleep: how are you feeling?', tone: 'any' }, { t: 'Before you drift off, how do you feel?', tone: 'warm' },
  { t: 'How are you feeling? No need to say much.', tone: 'any' }, { t: 'How do you feel now? Short answer’s fine.', tone: 'short' }, { t: 'Last thing before sleep: how are you feeling now?', tone: 'any' },
  { t: 'How do you feel now? Then rest.', tone: 'short' }, { t: 'All done. How do you feel, before you sleep?', tone: 'any' }, { t: 'Quick check before you sleep: how are you?', tone: 'warm' },
  { t: 'How are you now? Then off to sleep.', tone: 'short' }, { t: 'Before you put the phone down: how do you feel?', tone: 'any' }, { t: 'One last thing, then rest. How do you feel?', tone: 'warm' },
  { t: 'How are you feeling, before you sleep?', tone: 'short' }, { t: 'Done. How do you feel now?', tone: 'any' }, { t: 'How do you feel now? Then you can rest.', tone: 'warm' },
  { t: 'Quick one: how do you feel now?', tone: 'short' }, { t: 'How are you feeling, now it’s done?', tone: 'any' }, { t: 'Before you settle down to sleep, how do you feel?', tone: 'warm' },
  { t: 'How do you feel? Then sleep well.', tone: 'short' }, { t: 'And how are you feeling now?', tone: 'any' }, { t: 'Last one, then sleep: how are you feeling?', tone: 'warm' },
  { t: 'How are you now, before you sleep?', tone: 'short' }, { t: 'How do you feel after that? Then rest.', tone: 'any' }, { t: 'A quick one, and then sleep: how are you feeling?', tone: 'warm' },
  { t: 'How are you, now that’s done?', tone: 'short' }, { t: 'How do you feel now? Then you’re done.', tone: 'any' }, { t: 'All done for now. How are you feeling?', tone: 'warm' },
]
export const HINT = { face: 'Tap a face for before and now', word: 'Pick a word for before and now', number: 'A number from 0 to 10, before and now' }

/* ---------- C1: what the coach says back ---------- */
/** After a chip: often its echo or nothing (people do not say "Noted." to a friend). */
export const CHIP_ECHO = [{ t: '{chip}, okay.', tone: 'any' }, { t: '{chip}, then.', tone: 'any' }, { t: '', tone: 'any' }, { t: '', tone: 'short' }, { t: 'Okay, {chipLc}.', tone: 'warm' }]
/** J435: chips that are actions or states read oddly as a bare echo ("Tense up, okay."): what the coach says instead. */
export const CHIP_SAY = {
  'Tense up': 'You tense up, then.', 'Check the time': 'Checking the time, then.', 'Try harder': 'Trying harder, then.', 'Phone': 'The phone, then.',
  'Worry about it': 'Worrying about it, then.', 'Catch up': 'Catching up, then.', 'Carry on': 'Carrying on, good.', 'Write them down': 'Writing them down, good.',
  'Park them': 'Parking them, good.', 'Still hard': 'Still hard, then.', 'Wash up': 'Washing up, okay.', 'One rough one': 'Just the one rough one, then.',
  'Calm': 'Calm, good.', 'Busy': 'Busy, then.', 'Not sure': '', 'Neither': '', 'Same as now': '', 'Not yet': '', 'Keep as is': '',
}
/** After a short typed answer: its echo, or a plain word. */
export const SHORT_ECHO = [{ t: '{said}, okay.', tone: 'any' }, { t: '{said}. Good.', tone: 'any' }, { t: '{said}, then.', tone: 'short' }, { t: '“{said}”. That works.', tone: 'warm' }]
/** After a non-answer: nothing to fix. */
export const DEFLECTED = [{ t: 'That’s fine.', tone: 'any' }, { t: 'No problem.', tone: 'short' }, { t: 'That’s alright, no need.', tone: 'warm' }, { t: '', tone: 'any' }]
/** After a check-in, by what the person saw (band up, same, down) and whether they wrote words. */
export const AFTER_CHECKIN = {
  // J435: a feeling is answered warmly and briefly; never a bare verdict ("Unchanged. Okay.", "Same. Fine.").
  up: [{ t: 'A bit easier, then. Good.', tone: 'any' }, { t: 'Easier, then. Good.', tone: 'short' }, { t: 'A little easier than before. That was you doing it.', tone: 'warm' }, { t: 'Glad it eased a bit.', tone: 'any' }, { t: 'A bit better. Good.', tone: 'short' },
    { t: 'A step easier. Good to see.', tone: 'any' }, { t: 'Good, a little easier.', tone: 'short' }, { t: 'A bit better than when you began. You did that.', tone: 'warm' }, { t: 'That moved a little. Nice.', tone: 'any' }, { t: 'Good, that’s a shift.', tone: 'short' }, { t: 'Easier now than at the start. That’s worth noticing.', tone: 'warm' }],
  same: [{ t: 'About the same, then. That’s fine.', tone: 'any' }, { t: 'Same, then. That’s fine.', tone: 'short' }, { t: 'Much the same as before. Not every one moves things.', tone: 'warm' }, { t: 'No change this time. That happens.', tone: 'any' }, { t: 'About the same. That’s alright.', tone: 'short' },
    { t: 'Same as when you started. You still did it.', tone: 'any' }, { t: 'Steady, then. Nothing wrong with that.', tone: 'short' }, { t: 'About where you started. Some days are like that.', tone: 'warm' }, { t: 'No real change yet. It often takes a few.', tone: 'any' }, { t: 'Same as before. That’s okay.', tone: 'short' }, { t: 'Neither better nor worse this time. That’s alright.', tone: 'warm' }],
  // J435: still low (the same, in the bottom two): not "fine", and not cheered.
  low: [{ t: 'Still not great, then. Sorry it didn’t lift.', tone: 'any' }, { t: 'Sorry it’s still hard.', tone: 'short' }, { t: 'Still low. Thanks for doing it anyway, on a day like this.', tone: 'warm' }, { t: 'Still heavy going. You still showed up for it.', tone: 'any' }, { t: 'Still not great. Sorry.', tone: 'short' },
    { t: 'Not much lift. Sorry it’s still heavy.', tone: 'any' }, { t: 'Still heavy, then. Sorry.', tone: 'short' }, { t: 'Still not easy. That’s okay to say, and you don’t have to do anything with it.', tone: 'warm' }, { t: 'Still low, then. No need to push through anything else.', tone: 'any' }, { t: 'Still hard. Go easy.', tone: 'short' }],
  down: [{ t: 'A bit lower than before. Sorry it didn’t help.', tone: 'any' }, { t: 'A bit lower. Sorry.', tone: 'short' }, { t: 'Lower than when you started. Sorry it didn’t help this time.', tone: 'warm' }, { t: 'Down a little. That happens, and it’s worth saying.', tone: 'any' },
    { t: 'A dip, then. Sorry.', tone: 'short' }, { t: 'Lower this time. Not every one lands.', tone: 'any' }, { t: 'A little lower than before. Thank you for being straight about it.', tone: 'warm' }, { t: 'Worse than before. Sorry about that.', tone: 'short' }, { t: 'Sorry it went the other way.', tone: 'any' }, { t: 'A bit worse, then. No need to push through it.', tone: 'any' }],
}
/** J435: the same, close to the person's sleep: brief, and it lets them go (no question, no card that night). */
export const AFTER_LATE = {
  up: [{ t: 'A bit easier, then. Sleep well.', tone: 'any' }, { t: 'Easier, then. Sleep well.', tone: 'short' }, { t: 'A little easier than before. That was you. Sleep well.', tone: 'warm' }, { t: 'Glad it eased a bit. Get some sleep.', tone: 'any' }, { t: 'Good, a bit better. Rest well.', tone: 'short' },
    { t: 'A step easier. Get some rest now.', tone: 'any' }, { t: 'Better than before. Sleep well.', tone: 'short' }, { t: 'Easier than when you started. Rest well.', tone: 'warm' }, { t: 'That helped a bit. Get some sleep.', tone: 'any' }, { t: 'A little better. Rest now.', tone: 'short' }],
  same: [{ t: 'About the same, then. Sleep well.', tone: 'any' }, { t: 'Same, then. Sleep well.', tone: 'short' }, { t: 'Much the same, and that’s fine. Rest well.', tone: 'warm' }, { t: 'No change this time. Get some sleep.', tone: 'any' }, { t: 'About the same. Rest now.', tone: 'short' },
    { t: 'About where you started. Get some rest.', tone: 'any' }, { t: 'Steady, then. Sleep well.', tone: 'short' }, { t: 'Neither better nor worse, and that’s alright. Sleep well.', tone: 'warm' }, { t: 'No real change. Sleep when you can.', tone: 'any' }, { t: 'Same as before. Get some rest.', tone: 'short' }],
  low: [{ t: 'Still not great, then. Sorry. Try to get some rest.', tone: 'any' }, { t: 'Still hard. Rest if you can.', tone: 'short' }, { t: 'Sorry it’s still hard. Nothing more to do now. Get some rest.', tone: 'warm' }, { t: 'Still heavy, then. Sleep if you can.', tone: 'any' }, { t: 'Sorry it’s still low. Get some sleep.', tone: 'short' },
    { t: 'Still not great. Thanks for doing it anyway. Rest now.', tone: 'any' }, { t: 'Still low, then. Rest now.', tone: 'short' }, { t: 'Still heavy going. You did it anyway. Try to get some sleep.', tone: 'warm' }, { t: 'Not much lift. Sorry. Sleep if you can.', tone: 'any' }, { t: 'Still hard, then. Get some rest.', tone: 'short' }],
  down: [{ t: 'A bit lower, then. Sorry. Try to get some rest.', tone: 'any' }, { t: 'A bit lower. Sorry. Rest now.', tone: 'short' }, { t: 'Lower than before. Sorry it didn’t help. Rest if you can.', tone: 'warm' }, { t: 'Sorry it went the other way. Get some sleep if you can.', tone: 'any' }, { t: 'A dip, then. Sleep if you can.', tone: 'short' },
    { t: 'Down a little. That happens. Rest now.', tone: 'any' }, { t: 'Lower this time. Get some rest.', tone: 'short' }, { t: 'Worse than before, sorry about that. Try to sleep.', tone: 'warm' }, { t: 'Lower than when you started. Sleep if you can.', tone: 'any' }, { t: 'A bit worse. Sorry. Get some rest.', tone: 'short' }],
}
/** J435: what makes a check-in "close to sleep": within this many minutes of the person's bedtime, or after 22:30. */
export const LATE_BEFORE_BED = 75
/** J435: after their own words near sleep, a short close (never on a referral bridge, which carries no advice). */
export const CLOSE = { ok: ['Sleep well.', 'Get some sleep.', 'Rest well.', 'Sleep when you can.'], low: ['Try to get some rest.', 'Rest if you can.', 'Sleep if you can.', 'Get some rest now.'] }
export const LATE_CLOCK = 22 * 60 + 30
/** When a check-in comes with a note: by band, what to say back to the note. */
export const NOTE_BACK = {
  up: [{ t: '“{note}”. Good.', tone: 'any' }, { t: '{Note}. Good.', tone: 'short' }, { t: '“{note}”. That’s good to read.', tone: 'warm' }],
  same: [{ t: '“{note}”. Fair enough.', tone: 'any' }, { t: '{Note}. Fair.', tone: 'short' }, { t: '“{note}”. That’s alright, not every one moves things.', tone: 'warm' }],
  down: [{ t: '“{note}”. Sorry it didn’t shift.', tone: 'any' }, { t: '{Note}. Sorry.', tone: 'short' }, { t: '“{note}”. Sorry that one didn’t help.', tone: 'warm' }],
}

/* ---------- C8: a hard day ---------- */
/** A card after a vent waits behind this line, in the same turn. */
export const HOLD = [{ t: 'One thing from your data, whenever you want it. Nothing to act on:', tone: 'any' }, { t: 'From your data, for whenever. Nothing to act on:', tone: 'short' }, { t: 'No need to look now. One thing from your data, nothing to act on:', tone: 'warm' }]
/** Card intros (insight from data, the week, the ranking, the check-in chart). */
export const INSIGHT_INTRO = [
  { t: 'Something your data shows:', tone: 'any' }, { t: 'From your data:', tone: 'short' }, { t: 'One thing from your data, nothing you need to do:', tone: 'warm' },
  { t: 'A pattern in your data:', tone: 'any' }, { t: 'Your data shows this:', tone: 'short' }, { t: 'Something worth seeing from your data:', tone: 'warm' },
  { t: 'One thing from your readings:', tone: 'any' }, { t: 'Noticed something:', tone: 'short' }, { t: 'A small thing your readings picked up:', tone: 'warm' },
  { t: 'From your readings this week:', tone: 'any' }, { t: 'Something from your data:', tone: 'short' }, { t: 'Here’s something from your readings, just to see:', tone: 'warm' },
]
export const WEEK_INTRO = [
  { t: 'Here’s your week.', tone: 'any' }, { t: 'Your week:', tone: 'short' }, { t: 'Here’s how your week looked, from your readings.', tone: 'warm' },
  { t: 'Your last seven days:', tone: 'any' }, { t: 'The last seven days:', tone: 'short' }, { t: 'A look back at your last seven days:', tone: 'warm' },
  { t: 'This past week, from your data:', tone: 'any' }, { t: 'Your week, quickly:', tone: 'short' }, { t: 'This is your week, in short:', tone: 'warm' },
  { t: 'Here’s how the week went:', tone: 'any' }, { t: 'Your week so far:', tone: 'short' }, { t: 'How the week went, from your data:', tone: 'warm' },
]
export const RANK_INTRO = [{ t: 'From your own check-ins so far:', tone: 'any' }, { t: 'Your check-ins so far:', tone: 'short' }, { t: 'What your own check-ins say so far:', tone: 'warm' }, { t: 'What seems to work, from your check-ins:', tone: 'any' }]
export const STAGE = {
  mood: [{ t: 'The first part is about feeling a bit steadier.', tone: 'any' }, { t: 'First, feeling a bit steadier.', tone: 'short' }],
  habit: [{ t: 'From here, the focus is making it a habit.', tone: 'any' }, { t: 'Now it’s about making it a habit.', tone: 'short' }, { t: 'From here, we work on making this a habit.', tone: 'warm' }],
  skill: [{ t: 'From here, you do more of it on your own.', tone: 'any' }, { t: 'Now it’s more down to you.', tone: 'short' }, { t: 'From here, you lead more of it yourself.', tone: 'warm' }],
}
export const REVISIT = [
  { t: 'Same practice as last time.', tone: 'any' }, { t: 'Same one again.', tone: 'short' }, { t: 'We’re staying with this one a little longer. Repeats are where it starts to stick.', tone: 'warm' },
  { t: 'A familiar one {when}.', tone: 'any' }, { t: 'A familiar one.', tone: 'short' }, { t: 'You know this one already, so there’s nothing to get right.', tone: 'warm' },
  { t: 'Same ground again, on purpose.', tone: 'any' }, { t: 'The same one again.', tone: 'short' }, { t: 'Back to a practice you’ve done before. Let it be easy.', tone: 'warm' },
  { t: 'Nothing new {when}.', tone: 'any' }, { t: 'A repeat of last time.', tone: 'short' }, { t: 'Nothing new {when}, just the same practice again.', tone: 'warm' },
]
/** The brain's "already ok" (C6: "Glad you feel ok" only when the last check-in the person saw was ok or better). */
// J429: no offer in words without a button to take it (the product has no "lighter rhythm" switch in the chat yet).
export const OK_GOOD = [{ t: 'Steady nights in your data this week. The plan carries on as it is.', tone: 'any' }, { t: 'A steady week in your data, so we’ll keep going as we are.', tone: 'short' }, { t: 'Your readings look settled this week. Nothing needs to change.', tone: 'warm' }]
export const OK_SAID = [{ t: 'Glad you feel ok. Not enough readings to compare yet, so the plan carries on.', tone: 'any' }, { t: 'Good to hear you feel ok. We’ll keep going as we are.', tone: 'short' }]
export const OK_NEUTRAL = [{ t: 'Not enough readings to compare yet, so the plan carries on.', tone: 'any' }, { t: 'Too few readings to compare yet, so we’ll keep going.', tone: 'short' }]
/** The person told a life event: the reflection, then what the coach did. */
export const EVENT_PLAN = [{ t: 'Today’s is a shorter one, and it can wait.', tone: 'any' }, { t: 'Shorter today, no pressure.', tone: 'short' }, { t: 'I’ve made today’s shorter, and there’s no pressure on when.', tone: 'warm' }]
export const EVENT_GOOD = [{ t: 'It’s here if you want it.', tone: 'any' }, { t: 'No pressure to do it.', tone: 'short' }, { t: 'It’s here if you want it, and fine to skip.', tone: 'warm' }]
/** J435: what the coach says back to "how did it go?" after a told life event, by the event's kind and whether the
 *  answer is good news (the 6th's read found "It was lovely having her here." met with the next question, no word back). */
export const LV_BACK = {
  good: [{ t: 'That sounds lovely.', tone: 'any' }, { t: 'Glad you had that.', tone: 'short' }, { t: 'Sounds like a good few days. Glad you had them.', tone: 'warm' }],
  busyOk: [{ t: 'Glad that’s behind you.', tone: 'any' }, { t: 'Done, then. Good.', tone: 'short' }, { t: 'Through it, then. That’s a relief.', tone: 'warm' }, { t: 'Good to have that one over.', tone: 'any' }],
  busyHard: [{ t: 'Done, even if it was a slog.', tone: 'any' }, { t: 'Through it, then.', tone: 'short' }, { t: 'Through it, even if it cost you. Go easy for a bit.', tone: 'warm' }],
  hardOk: [{ t: 'Glad it’s easing.', tone: 'any' }, { t: 'Good, glad that’s passing.', tone: 'short' }, { t: 'Glad you’re over the worst of it.', tone: 'warm' }],
  hardStill: [{ t: 'That takes a while. No need to rush it.', tone: 'any' }, { t: 'Still with you, then.', tone: 'short' }, { t: 'Still with you, then. That’s understandable, and there’s no rush.', tone: 'warm' }],
}
export const LV_NOT_GOOD = /\b(still|bad|awful|raw|annoyed|tired|sniffly|quieter|hard|barely|mind|meh)\b/i
/** The person wrote first. */
export const CANT_BACK = [{ t: 'No problem. It’s there when you want it.', tone: 'any' }, { t: 'Fine, another day.', tone: 'short' }, { t: 'That’s alright. It’ll be here when you are.', tone: 'warm' }, { t: 'Okay. No pressure.', tone: 'any' }, { t: 'Sure. Another time.', tone: 'short' }]
export const UPDATE_BACK = [{ t: '{r} Good to hear.', tone: 'any' }]
export const TEST_BACK = ['It’s Aurelia, an app, not a person. The plan’s still here when you want it.', 'It’s an app, yes. The plan’s here whenever.', 'It’s Aurelia. Not a person, an app.']

/** The persona's own questions, answered first (J423's ANSWER_BACK, widened for J429's new questions). */
export const ANSWER_BACK = [
  [/lying in bed|do it in bed|in bed\?/i, 'Yes, in bed is fine, whatever lets you settle.'],
  [/felt long/i, 'Not weird at all, the quiet part often feels long at first.'],
  [/tired when i have done very little/i, 'Yes, that’s common, and it isn’t a failing. A slow day can still leave you tired.'],
  [/fall ?asleep (halfway|during)/i, 'Not at all, falling asleep partway is fine.'],
  [/better in the morning/i, 'It’s fine any time you can sit with it. Around the same time most days helps.'],
  [/just listen/i, 'Yes, just listening is enough.'],
  [/skip this one/i, 'Sure, skipping is fine.'],
  [/kind of thing you mean/i, 'Yes, that’s exactly the kind of thing.'],
  [/lamp off/i, 'Lamp off works.'],
  [/kitchen/i, 'Yes, the kitchen is fine.'],
  [/in the car/i, 'Yes, parked up is fine. Never while driving.'],
  [/skip the talking|mute the voice/i, 'You can: fewer words is an option on the change sheet.'],
  [/on the sofa/i, 'Yes, the sofa works.'],
  [/at my desk/i, 'Yes, at the desk is fine.'],
  [/headphones|earplugs/i, 'Yes, that works fine.'],
  [/kettle boils/i, 'Yes, that’s about the right length.'],
  [/next room/i, 'Yes, that’s fine, even with noise around.'],
  [/sit or lie/i, 'Either is fine, whatever is comfortable.'],
  [/in the garden/i, 'Yes, the garden sounds a good place for it.'],
  [/twice in a day/i, 'Yes, twice is fine if you want it.'],
  [/on the bus/i, 'Yes, on the bus is fine.'],
  [/daylight/i, 'Yes, daylight is fine, though darker helps.'],
  [/time i do it matter/i, 'It’s fine any time, but around the same time most days helps most.'],
  [/speed it up/i, 'Not the speed, but the next one can be shorter.'],
  [/music on/i, 'Yes, though it has its own sound, so try it without first.'],
  [/lights on/i, 'Yes, lights on is fine.'],
  [/in the library/i, 'Yes, with headphones the library is fine.'],
  [/invite them/i, 'Not weird at all. Dinner is a good way in.'],
  [/is that silly/i, 'Not silly at all.'],
  [/is that normal/i, 'Yes, that’s very normal.'],
  [/does that count/i, 'Yes, it counts.'],
  [/does it matter/i, 'Not really. Whatever lets you settle.'],
  [/do you notice/i, 'It shows in your check-ins, a little.'],
]
const ASKS = /(^|[.!]\s+)(is it|is that|should i|can i|do i|how do i|what if i)\b/i
/** The answer to a question in `t`, or null. */
export function answerBack(t) {
  if (!t) return null
  const words = t.includes(' · ') ? t.split(' · ').slice(1).join(' · ') : t
  if (!words.includes('?') && !ASKS.test(words)) return null
  for (const [re, a] of ANSWER_BACK) if (re.test(words)) return a
  return 'Good question, there’s no wrong way to do it.'
}

/** C1: the reflection for a persona line, from the hand-written sidecar (reflect.mjs), or null. */
export const reflectionOf = (line) => (line && META[line]?.r) || null
export const metaOf = (line) => (line && META[line]) || null

/* ---------- C10: before a referral, one line that reflects what they wrote (the referral itself never changes) ---------- */
// The bridge is the reflection of their last words (reflect.mjs), with no advice, reassurance or "but".

/* ---------- C11: reminders ---------- */
export const REMIND = {
  evening: [
    { t: '{short}, whenever. Lights can stay off.', tone: 'any' }, { t: 'No pressure tonight.', tone: 'short' }, { t: 'It’s there this evening, if you’d like it.', tone: 'warm' },
    { t: 'Still here for tonight, if you want it.', tone: 'any' }, { t: 'Tonight, if you want.', tone: 'short' }, { t: 'A quiet {short}, whenever you’re ready this evening.', tone: 'warm' },
    { t: 'Whenever suits tonight.', tone: 'any' }, { t: '{short}, whenever suits.', tone: 'short' }, { t: 'Your evening one is here, no rush.', tone: 'warm' },
    { t: 'Here when you’re winding down.', tone: 'any' }, { t: 'Still here when you want it.', tone: 'short' }, { t: 'No pressure at all. It’ll be here later this evening.', tone: 'warm' },
    { t: 'A quiet one, whenever you like.', tone: 'short' }, { t: 'Later is fine too.', tone: 'short' }, { t: 'If tonight works.', tone: 'short' }, { t: 'When the house is quiet.', tone: 'short' },
  ],
  day: [
    { t: '{short} at your desk, whenever.', tone: 'any' }, { t: 'Break time, if you want it.', tone: 'short' }, { t: '{short}, whenever you get a minute.', tone: 'any' },
    { t: 'Here for your afternoon break.', tone: 'any' }, { t: 'Whenever you get a gap.', tone: 'short' },
  ],
  shift: [
    { t: 'After your shift, if you want it.', tone: 'any' }, { t: 'Post-shift, if you like.', tone: 'short' }, { t: 'Before you sleep, if you want it.', tone: 'any' },
    { t: 'Whenever you’re home.', tone: 'short' }, { t: '{short}, once you’re home.', tone: 'any' },
  ],
  morning: [{ t: 'No rush. It’s here when you’re ready.', tone: 'any' }, { t: 'It’s here today, whenever.', tone: 'short' }, { t: 'It’s here today, whenever you’re ready.', tone: 'warm' }],
}

/** C12: the brain's swap sentence names catalogue practices; the person hears what changes instead. */
export function steerSay(s, minutes) {
  if (s.change === 'swap') return 'The last two haven’t moved much, so we’ll switch the approach, same length.'
  if (s.change === 'dose-down') return `We’ll make it shorter, ${minutes} minutes, so it fits more easily.`
  return null
}

/** Fill a template's placeholders. */
export function fill(t, v) {
  return t.replace(/\[\[(.*?)\|\|(.*?)\]\]/g, (_, s, o) => (v.flip === 'sleep' ? s : o)).replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? `{${k}}`)).replace(/^./, (c) => c.toUpperCase())
}
/** True when a line uses evening words (C7: not for people whose chapter is in the day). */
export const EVENING_WORDS = /\b(evening|evenings|tonight|tonight’s|bed|bedtime|wind-down)\b/i
export { wordsN }

/** C2: how the coach names a told life event later (each holds a word from life.mjs's own description). */
export const EVENT_GIST = {
  maya: { deadline: 'launch week', travel: 'the work trip', 'bad-news': 'the design review' },
  tomas: { deadline: 'the quarter-end close', travel: 'the client visit' },
  siti: { 'sick-kid': 'the little one’s fever', deadline: 'the tax returns' },
  ken: { good: 'your daughter’s visit', 'bad-news': 'the anniversary' },
  lina: { 'shift-change': 'the rota change', sick: 'the cold' },
  arjun: { travel: 'the conference', deadline: 'the on-call week' },
  sofia: { deadline: 'the report cards', sick: 'the cold' },
  budi: { deadline: 'the investor deadline', travel: 'the pitch trip', 'bad-news': 'the deal' },
  grace: { sick: 'the flu', good: 'your sister’s stay' },
  hana: { deadline: 'exam week', 'bad-news': 'the news from home', good: 'the party' },
}
