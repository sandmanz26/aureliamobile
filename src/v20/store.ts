import { z } from 'zod'
import { readJson, removeKey, writeJson } from '../lib/storage'

/** Design v20 (J506): what v20 keeps, in this browser only. Words and nights are the person's own; nothing leaves the phone. */
const REMINDER = 'aurelia.v20.reminder'
const WORDS = 'aurelia.v20.words'
const NIGHTS = 'aurelia.v20.nights'
const MOMENTS = 'aurelia.v20.moments'

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
/** `time` = the hour they chose; `asked` = the question was answered or passed, so it is not asked again. */
const reminder = z.object({ time: time.nullable(), asked: z.boolean() })
export type Reminder = z.infer<typeof reminder>
export const readReminder = (): Reminder => readJson(REMINDER, reminder, { time: null, asked: false })
export const writeReminder = (t: string | null) => writeJson(REMINDER, { time: t, asked: true })

/** The word chosen after a chapter, by the time the chapter was played. */
const words = z.array(z.object({ at: z.number(), word: z.string().max(20) }))
export const readWords = () => readJson(WORDS, words, [])
export const addWord = (at: number, word: string) => writeJson(WORDS, [...readWords().filter((w) => w.at !== at), { at, word }])

/** How a night was, by calendar day of the morning it was asked: 1 rough, 2 okay, 3 good; 0 = passed. */
const nights = z.array(z.object({ day: z.number(), night: z.number().int().min(0).max(3) }))
export const readNights = () => readJson(NIGHTS, nights, [])
export const addNight = (day: number, night: number) => writeJson(NIGHTS, [...readNights().filter((n) => n.day !== day), { day, night }])

/** Short helps done outside the plan: only when, and which. */
const moments = z.array(z.object({ at: z.number(), type: z.string().max(40) }))
export const readMoments = () => readJson(MOMENTS, moments, [])
export const addMoment = (type: string, at = Date.now()) => writeJson(MOMENTS, [...readMoments().slice(-49), { at, type }])

/** A new plan starts clean; the reminder stays. */
export function clearPlan20() {
  removeKey(WORDS)
  removeKey(NIGHTS)
  removeKey(MOMENTS)
}
