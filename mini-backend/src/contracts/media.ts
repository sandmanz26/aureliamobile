// Media request and status (openapi tag: media). Generic suppliers, as FOR-BACKEND §1.11:
// the contract never names a vendor; `provider` is a free string recorded per asset.

import { z } from 'zod'
import { idOf, timestamp } from './common.js'

export const MEDIA_KINDS = ['narration', 'music', 'image', 'video'] as const
export const mediaKind = z.enum(MEDIA_KINDS)
export type MediaKind = z.infer<typeof mediaKind>

export const mediaRequest = z
  .object({
    chapterId: idOf('chapter'),
    kinds: z.array(mediaKind).min(1).max(4),
    /** Hard stop for this chapter (FOR-BACKEND §1.11: total actual cost over `maxCostUsd` stops the chapter). */
    maxCostUsd: z.number().positive().max(10),
    /** Reuse a licensed library track instead of fresh music (COSTS.md: the biggest saving). */
    reuseMusic: z.boolean().default(true),
    idempotencyKey: z.string().uuid(),
  })
  .strict()

export const licence = z.object({
  kind: z.enum(['provider_terms', 'library', 'own', 'unknown']),
  /** The provider's terms version or the library item's licence id. */
  ref: z.string(),
  commercialUse: z.boolean(),
})

export const mediaAsset = z.object({
  id: z.string(),
  kind: mediaKind,
  mime: z.string(),
  /** Signed, short-lived (10 minutes), like API-CONTRACT §5.7. */
  url: z.string().url(),
  durationS: z.number().positive().nullable(),
  provider: z.string(),
  licence,
  costUsd: z.number().min(0),
  moderation: z.enum(['passed', 'flagged', 'pending']),
})

export const mediaJob = z.object({
  id: idOf('media'),
  chapterId: idOf('chapter'),
  status: z.enum(['queued', 'running', 'succeeded', 'failed', 'rejected_by_safety', 'over_budget']),
  assets: z.array(mediaAsset),
  costActualUsd: z.number().min(0),
  error: z.object({ code: z.string(), retryable: z.boolean() }).nullable(),
  createdAt: timestamp,
  finishedAt: timestamp.nullable(),
})
export type MediaJobWire = z.infer<typeof mediaJob>
