import { z } from 'zod'
import { addCheckIn } from '../lib/journey'
import { readJson, removeKey, writeJson } from '../lib/storage'
import { dayIndex } from '../v15/milestones'
import type { Health, HealthNote, PracticeId } from './practice'

/** Design v18 (J498): the few things v18 keeps, in this browser only. */
const HEALTH = 'aurelia.v18.health'
const PLAYS = 'aurelia.v18.plays'
const OPEN = 'aurelia.v18.open'
const RISK = 'aurelia.v18.risk'

const note = z.enum(['breathing', 'heart', 'pregnancy', 'pain'])
export const readHealth = (): Health => readJson<HealthNote[] | null>(HEALTH, z.array(note).nullable(), null)
export const writeHealth = (h: Health) => writeJson(HEALTH, h)

/**
 * A chapter that ended without an answer to "How do you feel now?": they said rather not, or fell asleep. It counts
 * all the same. `asked` means Today does not ask about it again.
 */
export interface Play { at: number; asked: boolean }
const plays = z.array(z.object({ at: z.number(), asked: z.boolean() }))
export const readPlays = (): Play[] => readJson(PLAYS, plays, [])
export function addPlay(at = Date.now()): number {
  writeJson(PLAYS, [...readPlays(), { at, asked: false }])
  return at
}
/** The answer arrived: the play becomes a check-in, on the night it was played. */
export function answerPlay(at: number, mood: number) {
  writeJson(PLAYS, readPlays().filter((p) => p.at !== at))
  addCheckIn(mood, at)
}
export const dropQuestion = (at: number) => writeJson(PLAYS, readPlays().map((p) => (p.at === at ? { ...p, asked: true } : p)))
/** The last unanswered chapter, asked about once, within a day and a half, and never while the night is still going. */
export function openQuestion(now = Date.now()): Play | null {
  const p = readPlays().at(-1)
  return p && !p.asked && now - p.at < 36 * 3_600_000 && now - p.at > 3 * 3_600_000 ? p : null
}

/** A chapter left half-way, so it can be carried on (for twelve hours). */
export interface OpenChapter { slug: string; chapter: number; practice: PracticeId; minutes: number; t: number; at: number }
const open = z.object({ slug: z.string(), chapter: z.number(), practice: z.enum(['body-scan', 'noticing', 'tense', 'slow', 'three-good', 'kind', 'senses', 'park']), minutes: z.number(), t: z.number(), at: z.number() }).nullable()
export function readOpen(slug: string | undefined, chapter: number, now = Date.now()): OpenChapter | null {
  const o = readJson<OpenChapter | null>(OPEN, open, null)
  return o && o.slug === slug && o.chapter === chapter && now - o.at < 12 * 3_600_000 ? o : null
}
export const writeOpen = (o: OpenChapter) => writeJson(OPEN, o)
export const clearOpen = () => removeKey(OPEN)

/** Only the day is kept, never the words: that day, talking to someone comes before a chapter. */
export const markRisk = (now = Date.now()) => writeJson(RISK, dayIndex(now))
export const riskToday = (now = Date.now()) => readJson<number | null>(RISK, z.number().nullable(), null) === dayIndex(now)
/** A new plan starts clean; the health note stays. */
export function clearPlan() {
  removeKey(PLAYS)
  removeKey(OPEN)
}
