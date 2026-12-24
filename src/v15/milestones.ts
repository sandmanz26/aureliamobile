import { MOOD_LABELS, type CheckIn } from '../lib/journey'
import { PLAN_SHAPE, flipName, type KickFlip, type PlanShape } from './kickstart'

/**
 * Design v15: the five milestones of a StateFlip, from its plan, and where a
 * person is on them, from their own check-ins (`aurelia.journey`, one per
 * chapter played). A calm path, not a game: no points, nothing that breaks,
 * and a missed night never takes a milestone back. Pure.
 */
export type MilestoneId = 'm1' | 'm2' | 'm3' | 'm4' | 'm5'

export interface Milestone {
  id: MilestoneId
  /** 1–5, as the path counts them. */
  n: number
  name: string
  /** What it means, one line. */
  line: string
  /** Chapters played to reach it, or null for the one that counts nights in a row. */
  chapter: number | null
  /** Nights in a row needed (m2 only). */
  streak?: number
  /** What changed, said at the moment it is reached. */
  changed: string
}

export const STREAK_NIGHTS = 3

export function milestonesFor(k: Pick<KickFlip, 'bad' | 'good'> & { shape?: PlanShape }): Milestone[] {
  const shape = k.shape ?? PLAN_SHAPE
  return [
    { id: 'm1', n: 1, name: 'First calm night', line: 'Chapter 1, and how it felt after.', chapter: 1, changed: 'You took the first step. Most people never do.' },
    { id: 'm2', n: 2, name: 'Three nights in a row', line: 'A rhythm starting.', chapter: null, streak: STREAK_NIGHTS, changed: 'Three nights in a row is how a habit starts.' },
    { id: 'm3', n: 3, name: 'It feels easier', line: 'Winding down comes more easily.', chapter: shape.x, changed: 'The first stretch of the plan is done: the practice is starting to come on its own.' },
    { id: 'm4', n: 4, name: 'Halfway', line: 'It is becoming a habit.', chapter: shape.y, changed: 'Halfway. The practice is part of your evenings now.' },
    { id: 'm5', n: 5, name: 'Arrived', line: `${flipName(k)}.`, chapter: shape.chapters, changed: `${flipName(k)}. This is the change you came for.` },
  ]
}

const DAY = 86_400_000
/** Local calendar day number, so "in a row" means calendar nights, not 24-hour windows. */
export const dayIndex = (t: number) => {
  const d = new Date(t)
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / DAY)
}

export interface JourneyProgress {
  /** Chapters played (one check-in each). */
  done: number
  longestStreak: number
  /** Nights in a row ending today or yesterday; 0 otherwise. */
  currentStreak: number
  playedToday: boolean
  /** Whole days since the last check-in; null before the first. */
  daysSinceLast: number | null
  reached: MilestoneId[]
  next: { milestone: Milestone; remaining: string } | null
}

/** `unanswered` (v18, J498): times of chapters played whose check-in was declined or slept through; they count too. */
export function journeyProgress(checkIns: CheckIn[], milestones: Milestone[], now = Date.now(), unanswered: number[] = []): JourneyProgress {
  const days = [...new Set([...checkIns.map((c) => c.at), ...unanswered].map((at) => dayIndex(at)))].sort((a, b) => a - b)
  let longest = 0
  let run = 0
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1
    longest = Math.max(longest, run)
  }
  const today = dayIndex(now)
  const last = days.at(-1)
  const currentStreak = last !== undefined && today - last <= 1 ? run : 0
  const done = checkIns.length + unanswered.length
  const reachedOne = (m: Milestone) => (m.streak ? longest >= m.streak : done >= (m.chapter ?? Infinity))
  const reached = milestones.filter(reachedOne).map((m) => m.id)
  const nextM = milestones.find((m) => !reachedOne(m)) ?? null
  const remaining = !nextM
    ? ''
    : nextM.streak
      ? `${Math.max(1, nextM.streak - currentStreak)} more ${nextM.streak - currentStreak === 1 ? 'night' : 'nights'} in a row`
      : `${(nextM.chapter ?? 0) - done} more ${(nextM.chapter ?? 0) - done === 1 ? 'chapter' : 'chapters'}`
  return {
    done,
    longestStreak: longest,
    currentStreak,
    playedToday: last === today,
    daysSinceLast: last === undefined ? null : today - last,
    reached,
    next: nextM ? { milestone: nextM, remaining } : null,
  }
}

const word = (mood: number) => MOOD_LABELS[Math.min(5, Math.max(1, Math.round(mood))) - 1]
const avg = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / (xs.length || 1)

/**
 * One meaningful sentence at a milestone, from the check-ins up to it. With
 * example check-ins it says so: `example` puts "Example:" in front.
 */
export function milestoneInsight(id: MilestoneId, checkIns: CheckIn[], example: boolean): string {
  const moods = checkIns.map((c) => c.mood)
  const text = (() => {
    if (!moods.length) return 'Your first check-in will start your story here.'
    if (id === 'm1') return `After your first chapter you felt ${word(moods[0]).toLowerCase()}.`
    if (id === 'm2') {
      const three = moods.slice(-STREAK_NIGHTS).map((m) => word(m).toLowerCase())
      return `Three evenings in a row: ${three.join(', ')}.`
    }
    const k = Math.min(3, Math.floor(moods.length / 2)) || 1
    const early = avg(moods.slice(0, k))
    const late = avg(moods.slice(-k))
    if (id === 'm3' || id === 'm5') {
      if (late - early >= 0.5) return `Your evenings moved from ${word(early).toLowerCase()} to ${word(late).toLowerCase()}.`
      return `Your evenings have held at ${word(late).toLowerCase()}. Steady counts too.`
    }
    const good = moods.filter((m) => m >= 4).length
    return `${good} of your ${moods.length} check-ins were pleasant or better.`
  })()
  return example ? `Example: ${text}` : text
}

/** Milestones reached and not yet celebrated, oldest first. */
export const unseenMilestones = (reached: MilestoneId[], seen: readonly string[]) => reached.filter((id) => !seen.includes(id))
