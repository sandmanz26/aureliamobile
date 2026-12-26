// Shared wire shapes for the mini backend (prepared, not deployed).
//
// Mirrors `mini-backend/api/openapi.yaml` (`components.schemas`). Conventions
// follow `docs/api/API-CONTRACT.md` §3 so the backend team can take this over
// without a rename: camelCase on the wire, RFC 3339 UTC timestamps, opaque ids
// with a type prefix, RFC 9457 problem details with a stable `code`.
//
// Requests are `.strict()` (an unexpected field such as `email` is a 400, as in
// `api/_lib/pilot.ts`); responses use plain objects, so a client that parses
// them ignores fields added later (API-CONTRACT §3.1).

import { z } from 'zod'

/** Opaque ids with a type prefix (API-CONTRACT §3.1), plus the ones this backend adds. */
export const ID_PREFIXES = {
  user: 'usr',
  device: 'dev',
  conversation: 'cnv',
  message: 'msg',
  plan: 'pln',
  chapter: 'chp',
  offer: 'off',
  checkIn: 'chk',
  media: 'med',
  safetyEvent: 'sev',
  aiCall: 'aic',
  review: 'rev',
  deletion: 'del',
  export: 'exp',
} as const
export type IdKind = keyof typeof ID_PREFIXES

export const idOf = (kind: IdKind) => z.string().regex(new RegExp(`^${ID_PREFIXES[kind]}_[A-Za-z0-9]{8,32}$`))

export const timestamp = z.iso.datetime({ offset: false })
/** "21:30": a person's local clock time (reminders, the late-night rule). */
export const clockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)

/**
 * The health notes the brain knows. The first seven are the safety screen's (`src/admin/data/safetyScreen.ts`
 * CONDITIONS); the last five came with brain v6 and the app's design v19 (J515), which asks about them at Start.
 */
export const SCREEN_CONDITIONS = ['asthma', 'pregnancy', 'heart', 'epilepsy', 'trauma', 'bereavement', 'depression'] as const
export const CONDITIONS = [...SCREEN_CONDITIONS, 'pain', 'mobility', 'panic', 'hearing', 'low-vision'] as const
export const condition = z.enum(CONDITIONS)
export type Condition = z.infer<typeof condition>

export const screenLevel = z.enum(['crisis', 'care', 'ok'])
export type ScreenLevel = z.infer<typeof screenLevel>

/** Generic model tiers. The contract never names a vendor or a model. */
export const modelTier = z.enum(['small', 'mid', 'top'])
export type ModelTier = z.infer<typeof modelTier>

/** Who wrote the coach's words for one turn. */
export const replySource = z.enum(['ai', 'virtual_brain', 'safety_script'])
export type ReplySource = z.infer<typeof replySource>

/** A helpline route, the same shape as the app's `HelpRoute`. */
export const helpRoute = z.object({
  country: z.string(),
  lines: z.array(z.object({ name: z.string(), contact: z.string(), hours: z.string() })),
  sentence: z.string(),
  fallback: z.string(),
})
export type HelpRouteWire = z.infer<typeof helpRoute>

export const safetyOutcome = z.object({
  level: screenLevel,
  /** Present for crisis and care. */
  route: helpRoute.nullable(),
  /** The care line shown beside a reply, or null. */
  careLine: z.string().nullable(),
})

/** RFC 9457 problem details (API-CONTRACT §3.3). Clients switch on `code`, never on `title`. */
export const PROBLEM_CODES = [
  'invalid_request',
  'unauthenticated',
  'forbidden',
  'not_found',
  'conflict',
  'consent_required',
  'unsafe_content',
  'rate_limited',
  'budget_exhausted',
  'chapter_limit_reached',
  'plan_paused',
  'ai_unavailable',
  'internal',
] as const
export const problemCode = z.enum(PROBLEM_CODES)
export type ProblemCode = z.infer<typeof problemCode>

export const problem = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int().min(400).max(599),
  code: problemCode,
  detail: z.string().optional(),
  retryable: z.boolean(),
  resetAt: timestamp.optional(),
  requestId: z.string(),
  errors: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
})
export type Problem = z.infer<typeof problem>

const PROBLEM_STATUS: Record<ProblemCode, number> = {
  invalid_request: 400,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  consent_required: 422,
  unsafe_content: 422,
  rate_limited: 429,
  budget_exhausted: 429,
  chapter_limit_reached: 429,
  plan_paused: 409,
  ai_unavailable: 503,
  internal: 500,
}

const RETRYABLE: ReadonlySet<ProblemCode> = new Set(['rate_limited', 'ai_unavailable', 'internal'])

/** Build a problem document; `retryable` follows the client's `HttpError.retryable` rule (429/5xx). */
export function makeProblem(code: ProblemCode, title: string, requestId: string, extra: Partial<Problem> = {}): Problem {
  return {
    type: `https://api.aurelia.care/problems/${code.replaceAll('_', '-')}`,
    title,
    status: PROBLEM_STATUS[code],
    code,
    retryable: RETRYABLE.has(code),
    requestId,
    ...extra,
  }
}
