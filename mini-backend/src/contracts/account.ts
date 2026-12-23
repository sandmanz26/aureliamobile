// Auth, consent, profile, export and deletion (openapi tags: auth, consent, profile, account).

import { z } from 'zod'
import { clockTime, condition, idOf, timestamp } from './common.js'

/** Consent kinds. `health_data` and `ai_processing` are required before any chat turn. */
export const CONSENT_KINDS = ['terms', 'health_data', 'ai_processing', 'analytics', 'research'] as const
export const consentKind = z.enum(CONSENT_KINDS)
export type ConsentKind = z.infer<typeof consentKind>
export const REQUIRED_CONSENTS: readonly ConsentKind[] = ['terms', 'health_data', 'ai_processing']

/** Invite-code sign-in (the recommendation in DECISIONS.md D3): the same code rules as `api/_lib/pilot.ts`. */
export const inviteRedeemRequest = z
  .object({
    code: z.string().regex(/^[A-HJKMNP-Z2-9]{8}$/),
    /** Made on the device, like the pilot's `pid`; never an email or a phone number. */
    deviceKey: z.string().regex(/^d-[a-z2-7]{20}$/),
    ageConfirmed18: z.literal(true),
  })
  .strict()

export const sessionResponse = z.object({
  userId: idOf('user'),
  accessToken: z.string(),
  expiresAt: timestamp,
  consentsMissing: z.array(consentKind),
})

export const consentRequest = z
  .object({
    kind: consentKind,
    /** The version of the exact text shown, e.g. "health_data@2026-12-23". */
    textVersion: z.string().regex(/^[a-z_]+@\d{4}-\d{2}-\d{2}(\.\d+)?$/),
    granted: z.boolean(),
  })
  .strict()

export const consentRecord = z.object({
  kind: consentKind,
  textVersion: z.string(),
  granted: z.boolean(),
  at: timestamp,
})
export type ConsentRecord = z.infer<typeof consentRecord>

export const pacing = z.object({ time: clockTime, minutes: z.number().int().min(3).max(20) })

export const profile = z.object({
  userId: idOf('user'),
  locale: z.literal('en'),
  timezone: z.string().min(1).max(64),
  pacing,
  /** Only what the person chose to share (never asked before chapter 1). */
  healthNotes: z.array(condition),
  consents: z.array(consentRecord),
  createdAt: timestamp,
})

export const profilePatch = z
  .object({
    timezone: z.string().min(1).max(64).optional(),
    pacing: pacing.optional(),
    healthNotes: z.array(condition).max(7).optional(),
  })
  .strict()

export const exportJob = z.object({
  id: idOf('export'),
  status: z.enum(['queued', 'ready', 'expired']),
  /** A signed link, valid 24 hours, only when ready. */
  url: z.string().url().nullable(),
  requestedAt: timestamp,
})

/** Deleting an account needs the person to type the confirmation word (and a recent sign-in, src/privacy/rights.ts). */
export const deleteAccountRequest = z.object({ confirm: z.literal('DELETE') }).strict()

export const deletionRequest = z.object({
  id: idOf('deletion'),
  status: z.enum(['received', 'scheduled', 'done']),
  /** Hard delete runs at most 7 days after the request (SAFETY-PRIVACY.md). */
  scheduledFor: timestamp,
  requestedAt: timestamp,
})
