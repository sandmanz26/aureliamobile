// The app's rows in memory (appData.ts): the tests and ROLLOUT.md phase 0. Loses everything on restart, by design.
// Never used with real people. It sits on the same `MemoryTables` the retention planner already runs over, so the
// nightly job here is the planner + executor + verifier of jobs/retentionExecutor.ts, unchanged.

import { MemoryTables, runRetentionJob, verifyDeleted, type Row } from '../jobs/retentionExecutor.js'
import type { DeletionRequestRow } from '../jobs/retention.js'
import type { AppData, ChapterRow, ChapterStatus, CheckInRow, DeletionRow, ExportJobRow, MediaJobRow, OfferRow, PersonExport, PlanRow, RetentionSummary, ReviewRow, UserRow } from './appData.js'

const USER_OWNED = ['plans', 'chapters', 'offers', 'checkins', 'media_jobs', 'export_jobs'] as const

export class MemoryAppData implements AppData {
  tables = new MemoryTables()

  private mine<T>(table: string, userId: string) {
    return this.tables.rows(table).filter((r) => r.userId === userId) as unknown as T[]
  }
  private one<T>(table: string, userId: string, id: string) {
    return (this.tables.rows(table).find((r) => r.id === id && r.userId === userId) as unknown as T | undefined) ?? null
  }
  private put(table: string, row: object) {
    this.tables.insert(table, row as Row)
  }

  async addUser(row: UserRow) {
    this.put('users', { ...row, userId: row.id })
  }
  async user(id: string) {
    const u = this.tables.rows('users').find((r) => r.id === id && r.status !== 'tombstone')
    return u ? ({ id: u.id, cohort: u.cohort, timezone: u.timezone, pacing: u.pacing, createdAt: u.createdAt } as UserRow) : null
  }
  async patchUser(id: string, patch: { timezone?: string; pacing?: { time: string; minutes: number } }) {
    this.tables.update('users', id, patch)
  }

  async plan(userId: string, stateflipId: string) {
    return this.mine<PlanRow>('plans', userId).find((p) => p.stateflipId === stateflipId) ?? null
  }
  async addPlan(row: PlanRow) {
    this.put('plans', row)
  }

  async addOffer(row: OfferRow) {
    if (!this.tables.rows('offers').some((r) => r.id === row.id)) this.put('offers', row)
  }
  async offer(userId: string, id: string) {
    return this.one<OfferRow>('offers', userId, id)
  }
  async latestOffer(userId: string, practiceId: string, nowMs: number) {
    return this.mine<OfferRow>('offers', userId).filter((o) => o.practiceId === practiceId && Date.parse(o.expiresAt) > nowMs).at(-1) ?? null
  }

  async startChapter(row: ChapterRow, offerId: string) {
    if (!this.one<OfferRow>('offers', row.userId, offerId)) return false
    if (this.mine<ChapterRow>('chapters', row.userId).some((c) => c.planId === row.planId && c.number === row.number)) return false
    this.tables.remove('offers', (r) => r.id === offerId)
    this.put('chapters', row)
    return true
  }
  async chapter(userId: string, id: string) {
    return this.one<ChapterRow>('chapters', userId, id)
  }
  async patchChapter(userId: string, id: string, patch: { status?: ChapterStatus; listenedSec?: number | null }) {
    if (this.one('chapters', userId, id)) this.tables.update('chapters', id, patch)
  }
  async chaptersStartedBetween(fromMs: number, toMs: number) {
    return this.tables.rows('chapters').filter((r) => { const t = Date.parse(r.createdAt as string); return t >= fromMs && t <= toMs }).length
  }

  async checkInByClientId(userId: string, clientCheckInId: string) {
    return this.mine<CheckInRow>('checkins', userId).find((c) => c.clientCheckInId === clientCheckInId) ?? null
  }
  async checkInBefore(userId: string, chapterId: string) {
    return this.mine<CheckInRow>('checkins', userId).find((c) => c.chapterId === chapterId && c.kind === 'before') ?? null
  }
  async addCheckIn(row: CheckInRow) {
    if (await this.checkInByClientId(row.userId, row.clientCheckInId)) return false
    this.put('checkins', row)
    return true
  }

  async mediaJob(userId: string, id: string) {
    return this.one<MediaJobRow>('media_jobs', userId, id)
  }
  async mediaJobByKey(userId: string, idempotencyKey: string) {
    return this.mine<MediaJobRow>('media_jobs', userId).find((m) => m.idempotencyKey === idempotencyKey) ?? null
  }
  async addMediaJob(row: MediaJobRow) {
    this.put('media_jobs', row)
  }

  async addExportJob(row: ExportJobRow) {
    // `createdAt` is what the retention planner reads.
    this.put('export_jobs', { ...row, createdAt: row.requestedAt })
  }
  async exportJob(userId: string, id: string) {
    const r = this.one<ExportJobRow>('export_jobs', userId, id)
    return r ? { id: r.id, userId: r.userId, status: r.status, requestedAt: r.requestedAt } : null
  }
  async addDeletion(row: DeletionRow) {
    this.put('deletion_requests', row)
  }
  async openDeletion(userId: string) {
    return this.mine<DeletionRow>('deletion_requests', userId).find((d) => d.status !== 'done') ?? null
  }
  async exportOf(userId: string): Promise<PersonExport> {
    return structuredClone({
      user: await this.user(userId),
      plans: this.mine<PlanRow>('plans', userId),
      offers: this.mine<OfferRow>('offers', userId),
      chapters: this.mine<ChapterRow>('chapters', userId),
      checkIns: this.mine<CheckInRow>('checkins', userId),
      mediaJobs: this.mine<MediaJobRow>('media_jobs', userId),
      exportJobs: this.mine<ExportJobRow>('export_jobs', userId).map((r) => ({ id: r.id, userId: r.userId, status: r.status, requestedAt: r.requestedAt })),
      deletionRequests: this.mine<DeletionRow>('deletion_requests', userId),
    })
  }

  async raiseReview(row: ReviewRow) {
    if (this.tables.rows('reviews').some((r) => r.kind === row.kind && r.refId === row.refId)) return false
    this.put('reviews', row)
    return true
  }
  async reviews(filter: { status?: string } = {}) {
    return (this.tables.rows('reviews') as unknown as ReviewRow[]).filter((r) => !filter.status || r.status === filter.status)
  }
  async review(id: string) {
    return (this.tables.rows('reviews').find((r) => r.id === id) as unknown as ReviewRow | undefined) ?? null
  }
  async resolveReview(id: string, status: 'resolved' | 'escalated', at: string) {
    this.tables.update('reviews', id, { status, resolvedAt: at })
  }

  async runRetention(nowMs: number, eraseCoach: (userId: string) => Promise<void>): Promise<RetentionSummary> {
    const requests = this.tables.rows('deletion_requests').filter((r) => r.status !== 'done')
    const due = requests.filter((r) => Date.parse(r.scheduledFor as string) <= nowMs)
    // Offers have no place in the planner's table list; the ones nobody can take any more go here.
    let applied = this.tables.remove('offers', (r) => Date.parse(r.expiresAt as string) <= nowMs - 86_400_000)
    applied += runRetentionJob(this.tables, requests as unknown as DeletionRequestRow[], new Date(nowMs)).applied
    for (const d of due) {
      const id = d.userId as string
      await eraseCoach(id)
      for (const t of USER_OWNED) this.tables.remove(t, (x) => x.userId === id)
      this.tables.update('deletion_requests', d.id, { status: 'done', userId: null })
    }
    const leftBehind = due.reduce((n, d) => n + verifyDeleted(this.tables, d.userId as string).length + USER_OWNED.reduce((m, t) => m + this.tables.rows(t).filter((x) => x.userId === d.userId).length, 0), 0)
    return { applied, accountsDeleted: due.length, leftBehind }
  }
}
