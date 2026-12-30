// The app's rows on Postgres (appData.ts; db/schema.sql + db/security.sql). Same contract as memoryAppData.ts; the
// checks both must pass are in appDataContract.ts. Like postgres.ts it imports no driver: it talks to the `Db` port.
//
// Who does what:
// - A person's rows (their user row, plans, offers, chapters, check-ins, media jobs, exports, deletion request) are
//   read and written as `aurelia_app` with that person's id set, so row-level security decides.
// - The review queue is raised by the job role (the API never reads it as a person), read and resolved by the reviewer.
// - The admin's chapter count goes through one database function that returns a number and no rows.
// - The nightly job is `aurelia.run_retention()`, as the job role.
// A check-in note is encrypted before it leaves this process; the database refuses it in plain text.

import { aadFor, decryptField, encryptField, type DataKeyRing } from '../crypto/envelope.js'
import type { AppData, ChapterRow, ChapterStatus, CheckInRow, DeletionRow, ExportJobRow, MediaJobRow, OfferRow, PersonExport, PlanRow, RetentionSummary, ReviewRow, UserRow } from './appData.js'
import type { Db, Sql } from './postgres.js'

type Row = Record<string, unknown>
const DAY_MS = 86_400_000
const iso = (v: unknown) => new Date(v as string | Date).toISOString().replace('.000Z', 'Z')
const isoOrNull = (v: unknown) => (v === null || v === undefined ? null : iso(v))
const num = (v: unknown) => Number(v)
const numOrNull = (v: unknown) => (v === null || v === undefined ? null : Number(v))
/** Postgres: unique_violation. */
const isDuplicate = (e: unknown) => (e as { code?: string } | null)?.code === '23505'

/** Tables that hold a person's app rows, children first. `aurelia.run_retention` deletes the same list. */
export const APP_USER_TABLES = ['checkins', 'media_jobs', 'chapters', 'offers', 'plans', 'export_jobs'] as const

export class PgAppData implements AppData {
  private o: { db: Db; keys: DataKeyRing }

  constructor(o: { db: Db; keys: DataKeyRing }) {
    this.o = o
  }

  private own<T>(userId: string, work: (sql: Sql) => Promise<T>) {
    return this.o.db.run({ role: 'app', userId }, work)
  }
  private async first<T>(userId: string, text: string, params: readonly unknown[], map: (r: Row) => T): Promise<T | null> {
    const rows = await this.own(userId, (sql) => sql.query(text, params))
    return rows.length ? map(rows[0]) : null
  }

  /* --------------------------------------------------------------- people */

  private userOf = (r: Row): UserRow => ({ id: r.id as string, cohort: r.cohort as string, timezone: r.timezone as string, pacing: { time: String(r.pacing_time).slice(0, 5), minutes: num(r.pacing_minutes) }, createdAt: iso(r.created_at) })

  async addUser(row: UserRow, inviteLookup: string) {
    // The invite route only lets a person through with `ageConfirmed18: true` (contracts/account.ts).
    await this.own(row.id, (sql) =>
      sql.query(
        `insert into aurelia.users (id, invite_lookup, age_confirmed_18, cohort, timezone, pacing_time, pacing_minutes, created_at)
         values ($1, $2, true, $3, $4, $5, $6, $7)`,
        [row.id, inviteLookup, row.cohort, row.timezone, row.pacing.time, row.pacing.minutes, row.createdAt],
      ),
    )
  }
  async user(id: string) {
    return this.first(id, "select id, cohort, timezone, pacing_time, pacing_minutes, created_at from aurelia.users where id = $1 and status <> 'tombstone'", [id], this.userOf)
  }
  async patchUser(id: string, patch: { timezone?: string; pacing?: { time: string; minutes: number } }) {
    await this.own(id, (sql) =>
      sql.query(
        `update aurelia.users set timezone = coalesce($2, timezone), pacing_time = coalesce($3::time, pacing_time), pacing_minutes = coalesce($4, pacing_minutes) where id = $1`,
        [id, patch.timezone ?? null, patch.pacing?.time ?? null, patch.pacing?.minutes ?? null],
      ),
    )
  }

  /* ---------------------------------------------------------------- plans */

  private planOf = (r: Row): PlanRow => ({ id: r.id as string, userId: r.user_id as string, stateflipId: r.stateflip_id as string, createdAt: iso(r.started_at) })

  async plan(userId: string, stateflipId: string) {
    return this.first(userId, 'select id, user_id, stateflip_id, started_at from aurelia.plans where user_id = $1 and stateflip_id = $2 order by started_at limit 1', [userId, stateflipId], this.planOf)
  }
  async addPlan(row: PlanRow, meta: { family: string; brainVersion: string }) {
    await this.own(row.userId, (sql) =>
      sql.query('insert into aurelia.plans (id, user_id, stateflip_id, family, brain_version, started_at) values ($1, $2, $3, $4, $5, $6)', [row.id, row.userId, row.stateflipId, meta.family, meta.brainVersion, row.createdAt]),
    )
  }

  /* --------------------------------------------------------------- offers */

  private offerOf = (r: Row): OfferRow => ({ id: r.id as string, userId: r.user_id as string, chapterNumber: num(r.chapter_number), practiceId: r.practice_id as string, minutes: num(r.minutes), plainWords: r.plain_words as string, source: r.source as OfferRow['source'], expiresAt: iso(r.expires_at), createdAt: iso(r.created_at) })

  async addOffer(row: OfferRow) {
    await this.own(row.userId, (sql) =>
      sql.query(
        `insert into aurelia.offers (id, user_id, chapter_number, practice_id, minutes, plain_words, source, expires_at, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9) on conflict (id) do nothing`,
        [row.id, row.userId, row.chapterNumber, row.practiceId, row.minutes, row.plainWords, row.source, row.expiresAt, row.createdAt],
      ),
    )
  }
  async offer(userId: string, id: string) {
    return this.first(userId, 'select * from aurelia.offers where user_id = $1 and id = $2 and taken_at is null', [userId, id], this.offerOf)
  }
  async latestOffer(userId: string, practiceId: string, nowMs: number) {
    return this.first(userId, 'select * from aurelia.offers where user_id = $1 and practice_id = $2 and taken_at is null and expires_at > $3 order by created_at desc, id desc limit 1', [userId, practiceId, new Date(nowMs)], this.offerOf)
  }

  /* ------------------------------------------------------------- chapters */

  private chapterOf = (r: Row): ChapterRow => ({
    id: r.id as string, userId: r.user_id as string, planId: r.plan_id as string, number: num(r.number), practiceId: r.practice_id as string, minutes: num(r.minutes),
    plainWords: r.plain_words as string, source: r.source as ChapterRow['source'], status: r.status as ChapterStatus, day: r.day as string,
    offeredAt: iso(r.offered_at), playedAt: isoOrNull(r.played_at), listenedSec: numOrNull(r.listened_sec), createdAt: iso(r.created_at),
  })
  // `local_day` is read as text so no time zone is applied to a date.
  private CHAPTER_COLS = "id, user_id, plan_id, number, practice_id, minutes, plain_words, source, status, to_char(local_day, 'YYYY-MM-DD') as day, offered_at, played_at, listened_sec, coalesce(played_at, offered_at) as created_at"

  async startChapter(row: ChapterRow, offerId: string) {
    try {
      // One transaction: if the chapter cannot be written (the number is taken), the offer is not taken either.
      return await this.own(row.userId, async (sql) => {
        const taken = await sql.query('update aurelia.offers set taken_at = $3 where user_id = $1 and id = $2 and taken_at is null returning id', [row.userId, offerId, row.createdAt])
        if (!taken.length) return false
        await sql.query(
          `insert into aurelia.chapters (id, user_id, plan_id, number, practice_id, minutes, plain_words, source, status, offered_at, played_at, listened_sec, local_day)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [row.id, row.userId, row.planId, row.number, row.practiceId, row.minutes, row.plainWords, row.source, row.status, row.offeredAt, row.playedAt, row.listenedSec, row.day],
        )
        return true
      })
    } catch (e) {
      if (isDuplicate(e)) return false
      throw e
    }
  }
  async chapter(userId: string, id: string) {
    return this.first(userId, `select ${this.CHAPTER_COLS} from aurelia.chapters where user_id = $1 and id = $2`, [userId, id], this.chapterOf)
  }
  async patchChapter(userId: string, id: string, patch: { status?: ChapterStatus; listenedSec?: number | null }) {
    await this.own(userId, (sql) =>
      sql.query('update aurelia.chapters set status = coalesce($3, status), listened_sec = coalesce($4, listened_sec) where user_id = $1 and id = $2', [userId, id, patch.status ?? null, patch.listenedSec ?? null]),
    )
  }
  async chaptersStartedBetween(fromMs: number, toMs: number) {
    const rows = await this.o.db.run({ role: 'admin' }, (sql) => sql.query('select aurelia.chapters_started_between($1, $2) as n', [new Date(fromMs), new Date(toMs)]))
    return num(rows[0].n)
  }

  /* ------------------------------------------------------------ check-ins */

  private checkInOf = (r: Row): CheckInRow => ({
    id: r.id as string, userId: r.user_id as string, chapterId: r.chapter_id as string, kind: r.kind as CheckInRow['kind'], format: (r.format as CheckInRow['format']) ?? null,
    score: numOrNull(r.score),
    sleep: r.sleep_latency === null ? null : { latency: r.sleep_latency as NonNullable<CheckInRow['sleep']>['latency'], wakings: num(r.sleep_wakings), hours: num(r.sleep_hours), energy: num(r.sleep_energy) },
    sleepScore: numOrNull(r.sleep_score),
    note: r.note === null ? null : decryptField(this.o.keys, r.note as string, aadFor('checkins.note', r.id as string, r.user_id as string)),
    safety: (r.safety as CheckInRow['safety']) ?? null,
    clientCheckInId: r.client_id as string,
    createdAt: iso(r.created_at),
  })

  async checkInByClientId(userId: string, clientCheckInId: string) {
    return this.first(userId, 'select * from aurelia.checkins where user_id = $1 and client_id = $2', [userId, clientCheckInId], this.checkInOf)
  }
  async checkInBefore(userId: string, chapterId: string) {
    return this.first(userId, "select * from aurelia.checkins where user_id = $1 and chapter_id = $2 and kind = 'before' order by created_at limit 1", [userId, chapterId], this.checkInOf)
  }
  async addCheckIn(row: CheckInRow) {
    const note = row.note === null ? null : encryptField(this.o.keys, row.note, aadFor('checkins.note', row.id, row.userId))
    const rows = await this.own(row.userId, (sql) =>
      sql.query(
        `insert into aurelia.checkins (id, user_id, chapter_id, kind, format, score, sleep_latency, sleep_wakings, sleep_hours, sleep_energy, sleep_score, note, safety, client_id, created_at, note_delete_after)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) on conflict (user_id, client_id) do nothing returning id`,
        [row.id, row.userId, row.chapterId, row.kind, row.format, row.score, row.sleep?.latency ?? null, row.sleep?.wakings ?? null, row.sleep?.hours ?? null, row.sleep?.energy ?? null, row.sleepScore,
          note, row.safety, row.clientCheckInId, row.createdAt, note === null ? null : new Date(Date.parse(row.createdAt) + 90 * DAY_MS)],
      ),
    )
    return rows.length === 1
  }

  /* ---------------------------------------------------------------- media */

  private mediaOf = (r: Row): MediaJobRow => ({ id: r.id as string, userId: r.user_id as string, chapterId: r.chapter_id as string, kinds: r.kinds as string[], maxCostUsd: num(r.max_cost_usd), status: r.status as MediaJobRow['status'], errorCode: (r.error_code as string | null) ?? null, idempotencyKey: r.idempotency_key as string, createdAt: iso(r.created_at), finishedAt: isoOrNull(r.finished_at) })

  async mediaJob(userId: string, id: string) {
    return this.first(userId, 'select * from aurelia.media_jobs where user_id = $1 and id = $2', [userId, id], this.mediaOf)
  }
  async mediaJobByKey(userId: string, idempotencyKey: string) {
    return this.first(userId, 'select * from aurelia.media_jobs where user_id = $1 and idempotency_key = $2', [userId, idempotencyKey], this.mediaOf)
  }
  async addMediaJob(row: MediaJobRow) {
    await this.own(row.userId, (sql) =>
      sql.query(
        `insert into aurelia.media_jobs (id, user_id, chapter_id, kinds, status, max_cost_usd, idempotency_key, error_code, created_at, finished_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [row.id, row.userId, row.chapterId, row.kinds, row.status, row.maxCostUsd, row.idempotencyKey, row.errorCode, row.createdAt, row.finishedAt],
      ),
    )
  }

  /* --------------------------------------------------- the person's rights */

  private exportJobOf = (r: Row): ExportJobRow => ({ id: r.id as string, userId: r.user_id as string, status: r.status as ExportJobRow['status'], requestedAt: iso(r.requested_at) })
  private deletionOf = (r: Row): DeletionRow => ({ id: r.id as string, userId: r.user_id as string, status: r.status as DeletionRow['status'], requestedAt: iso(r.requested_at), scheduledFor: iso(r.scheduled_for) })

  async addExportJob(row: ExportJobRow) {
    await this.own(row.userId, (sql) =>
      sql.query('insert into aurelia.export_jobs (id, user_id, status, requested_at, delete_after) values ($1, $2, $3, $4, $5)', [row.id, row.userId, row.status, row.requestedAt, new Date(Date.parse(row.requestedAt) + DAY_MS)]),
    )
  }
  async exportJob(userId: string, id: string) {
    return this.first(userId, 'select id, user_id, status, requested_at from aurelia.export_jobs where user_id = $1 and id = $2', [userId, id], this.exportJobOf)
  }
  async addDeletion(row: DeletionRow) {
    await this.own(row.userId, (sql) =>
      sql.query('insert into aurelia.deletion_requests (id, user_id, status, requested_at, scheduled_for) values ($1, $2, $3, $4, $5)', [row.id, row.userId, row.status, row.requestedAt, row.scheduledFor]),
    )
  }
  async openDeletion(userId: string) {
    return this.first(userId, "select * from aurelia.deletion_requests where user_id = $1 and status <> 'done' order by requested_at limit 1", [userId], this.deletionOf)
  }
  async exportOf(userId: string): Promise<PersonExport> {
    return this.own(userId, async (sql) => {
      const q = (text: string) => sql.query(text, [userId])
      const users = await q("select id, cohort, timezone, pacing_time, pacing_minutes, created_at from aurelia.users where id = $1 and status <> 'tombstone'")
      return {
        user: users.length ? this.userOf(users[0]) : null,
        plans: (await q('select id, user_id, stateflip_id, started_at from aurelia.plans where user_id = $1 order by started_at, id')).map(this.planOf),
        offers: (await q('select * from aurelia.offers where user_id = $1 and taken_at is null order by created_at, id')).map(this.offerOf),
        chapters: (await q(`select ${this.CHAPTER_COLS} from aurelia.chapters where user_id = $1 order by number`)).map(this.chapterOf),
        checkIns: (await q('select * from aurelia.checkins where user_id = $1 order by created_at, id')).map(this.checkInOf),
        mediaJobs: (await q('select * from aurelia.media_jobs where user_id = $1 order by created_at, id')).map(this.mediaOf),
        exportJobs: (await q('select id, user_id, status, requested_at from aurelia.export_jobs where user_id = $1 order by requested_at, id')).map(this.exportJobOf),
        deletionRequests: (await q('select * from aurelia.deletion_requests where user_id = $1 order by requested_at, id')).map(this.deletionOf),
      }
    })
  }

  /* ------------------------------------------------------ the review queue */

  private reviewOf = (r: Row): ReviewRow => ({ id: r.id as string, kind: r.kind as ReviewRow['kind'], refId: r.ref_id as string, severity: r.severity as ReviewRow['severity'], status: r.status as ReviewRow['status'], summary: r.summary as string, createdAt: iso(r.created_at), dueBy: iso(r.due_by), resolvedAt: isoOrNull(r.resolved_at) })

  async raiseReview(row: ReviewRow) {
    const rows = await this.o.db.run({ role: 'job' }, (sql) =>
      sql.query(
        `insert into aurelia.review_items (id, kind, ref_id, severity, status, summary, due_by, created_at) values ($1, $2, $3, $4, 'open', $5, $6, $7)
         on conflict (kind, ref_id) do nothing returning id`,
        [row.id, row.kind, row.refId, row.severity, row.summary.slice(0, 300), row.dueBy, row.createdAt],
      ),
    )
    return rows.length === 1
  }
  async reviews(filter: { status?: string } = {}) {
    const rows = await this.o.db.run({ role: 'reviewer' }, (sql) => sql.query('select * from aurelia.review_items where ($1::text is null or status = $1) order by created_at, id', [filter.status ?? null]))
    return rows.map(this.reviewOf)
  }
  async review(id: string) {
    const rows = await this.o.db.run({ role: 'reviewer' }, (sql) => sql.query('select * from aurelia.review_items where id = $1', [id]))
    return rows.length ? this.reviewOf(rows[0]) : null
  }
  async resolveReview(id: string, status: 'resolved' | 'escalated', at: string) {
    await this.o.db.run({ role: 'reviewer' }, (sql) => sql.query('update aurelia.review_items set status = $2, resolved_at = $3 where id = $1', [id, status, at]))
  }

  /* ------------------------------------------------------- the nightly job */

  async runRetention(nowMs: number, eraseCoach: (userId: string) => Promise<void>): Promise<RetentionSummary> {
    const now = new Date(nowMs)
    const due = await this.o.db.run({ role: 'job' }, (sql) => sql.query("select id, user_id from aurelia.deletion_requests where status <> 'done' and scheduled_for <= $1", [now]))
    // The coach's store first: it keeps the cost and safety rows without the person, which the SQL job would otherwise delete.
    for (const d of due) await eraseCoach(d.user_id as string)
    const steps = await this.o.db.run({ role: 'job' }, (sql) => sql.query('select step, affected from aurelia.run_retention($1)', [now]))
    const ids = due.map((d) => d.user_id as string)
    const left = ids.length
      ? await this.o.db.run({ role: 'job' }, (sql) => sql.query('select aurelia.rows_naming($1::text[]) as n', [ids]))
      : [{ n: 0 }]
    return {
      applied: steps.filter((s) => !String(s.step).startsWith('deletion.')).reduce((n, s) => n + num(s.affected), 0),
      accountsDeleted: steps.filter((s) => String(s.step).startsWith('deletion.')).length,
      leftBehind: num(left[0].n),
    }
  }
}
