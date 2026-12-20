// The coach's turn composer (J423 / U316): how the business owner's playbook actions and the agents' outputs become
// what a person reads in the chat. Used by the shared engine (./simulate.mjs) under MODE.compose, which is on for every
// Series B iteration from J423; the Series A reproduction checks run with it off, so the engine itself is unchanged.
//
// Why it exists (the product owner, 19 Dec 2026: "completely unreasonable and not natural"): the engine used to send every
// Before action of a chapter in a row. A chapter that covers two or three of the playbook's chapters (a "merged" chapter)
// therefore sent three consent asks, the chapter's title and length three times, a question for the wrong branch ("Body"
// answered, then the thought-loop script), and five bubbles in one turn. The rules here, all written before the rerun:
//
//   1. One turn = at most two bubbles and at most one question. A question ends the turn; the person answers or not.
//   2. One consent ask per chapter, last before the chapter, never before a question.
//   3. The branch follows the answer: a follow-up that contradicts the person's chip is not asked (CONTRA), and the
//      framing line is the one for their answer (FRAME_BY_ANSWER).
//   4. Before a chapter: at most two questions (a data ask counts) and one change sheet. After a question goes
//      unanswered, nothing more is asked: the coach says it is there when they want it.
//   5. A question the person answered is not asked again; one left unanswered is asked once more at most (O4).
//   6. Agents and AKPs are merged by priority into one message, not concatenated: text-only lines join the next bubble;
//      a card that does not fit waits (weekly, ranking) or is dropped (a frame card).
//   7. The chapter is referred to naturally ("tonight's 3-minute wind-down"), its length said once, its internal title
//      never said.
//   8. A question the person asks back is answered first (ANSWER_BACK).
//
// Content only: no roll key changes. What can move a number: fewer questions before a chapter (the existing play rule
// subtracts 0.10 per unanswered question before it, and the chip rule 0.07 per earlier question), one check-in per chapter
// in every iteration, and the ranking or weekly card waiting a chapter when a turn is full. Reported before → after in
// docs/requests/J423-*.md and HANDOFF §4.8.

/** Rule 3: a follow-up question (or its framing) that contradicts the person's answer to an earlier chip. */
export const CONTRA = {
  '006': { Body: ['011', '012', '013'], Thoughts: ['007', '008', '016', '017', '018'] },
}
/** Rule 3: the framing line that fits the person's answer (action id → answer → text, or another action's id). */
export const FRAME_BY_ANSWER = {
  '006': { Thoughts: '012' },
  '046': { 'The bigger picture': 'Here’s the bigger picture, from your own check-ins:' },
  '061': { Normal: 'A lighter version is always there if you want it. Pick one, or keep it as is:', Calm: 'A lighter version is always there if you want it. Pick one, or keep it as is:' },
}
/** The action whose answer each framing or change action depends on (in the same playbook chapter). */
export const DEPENDS = { '007': '006', '012': '006', '047': '046', '062': '061' }

/** Rule 7: how the chapter is referred to. */
const NOUN = { sleep: 'wind-down', stress: 'reset', anxiety: 'breather', 'low-mood': 'session' }
export const whenOf = (playAt) => (playAt < 12 * 60 ? 'this morning' : playAt < 18 * 60 ? 'this afternoon' : 'tonight')
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
export function refOf({ flip, minutes, kind, playAt }) {
  const when = whenOf(playAt)
  const noun = NOUN[flip] ?? 'session'
  const ref = kind === 'deload' ? `${when}’s lighter one, ${minutes} minutes` : `${when}’s ${minutes}-minute ${noun}`
  return { when, When: cap(when), ref, Ref: cap(ref), minutes, noun }
}

/** Rule 2: the consent ask, as a question (nothing else asked in the turn) or a statement (something was). */
const CONSENT_Q = [
  (R) => `${R.Ref} is ready. Start now?`,
  (R) => `${R.Ref} is ready when you are. Want to start?`,
  (R) => `Ready for ${R.ref}?`,
  (R) => `Shall we start ${R.ref}?`,
  (R) => `${R.Ref} is set up. Go ahead?`,
  (R) => `Okay to start ${R.ref}?`,
  (R) => `${R.Ref} is waiting. Start it now?`,
  (R) => `Want to do ${R.ref} now?`,
  (R) => `${R.Ref} is good to go. Start?`,
  (R) => `Up for ${R.ref}?`,
  (R) => `${R.Ref} is here. Begin now?`,
  (R) => `Start ${R.ref} now, or later?`,
]
const CONSENT_S = [
  (R) => `${R.Ref} is ready whenever you are.`,
  (R) => `${R.Ref} is here when you want it.`,
  (R) => `No rush. ${R.Ref} is ready when you are.`,
  (R) => `${R.Ref} will wait for you.`,
  (R) => `${R.Ref} is there whenever suits you.`,
]
const FIRST_Q = (R) => `Your first one is short: ${R.ref}. Want to try it now?`
const FIRST_S = (R) => `Your first one is short: ${R.ref}. It’s here whenever you want it.`

/** The least-used line of a bank for this person (ties: the earliest after a stable offset), and counts it. */
export function pickLeast(bank, used, salt = 0) {
  let best = -1, bestN = Infinity
  for (let k = 0; k < bank.length; k++) {
    const i = (k + salt) % bank.length
    const n = used.get(i) ?? 0
    if (n < bestN) { best = i; bestN = n }
  }
  used.set(best, bestN + 1)
  return best
}
export function consentText({ R, ch, asQuestion, used, salt }) {
  if (ch === 1) return asQuestion ? FIRST_Q(R) : FIRST_S(R)
  const bank = asQuestion ? CONSENT_Q : CONSENT_S
  return bank[pickLeast(bank, used, salt)](R)
}

/** Framing for a chapter that repeats a playbook chapter this person has already had (rule 5 for statements). */
const REVISIT = [
  (R) => `Same practice as last time. Nothing new to learn.`,
  (R) => `We’re staying with this one a little longer. Repeats are where it starts to stick.`,
  (R) => `A familiar one ${R.when}. Let it be easy.`,
  (R) => `Same ground again, on purpose.`,
  (R) => `You know this one already. No need to get it right.`,
  (R) => `Back to a practice you’ve done before.`,
  (R) => `Nothing new ${R.when}, just the same practice again.`,
]
export const revisitText = (R, used, salt) => REVISIT[pickLeast(REVISIT, used, salt)](R)

/** Openers that come round every week or after a check-in, varied. */
export const WEEK_INTRO = ['Here’s your week.', 'Your last seven days:', 'A look at your week:', 'This past week, from your data:', 'Your week, in short:', 'Here’s how the week went:']
export const INSIGHT_INTRO = ['Something your data shows:', 'One thing from your data:', 'Your data points to something:', 'A pattern in your data:', 'From your data this week:']
export const MISSING_ASK = ['Nothing has synced for a few days. How have your nights been?', 'Your readings have been quiet for a few days. How have things been?', 'No data for a few days, which is fine. How have you been sleeping?']
export const STAGE_TEXT = { mood: 'New stage from today: feeling a bit steadier.', habit: 'New stage from today: making it a habit.', skill: 'New stage from today: doing it on your own.' }
/** The Insight agent's answer to a life event the person told (rule 7: the length is said once, in the consent). */
export const EVENT_ACK = ['Got it. Today’s is a shorter one, and it can wait if it needs to.', 'Thanks for telling me. I’ve made today’s shorter, and it can wait.', 'Understood. A shorter one today, and no pressure on when.']

/** Rule 8: an answer to a question the person asks back, from what they asked. */
const ANSWER_BACK = [
  [/lying in bed/i, 'Yes, lying in bed is fine. Whatever lets you settle.'],
  [/felt long/i, 'Not weird at all. The quiet part often feels long at first.'],
  [/tired when i have done very little/i, 'That’s common, and it isn’t a failing. A slow day can still leave you tired.'],
  [/fall asleep halfway/i, 'Not at all. Falling asleep halfway is fine.'],
  [/better in the morning/i, 'Evening is where it fits your plan, but any time you can sit with it is fine.'],
  [/just listen/i, 'Yes. Just listening is enough.'],
  [/skip this one/i, 'Sure, skipping is fine. It’ll be here later.'],
  [/kind of thing you mean/i, 'Yes, that’s exactly the kind of thing.'],
  [/lamp off/i, 'Lamp off works.'],
]
const ASKS = /(^|[.!]\s+)(is it|is that|should i|can i|do i|how do i|what if i)\b/i
/** The answer to the person's question in `t`, or null when `t` asks nothing. */
export function answerBack(t) {
  if (!t) return null
  const words = t.includes(' · ') ? t.split(' · ').slice(1).join(' · ') : t
  if (!words.includes('?') && !ASKS.test(words)) return null
  for (const [re, a] of ANSWER_BACK) if (re.test(words)) return a
  return 'Good question. There’s no wrong way to do it.'
}

/**
 * Rule 7: the playbook's words, rewritten where they named the chapter's title or length, repeated the consent, asked a
 * question no one answers, or broke grammar (O3: "fixing feeling anxious or on edge"). Placeholders as in
 * ../../v4/templates.mjs, plus {When} / {when} and {badEvent}. Actions not listed keep the playbook's words.
 */
export const CT = {
  '001': 'Hi {name}. Think of the last time {badEvent}: what was it like? No scores, just your words.',
  '002': '[[{When} isn’t about forcing sleep. It’s about giving yourself a quiet place to land.||{When} isn’t about fixing anything. It’s about giving yourself a quiet place to land.]]',
  '005': 'Any shift counts, and so does none: it often comes slowly. The next one is {nmin} minutes.',
  '007': '{When}, a slow out-breath is a brake for your body, not a test. Nothing to get right.',
  '010': 'Your breath has a brake now. Next time we use it on the thought loops.',
  '012': 'Whatever isn’t solved can wait for daytime. For now, it’s parked.',
  '015': 'A quieter mind is easier to settle into your body. That’s next.',
  '020': '[[Next: restless nights, without watching the clock.||Next: restlessness, without checking the time.]]',
  '025': 'The next one moves earlier into the evening, to soften what winds you up.',
  '027': 'One small buffer to go with {when}’s one. Pick one, or keep it as is:',
  '030': 'One more and the first stage is done.',
  '031': 'Here’s how your check-ins have moved since the start.',
  '035': 'First stage done. Next is making it a habit.',
  '040': 'Your cue starts the next one: a steady pace for the evening.',
  '045': 'Next: reading [[the morning after||how the day went]] calmly.',
  '050': 'Next: [[waking at night||moments it flares up]], without a fight.',
  '055': 'Next: small daytime anchors that help the evening.',
  '060': 'The next one is for the busy days.',
  '065': 'The next one locks in your routine.',
  '067': 'Here’s how often you’ve shown up so far:',
  '069': 'Your habit stage so far, from your own check-ins:',
  '070': 'Habit stage done. Next is doing it on your own.',
  '075': 'Next time you lead the settling, and I follow.',
  '080': 'Next we turn this into your own boundary for the mind.',
  '085': 'Next: bouncing back after an off [[night||day]].',
  '090': 'Next we take it into the rest of your day.',
  '092': '[[Good sleep is what a steady day and evening leave behind, not something you force.||Feeling better is what a steady day and evening leave behind, not something you force.]]',
  '095': 'Next is the last one, and your plan after it.',
  '097': 'The changes that helped you most so far. Keep the one that fits best from here:',
  '099': 'Your check-ins say you’ve made the shift you came for. These skills are yours now.',
}
export const BAD_EVENT = { sleep: 'you had a bad night', stress: 'stress got on top of you', anxiety: 'the anxiety showed up', 'low-mood': 'the low mood showed up' }

/** Joins two lines into one bubble. */
export const joinText = (a, b) => (!a ? b : !b ? a : `${a} ${b}`)

/** O2: the ranking line without the internal id or "check-in(s)". */
export function helpedLine(row) {
  const sign = row.avg > 0 ? '+' : row.avg < 0 ? '−' : '±'
  return `Helped most so far: ${row.name}, ${sign}${Math.abs(row.avg)} on average over ${row.n} check-in${row.n === 1 ? '' : 's'} (simulated).`
}

/**
 * The brain's "I'm already ok" line as a statement: the brain's own text asks "keep going, or switch to maintenance?",
 * but no persona rule answers it and the plan continues either way, so it read as a question nobody answers.
 */
const OK_GOOD = [
  'Your nights agree with you: they’ve been steady this week. The plan carries on, and a lighter rhythm is there whenever you want it.',
  'Steady nights again this week. We’ll keep going; you can switch to a lighter rhythm any time.',
  'Your readings look settled this week. Nothing changes unless you want a lighter rhythm.',
  'Another steady week in your data. The plan stays, and maintenance is yours to pick when it feels right.',
]
const OK_UNKNOWN = [
  'Glad you feel ok. There aren’t enough readings to compare yet, so the plan carries on; a lighter rhythm is yours to choose any time.',
  'Good to hear you feel ok. Not enough readings to compare yet, so we keep going, and maintenance is there if you want it.',
]
export function okText(text, used, salt) {
  const bank = /^Your nights agree/.test(text) ? OK_GOOD : /not enough readings/.test(text) ? OK_UNKNOWN : null
  return bank ? bank[pickLeast(bank, used, salt)] : text
}

/** A check-in the person has had twice already gets other words (the format part is kept). */
export const RATING_ALT = [
  'How was that one, compared with before you started?',
  'Quick check-in: how do you feel now, against before?',
  'Any change from before you started, even a small one?',
  'How are you now, next to before?',
  'Did that one move anything?',
]

/** The check-in's format part as a statement, so the check-in stays one question (Iteration 3rd's ASK asked a second). */
export const ASK_S = { face: 'Tap a face for before and now.', word: 'One word for before and now.', number: 'A number from 0 to 10 for before and now.' }

/** A short acknowledgement before the next bubble, after the person answered (when there is no question to answer). */
export const ACK = ['Okay.', 'Got it.', 'Thanks, that helps.', 'Noted.', 'Makes sense.', 'Right.', 'Good to know.']

/** After a long answer, a fuller acknowledgement than "Okay." */
export const ACK_LONG = ['Thank you for telling me that.', 'That’s a lot to carry. Thanks for putting it into words.', 'Thanks for telling me all that.', 'I hear you. Thank you for saying it.']
const NOTE_ACK = {
  neg: { short: ['Sorry it didn’t shift this time.', 'That’s okay. Not every one moves things.', 'Thanks for being honest about it.'], long: ['That sounds like a hard one. Thank you for telling me.', 'That’s a lot. Thanks for telling me all of it.'] },
  neu: { short: ['Thanks for the note.', 'Noted, thank you.', 'Thanks for saying.'], long: ['That sounds like a lot. Thank you for telling me all that.', 'Thanks for telling me. That’s a heavy stretch.'] },
  pos: { short: ['Glad it eased a little.', 'Good to hear.', 'Nice that it helped a bit.'], long: ['That’s good to hear. Thanks for telling me.', 'Glad some of it eased. Thanks for the detail.'] },
}
const wordsOf = (t) => (t ?? '').trim().split(/\s+/).filter(Boolean).length
/** The acknowledgement before the next bubble after an answer: an answer to their question, or a fitting "got it". */
export function ackOf(t, used, salt) {
  return answerBack(t) ?? (wordsOf(t) >= 25 ? ACK_LONG[pickLeast(ACK_LONG, used, salt)] : ACK[pickLeast(ACK, used, salt)])
}
/** The answer to a check-in that came with words: their question answered, or a line that fits how it went. */
export function noteAck(t, delta, used, salt) {
  if (!t || !t.includes(' · ')) return null
  const ab = answerBack(t)
  if (ab) return ab
  const note = t.split(' · ').slice(1).join(' · ')
  const k = delta >= 1 ? 'pos' : delta <= -1 ? 'neg' : 'neu'
  const bank = NOTE_ACK[k][wordsOf(note) >= 25 ? 'long' : 'short']
  return bank[pickLeast(bank, used, salt)]
}
