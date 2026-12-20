import type { CheckIn } from '../lib/journey'
import type { CoachMoment } from './coach'
import { layerOf, type KickFlip } from './kickstart'
import { dayIndex, journeyProgress, type JourneyProgress, type Milestone, type MilestoneId } from './milestones'
import { plainPractice } from './plainNames'

/**
 * Design v15's Progress in v14's look (U336, the business owner: "What happened
 * to this nice view? It's v14."): v14's one sentence over a line, the dark
 * next-chapter card, the quiet rows, filled from the person's own plan. One
 * coach moment at most, said as a quiet line under the card, and only when
 * it adds something (a change to try). Pure.
 */
export interface ProgressHomeV15 {
  /** Which moment drives the page, for tests and `data-v15-home`. */
  state: 'new' | 'first-tonight' | 'tonight' | 'done' | 'milestone' | 'streak' | 'missed' | 'stall'
  sentence: string
  /** The line: the check-in moods, oldest first; empty until there are two. */
  curve: number[]
  card: { title: string; why: string; minutes: string | null; action: 'play' | 'start' }
  /** The one coach moment worth a line here, with its action. */
  note: { text: string; action: { label: string; ask: string } } | null
  /** The milestone reached with today's chapter, if any. */
  reached: MilestoneId | null
}

const JUST_REACHED: Record<MilestoneId, string> = {
  m1: 'Chapter 1 done. It’s a start.',
  m2: 'Three nights in a row.',
  m3: 'It feels easier now.',
  m4: 'Halfway there.',
  m5: 'You made it.',
}

/** The milestone this chapter reached: reached with every check-in, not with the ones before today. */
export function reachedToday(checkIns: CheckIn[], milestones: Milestone[], now = Date.now()): MilestoneId | null {
  const today = dayIndex(now)
  const before = checkIns.filter((c) => dayIndex(c.at) < today)
  if (before.length === checkIns.length) return null
  const was = journeyProgress(before, milestones, now).reached
  const is = journeyProgress(checkIns, milestones, now).reached
  return is.filter((id) => !was.includes(id)).at(-1) ?? null
}

/**
 * A long line is a centred moving average (about a fifth of the line, at
 * least three), so single nights on a five-point scale do not make it steps.
 */
export function smoothCurve(moods: number[]): number[] {
  if (moods.length <= 6) return moods
  const half = Math.max(1, Math.round(moods.length / 10))
  return moods.map((_, i) => {
    const w = moods.slice(Math.max(0, i - half), i + half + 1)
    return w.reduce((s, m) => s + m, 0) / w.length
  })
}

/** The right end of the line: when the last check-in was. */
export const lastLabel = (daysSinceLast: number) => (daysSinceLast <= 0 ? 'Today' : daysSinceLast === 1 ? 'Last night' : `${daysSinceLast} days ago`)

function lastNight(mood: number): string {
  if (mood >= 4) return 'Last night felt good.'
  if (mood === 3) return 'Last night felt okay.'
  return 'Last night was hard. You’re still here.'
}

export function progressHomeV15(input: {
  flip: KickFlip | null
  minutes: number | null
  checkIns: CheckIn[]
  milestones: Milestone[]
  progress: JourneyProgress | null
  coach: CoachMoment
  now?: number
}): ProgressHomeV15 {
  const { flip, checkIns, milestones, progress, coach, now = Date.now() } = input
  if (!flip || !progress) {
    return {
      state: 'new',
      sentence: 'Your path starts here.',
      curve: [],
      card: { title: 'Start your first plan', why: 'Two questions, then chapter 1', minutes: null, action: 'start' },
      note: null,
      reached: null,
    }
  }
  const next = Math.min(progress.done + 1, flip.shape.chapters)
  const practice = plainPractice(flip.leads[layerOf(next, flip.shape)].lead)
  const minutes = input.minutes ? `${input.minutes} min` : null
  const curve = checkIns.length >= 2 ? smoothCurve(checkIns.map((c) => c.mood)) : []
  const card = (why: string) => ({ title: `Chapter ${next} · ${practice}`, why, minutes, action: 'play' as const })
  const reached = progress.playedToday ? reachedToday(checkIns, milestones, now) : null
  const base = { curve, reached, note: null }

  if (coach.kind === 'missed') return { ...base, state: 'missed', sentence: 'Welcome back. No catching up needed.', card: card('Picks up where you left off') }
  if (coach.kind === 'stall') {
    return {
      ...base,
      state: 'stall',
      sentence: 'About the same lately.',
      card: card(progress.playedToday ? 'Tomorrow, when you’re ready' : 'Builds on last night'),
      note: coach.ask ? { text: coach.line, action: { label: coach.action.label, ask: coach.ask } } : null,
    }
  }
  if (progress.playedToday) {
    const tomorrow = card('Tomorrow, when you’re ready')
    if (reached) return { ...base, state: 'milestone', sentence: JUST_REACHED[reached], card: tomorrow }
    if (progress.currentStreak >= 3) return { ...base, state: 'streak', sentence: `${progress.currentStreak} nights in a row.`, card: tomorrow }
    return { ...base, state: 'done', sentence: `Chapter ${progress.done} done. Rest well.`, card: tomorrow }
  }
  if (progress.done === 0) return { ...base, state: 'first-tonight', sentence: 'Your first chapter is tonight.', card: card('A few quiet minutes') }
  return { ...base, state: 'tonight', sentence: lastNight(checkIns[checkIns.length - 1].mood), card: card('Builds on last night') }
}
