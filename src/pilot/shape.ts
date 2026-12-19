import { z } from 'zod'

/**
 * The real check-in pilot (U317, J424): the shapes a participant's device sends to /api/pilot. Pure, no React, no
 * storage. The server restates them (api/_lib/pilot.ts; a separate deploy target) and api/_lib/pilot.test.ts checks
 * both accept and refuse the same examples.
 *
 * The check-in is asked the way the simulator asks it from Iteration 3rd on (docs/simulation/board/series-b/
 * iteration3/voices3.mjs): a face, a word or a number, rotating face → word → face → word → number, for before the
 * chapter and now. A face or a word is recorded as its band's top on the 0–10 scale (READING), exactly as the
 * simulated brain records it, so a real run and a simulated run read the same way. Checked against voices3.mjs in
 * shape.test.ts.
 */

export type CheckinFormat = 'face' | 'word' | 'number'
export const FORMATS: CheckinFormat[] = ['face', 'word', 'face', 'word', 'number']
export const WORDS = ['rough', 'low', 'ok', 'good', 'great'] as const
/** The simulator's faces, for the export and the admin page (the app shows its own mood drawings in their place). */
export const FACES = ['😣', '😕', '😐', '🙂', '😄'] as const
/** 0–10 to one of five bands, and the value recorded for a band (its top: 0–2 reads 2, so very low stays very low). */
export const bandOf = (v: number) => (v <= 2 ? 0 : v <= 4 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4)
export const READING = [2, 4, 6, 8, 10] as const

export const formatAt = (i: number): CheckinFormat => FORMATS[((i % FORMATS.length) + FORMATS.length) % FORMATS.length]

/** The value sent for an answer: a band index (face, word) becomes its READING, a number stays itself. */
export const valueOf = (format: CheckinFormat, answer: number) => (format === 'number' ? answer : READING[answer])

export const NOTE_MAX = 280
export const PID = /^p-[a-z2-7]{20}$/
export const CODE = /^[A-HJKMNP-Z2-9]{8}$/
export const ADMIN_HEADER = 'x-pilot-admin-token'

/** Normalises a typed or linked code ("abcd efgh" → "ABCDEFGH"); null when it cannot be one. */
export function normaliseCode(raw: string | null | undefined): string | null {
  const c = (raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  return CODE.test(c) ? c : null
}

const at = z.number().int().positive()
const ch = z.number().int().min(1).max(500)
export const pilotEvent = z.discriminatedUnion('type', [
  z.object({ type: z.literal('consent'), at, v: z.literal(1) }).strict(),
  z.object({
    type: z.literal('chapter'),
    at,
    ch,
    flip: z.enum(['sleep', 'stress', 'worry', 'mood', 'none']),
    lead: z.string().min(1).max(80),
    minutes: z.number().int().min(1).max(120),
    listened: z.number().int().min(0).max(14_400),
  }).strict(),
  z.object({
    type: z.literal('checkin'),
    at,
    ch,
    format: z.enum(['face', 'word', 'number']),
    before: z.number().int().min(0).max(10),
    after: z.number().int().min(0).max(10),
    note: z.string().max(NOTE_MAX).optional(),
    safety: z.enum(['crisis', 'care']).optional(),
  }).strict(),
])
export type PilotEvent = z.infer<typeof pilotEvent>
export type ChapterEvent = Extract<PilotEvent, { type: 'chapter' }>
export type CheckinEvent = Extract<PilotEvent, { type: 'checkin' }>

/** What PlayerV15's Finish hands the pilot check-in (router state). */
export interface PilotFinish {
  /** Unique per Finish tap, so a reload never records the chapter twice. */
  id: string
  title: string
  /** The chapter's planned length in minutes, and how many seconds were heard. */
  minutes: number
  listened: number
  /** Where Continue goes (the chapter's chat, as before the pilot) and the state it carries. */
  next: string
  nextState?: unknown
}

/** An event as the server stores it: the invite code and the server's time added. */
export type StoredEvent = PilotEvent & { code: string; t: string }
