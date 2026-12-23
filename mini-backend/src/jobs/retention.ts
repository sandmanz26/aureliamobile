// Retention and deletion (nightly, `POST /v1/internal/jobs/retention`).
//
// Two jobs in one pass, both pure planners: they return the actions, and the
// store adapter executes them in one transaction per user (and writes the
// audit row). Planning apart from executing lets a dry run print exactly what
// would go, which is how the first run in each environment is done.
//
// 1. Retention: every row past its `delete_after` loses its personal content
//    (message text redacted, then the row deleted; analytics events deleted).
// 2. Deletion requests: a request due today purges every table for that user
//    and leaves a tombstone without personal data. Safety events are kept
//    anonymised (user id removed) for the incident record, pending legal review
//    (SAFETY-PRIVACY.md, open item L4).
//
// Periods are proposals until legal review; they live in RETENTION, one place.

export const RETENTION_DAYS = {
  /** Conversation text. The row stays for counts until `messagesRow` days. */
  messageText: 90,
  messagesRow: 180,
  /** Analytics events (only with the analytics consent). */
  events: 180,
  /** AI call metadata: tokens, cost, latency, flags. Never text. */
  aiCalls: 400,
  /** Safety event text, only ever stored with the research consent. */
  safetyText: 30,
  /** Generated media for a chapter. */
  media: 180,
  /** Export links. */
  exports: 1,
} as const

/** Tables that hold a user's data, in the order a purge deletes them (children first). */
export const USER_TABLES = [
  'messages',
  'conversations',
  'checkins',
  'chapters',
  'plans',
  'media_assets',
  'events',
  'practice_stats_user',
  'ai_calls',
  'consents',
  'devices',
  'sessions',
  'export_jobs',
] as const

export type Action =
  | { table: string; id: string; action: 'redact_text' | 'delete' }
  | { table: 'safety_events'; id: string; action: 'anonymise' | 'redact_text' }
  | { table: typeof USER_TABLES[number]; userId: string; action: 'purge_user' }
  | { table: 'users'; userId: string; action: 'tombstone' }
  | { table: 'deletion_requests'; id: string; action: 'mark_done' }

export interface RetentionRow {
  table: 'messages' | 'events' | 'ai_calls' | 'safety_events' | 'media_assets' | 'export_jobs'
  id: string
  createdAt: string
  hasText: boolean
}

export interface DeletionRequestRow {
  id: string
  userId: string
  status: 'received' | 'scheduled' | 'done'
  scheduledFor: string
}

const ageDays = (createdAt: string, now: Date) => (now.getTime() - Date.parse(createdAt)) / 86_400_000

export function planRetention(rows: readonly RetentionRow[], now: Date): Action[] {
  const out: Action[] = []
  for (const r of rows) {
    const age = ageDays(r.createdAt, now)
    switch (r.table) {
      case 'messages':
        if (age >= RETENTION_DAYS.messagesRow) out.push({ table: 'messages', id: r.id, action: 'delete' })
        else if (age >= RETENTION_DAYS.messageText && r.hasText) out.push({ table: 'messages', id: r.id, action: 'redact_text' })
        break
      case 'events':
        if (age >= RETENTION_DAYS.events) out.push({ table: 'events', id: r.id, action: 'delete' })
        break
      case 'ai_calls':
        if (age >= RETENTION_DAYS.aiCalls) out.push({ table: 'ai_calls', id: r.id, action: 'delete' })
        break
      case 'safety_events':
        if (age >= RETENTION_DAYS.safetyText && r.hasText) out.push({ table: 'safety_events', id: r.id, action: 'redact_text' })
        break
      case 'media_assets':
        if (age >= RETENTION_DAYS.media) out.push({ table: 'media_assets', id: r.id, action: 'delete' })
        break
      case 'export_jobs':
        if (age >= RETENTION_DAYS.exports) out.push({ table: 'export_jobs', id: r.id, action: 'delete' })
        break
    }
  }
  return out
}

/** Hard delete at most 7 days after the request (the contract's promise). */
export const DELETION_GRACE_DAYS = 7

export function planDeletions(requests: readonly DeletionRequestRow[], safetyEventIdsByUser: ReadonlyMap<string, string[]>, now: Date): Action[] {
  const out: Action[] = []
  for (const r of requests) {
    if (r.status === 'done' || Date.parse(r.scheduledFor) > now.getTime()) continue
    for (const id of safetyEventIdsByUser.get(r.userId) ?? []) out.push({ table: 'safety_events', id, action: 'anonymise' })
    for (const table of USER_TABLES) out.push({ table, userId: r.userId, action: 'purge_user' })
    out.push({ table: 'users', userId: r.userId, action: 'tombstone' })
    out.push({ table: 'deletion_requests', id: r.id, action: 'mark_done' })
  }
  return out
}

/** When a request made now must be done by. */
export const scheduledFor = (requestedAt: Date) => new Date(requestedAt.getTime() + DELETION_GRACE_DAYS * 86_400_000)
