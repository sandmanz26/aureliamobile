import type { CoachKind } from '../v15/coach'
import { STREAK_NIGHTS, type JourneyProgress, type Milestone } from '../v15/milestones'
import type { PlanShape } from '../v15/kickstart'

/**
 * Design v18: the words and shapes Today chooses. Pure. Written for someone who is tired, worried or low: being awake
 * at 3am is met, not corrected; nothing counts against the person; a hard night is answered, not graded.
 */
export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night'
export const timeOfDay = (hour: number): TimeOfDay => (hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : hour < 22 ? 'evening' : 'night')

export function greeting(hour: number): string {
  if (hour < 5) return 'Still awake. That is okay.'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** How the light is, by what Aurelia is saying: resting when tonight is done, soft after nights away. */
export type SunMood = 'full' | 'rest' | 'soft'
export const sunMood = (kind: CoachKind): SunMood => (kind === 'done' || kind === 'streak' ? 'rest' : kind === 'missed' || kind === 'stall' ? 'soft' : 'full')

export const LIGHTER_ASK = 'I am not up to tonight’s chapter. Is there something lighter?'

/** One minute of slow breathing: six breaths of four seconds in and six out. */
export const BREATHS = 6
export const breathWord = (phase: 'in' | 'out') => (phase === 'in' ? 'Breathe in' : 'And let it go')
export const afterBreath = (done: number) => (done >= BREATHS ? 'That was one slow minute. Ready when you are.' : done > 0 ? 'A few slow breaths. Ready when you are.' : '')

/* ------------------------------------------------------------------ the road */

export interface RoadStop {
  kind: 'chapter' | 'milestone'
  /** The chapter number, or the milestone's number (1–5). */
  n: number
  state: 'done' | 'now' | 'next' | 'ahead'
  /** Under a milestone, and under tonight's chapter. */
  label?: string
}

/** The chapter after which a milestone sits on the road (the streak one after the third night). */
export const milestoneChapter = (m: Milestone, shape: PlanShape) => Math.min(m.chapter ?? m.streak ?? STREAK_NIGHTS, shape.chapters)

/**
 * The whole plan as one line: a dot per chapter and a light where each milestone sits. The person sees how far it
 * is, where they are and what comes next, without a number to keep up with.
 */
export function roadStops(shape: PlanShape, milestones: Milestone[], progress: Pick<JourneyProgress, 'done' | 'reached' | 'next'> & { playedToday?: boolean }): RoadStop[] {
  const stops: RoadStop[] = []
  const now = Math.min(progress.done + 1, shape.chapters)
  const all = progress.done >= shape.chapters
  for (let c = 1; c <= shape.chapters; c++) {
    stops.push({ kind: 'chapter', n: c, state: c <= progress.done ? 'done' : c === now && !all ? 'now' : 'ahead', label: c === now && !all ? (progress.playedToday ? 'Next' : 'Tonight') : undefined })
    for (const m of milestones) {
      if (milestoneChapter(m, shape) !== c) continue
      stops.push({ kind: 'milestone', n: m.n, state: progress.reached.includes(m.id) ? 'done' : progress.next?.milestone.id === m.id ? 'next' : 'ahead', label: m.name })
    }
  }
  return stops
}

/**
 * How far along the stretch to the next light, before and after the chapter just played (0–1), for the filling bar.
 * A chapter light is measured in chapters since the one before it; the nights-in-a-row light in nights. With no light
 * left the stretch is whole.
 */
export function stretch(milestones: Milestone[], progress: Pick<JourneyProgress, 'done' | 'currentStreak' | 'next'>): { from: number; to: number } {
  const next = progress.next?.milestone
  if (!next) return { from: 1, to: 1 }
  const clamp = (x: number) => Math.min(1, Math.max(0, x))
  if (next.streak) return { from: clamp((progress.currentStreak - 1) / next.streak), to: clamp(progress.currentStreak / next.streak) }
  const end = next.chapter ?? progress.done
  const start = Math.max(0, ...milestones.filter((m) => m.chapter !== null && m.chapter < end).map((m) => m.chapter ?? 0))
  const span = Math.max(1, end - start)
  return { from: clamp((progress.done - 1 - start) / span), to: clamp((progress.done - start) / span) }
}

/* ------------------------------------------------------------------ after a chapter */

/** The feeling scale's words (the check-in's own five steps, said the way a person would). */
export const FEEL_WORDS = ['Heavy', 'Uneasy', 'Okay', 'Lighter', 'At ease'] as const

/**
 * What Aurelia says back (natural-conversation C7, C8). A hard answer is reflected in the person's own word first,
 * with no cheer and no push to do more; a good one is noted without fuss. No time words: a chapter can be played at
 * any hour.
 */
export function afterWords(mood: number): { title: string; line: string } {
  const word = FEEL_WORDS[Math.min(5, Math.max(1, mood)) - 1]
  if (mood <= 2) return { title: 'Thank you for saying so', line: `${word} is a real answer. Nothing to fix right now, and this chapter still counts.` }
  if (mood === 3) return { title: 'Noted, as it is', line: 'Okay is a real answer. Small and regular is what moves it.' }
  return { title: 'Good. Keep that with you', line: 'Let it be as easy as it is. Nothing more to do for now.' }
}

/** The last button after a chapter: Rest well in the evening and at night, Done at any other hour. */
export const restLabel = (hour: number) => (hour >= 17 || hour < 5 ? 'Rest well' : 'Done for now')
