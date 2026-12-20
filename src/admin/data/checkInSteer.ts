/**
 * A check-in that steers the next chapter (U260, J349; What's next feature
 * "A check-in that steers the next chapter"). Pure and deterministic.
 *
 * The question: one validated single item, asked before and after a chapter.
 * A 0–10 single-item mood rating in the visual-analogue tradition; single-item
 * mood ratings of this kind are reviewed as valid and sensitive to change in
 * Ahearn (1997). It is a plain 0–10 rating, not the copyrighted Visual
 * Analogue Mood Scales (VAMS), so no licence is needed; the clinical lead
 * confirms that before launch (the feature's "scale licence checked").
 *
 * The rules (`STEER_RULES`, ours, to review with the wellness reviewer): each
 * answer becomes exactly one change to the next chapter (dose, pace, swap the
 * lead AKP, or a referral), with one sentence that says what changed and why.
 * Any note the person types passes the safety screen first.
 */
import { CRISIS_PATTERNS, screenBrief } from './safetyScreen'

export const CHECK_IN_ITEM = {
  id: 'mood-0-10',
  question: 'How is your mood right now?',
  scale: { min: 0, max: 10, low: 'Worst it gets', high: 'Best it gets' },
  /** Asked before and after each chapter: under ten seconds both times. */
  when: 'Before and after each chapter',
  citation: 'Ahearn EP. The use of visual analog scales in mood disorders: a critical review. Journal of Psychiatric Research. 1997;31(5):569–579. doi:10.1016/S0022-3956(97)00029-0',
  licence: 'A plain 0–10 single-item rating is not a licensed instrument (unlike the VAMS); clinical lead to confirm before launch.',
} as const

export type SteerChange = 'referral' | 'dose-down' | 'swap' | 'keep' | 'pace-up'
export const CHANGE_LABEL: Record<SteerChange, string> = { referral: 'Route to care', 'dose-down': 'Shorter and gentler', swap: 'Swap the practice', keep: 'Keep going', 'pace-up': 'Move a little faster' }

export const STEER_RULES: { change: SteerChange; when: string }[] = [
  { change: 'referral', when: 'A crisis word in the note; or after-chapter mood 2 or lower on two check-ins in a row; or mood falling three check-ins running.' },
  { change: 'dose-down', when: 'Mood after the chapter is 2 or more below mood before it.' },
  { change: 'swap', when: 'Mood moved less than 1 point, for the second chapter in a row with the same lead practice.' },
  { change: 'pace-up', when: 'Mood rose 3 or more, and the last check-in also rose.' },
  { change: 'keep', when: 'Anything else: the plan holds.' },
]

export interface CheckIn {
  chapter: number
  before: number
  after: number
  /** The lead AKP of the chapter (legacy id). */
  lead: string
  note?: string
}

export interface NextChapter { chapter: number; minutes: number; lead: string; skipRepeat: boolean }

export interface Steer {
  change: SteerChange
  /** One sentence: what changes next and why. */
  sentence: string
  next: NextChapter | null
  /** Which rule fired, for the admin demo. */
  rule: string
}

const clampScore = (n: number) => Math.max(0, Math.min(10, Math.round(n)))

/**
 * Steer the next chapter from the check-ins so far (newest last).
 * `plan` gives the next chapter as planned and the alternates for the swap.
 */
export function steer(history: CheckIn[], plan: { next: NextChapter; alternates: string[]; leadName?: (id: string) => string }): Steer {
  const last = history.at(-1)
  if (!last) return { change: 'keep', sentence: 'No check-in yet, so the plan holds.', next: plan.next, rule: 'keep' }
  const name = plan.leadName ?? ((id: string) => id)
  const before = clampScore(last.before)
  const after = clampScore(last.after)
  const delta = after - before
  const prev = history.at(-2)
  const noteCrisis = last.note ? !screenBrief(last.note).allowSession : false
  const lowTwice = prev !== undefined && clampScore(prev.after) <= 2 && after <= 2
  const falling = history.length >= 3 && history.slice(-3).every((h, i, xs) => i === 0 || clampScore(h.after) < clampScore(xs[i - 1].after))
  if (noteCrisis || lowTwice || falling) {
    return { change: 'referral', next: null, rule: 'referral', sentence: noteCrisis ? 'What you wrote matters more than the next chapter, so the plan pauses and the helplines are here now.' : 'Your check-ins have stayed low, so we’ve paused the plan and suggest talking to a doctor or therapist; the chapters will be here alongside.' }
  }
  if (delta <= -2) {
    const minutes = Math.max(3, plan.next.minutes - 2)
    return { change: 'dose-down', rule: 'dose-down', next: { ...plan.next, minutes }, sentence: `You felt worse after this one, so the next chapter is shorter (${minutes} minutes) and gentler.` }
  }
  if (Math.abs(delta) < 1 && prev && prev.lead === last.lead && Math.abs(clampScore(prev.after) - clampScore(prev.before)) < 1) {
    const alt = plan.alternates.find((a) => a !== last.lead) ?? plan.next.lead
    return { change: 'swap', rule: 'swap', next: { ...plan.next, lead: alt }, sentence: `Two chapters of ${name(last.lead).toLowerCase()} haven’t shifted much, so next time we’ll try ${name(alt).toLowerCase()} at the same length.` }
  }
  if (delta >= 3 && prev && clampScore(prev.after) > clampScore(prev.before)) {
    return { change: 'pace-up', rule: 'pace-up', next: { ...plan.next, skipRepeat: true }, sentence: 'It’s working, so we’ll move a little faster: the next chapter is new instead of a repeat.' }
  }
  return { change: 'keep', rule: 'keep', next: plan.next, sentence: delta > 0 ? 'A small lift counts; the plan holds and the next chapter builds on it.' : 'Thanks: the plan holds for now, and changes if the next one feels the same.' }
}

/** Every crisis pattern id the check-in note can trigger (the same list the brief uses). */
export const NOTE_PATTERNS = CRISIS_PATTERNS.map((p) => p.id)
