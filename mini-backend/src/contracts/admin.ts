// Admin (review queue, safety events, cost dashboard) and internal jobs (openapi tags: admin, internal).

import { z } from 'zod'
import { idOf, modelTier, screenLevel, timestamp } from './common.js'

export const reviewStatus = z.enum(['open', 'in_review', 'resolved', 'escalated'])

export const safetyEvent = z.object({
  id: idOf('safetyEvent'),
  /** Pseudonymous id only; never a name or contact. */
  userId: idOf('user'),
  at: timestamp,
  level: screenLevel.exclude(['ok']),
  source: z.enum(['chat', 'checkin_note', 'ai_output', 'media_prompt']),
  /** Pattern ids that fired, never the text. */
  matched: z.array(z.string()),
  /** True only with the `research` consent and a crisis or care level (SAFETY-PRIVACY.md). */
  textStored: z.boolean(),
  reviewStatus,
  reviewedAt: timestamp.nullable(),
  escalatedAt: timestamp.nullable(),
})

export const reviewItem = z.object({
  id: idOf('review'),
  kind: z.enum(['safety_event', 'ai_output', 'media_asset', 'fallback_spike']),
  refId: z.string(),
  severity: z.enum(['low', 'medium', 'high']),
  status: reviewStatus,
  /** A plain summary written by the system; no raw user text. */
  summary: z.string().max(300),
  createdAt: timestamp,
  dueBy: timestamp,
})

export const reviewResolveRequest = z
  .object({
    action: z.enum(['no_action', 'contacted_care', 'escalated', 'false_positive', 'content_removed', 'pattern_change_proposed']),
    note: z.string().max(1000),
  })
  .strict()

export const costDashboard = z.object({
  from: timestamp,
  to: timestamp,
  totalUsd: z.number().min(0),
  byKind: z.object({ ai: z.number().min(0), media: z.number().min(0), infra: z.number().min(0) }),
  byTier: z.record(modelTier, z.number().min(0)),
  chaptersPlayed: z.number().int().min(0),
  perChapterUsd: z.number().min(0).nullable(),
  activeUsers: z.number().int().min(0),
  perUserUsd: z.number().min(0).nullable(),
  fallbackRate: z.number().min(0).max(1),
  latencyMs: z.object({ p50: z.number().min(0), p95: z.number().min(0) }),
  budget: z.object({
    capUsd: z.number().positive(),
    spentUsd: z.number().min(0),
    /** Alert thresholds as shares of the cap (COSTS.md: 50 %, 80 %, 100 %). */
    alerts: z.array(z.number().min(0).max(1)),
    state: z.enum(['ok', 'warn', 'critical', 'exhausted']),
  }),
})

export const INTERNAL_JOBS = ['learning', 'retention', 'budget-check', 'review-sla'] as const
export const internalJob = z.enum(INTERNAL_JOBS)

export const jobRun = z.object({
  job: internalJob,
  startedAt: timestamp,
  finishedAt: timestamp,
  ok: z.boolean(),
  summary: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])),
})
