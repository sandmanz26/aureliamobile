import { z } from 'zod'
import { dayKey } from '../lib/dailyCheckIn'
import { readJson, writeJson } from '../lib/storage'
import { readCheckIns, readPacing, type ChosenFlip, type PacingChoice, type V10CheckIn } from '../v10/store'

/**
 * Design v12 (the warmth explorations): the words and the little state they
 * keep. Light on purpose, like the v10 and v11 stores: no AI model modules,
 * so pages may import it statically.
 *
 * Voice rules (docs/research/v12-warmth-explorations.md): notice, give
 * permission, stay honest. No exclamation marks, no "journey", no scores
 * where a person is the subject.
 */

export const ARRIVING_KEY = 'aurelia.v12.arriving'

/* ------------------------------------------------------------- Welcome */

/** The part of the day, from the clock, or from the end of a shift for a shift worker. */
export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night' | 'after-shift'

export function dayPart(now = new Date(), pacing: PacingChoice = readPacing()): DayPart {
  const h = now.getHours() + now.getMinutes() / 60
  if (pacing.mode === 'shift' && pacing.shiftEnd) {
    const end = Number(pacing.shiftEnd.slice(0, 2)) + Number(pacing.shiftEnd.slice(3, 5)) / 60
    const since = (h - end + 24) % 24
    if (since <= 3) return 'after-shift'
  }
  if (h >= 5 && h < 12) return 'morning'
  if (h >= 12 && h < 17) return 'afternoon'
  if (h >= 17 && h < 22) return 'evening'
  return 'night'
}

/** "Good evening, Adam." A night greeting is quiet; after a shift it says so. */
export function greeting(firstName: string, part: DayPart = dayPart()): string {
  const name = firstName.trim()
  const to = name ? `, ${name}` : ''
  if (part === 'after-shift') return `Welcome home${to}. That was a long shift.`
  if (part === 'night') return `Still up${to}? You’re not alone in that.`
  return `Good ${part}${to}.`
}

/** One line under the greeting that notices where they are, honestly. */
export function noticeLine(list: V10CheckIn[] = readCheckIns(), now = Date.now()): string {
  if (!list.length) return 'This is your space. Nothing to get right here.'
  const last = list[list.length - 1]
  const days = Math.floor((now - last.at) / 86_400_000)
  if (days >= 3) return 'It’s been a few days. No catching up; we’ll start gently.'
  if (last.after > last.before) return `Last time you left a little lighter than you came. Let’s see how today feels.`
  if (last.after < last.before) return 'Last time was a harder one. Today can be shorter and softer.'
  return 'Good to see you again. Today’s chapter is ready when you are.'
}

/* ---------------------------------------------------- How are you arriving? */

export type Arriving = 'heavy' | 'tense' | 'tired' | 'okay' | 'light'
export const ARRIVING: { id: Arriving; label: string; mood: number; reply: string; minutes: number | null }[] = [
  { id: 'heavy', label: 'Heavy', mood: 2, reply: 'Thank you for telling me. Today’s chapter will be short and slow, and help is one tap away if you need more.', minutes: 3 },
  { id: 'tense', label: 'Tense', mood: 4, reply: 'Let’s start with the body and let the rest follow. A longer out-breath first.', minutes: null },
  { id: 'tired', label: 'Tired', mood: 4, reply: 'Then we keep it gentle. You can listen lying down.', minutes: 3 },
  { id: 'okay', label: 'Okay', mood: 6, reply: 'Okay is a fine place to start. Today’s chapter is ready.', minutes: null },
  { id: 'light', label: 'Light', mood: 8, reply: 'Lovely. Let’s use that to practise something you can keep.', minutes: null },
]

const arrivingSchema = z.object({ day: z.string(), id: z.enum(['heavy', 'tense', 'tired', 'okay', 'light']) }).nullable()
/** Today's answer, if any (one per day, kept in this browser). */
export function readArriving(now = new Date()): Arriving | null {
  const a = readJson(ARRIVING_KEY, arrivingSchema, null)
  return a && a.day === dayKey(now) ? a.id : null
}
export const writeArriving = (id: Arriving, now = new Date()) => writeJson(ARRIVING_KEY, { day: dayKey(now), id })

/* ------------------------------------------------ After a chapter, softly */

/** The first line after a chapter: it speaks to the person, then the numbers can follow. */
export function careLine(before: number, after: number): string {
  if (after <= 2) return 'That sounds like a lot to carry tonight. You did something kind for yourself by being here.'
  if (after > before) return 'You gave yourself this, and it helped a little. That counts.'
  if (after < before) return 'Some chapters stir things up before they settle. That’s allowed.'
  return 'Showing up on an ordinary day is how this works. Thank you for being here.'
}

/* ------------------------------------------------------- What helped you */

/** The practice that lifted them most, from their own check-ins: two plays or more, the best average lift. */
export function whatHelped(list: V10CheckIn[] = readCheckIns()): { lead: string; lift: number; plays: number } | null {
  const by = new Map<string, number[]>()
  for (const c of list) by.set(c.lead, [...(by.get(c.lead) ?? []), c.after - c.before])
  const rows = [...by.entries()].filter(([lead, xs]) => lead !== 'unknown' && lead !== 'x' && xs.length >= 2).map(([lead, xs]) => ({ lead, lift: Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10, plays: xs.length }))
  rows.sort((a, b) => b.lift - a.lift || b.plays - a.plays)
  return rows[0] && rows[0].lift > 0 ? rows[0] : null
}

/* ------------------------------------------------------ Gentle milestones */

export const MILESTONES: { at: number; line: string }[] = [
  { at: 7, line: 'Seven chapters. A week of turning towards yourself.' },
  { at: 14, line: 'Fourteen chapters. This is becoming yours.' },
  { at: 21, line: 'Twenty-one chapters. Look how far the small steps went.' },
]
/** The milestone reached most recently, if any. */
export const milestoneFor = (played: number) => [...MILESTONES].reverse().find((m) => played >= m.at) ?? null
/** The next one, to say gently what's ahead. */
export const nextMilestone = (played: number) => MILESTONES.find((m) => played < m.at) ?? null

/* ------------------------------------------------------------ The plan, named */

/** "your plan for good sleep": the plan is named after where it's going, never "of 42". */
export const planName = (f: Pick<ChosenFlip, 'good'>) => `your plan for ${f.good.toLowerCase()}`

/** First name from a full name. */
export const firstName = (full: string) => full.trim().split(/\s+/)[0] ?? ''

/* ------------------------------------------------- Round two (after research) */

/** This month's totals from their own check-ins: never a streak, nothing to lose. */
export function monthTotals(list: V10CheckIn[] = readCheckIns(), now = new Date()): { chapters: number; minutes: number } {
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const mine = list.filter((c) => dayKey(new Date(c.at)).startsWith(ym))
  return { chapters: mine.length, minutes: mine.reduce((t, c) => t + (c.chapter === 1 ? 3 : 10), 0) }
}

/** The change after a chapter in plain words, never a score box. */
export const changeLine = (before: number, after: number) => `You came in at ${before} and leave at ${after}, out of 10.`

/** "Thursday, 11 December". */
export const todayLabel = (now = new Date()) => now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

/**
 * The emotional landscape (12.4): energy against pleasantness, as How We Feel
 * maps it, with the brand's own warm neutrals. Each place holds one or two of
 * the arriving words.
 */
export const LANDSCAPE: { id: 'high-unpleasant' | 'high-pleasant' | 'low-unpleasant' | 'low-pleasant'; label: string; words: Arriving[] }[] = [
  { id: 'high-unpleasant', label: 'Wired', words: ['tense'] },
  { id: 'high-pleasant', label: 'Bright', words: ['light'] },
  { id: 'low-unpleasant', label: 'Drained', words: ['heavy', 'tired'] },
  { id: 'low-pleasant', label: 'Settled', words: ['okay'] },
]

/** How bright the Hearth glow is for an answer (0.35–1); no answer is a steady middle. */
export const glowFor = (a: Arriving | null) => (a === null ? 0.6 : { heavy: 0.35, tired: 0.45, tense: 0.55, okay: 0.75, light: 1 }[a])

/* ------------------------------------------------ Round six: your numbers */

/**
 * The rows of "Your numbers" (round six), read only from their own check-ins,
 * in the manner of Apple Health's list: a value, a unit, when, and a small
 * honest chart. Nothing is invented; an empty list gives empty rows.
 */
export interface NumberRow {
  id: 'left' | 'lift' | 'minutes' | 'weeks'
  label: string
  value: string
  unit: string
  when: string
  chart: 'dots' | 'ranges' | 'bars'
  /** Values 0–1 for dots and bars; [from, to] pairs 0–1 for ranges. */
  points: number[] | [number, number][]
}

const minutesOf = (c: V10CheckIn) => (c.chapter === 1 ? 3 : 10)
const whenOf = (at: number, now: Date) => {
  const days = Math.floor((now.getTime() - at) / 86_400_000)
  return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function numberRows(list: V10CheckIn[] = readCheckIns(), now = new Date()): NumberRow[] {
  const last7 = list.slice(-7)
  const last = list[list.length - 1]
  const when = last ? whenOf(last.at, now) : 'After your first chapter'
  const lifts = last7.map((c) => c.after - c.before)
  const avg = lifts.length ? lifts.reduce((a, b) => a + b, 0) / lifts.length : 0
  const totals = monthTotals(list, now)
  // Chapters in each of the last four weeks, oldest first.
  const weeks = [3, 2, 1, 0].map((w) => list.filter((c) => {
    const d = (now.getTime() - c.at) / 86_400_000
    return d >= w * 7 && d < (w + 1) * 7
  }).length)
  const maxWeek = Math.max(1, ...weeks)
  return [
    { id: 'left', label: 'How you left', value: last ? String(last.after) : '–', unit: 'of 10', when, chart: 'dots', points: last7.map((c) => c.after / 10) },
    { id: 'lift', label: 'Change per chapter', value: last7.length ? `${avg > 0 ? '+' : ''}${Math.round(avg * 10) / 10}` : '–', unit: 'average', when: last7.length ? `Last ${last7.length}` : when, chart: 'ranges', points: last7.map((c) => [c.before / 10, c.after / 10] as [number, number]) },
    { id: 'minutes', label: 'Time for you', value: String(totals.minutes), unit: 'min', when: 'This month', chart: 'bars', points: last7.map((c) => minutesOf(c) / 10) },
    { id: 'weeks', label: 'Chapters', value: String(totals.chapters), unit: 'this month', when: 'By week', chart: 'bars', points: weeks.map((n) => n / maxWeek) },
  ]
}

/** Example lines the composer cycles through, as america.gov does: what people actually say. */
export const ASK_EXAMPLES = [
  'I can’t switch my head off tonight',
  'Something short before a hard meeting',
  'I want to sleep, not scroll',
  'My chest feels tight after work',
  'Help me be kinder to myself today',
]
