// Runs the retention and deletion plans (retention.ts) and VERIFIES the result.
//
// The planner decides; this executes over a table store and then checks the invariants that matter to a
// person and to a regulator (UU PDP Art. 16 and 43, GDPR Art. 5(1)(e) and 17):
// - no message keeps its text past `messageText` days, and no message row survives past `messagesRow`;
// - no analytics event, AI-call row, media asset or export link survives past its period;
// - no safety event keeps text past `safetyText` days;
// - after a due deletion request, NO row in any user table names that user, the user row is a tombstone,
//   safety events are anonymised (user id removed), and the request is marked done.
// The Postgres version of the same job is `aurelia.run_retention()` in db/security.sql, tested against a
// throwaway Postgres by `npm run mb:db-test`. The in-memory store here is the double for unit tests and
// phase 0; a Postgres adapter implements `TableStore` with one transaction per user.

import type { Action, DeletionRequestRow, RetentionRow } from './retention.js'
import { planDeletions, planRetention, RETENTION_DAYS, USER_TABLES } from './retention.js'

export type Row = Record<string, unknown> & { id: string; userId?: string | null; createdAt?: string; text?: string | null }

export interface TableStore {
  rows(table: string): Row[]
  insert(table: string, row: Row): void
  update(table: string, id: string, patch: Partial<Row>): void
  remove(table: string, predicate: (r: Row) => boolean): number
}

export class MemoryTables implements TableStore {
  data = new Map<string, Row[]>()
  rows(table: string) {
    return this.data.get(table) ?? []
  }
  insert(table: string, row: Row) {
    this.data.set(table, [...this.rows(table), { ...row }])
  }
  update(table: string, id: string, patch: Partial<Row>) {
    this.data.set(table, this.rows(table).map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }
  remove(table: string, predicate: (r: Row) => boolean) {
    const before = this.rows(table).length
    this.data.set(table, this.rows(table).filter((r) => !predicate(r)))
    return before - this.rows(table).length
  }
}

const RETENTION_TABLES = ['messages', 'events', 'ai_calls', 'safety_events', 'media_assets', 'export_jobs'] as const

export function retentionRowsOf(db: TableStore): RetentionRow[] {
  return RETENTION_TABLES.flatMap((table) =>
    db.rows(table).map((r) => ({ table, id: r.id, createdAt: String(r.createdAt), hasText: typeof r.text === 'string' && r.text.length > 0 })),
  )
}

export function executeActions(db: TableStore, actions: readonly Action[]): { applied: number } {
  let applied = 0
  for (const a of actions) {
    if ('id' in a) {
      if (a.action === 'delete') {
        applied += db.remove(a.table, (r) => r.id === a.id)
        continue
      }
      const patch: Partial<Row> = a.action === 'redact_text' ? { text: null, redaction: 'redacted_retention' } : a.action === 'anonymise' ? { userId: null } : { status: 'done' }
      db.update(a.table, a.id, patch)
      applied++
    } else if (a.action === 'purge_user') {
      applied += db.remove(a.table, (r) => r.userId === a.userId)
    } else if (a.action === 'tombstone') {
      // Keep only the id, cohort and dates (SAFETY-PRIVACY.md §2).
      const u = db.rows('users').find((r) => r.id === a.userId)
      if (u) {
        db.remove('users', (r) => r.id === a.userId)
        db.insert('users', { id: u.id, cohort: u.cohort, createdAt: u.createdAt, status: 'tombstone' })
        applied++
      }
    }
  }
  return { applied }
}

const ageDays = (iso: unknown, now: Date) => (now.getTime() - Date.parse(String(iso))) / 86_400_000

export type Violation = { table: string; id: string; rule: string }

/** Every retention invariant, checked over the whole store. Empty = compliant. */
export function verifyRetention(db: TableStore, now: Date): Violation[] {
  const v: Violation[] = []
  for (const r of db.rows('messages')) {
    if (ageDays(r.createdAt, now) >= RETENTION_DAYS.messagesRow) v.push({ table: 'messages', id: r.id, rule: 'row past messagesRow' })
    else if (ageDays(r.createdAt, now) >= RETENTION_DAYS.messageText && r.text) v.push({ table: 'messages', id: r.id, rule: 'text past messageText' })
  }
  const simple: [string, number][] = [
    ['events', RETENTION_DAYS.events],
    ['ai_calls', RETENTION_DAYS.aiCalls],
    ['media_assets', RETENTION_DAYS.media],
    ['export_jobs', RETENTION_DAYS.exports],
  ]
  for (const [table, days] of simple) for (const r of db.rows(table)) if (ageDays(r.createdAt, now) >= days) v.push({ table, id: r.id, rule: `row past ${days} days` })
  for (const r of db.rows('safety_events')) if (r.text && ageDays(r.createdAt, now) >= RETENTION_DAYS.safetyText) v.push({ table: 'safety_events', id: r.id, rule: 'text past safetyText' })
  return v
}

/** After a deletion: nothing names the user anywhere; the user is a tombstone. Empty = deleted. */
export function verifyDeleted(db: TableStore, userId: string): Violation[] {
  const v: Violation[] = []
  for (const table of [...USER_TABLES, 'safety_events']) {
    for (const r of db.rows(table)) if (r.userId === userId) v.push({ table, id: r.id, rule: 'row still names the user' })
  }
  const u = db.rows('users').find((r) => r.id === userId)
  if (u && (u.status !== 'tombstone' || Object.keys(u).some((k) => !['id', 'cohort', 'createdAt', 'status'].includes(k)))) v.push({ table: 'users', id: userId, rule: 'not a bare tombstone' })
  return v
}

/** The nightly job: plan, execute, verify. Throws if anything due is still there afterwards (the job fails loudly). */
export function runRetentionJob(db: TableStore, deletionRequests: readonly DeletionRequestRow[], now: Date, dryRun = false): { actions: Action[]; applied: number } {
  const safetyByUser = new Map<string, string[]>()
  for (const r of db.rows('safety_events')) if (r.userId) safetyByUser.set(String(r.userId), [...(safetyByUser.get(String(r.userId)) ?? []), r.id])
  const actions = [...planRetention(retentionRowsOf(db), now), ...planDeletions(deletionRequests, safetyByUser, now)]
  if (dryRun) return { actions, applied: 0 }
  const { applied } = executeActions(db, actions)
  const due = deletionRequests.filter((r) => r.status !== 'done' && Date.parse(r.scheduledFor) <= now.getTime())
  const problems = [...verifyRetention(db, now), ...due.flatMap((r) => verifyDeleted(db, r.userId))]
  if (problems.length) throw new Error(`Retention verification failed: ${problems.length} violation(s), first ${problems[0].table}/${problems[0].rule}`)
  return { actions, applied }
}
