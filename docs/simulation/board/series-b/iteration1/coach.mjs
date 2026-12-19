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
  const ref = kind === 'deload' ? `${d.poss} lighter one, ${minutes} minutes` : `${d.poss} ${minutes}-minute ${noun}`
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
  budi: 'Hi Budi. Restless, and you test everything. Fair. Here’s the plan.',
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
  '076': [{ t: 'How would you like to lead your own settling: fewer prompts, the same as now, or silence at the end?', tone: 'any' }, { t: 'Fewer prompts, same as now, or silence at the end?', tone: 'short' }],
  '081': [{ t: 'How are tomorrow’s worries these days?', tone: 'any' }, { t: 'How are tomorrow’s worries now?', tone: 'short' }, { t: 'How do you handle tomorrow’s worries these days?', tone: 'warm' }],
  '086': [{ t: 'After a {short}, what do you usually do now?', tone: 'any' }, { t: 'After a {short}, what do you do now?', tone: 'short' }],
  '091': [{ t: 'Where else do these skills help you?', tone: 'any' }, { t: 'Where else does it help?', tone: 'short' }],
  '100': [{ t: 'From here, keep a light version, or start a new goal?', tone: 'any' }, { t: 'A light version from here, or a new goal?', tone: 'short' }],
}
/** The typed questions, plainly. */
export const TYPED_Q = {
  '011': [{ t: 'Give the loudest thought loop a one-line label. Just the label.', tone: 'any' }, { t: 'The loudest thought, as a label?', tone: 'short' }, { t: 'If the loudest thought had a short label, what would it be?', tone: 'warm' }],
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
  '007': [{ t: 'A slow out-breath is a brake for your body, not a test.', tone: 'any' }, { t: 'Slow out-breath. Nothing to get right.', tone: 'short' }, { t: '{When}, a slow out-breath is a brake for your body, not a test. Nothing to get right.', tone: 'warm' }],
  '012': [{ t: 'Whatever isn’t solved can wait for daytime. For now, it’s parked.', tone: 'any' }, { t: 'Unsolved things can wait. Parked.', tone: 'short' }],
  '012d': [{ t: 'Whatever isn’t solved can wait. For now, it’s parked.', tone: 'any' }, { t: 'Unsolved things can wait. Parked.', tone: 'short' }],
  '017': [{ t: '[[Let the mattress and pillow hold you. They’re steady; you don’t have to be.||Let the chair hold you. It’s steady; you don’t have to be.]]', tone: 'any' }, { t: '[[Let the mattress take your weight.||Let the chair take your weight.]]', tone: 'short' }],
  '017d': [{ t: 'Let whatever you’re lying on take your weight. Nothing to get right.', tone: 'any' }, { t: 'Let the chair take your weight.', tone: 'short' }],
  '022': [{ t: '[[Just resting counts, even if sleep takes a while.||Just resting counts, even if calm takes a while.]]', tone: 'any' }, { t: 'Resting counts too.', tone: 'short' }],
  '032': [{ t: 'This one is about keeping the calm you’ve found.', tone: 'any' }, { t: 'Keeping what you’ve found.', tone: 'short' }],
  '037': [{ t: 'Small and repeatable beats perfect. Same cue, most evenings, is enough.', tone: 'any', needs: 'cue' }, { t: 'Same cue most days is enough.', tone: 'short', needs: 'cue' }, { t: 'Any small cue works, even switching a lamp off.', tone: 'any' }, { t: 'Any small, repeatable cue works.', tone: 'short' }],
  '047': [{ t: '[[One rough night doesn’t undo the trend. Your check-ins so far:||One rough day doesn’t undo the trend. Your check-ins so far:]]', tone: 'any' }],
  '052': [{ t: '[[If you wake, keep it dim and quiet until sleepiness comes back.||If it flares, keep things quiet and slow until it passes.]]', tone: 'any' }, { t: '[[If you wake, keep it dim.||If it flares, go slow.]]', tone: 'short' }],
  '067': [{ t: 'How often you’ve shown up so far:', tone: 'any' }, { t: 'Your days so far:', tone: 'short' }],
  '077': [{ t: 'Your own pace now. The voice is there if you want it.', tone: 'any' }, { t: 'Your pace now.', tone: 'short' }, { t: 'Trust your own pace now. The voice is there if you want it, not to keep you in line.', tone: 'warm' }],
  '087': [{ t: '[[One off night is just one. No need to make up for it.||One off day is just one. No need to make up for it.]]', tone: 'any' }, { t: 'One off day is just one.', tone: 'short' }],
  '092': [{ t: '[[Good sleep is what a steady day leaves behind, not something you force.||Feeling better is what a steady day leaves behind, not something you force.]]', tone: 'any' }, { t: 'It comes from steady days, not force.', tone: 'short' }],
  '031': [{ t: 'Here’s how your check-ins have moved since the start.', tone: 'any' }, { t: 'Your check-ins since the start:', tone: 'short' }],
  '096': [{ t: 'You at the start and you now, from your own check-ins:', tone: 'any' }, { t: 'Start and now:', tone: 'short' }],
  'bigger': [{ t: 'Here’s the bigger picture, from your own check-ins:', tone: 'any' }],
}
/** The change sheet's line. */
export const CHANGE = {
  '027': [{ t: 'One small buffer to go with {poss} one. Pick one, or keep it as is:', tone: 'any' }, { t: 'One small change? Or keep it:', tone: 'short' }, { t: 'A small buffer could go with {poss} one. Choose one if you like, or leave it:', tone: 'any' }, { t: 'Something small to go with it, if you like. Any of these, or none:', tone: 'warm' }],
  '042': [{ t: 'One small boundary to protect it. Pick one, or keep it as is:', tone: 'any' }, { t: 'A boundary? Or keep it:', tone: 'short' }, { t: 'A small boundary could protect it. Take one, or leave things as they are:', tone: 'any' }, { t: 'If you’d like, one small boundary to keep it safe. Any of these, or none:', tone: 'warm' }],
  '057': [{ t: 'One gentle change to test over a few days. Pick one, or keep it as is:', tone: 'any' }, { t: 'One change to test? Or keep it:', tone: 'short' }, { t: 'Something gentle to try for a few days. Choose one, or leave it:', tone: 'any' }, { t: 'One gentle change to test over the next few days, if you like. Any of these, or none:', tone: 'warm' }],
  '062': [{ t: 'On a heavy day, a lighter version still counts. Pick one, or keep it as is:', tone: 'any' }, { t: 'Lighter version? Or keep it:', tone: 'short' }, { t: 'A lighter version still counts on a day like this. Take one, or leave it:', tone: 'any' }],
  '062n': [{ t: 'A normal day, then. Keep it as it is, or pick one small change:', tone: 'any' }, { t: 'Keep it, or one change:', tone: 'short' }, { t: 'Then no need to change much. Choose one small thing, or leave it:', tone: 'any' }],
  '097': [{ t: 'What helped you most so far. Keep the one that fits from here:', tone: 'any' }, { t: 'Keep one from here:', tone: 'short' }, { t: 'These helped most so far. Which one would you keep?', tone: 'warm' }],
}
/** C5: "Nothing" eats into the wind-down. */
export const NOTHING = [{ t: 'Good, then let’s keep it that way.', tone: 'any' }, { t: 'Good. Keep it that way.', tone: 'short' }]

/* ---------- C9: the "next" line opens the next chapter as a preview, never a dawn monologue ---------- */
export const PREVIEW = {
  '005': ['Change often comes slowly, and none yet is fine.', 'No need for anything to have shifted yet.'],
  '010': ['Today the slow out-breath goes to work on the busy thoughts.', 'This one uses the breath on the thought loops.'],
  '015': ['Today is about the body side of settling.', 'This one moves from your head into your body.'],
  '020': ['[[Today is about restless nights, without watching the clock.||Today is about restless moments, without checking the time.]]', '[[This one is for restless nights, clock face down.||This one is for restlessness, no time checks.]]'],
  '025': ['This one comes a little earlier, to soften what winds you up.', 'Today moves the practice a little earlier.'],
  '030': ['One more like this and the first part is done.', 'This one rounds off the first part.'],
  '035': ['Today starts the habit part: doing it most days.', 'From today it’s about doing it most days.'],
  '040': ['Today pairs it with your cue: {cue} first, then the practice.', 'Your cue, {cue}, starts this one.'],
  '040n': ['Today is about a steady pace, around the same time most days.', 'This one is about the same time, most days.'],
  '045': ['[[Today is about reading the morning after calmly.||Today is about reading how the day went, calmly.]]', '[[This one is for the morning after.||This one looks back on the day, calmly.]]'],
  '050': ['[[Today is about waking at night, without a fight.||Today is about the moments it flares up, without a fight.]]', '[[This one is for waking at night.||This one is for when it flares up.]]'],
  '055': ['Today looks at small daytime anchors.', 'This one is about small anchors in the day.'],
  '060': ['This one is for the busy days.', 'Today is a version for busy days.'],
  '065': ['Today settles your routine in.', 'This one fixes the routine in place.'],
  '070': ['From today you lead more of it yourself.', 'This part is about doing it on your own.'],
  '075': ['This time you lead the settling, and the voice follows.', 'Today you lead and the voice follows.', 'You set the pace in this one; the voice keeps up.', 'This one is yours to lead.'],
  '080': ['Today turns this into your own boundary for the mind.', 'This one is about a boundary of your own.', 'This one is about drawing a line for your thoughts.', 'Today is about a phrase that closes the day.'],
  '085': ['[[Today is about bouncing back after an off night.||Today is about bouncing back after an off day.]]', 'This one is for the day after a bad one.'],
  '090': ['This one takes it into the rest of your day.', 'Today carries it into the rest of the day.'],
  '095': ['This is the last one, and then your plan after it.', 'Last one today, then what comes after.'],
}

/* ---------- the consent (one per chapter; a callback can ride in it) ---------- */
export const CONSENT_Q = [
  { t: '{Ref} is ready. Start now?', tone: 'any' }, { t: 'Up for {ref}?', tone: 'short' }, { t: '{Ref} is set. Go?', tone: 'short' },
  { t: 'Shall we start {ref}?', tone: 'any' }, { t: '{Ref} is ready when you are. Would now suit?', tone: 'warm' }, { t: 'Ready for {ref}?', tone: 'short' },
  { t: 'Want to do {ref} now?', tone: 'any' }, { t: '{Ref}, whenever you like. Now?', tone: 'short' }, { t: 'When you’re settled, shall we start {ref}?', tone: 'warm' },
  { t: 'Okay to start {ref}?', tone: 'any' }, { t: '{Ref} now, or later?', tone: 'short' }, { t: 'Is now a good moment for {ref}?', tone: 'warm' },
  { t: 'Fancy {ref} now?', tone: 'any' }, { t: '{Ref}? It’s ready.', tone: 'short' }, { t: 'Would you like to begin {ref} now?', tone: 'warm' },
  { t: 'Time for {ref}?', tone: 'any' }, { t: 'Go for {ref}?', tone: 'short' }, { t: 'Shall we do {ref} together now?', tone: 'warm' },
  { t: '{Ref} is good to go. Start?', tone: 'any' }, { t: 'Now for {ref}?', tone: 'short' }, { t: 'Whenever you’re ready, {ref} is waiting. Now?', tone: 'warm' },
  { t: 'Start {ref}?', tone: 'short' }, { t: 'Shall I start {ref}?', tone: 'any' }, { t: 'Would {ref} suit now?', tone: 'warm' },
  { t: 'Got a few minutes for {ref}?', tone: 'any' }, { t: '{Ref} now?', tone: 'short' }, { t: 'If you have a quiet moment, shall we do {ref}?', tone: 'warm' },
  { t: 'Is now good for {ref}?', tone: 'any' }, { t: 'Up for it now?', tone: 'short' }, { t: 'Would you like {ref} now, or a little later?', tone: 'warm' },
  { t: 'Shall we go with {ref}?', tone: 'any' }, { t: 'Ready when you are. Now?', tone: 'short' }, { t: 'There’s {ref} waiting. Shall we begin?', tone: 'warm' },
  { t: 'How about {ref} now?', tone: 'any' }, { t: 'Quick one now?', tone: 'short' }, { t: 'When it suits you, shall we start {ref}?', tone: 'warm' },
]
export const CONSENT_S = [
  { t: '{Ref} is ready whenever you are.', tone: 'any' }, { t: '{Ref} is there when you want it.', tone: 'short' },
  { t: 'No rush. {Ref} will keep.', tone: 'any' }, { t: '{Ref} is waiting, no rush at all.', tone: 'warm' }, { t: '{Ref} will wait.', tone: 'short' },
]
export const FIRST_CONSENT_Q = [{ t: 'Your first one is short: {ref}. Want to try it now?', tone: 'any' }, { t: 'First one: {ref}. Try it now?', tone: 'short' }, { t: 'The first one is short, {ref}. Would you like to try it now?', tone: 'warm' }]
export const FIRST_CONSENT_S = [{ t: 'Your first one is short: {ref}. It’s here whenever you want it.', tone: 'any' }, { t: 'First one: {ref}, whenever.', tone: 'short' }]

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
  { t: 'How do you feel now, compared with before?', tone: 'any' }, { t: 'Before and now?', tone: 'short' }, { t: 'How do you feel now, compared with before you began? No rush.', tone: 'warm' },
  { t: 'How are you now, next to before you started?', tone: 'any' }, { t: 'Now, against before?', tone: 'short' }, { t: 'How are you feeling after that, set against before you started?', tone: 'warm' },
  { t: 'How has that left you, against before?', tone: 'any' }, { t: 'How now, against before?', tone: 'short' }, { t: 'Take a moment. How do you feel now, compared with when you began?', tone: 'warm' },
  { t: 'How are you doing now, compared with before?', tone: 'any' }, { t: 'How’s that, before and now?', tone: 'short' }, { t: 'How does now sit next to before you started?', tone: 'warm' },
  { t: 'How would you put now against before?', tone: 'any' }, { t: 'Before, and now?', tone: 'short' }, { t: 'However it went, how do you feel now, against before?', tone: 'warm' },
  { t: 'How did that one leave you, compared with before?', tone: 'any' }, { t: 'Now versus before?', tone: 'short' }, { t: 'How are you now, compared with before you sat down?', tone: 'warm' },
  { t: 'How is it now, set against before?', tone: 'any' }, { t: 'How do you feel now?', tone: 'short' }, { t: 'Now that it’s done, how do you feel, compared with before?', tone: 'warm' },
  { t: 'How are things now, against before you started?', tone: 'any' }, { t: 'And now, compared with before?', tone: 'short' }, { t: 'How has that left you, set against before you began?', tone: 'warm' },
  { t: 'How do you find yourself now, next to before?', tone: 'any' }, { t: 'How now, next to before?', tone: 'short' }, { t: 'How are you finding things now, compared with before you began?', tone: 'warm' },
  { t: 'Now it’s done, how are you compared with before?', tone: 'any' }, { t: 'Before versus now?', tone: 'short' }, { t: 'In your own time: how do you feel now, against before?', tone: 'warm' },
  { t: 'How has your state moved, if at all, since before?', tone: 'any' }, { t: 'How much change, before to now?', tone: 'short' }, { t: 'How are you feeling now, set next to before you started?', tone: 'warm' },
  { t: 'Before you go: how are you now, against before?', tone: 'any' }, { t: 'Now, next to before?', tone: 'short' }, { t: 'However that felt, where are you now, against before?', tone: 'warm' },
]
export const HINT = { face: 'Tap a face for before and now', word: 'Pick a word for before and now', number: 'A number from 0 to 10, before and now' }

/* ---------- C1: what the coach says back ---------- */
/** After a chip: often its echo or nothing (people do not say "Noted." to a friend). */
export const CHIP_ECHO = [{ t: '{chip}.', tone: 'any' }, { t: '{chip}, then.', tone: 'any' }, { t: '', tone: 'any' }, { t: '', tone: 'short' }, { t: '{chip}. Okay.', tone: 'warm' }]
/** After a short typed answer: its echo, or a plain word. */
export const SHORT_ECHO = [{ t: '“{said}”.', tone: 'any' }, { t: '{said}. Good.', tone: 'any' }, { t: '{said}, then.', tone: 'short' }, { t: '“{said}”. That works.', tone: 'warm' }]
/** After a non-answer: nothing to fix. */
export const DEFLECTED = [{ t: 'That’s fine.', tone: 'any' }, { t: 'Fine.', tone: 'short' }, { t: 'That’s alright, no need.', tone: 'warm' }, { t: '', tone: 'any' }]
/** After a check-in, by what the person saw (band up, same, down) and whether they wrote words. */
export const AFTER_CHECKIN = {
  up: [{ t: 'A notch easier.', tone: 'any' }, { t: 'Up a notch.', tone: 'short' }, { t: 'A little easier than before. That was you doing it.', tone: 'warm' }, { t: 'Some movement.', tone: 'any' }, { t: 'Easier than before.', tone: 'short' },
    { t: 'A step up from before.', tone: 'any' }, { t: 'Lighter, then.', tone: 'short' }, { t: 'A bit better than when you began. You did that.', tone: 'warm' }, { t: 'Moved the right way.', tone: 'any' }, { t: 'Good shift.', tone: 'short' }, { t: 'Easier now than at the start. That’s worth noticing.', tone: 'warm' }],
  same: [{ t: 'About the same, then. That’s fine.', tone: 'any' }, { t: 'Same. Fine.', tone: 'short' }, { t: 'Much the same as before. Not every one moves things.', tone: 'warm' }, { t: 'No change this time. That happens.', tone: 'any' }, { t: 'Same as before.', tone: 'short' },
    { t: 'Level with before. That still counts as doing it.', tone: 'any' }, { t: 'Unchanged. Okay.', tone: 'short' }, { t: 'About where you started. Some evenings are like that.', tone: 'warm' }, { t: 'Held steady, then.', tone: 'any' }, { t: 'No change. Fine.', tone: 'short' }, { t: 'Neither better nor worse this time. That’s alright.', tone: 'warm' }],
  down: [{ t: 'Lower than before. Sorry that one didn’t sit well.', tone: 'any' }, { t: 'A bit lower. Noted.', tone: 'short' }, { t: 'Lower than when you started. Sorry it didn’t help this time.', tone: 'warm' }, { t: 'Down a little. That happens.', tone: 'any' },
    { t: 'A dip, then. Sorry.', tone: 'short' }, { t: 'Lower this time. Not every one lands.', tone: 'any' }, { t: 'A little lower than before. Thank you for being straight about it.', tone: 'warm' }, { t: 'Worse than before. Sorry.', tone: 'short' }],
}
/** When a check-in comes with a note: by band, what to say back to the note. */
export const NOTE_BACK = {
  up: [{ t: '“{note}”. Good.', tone: 'any' }, { t: '{Note}. Good.', tone: 'short' }, { t: '“{note}”. That’s good to read.', tone: 'warm' }],
  same: [{ t: '“{note}”. Fair enough.', tone: 'any' }, { t: '{Note}. Fair.', tone: 'short' }, { t: '“{note}”. That’s alright, not every one moves things.', tone: 'warm' }],
  down: [{ t: '“{note}”. Sorry it didn’t shift.', tone: 'any' }, { t: '{Note}. Sorry.', tone: 'short' }, { t: '“{note}”. Sorry that one didn’t help.', tone: 'warm' }],
}

/* ---------- C8: a hard day ---------- */
/** A card after a vent waits behind this line, in the same turn. */
export const HOLD = [{ t: 'For when you’ve rested, one thing from your data, nothing to act on:', tone: 'any' }, { t: 'Later, when rested, one thing from your data:', tone: 'short' }, { t: 'No need to look now. When you’ve rested, one thing from your data, nothing to act on:', tone: 'warm' }]
/** Card intros (insight from data, the week, the ranking, the check-in chart). */
export const INSIGHT_INTRO = [
  { t: 'Something your data shows:', tone: 'any' }, { t: 'From your data:', tone: 'short' }, { t: 'One thing from your data, nothing you need to do:', tone: 'warm' },
  { t: 'A pattern in your data:', tone: 'any' }, { t: 'Your data says:', tone: 'short' }, { t: 'Something worth seeing from your data:', tone: 'warm' },
  { t: 'One thing from your readings:', tone: 'any' }, { t: 'Noticed this:', tone: 'short' }, { t: 'A small thing your readings picked up:', tone: 'warm' },
  { t: 'From your readings this week:', tone: 'any' }, { t: 'This, from your data:', tone: 'short' }, { t: 'Here’s something from your readings, just to see:', tone: 'warm' },
]
export const WEEK_INTRO = [
  { t: 'Here’s your week.', tone: 'any' }, { t: 'Your week:', tone: 'short' }, { t: 'Here’s how your week looked, from your readings.', tone: 'warm' },
  { t: 'Your last seven days:', tone: 'any' }, { t: 'Last seven days:', tone: 'short' }, { t: 'A look back at your last seven days:', tone: 'warm' },
  { t: 'This past week, from your data:', tone: 'any' }, { t: 'The week:', tone: 'short' }, { t: 'This is your week, in short:', tone: 'warm' },
  { t: 'Here’s how the week went:', tone: 'any' }, { t: 'Week so far:', tone: 'short' }, { t: 'How the week went, from your data:', tone: 'warm' },
]
export const RANK_INTRO = [{ t: 'From your own check-ins so far:', tone: 'any' }, { t: 'Your check-ins so far:', tone: 'short' }, { t: 'What your own check-ins say so far:', tone: 'warm' }, { t: 'What seems to work, from your check-ins:', tone: 'any' }]
export const STAGE = {
  mood: [{ t: 'The first part: feeling a bit steadier.', tone: 'any' }, { t: 'First part: steadier.', tone: 'short' }],
  habit: [{ t: 'From today, the focus is making it a habit.', tone: 'any' }, { t: 'Now: making it a habit.', tone: 'short' }, { t: 'From today, we work on making this a habit.', tone: 'warm' }],
  skill: [{ t: 'From today, you do more of it on your own.', tone: 'any' }, { t: 'Now: on your own.', tone: 'short' }, { t: 'From today, you lead more of it yourself.', tone: 'warm' }],
}
export const REVISIT = [
  { t: 'Same practice as last time.', tone: 'any' }, { t: 'Same one again.', tone: 'short' }, { t: 'We’re staying with this one a little longer. Repeats are where it starts to stick.', tone: 'warm' },
  { t: 'A familiar one {when}.', tone: 'any' }, { t: 'Familiar one.', tone: 'short' }, { t: 'You know this one already, so there’s nothing to get right.', tone: 'warm' },
  { t: 'Same ground again, on purpose.', tone: 'any' }, { t: 'Same again.', tone: 'short' }, { t: 'Back to a practice you’ve done before. Let it be easy.', tone: 'warm' },
  { t: 'Nothing new {when}.', tone: 'any' }, { t: 'A repeat.', tone: 'short' }, { t: 'Nothing new {when}, just the same practice again.', tone: 'warm' },
]
/** The brain's "already ok" (C6: "Glad you feel ok" only when the last check-in the person saw was ok or better). */
// J429: no offer in words without a button to take it (the product has no "lighter rhythm" switch in the chat yet).
export const OK_GOOD = [{ t: 'Steady nights in your data this week. The plan carries on as it is.', tone: 'any' }, { t: 'Steady week in your data. Plan carries on.', tone: 'short' }, { t: 'Your readings look settled this week. Nothing needs to change.', tone: 'warm' }]
export const OK_SAID = [{ t: 'Glad you feel ok. Not enough readings to compare yet, so the plan carries on.', tone: 'any' }, { t: 'Good to hear you feel ok. Plan carries on.', tone: 'short' }]
export const OK_NEUTRAL = [{ t: 'Not enough readings to compare yet, so the plan carries on.', tone: 'any' }, { t: 'Too few readings to compare yet. Plan carries on.', tone: 'short' }]
/** The person told a life event: the reflection, then what the coach did. */
export const EVENT_PLAN = [{ t: 'Today’s is a shorter one, and it can wait.', tone: 'any' }, { t: 'Shorter today, no pressure.', tone: 'short' }, { t: 'I’ve made today’s shorter, and there’s no pressure on when.', tone: 'warm' }]
export const EVENT_GOOD = [{ t: 'It’s here if you want it.', tone: 'any' }, { t: 'It’ll keep.', tone: 'short' }, { t: 'The chapter is here if you want it, and fine to leave.', tone: 'warm' }]
/** The person wrote first. */
export const CANT_BACK = [{ t: 'No problem. It’ll keep.', tone: 'any' }, { t: 'Fine. It’ll keep.', tone: 'short' }, { t: 'That’s alright. It’ll be here when you are.', tone: 'warm' }, { t: 'Okay. No pressure.', tone: 'any' }, { t: 'Sure. Another time.', tone: 'short' }]
export const UPDATE_BACK = [{ t: '{r} Good to hear.', tone: 'any' }]
export const TEST_BACK = ['It’s Aurelia, an app, not a person. The plan’s still here when you want it.', 'It’s an app, yes. The plan’s here whenever.', 'It’s Aurelia. Not a person, an app.']

/** The persona's own questions, answered first (J423's ANSWER_BACK, widened for J429's new questions). */
export const ANSWER_BACK = [
  [/lying in bed|do it in bed|in bed\?/i, 'Yes, in bed is fine. Whatever lets you settle.'],
  [/felt long/i, 'Not weird at all. The quiet part often feels long at first.'],
  [/tired when i have done very little/i, 'Yes, that’s common, and it isn’t a failing. A slow day can still leave you tired.'],
  [/fall ?asleep (halfway|during)/i, 'Not at all. Falling asleep partway is fine.'],
  [/better in the morning/i, 'It’s fine any time you can sit with it. Around the same time most days helps.'],
  [/just listen/i, 'Yes. Just listening is enough.'],
  [/skip this one/i, 'Sure, skipping is fine. It’ll be here later.'],
  [/kind of thing you mean/i, 'Yes, that’s exactly the kind of thing.'],
  [/lamp off/i, 'Lamp off works.'],
  [/kitchen/i, 'Yes, the kitchen is fine.'],
  [/in the car/i, 'Yes, parked up is fine. Never while driving.'],
  [/skip the talking|mute the voice/i, 'You can. Fewer words is an option when the change sheet comes up.'],
  [/on the sofa/i, 'Yes, the sofa works.'],
  [/at my desk/i, 'Yes, at the desk is fine.'],
  [/headphones|earplugs/i, 'Yes, that works fine.'],
  [/kettle boils/i, 'Yes, that’s about the right length.'],
  [/next room/i, 'Yes, that’s fine. It’s yours even with noise around.'],
  [/sit or lie/i, 'Either is fine. Whatever is comfortable.'],
  [/in the garden/i, 'Yes, the garden sounds a good place for it.'],
  [/twice in a day/i, 'Yes, twice is fine if you want it.'],
  [/on the bus/i, 'Yes, on the bus is fine.'],
  [/daylight/i, 'Yes. Darker helps, but daylight is fine.'],
  [/time i do it matter/i, 'It’s fine any time, but around the same time most days helps most.'],
  [/speed it up/i, 'Not the speed, but a shorter one, yes. The next can be shorter.'],
  [/music on/i, 'Yes, though it has its own sound. Try it without first.'],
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
  return 'Good question. There’s no wrong way to do it.'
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
    { t: 'Whenever suits tonight.', tone: 'any' }, { t: '{short}. Whenever.', tone: 'short' }, { t: 'Your evening one is here, no rush.', tone: 'warm' },
    { t: 'Here when you’re winding down.', tone: 'any' }, { t: 'Still here.', tone: 'short' }, { t: 'No pressure at all. It’ll be here later this evening.', tone: 'warm' },
    { t: 'Quiet one, whenever.', tone: 'short' }, { t: 'Later is fine.', tone: 'short' }, { t: 'If tonight works.', tone: 'short' }, { t: 'When the house is quiet.', tone: 'short' },
  ],
  day: [
    { t: '{short} at your desk, whenever.', tone: 'any' }, { t: 'Break time, if you want it.', tone: 'short' }, { t: '{short}, whenever you get a minute.', tone: 'any' },
    { t: 'Here for your afternoon break.', tone: 'any' }, { t: 'Whenever you get a gap.', tone: 'short' },
  ],
  shift: [
    { t: 'After your shift, if you want it.', tone: 'any' }, { t: 'Post-shift, if you like.', tone: 'short' }, { t: 'Before you sleep, if you want it.', tone: 'any' },
    { t: 'Whenever you’re home.', tone: 'short' }, { t: '{short}, once you’re home.', tone: 'any' },
  ],
  morning: [{ t: 'No rush. It’s here when you’re ready.', tone: 'any' }, { t: 'Here today, whenever.', tone: 'short' }, { t: 'It’s here today, whenever you’re ready.', tone: 'warm' }],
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
