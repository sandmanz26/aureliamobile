// The deterministic virtual brain: the coach that answers when the AI cannot
// (provider down, timeout, refusal, an output that fails validation, the budget
// cap reached). It is the product's coach today (J465), so the fallback is not a
// degraded error state; it is the tested baseline.
//
// Copy rules (.claude/skills/natural-conversation/, C1–C12): at most two bubbles
// and one question, no exclamation marks, no therapy words, no catalogue names
// or ids, no claims. Every line that can repeat has several variants, picked by
// the turn number so the same person does not see the same line twice running.
// This copy is not shown to anyone yet; it passes the naturalness gate before it
// goes live (ROLLOUT.md).

import type { Catalogue } from './catalogue.js'
import type { CoachState, PracticeForAi } from './tools.js'
import { allowedPractices, lowMoodPause, needIn, offerChapter, playedToday, setPlan } from './tools.js'

export interface VirtualReply {
  bubbles: string[]
  state: CoachState
  /** The brain's reasons, for the admin trace only (may carry ids; never shown to the person). */
  why: string[]
}

const pick = (variants: readonly string[], turn: number) => variants[Math.abs(turn) % variants.length]

const ASK_NEED = [
  'What would you like a hand with: sleep, stress, worry, low mood or a foggy head?',
  'Which is it mostly at the moment: sleep, stress, worry, low mood or a foggy head?',
  'Where would you like to start: sleep, stress, worry, low mood or focus?',
  'What is weighing most right now: sleep, stress, worry, low mood or a foggy head?',
]
const PAUSED = [
  'The last couple of check-ins were low, so the plan is on hold for now.\n\nIf it stays like this, a doctor or therapist is worth talking to.',
  'Your last few check-ins have been low. The plan can wait.\n\nTalking to a doctor or therapist could help alongside this.',
  'Things have been low the last few times, so no chapter for now.\n\nA doctor or therapist is a good next step if it keeps up.',
]
const DONE_TODAY = [
  'That was today’s chapter. The next one opens tomorrow.',
  'One chapter a day, and today’s is done.',
  'Today’s chapter is in. Tomorrow there’s a new one.',
  'You’ve had today’s. The next one is ready tomorrow.',
]
const OFFER_LEAD = ['Here’s one for today.', 'One for today, if you want it.', 'This one is short.', 'Something small for today.']
const NO_PRACTICE = [
  'Nothing in the plan fits right now, so let’s leave it for today.',
  'There isn’t a good fit today. We can pick it up tomorrow.',
]
const LATE = ['Short one, then sleep.', 'Keep it light tonight.', 'Just this, then rest.']

/** The late-night rule: short, and no new question after 23:00 or before 05:00. */
export const isLate = (localTime: string) => {
  const h = Number(localTime.slice(0, 2))
  return h >= 23 || h < 5
}

/**
 * One deterministic coach turn. `rank` lets the learning loop reorder the
 * allowed list (Thompson sampling); it can only reorder, never add.
 */
export function virtualTurn(
  cat: Catalogue,
  state: CoachState,
  opts: { text: string; today: string; localTime: string; turn: number; rank?: (allowed: PracticeForAi[]) => PracticeForAi[] },
): VirtualReply {
  const why: string[] = []
  let s: CoachState = { ...state, need: state.need ?? needIn(opts.text) }

  if (!s.need) return { bubbles: [isLate(opts.localTime) ? 'Tell me in a word what you’d like a hand with, whenever.' : pick(ASK_NEED, opts.turn)], state: s, why: ['need unknown: ask once'] }

  if (!s.plan) {
    const flip = cat.stateflips.filter((f) => f.family === s.need).sort((a, b) => a.id.localeCompare(b.id))[0]
    if (flip) {
      const r = setPlan(cat, s, flip.id, opts.today)
      s = r.state
      why.push(`plan set on ${flip.id} (first StateFlip of ${s.need})`)
    }
  }

  if (lowMoodPause(s)) return { bubbles: pick(PAUSED, opts.turn).split('\n\n'), state: { ...s, pending: null }, why: [...why, 'low-mood pause: no offer'] }
  if (playedToday(s, opts.today)) return { bubbles: [pick(DONE_TODAY, opts.turn)], state: s, why: [...why, 'one chapter a day'] }

  const allowed = allowedPractices(cat, s)
  const ordered = opts.rank ? opts.rank(allowed).filter((p) => allowed.some((a) => a.id === p.id)) : allowed
  const first = ordered[0]
  if (!first) return { bubbles: [pick(NO_PRACTICE, opts.turn)], state: s, why: [...why, 'no allowed practice'] }

  const words = first.what
  const r = offerChapter(cat, s, { practice_id: first.id, minutes: first.minutes, plain_words: words }, opts.today)
  if (!r.ok) return { bubbles: [pick(NO_PRACTICE, opts.turn)], state: s, why: [...why, r.error] }
  const lead = isLate(opts.localTime) ? pick(LATE, opts.turn) : pick(OFFER_LEAD, opts.turn)
  return { bubbles: [lead, `${words} About ${r.value.minutes} minutes.`], state: r.state, why: [...why, `offer ${first.id} (${first.evidence})`] }
}
