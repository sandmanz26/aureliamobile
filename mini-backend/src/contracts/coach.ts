// Plan, chat turn, chapters and check-ins (openapi tags: plan, chat, chapter, checkin).

import { z } from 'zod'
import { clockTime, idOf, replySource, safetyOutcome, timestamp } from './common.js'

/* ------------------------------------------------------------------ Plan */

/** The three plan stages the coach rules name (chapters 1–2, 3–14, 15+). */
export const planStage = z.enum(['feel_better', 'habit', 'own'])
export const stageOf = (chapterNumber: number): z.infer<typeof planStage> =>
  chapterNumber <= 2 ? 'feel_better' : chapterNumber <= 14 ? 'habit' : 'own'

export const plan = z.object({
  id: idOf('plan'),
  stateflipId: z.string().regex(/^SF-[A-Z]+-\d{2}$/),
  stateflipName: z.string(),
  family: z.string(),
  stage: planStage,
  chaptersDone: z.number().int().min(0),
  status: z.enum(['active', 'paused', 'completed', 'abandoned']),
  pauseReason: z.enum(['low_mood', 'safety', 'person']).nullable(),
  startedAt: timestamp,
})
export type PlanWire = z.infer<typeof plan>

export const setPlanRequest = z.object({ stateflipId: z.string().regex(/^SF-[A-Z]+-\d{2}$/) }).strict()

/* ------------------------------------------------------------- Chat turn */

export const chatTurnRequest = z
  .object({
    conversationId: idOf('conversation').optional(),
    text: z.string().trim().min(1).max(2000),
    /** Made on the device; the turn's idempotency key (API-CONTRACT §3.4). */
    clientTurnId: z.string().uuid(),
    /** The person's clock, for the late-night rule; the server never trusts it for limits. */
    localTime: clockTime,
    /** ISO country for the helpline route ("GB"), from the device locale; "other" when unknown. */
    country: z.string().regex(/^([A-Z]{2}|other)$/).default('other'),
  })
  .strict()
export type ChatTurnRequest = z.infer<typeof chatTurnRequest>

export const chapterOffer = z.object({
  offerId: idOf('offer'),
  chapterNumber: z.number().int().min(1),
  /** A catalogue id in a structured field is fine; ids never appear in the words. */
  practiceId: z.string(),
  minutes: z.number().int().min(1).max(10),
  plainWords: z.string().min(1).max(200),
  expiresAt: timestamp,
})
export type ChapterOfferWire = z.infer<typeof chapterOffer>

export const chatTurnResponse = z.object({
  conversationId: idOf('conversation'),
  message: z.object({
    id: idOf('message'),
    role: z.literal('assistant'),
    /** One or two short bubbles (coach style rules). */
    bubbles: z.array(z.string().min(1).max(600)).min(1).max(2),
    createdAt: timestamp,
  }),
  offer: chapterOffer.nullable(),
  safety: safetyOutcome,
  source: replySource,
  /** True when the AI path failed and the deterministic virtual brain answered. */
  fellBack: z.boolean(),
})
export type ChatTurnResponse = z.infer<typeof chatTurnResponse>

/** Server-Sent Events for `POST /v1/chat/turns` with `Accept: text/event-stream` (API-CONTRACT §3.5). */
export const STREAM_EVENTS = ['turn.accepted', 'safety.checked', 'message.delta', 'offer.created', 'turn.completed', 'error'] as const
export type StreamEvent = (typeof STREAM_EVENTS)[number]

/* --------------------------------------------------------------- Chapter */

export const chapterStatus = z.enum(['offered', 'playing', 'played', 'checked_in', 'skipped', 'expired'])

export const chapter = z.object({
  id: idOf('chapter'),
  planId: idOf('plan'),
  number: z.number().int().min(1),
  practiceId: z.string(),
  minutes: z.number().int().min(1).max(10),
  status: chapterStatus,
  offeredAt: timestamp,
  playedAt: timestamp.nullable(),
  listenedSec: z.number().int().min(0).nullable(),
  mediaJobId: idOf('media').nullable(),
})

export const playRequest = z.object({ offerId: idOf('offer') }).strict()
export const completeRequest = z
  .object({ listenedSec: z.number().int().min(0).max(3600), completed: z.boolean() })
  .strict()

/* -------------------------------------------------------------- Check-in */

/** Before and after a chapter on 0–10 (as the pilot and v10); a face or a word is sent as its band's top (2, 4, 6, 8, 10). */
export const checkInRequest = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.enum(['before', 'after']),
      chapterId: idOf('chapter'),
      format: z.enum(['face', 'word', 'number']),
      score: z.number().int().min(0).max(10),
      note: z.string().max(280).optional(),
      clientCheckInId: z.string().uuid(),
    })
    .strict(),
  z
    .object({
      /** The next-morning sleep check-in: the four markers of FOR-BACKEND §1.10. */
      kind: z.literal('morning'),
      chapterId: idOf('chapter'),
      sleep: z
        .object({
          latency: z.enum(['under_15', '15_30', '30_60', 'over_60']),
          wakings: z.number().int().min(0).max(10),
          hours: z.number().min(0).max(14).multipleOf(0.5),
          energy: z.number().int().min(1).max(5),
        })
        .strict(),
      note: z.string().max(280).optional(),
      clientCheckInId: z.string().uuid(),
    })
    .strict(),
])
export type CheckInRequest = z.infer<typeof checkInRequest>

export const checkInResponse = z.object({
  checkInId: idOf('checkIn'),
  /** Sleep score 0–100 for a morning check-in (each marker out of 25), else null. */
  sleepScore: z.number().min(0).max(100).nullable(),
  planState: z.object({ lowMoodPause: z.boolean(), nextChapterFrom: timestamp.nullable() }),
  safety: safetyOutcome,
})
