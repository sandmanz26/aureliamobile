import { z } from 'zod'
import { markPrompted } from '../lib/chatActivity'
import { dayKey, entryFor, readDaily, saveEntry } from '../lib/dailyCheckIn'
import { readJson, writeJson } from '../lib/storage'

/**
 * Design v10 (U261): what the seven approved features keep in this browser
 * until accounts exist. Light on purpose: the AI model modules (the model's public API) are
 * imported lazily by the v10 screens, never from here.
 */

export const FLIP_KEY = 'aurelia.v10.flip'
export const CONDITIONS_KEY = 'aurelia.v10.conditions'
export const PACING_KEY = 'aurelia.v10.pacing'
export const CHECKINS_KEY = 'aurelia.v10.checkins'

/** The StateFlip the person's plan follows (from the first chapter or a brief). */
export interface ChosenFlip { id: string; title: string; bad: string; good: string }
const flipSchema = z.object({ id: z.string(), title: z.string(), bad: z.string(), good: z.string() }).nullable()
export const readFlip = (): ChosenFlip | null => readJson(FLIP_KEY, flipSchema, null)
export const writeFlip = (f: ChosenFlip) => writeJson(FLIP_KEY, f)

/** The sleep StateFlip: the plan a person with no brief yet is shown. */
export const DEFAULT_FLIP: ChosenFlip = { id: 'SF-PHY-01', title: 'Bad sleep → good sleep', bad: 'Bad sleep', good: 'Good sleep' }

/** Health notes the person chose to share (never asked before chapter 1). */
const CONDITION_IDS = ['asthma', 'pregnancy', 'heart', 'epilepsy', 'trauma', 'bereavement', 'depression'] as const
export type ConditionId = (typeof CONDITION_IDS)[number]
export const readConditions = (): ConditionId[] => readJson(CONDITIONS_KEY, z.array(z.enum(CONDITION_IDS)), [])
export const writeConditions = (c: ConditionId[]) => writeJson(CONDITIONS_KEY, c)

export type PacingId = 'standard' | 'short-track' | 'carer' | 'shift'
export interface PacingChoice { mode: PacingId; time: string; minutes: number; shiftEnd?: string }
const pacingSchema = z.object({ mode: z.enum(['standard', 'short-track', 'carer', 'shift']), time: z.string().regex(/^\d{2}:\d{2}$/), minutes: z.number().int().min(3).max(60), shiftEnd: z.string().regex(/^\d{2}:\d{2}$/).optional() })
export const DEFAULT_PACING: PacingChoice = { mode: 'standard', time: '21:00', minutes: 10 }
/** A chapter's planned length after chapter 1 (the plans' own default sitting). */
export const PLANNED_MINUTES = 10
export const readPacing = (): PacingChoice => readJson(PACING_KEY, pacingSchema, DEFAULT_PACING)
export const writePacing = (p: PacingChoice) => writeJson(PACING_KEY, p)

/** One 0–10 check-in, before and after a chapter (CHECK_IN_ITEM). */
export interface V10CheckIn { chapter: number; before: number; after: number; lead: string; at: number }
const checkInSchema = z.array(z.object({ chapter: z.number().int().min(1), before: z.number().min(0).max(10), after: z.number().min(0).max(10), lead: z.string(), at: z.number() }))
export const readCheckIns = (): V10CheckIn[] => readJson(CHECKINS_KEY, checkInSchema, [])
export function addV10CheckIn(c: V10CheckIn): V10CheckIn[] {
  const next = [...readCheckIns(), c]
  writeJson(CHECKINS_KEY, next)
  return next
}

/** 0–10 → the daily check-in's five faces (1–5), so one answer serves both. */
export const toDailyMood = (score: number) => Math.min(5, Math.max(1, Math.round(score / 2.5) + 1))

/** The person's country for the helpline route, from the browser's language ("en-GB" → "GB"). */
export function countryFromLocale(lang = typeof navigator === 'undefined' ? '' : navigator.language): string {
  const m = /[-_]([A-Za-z]{2})\b/.exec(lang)
  return m ? m[1].toUpperCase() : 'other'
}

/** The catalogue recording that stands in for each planned StateFlip's chapter until audio is generated. */
const STAND_IN: Record<string, string> = { 'SF-PHY-01': 'night-rain-sleep', 'SF-EMO-11': 'ocean-breath', 'SF-EMO-02': 'deep-grounding', 'SF-EMO-01': 'golden-hour' }
export const standInSlug = (flip: string) => STAND_IN[flip] ?? 'inner-frequency'

/** Plain words for a StateFlip title: "Persistent stress → tranquility" → "From persistent stress to tranquility". */
export function plainFlip(f: Pick<ChosenFlip, 'bad' | 'good'>): string {
  return `From ${f.bad.toLowerCase()} to ${f.good.toLowerCase()}`
}

/** This month, YYYY-MM, local time. */
export function currentMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** Today's daily check-in, from a v10 check-in (0–10), keeping any note; and the once-a-day mark. */
export function fillDailyFrom(after: number, before: number | null, now = new Date()) {
  const today = dayKey(now)
  const prev = entryFor(readDaily(), today)
  saveEntry({ date: today, mood: toDailyMood(after), helped: before === null ? null : after > before, note: prev?.note ?? '' })
  markPrompted(today)
}

/** Records a check-in now; returns the whole history, newest last. */
export const recordCheckIn = (c: Omit<V10CheckIn, 'at'>) => addV10CheckIn({ ...c, at: Date.now() })

/** The person's v10 check-ins as played chapters, the shape `monthlyRecap` reads (0–10 → 0–100). */
export function playedFromCheckIns(flip: string, list = readCheckIns()) {
  return list.map((c) => ({ date: dayKey(new Date(c.at)), flip, chapter: c.chapter, minutes: c.chapter === 1 ? 3 : PLANNED_MINUTES, lead: c.lead, before: c.before * 10, after: c.after * 10 }))
}
