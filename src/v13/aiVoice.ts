/**
 * v13 Progress → Overview in Aurelia's own voice (U274, J370).
 *
 * Three short blocks the business owner already saw as a proposal:
 *  - "What I noticed": one or two plain-language insights, each with a quiet
 *    line saying what it was read from ("from 6 check-ins and 3 chats");
 *  - "Did I get that right?": a one-tap yes or a one-tap correction, kept on
 *    this device, that changes the wording ("You told me…");
 *  - "What I'll adjust next": one sentence built from the brain's steer() on
 *    the check-ins and the journey's next chapter.
 * No scores, no analytics words. Rough is written to be kind first.
 *
 * Pure apart from the feedback in storage; no React.
 */
import { z } from 'zod'
import { steer, type CheckIn as SteerCheckIn } from '../brain'
import { readJson, writeJson } from '../lib/storage'
import type { ProgressDemoState, WellnessOverviewModel } from './progressSessions'

export const VOICE_FEEDBACK_KEY = 'aurelia.v13.noticedFeedback'

export interface Noticed {
  text: string
  /** "from 6 check-ins and 3 chats" */
  source: string
}

export interface Correction {
  id: string
  /** What the person taps: "It’s been harder than that". */
  label: string
  /** How the first insight reads afterwards, in Aurelia's voice. */
  rewrite: string
}

/** 'yes' after 👍, a correction id after ✏️, null before either. */
export type VoiceFeedback = 'yes' | string | null

export interface AiVoice {
  noticed: Noticed[]
  /** Null when there is nothing to confirm yet. */
  confirm: { question: string; corrections: Correction[] } | null
  /** Shown after 👍 or a correction. */
  thanks: string | null
  adjust: string
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function sourceLine(checkIns: number, chats: number): string {
  if (checkIns === 0 && chats === 0) return 'from your first answers'
  const parts = [checkIns ? plural(checkIns, 'check-in', 'check-ins') : null, chats ? plural(chats, 'chat', 'chats') : null].filter(Boolean)
  return `from ${parts.join(' and ')}`
}

/** A small, honest steer history per state: mood before → after on a 0–10 scale. */
const HISTORY: Record<ProgressDemoState, SteerCheckIn[]> = {
  first_time: [],
  active: [
    { chapter: 5, before: 4, after: 6, lead: 'breath' },
    { chapter: 6, before: 5, after: 6, lead: 'breath' },
  ],
  rough: [
    { chapter: 2, before: 5, after: 6, lead: 'breath' },
    { chapter: 3, before: 4, after: 2, lead: 'breath' },
  ],
}

const CORRECTIONS: Record<ProgressDemoState, Correction[]> = {
  first_time: [
    { id: 'days', label: 'It’s more my days than my nights', rewrite: 'You told me it’s your days more than your nights, so I’ll start there.' },
    { id: 'unsure', label: 'I’m not sure yet', rewrite: 'You’re not sure yet, and that’s fine. We’ll find it together as we go.' },
  ],
  active: [
    { id: 'harder', label: 'It’s been harder than that', rewrite: 'You told me it’s been harder than it looks, so I won’t read too much into the good nights.' },
    { id: 'work', label: 'It’s more about work than sleep', rewrite: 'You told me work is the bigger weight, so I’ll lean on the after-work chapters.' },
  ],
  rough: [
    { id: 'worse', label: 'It’s heavier than that', rewrite: 'You told me it’s heavier than I said. Thank you for telling me. We’ll go as slowly as you need.' },
    { id: 'better', label: 'It’s getting a bit better', rewrite: 'You told me it’s easing a little. I’m glad. We’ll keep things light for a few more days anyway.' },
  ],
}

function adjustSentence(state: ProgressDemoState, model: WellnessOverviewModel, feedback: VoiceFeedback): string {
  const journey = model.journeys.find((j) => j.isPrimary) ?? model.journeys.find((j) => j.mood === 'dip') ?? model.journeys[0]
  const planned = { chapter: journey?.nextChapter.number ?? 1, minutes: journey?.nextChapter.minutes ?? 5, lead: 'breath', skipRepeat: false }
  const s = steer(HISTORY[state], { next: planned, alternates: ['breath', 'body-scan'] })
  const minutes = s.next?.minutes ?? planned.minutes
  const title = journey?.nextChapter.title
  if (feedback === 'worse' || feedback === 'harder') {
    return `I’ll keep your next chapters short and soft, about ${Math.max(3, minutes - 2)} minutes, and check in with you before anything new.`
  }
  switch (s.change) {
    case 'referral':
      return 'I’d like you to have a person on your side too, so I’ll show you where to find one, and your chapters stay here alongside.'
    case 'dose-down':
      return `Last time left you feeling lower, so your next chapter will be shorter and gentler: ${minutes} minutes, nothing to keep up with.`
    case 'swap':
      return `The same practice hasn’t shifted much lately, so next time I’ll try something different at the same length.`
    case 'pace-up':
      return `You’ve been lifting after each chapter, so I’ll move on a little sooner${title ? `: ${title} is next` : ''}.`
    case 'keep':
      if (state === 'first_time') return `I’ll keep your first chapters short, about ${minutes} minutes, until I know what suits you.`
      return `Your plan holds: ${title ? `${title}, ` : ''}${minutes} minutes, and I’ll adjust after your next check-in.`
  }
}

export function buildAiVoice(model: WellnessOverviewModel, feedback: VoiceFeedback = null): AiVoice {
  const state = model.demoState
  const checkIns = state === 'first_time' ? 0 : model.totalChaptersCompleted
  const chats = state === 'first_time' ? 0 : model.totalChats
  const source = sourceLine(checkIns, chats)

  let noticed: Noticed[]
  let question: string
  if (state === 'first_time') {
    noticed = [{ text: 'You came here wanting calmer nights and a quieter mind. After a few chats I’ll tell you what I see, in plain words.', source }]
    question = 'Is that what you’d like help with?'
  } else if (state === 'rough') {
    noticed = [
      { text: 'Your nights have been shorter this week, and the days have felt heavier because of it. That’s a lot to carry, and it isn’t a step back.', source },
      { text: 'Short breathing breaks still helped, even on the hardest evenings.', source: sourceLine(Math.min(3, checkIns), 0) },
    ]
    question = 'Did I get that right?'
  } else {
    noticed = [
      { text: 'You’ve been sleeping more steadily on nights you do the slow-breathing chapter.', source },
      { text: 'Midweek evenings are when work tends to stay with you.', source: sourceLine(0, chats) },
    ]
    question = 'Did I get that right?'
  }

  const corrections = CORRECTIONS[state]
  const picked = feedback && feedback !== 'yes' ? corrections.find((c) => c.id === feedback) : undefined
  if (picked) noticed = [{ text: picked.rewrite, source: 'from what you told me' }, ...noticed.slice(1)]

  return {
    noticed,
    confirm: feedback ? null : { question, corrections },
    thanks: feedback === 'yes' ? 'Thank you. I’ll keep going this way.' : picked ? 'Thank you, I’ve changed it.' : null,
    adjust: adjustSentence(state, model, feedback),
  }
}

const feedbackSchema = z.record(z.string(), z.string())

export function readVoiceFeedback(state: ProgressDemoState): VoiceFeedback {
  return readJson<Record<string, string>>(VOICE_FEEDBACK_KEY, feedbackSchema, {})[state] ?? null
}

export function writeVoiceFeedback(state: ProgressDemoState, value: VoiceFeedback): void {
  const all = readJson<Record<string, string>>(VOICE_FEEDBACK_KEY, feedbackSchema, {})
  if (value === null) delete all[state]
  else all[state] = value
  writeJson(VOICE_FEEDBACK_KEY, all)
}
