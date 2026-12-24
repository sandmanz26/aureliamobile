import type { CheckIn } from '../lib/journey'
import { layerOf, type KickFlip } from './kickstart'
import type { JourneyProgress } from './milestones'
import { plainPracticeInline } from './plainNames'

/**
 * Design v15: when Aurelia reaches out, and what it says. One moment at a
 * time, the most needed first; short, human, never guilt. Shown as the card
 * at the top of Create and Progress, and as Aurelia's first message in the
 * chat (the same words). Pure.
 */
export type CoachKind = 'kickstart' | 'missed' | 'stall' | 'streak' | 'tonight' | 'done'

export interface CoachMoment {
  kind: CoachKind
  /** A few words above the title. */
  eyebrow: string
  title: string
  line: string
  /** The one thing to do: play tonight's chapter, open a chat with `ask`, start the kickstart, or look at the path. */
  action: { label: string; to: 'play' | 'chat' | 'start' | 'path' | 'help' }
  /** For `chat`: the request, already written for them (sent only when they press send). */
  ask?: string
}

/** Four check-ins or more, the last four not rising and not high: "it has felt the same". */
export function isStalled(checkIns: CheckIn[]): boolean {
  if (checkIns.length < 4) return false
  const last = checkIns.slice(-4).map((c) => c.mood)
  const mean = last.reduce((s, m) => s + m, 0) / last.length
  return last[3] - last[0] <= 0 && mean <= 3.5
}

export function pickCoachMoment(input: { flip: KickFlip | null; checkIns: CheckIn[]; progress: JourneyProgress | null }): CoachMoment {
  const { flip, checkIns, progress } = input
  if (!flip || !progress) {
    return {
      kind: 'kickstart',
      eyebrow: 'Start here',
      title: 'Start your first plan',
      line: 'Two questions, then tonight’s first chapter.',
      action: { label: 'Start', to: 'start' },
    }
  }
  const next = progress.done + 1
  const layer = flip.leads[layerOf(next, flip.shape)]
  // J436 / U336: plain practice names, never the catalogue's ("Respiratory Awareness").
  const leads = { lead: plainPracticeInline(layer.lead), alternate: plainPracticeInline(layer.alternate) }
  if (progress.daysSinceLast !== null && progress.daysSinceLast >= 2) {
    return {
      kind: 'missed',
      eyebrow: 'Welcome back',
      title: 'No catching up needed',
      line: `Tonight picks up where you left off: chapter ${next}, the same length as before.`,
      action: { label: 'Play tonight', to: 'play' },
    }
  }
  if (isStalled(checkIns)) {
    return {
      kind: 'stall',
      eyebrow: 'One small change',
      title: 'It has felt about the same lately',
      line: `Try ${leads.alternate} instead of ${leads.lead} for three nights, then we look again.`,
      action: { label: 'Talk it through', to: 'chat' },
      ask: `It has felt about the same lately. Can we try ${leads.alternate} instead of ${leads.lead} for three nights?`,
    }
  }
  if (progress.playedToday && progress.currentStreak >= 3) {
    return {
      kind: 'streak',
      eyebrow: `${progress.currentStreak} nights in a row`,
      title: 'Quietly, this is working',
      line: 'Showing up a few nights running is how a habit starts. Rest well.',
      action: { label: 'See your path', to: 'path' },
    }
  }
  if (progress.playedToday) {
    return {
      kind: 'done',
      eyebrow: 'Tonight is done',
      title: 'Rest well',
      line: progress.next ? `${progress.next.remaining} to ${progress.next.milestone.name.toLowerCase()}.` : 'You reached the end of the plan.',
      action: { label: 'See your path', to: 'path' },
    }
  }
  return {
    kind: 'tonight',
    eyebrow: `Chapter ${next} tonight`,
    title: 'Why tonight matters',
    line:
      next === 1
        ? `Your first chapter: ${leads.lead}, a few quiet minutes.`
        : `More ${leads.lead}, building on last night. Small and regular is what moves it.`,
    action: { label: 'Play tonight', to: 'play' },
  }
}
