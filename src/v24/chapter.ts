import type { Journey } from '../lib/journey'
import { kickFlip, type KickFlip, type KickId } from '../v15/kickstart'
import { LIGHT_MINUTES, type Practice } from '../v18/practice'
import { readOpen, riskToday } from '../v18/store'
import { byId19, tonight19 } from '../v19/tonight'
import { reportError } from '../lib/monitoring'
import { minutesFor, minutesKey } from '../v19/brain'

/**
 * Design v24: tonight's chapter as a real practice, with no guided journey underneath. The goal is the one the person
 * gave on Welcome (`lib/journey.ts`); it is read as one of the brain's four plans. Design 8 has six goals and the brain
 * four plans, so two goals share a plan (an assumption, to be checked with the clinical lead):
 * calm → less stress, regulate, clarity and focus → worry less (regulate as design 15 maps it), energy → lift a low mood.
 */
export const KICK_OF: Record<string, KickId> = { sleep: 'sleep', calm: 'stress', regulate: 'worry', clarity: 'worry', focus: 'worry', energy: 'mood' }
export const flipOf = (goal: string | null | undefined): KickFlip => kickFlip(KICK_OF[goal ?? ''] ?? 'sleep') ?? kickFlip('sleep')!

export interface NextV24 {
  /** `risk`: something typed today read as risk, so no chapter is offered. */
  state: 'risk' | 'carry' | 'play'
  n: number
  practice: Practice | null
  minutes: number
  /** One short line: why this one. Empty when there is nothing true to say. */
  why: string
  /** A shorter one can be offered (not when it is already the short one, or half played). */
  shorter: boolean
  /** Seconds already played of a chapter left half-way. */
  at: number
}

/** What the next-chapter card says and does, from what this browser keeps. `length` is the minutes chosen on Welcome. */
export function nextV24(journey: Journey, length: number, now = Date.now()): NextV24 {
  const flip = flipOf(journey.goal)
  const n = Math.min(journey.checkIns.length + 1, flip.shape.chapters)
  if (riskToday(now)) return { state: 'risk', n, practice: null, minutes: 0, why: '', shorter: false, at: 0 }
  const half = readOpen(journey.slug, n, now)
  if (half) return { state: 'carry', n, practice: byId19(half.practice), minutes: half.minutes, why: '', shorter: false, at: half.t }
  const pick = tonight19(flip, journey.checkIns, n - 1, minutesKey(length))
  const minutes = pick?.chapter.minutes ?? minutesKey(length)
  return { state: 'play', n, practice: pick?.practice ?? null, minutes, why: pick?.why ?? '', shorter: minutes > LIGHT_MINUTES, at: 0 }
}

/** The chapter the player is asked for: the half-played one, a shorter one (`?min=3`), or tonight's. */
export function chapterV24(journey: Journey, length: number, asked: number | null): { n: number; practice: Practice; minutes: number } | null {
  const flip = flipOf(journey.goal)
  const n = Math.min(journey.checkIns.length + 1, flip.shape.chapters)
  const half = readOpen(journey.slug, n)
  const left = half ? byId19(half.practice) : null
  // J532: the minutes are always inside the script's own range. A 3-minute script asked for 10 was stretched to 10,
  // with silences of over two minutes; a half-played chapter's stored minutes are held to the same range.
  if (half && left) return { n, practice: left, minutes: minutesFor(left.id, half.minutes) ?? half.minutes }
  const want = asked !== null && Number.isFinite(asked) && asked > 0 ? asked : null
  const pick = tonight19(flip, journey.checkIns, n - 1, want ?? minutesKey(length))
  // Nothing to offer is a fault of the pack or of what is stored, never a normal day: it is reported (no user content).
  if (!pick) reportError(new Error('v24: no chapter could be picked'), { source: 'v24.chapter' })
  return pick ? { n, practice: pick.practice, minutes: pick.chapter.minutes } : null
}

export const leftV24 = (seconds: number) => (seconds < 60 ? 'Less than a minute left' : `${Math.ceil(seconds / 60)} min left`)

/**
 * The plan a goal from Welcome starts (J524): the plan's own recording is the bed, so a chapter has one. The name is
 * the goal in the person's words ("Sleep better"), never a catalogue title.
 */
export function planStartV24(goal: string, label: string): Omit<Journey, 'checkIns'> {
  const slug = flipOf(goal).slug
  return { goal, name: label, slug, href: `/play/${slug}` }
}

/**
 * A chapter starts from the person's tap and from nothing else (J524): the tap arms it, the chapter screen reads it
 * once. Coming back to the screen another way (Back, a typed address) shows it paused, with Play.
 */
let armedAt = 0
export const armChapter = (now = Date.now()) => void (armedAt = now)
export const chapterArmed = (now = Date.now()) => now - armedAt >= 0 && now - armedAt < 4000
