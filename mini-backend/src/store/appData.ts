// The app's own rows (J527): people, plans, offers, chapters, check-ins, media jobs, exports, deletion requests and
// the review queue. Until J527 the HTTP app kept these in an in-memory table store only; this is the port it talks to
// now. `memoryAppData.ts` implements it for the tests and the local server, `postgresAppData.ts` on db/schema.sql,
// and `appDataContract.ts` holds the checks both must pass.
//
// Row shapes are the wire's, camelCase. Every method that takes a `userId` reads and writes that person's rows only.

export interface UserRow {
  id: string
  cohort: string
  timezone: string
  pacing: { time: string; minutes: number }
  createdAt: string
}

export interface PlanRow {
  id: string
  userId: string
  stateflipId: string
  createdAt: string
}

export interface OfferRow {
  id: string
  userId: string
  chapterNumber: number
  practiceId: string
  minutes: number
  plainWords: string
  /** Who wrote the turn the offer came with. */
  source: 'ai' | 'virtual_brain'
  expiresAt: string
  createdAt: string
}

export type ChapterStatus = 'offered' | 'playing' | 'played' | 'checked_in' | 'skipped' | 'expired'
export interface ChapterRow {
  id: string
  userId: string
  planId: string
  number: number
  practiceId: string
  minutes: number
  plainWords: string
  source: 'ai' | 'virtual_brain'
  status: ChapterStatus
  /** The day one-chapter-a-day is counted on. */
  day: string
  offeredAt: string
  playedAt: string | null
  listenedSec: number | null
  createdAt: string
}

export interface SleepMarkers {
  latency: 'under_15' | '15_30' | '30_60' | 'over_60'
  wakings: number
  hours: number
  energy: number
}
export interface CheckInRow {
  id: string
  userId: string
  chapterId: string
  kind: 'before' | 'after' | 'morning'
  format: 'face' | 'word' | 'number' | null
  score: number | null
  sleep: SleepMarkers | null
  sleepScore: number | null
  /** Kept only when the safety screen said ok; on crisis or care only the flag stays. Encrypted at rest. */
  note: string | null
  safety: 'crisis' | 'care' | null
  clientCheckInId: string
  createdAt: string
}

export interface MediaJobRow {
  id: string
  userId: string
  chapterId: string
  kinds: string[]
  maxCostUsd: number
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'rejected_by_safety' | 'over_budget'
  errorCode: string | null
  idempotencyKey: string
  createdAt: string
  finishedAt: string | null
}

export interface ExportJobRow {
  id: string
  userId: string
  status: 'queued' | 'ready' | 'expired'
  requestedAt: string
}

export interface DeletionRow {
  id: string
  userId: string
  status: 'received' | 'scheduled' | 'done'
  requestedAt: string
  scheduledFor: string
}

export interface ReviewRow {
  id: string
  kind: 'safety_event' | 'ai_output' | 'media_asset' | 'fallback_spike'
  refId: string
  severity: 'low' | 'medium' | 'high'
  status: 'open' | 'in_review' | 'resolved' | 'escalated'
  summary: string
  createdAt: string
  dueBy: string
  resolvedAt: string | null
}

export interface RetentionSummary {
  /** Rows redacted, deleted or anonymised. */
  applied: number
  accountsDeleted: number
  /** Rows that still name a deleted person afterwards. Must be 0. */
  leftBehind: number
}

/** Everything the app holds about one person in these tables, readable (notes decrypted), for an export. */
export interface PersonExport {
  user: UserRow | null
  plans: PlanRow[]
  offers: OfferRow[]
  chapters: ChapterRow[]
  checkIns: CheckInRow[]
  mediaJobs: MediaJobRow[]
  exportJobs: ExportJobRow[]
  deletionRequests: DeletionRow[]
}

export interface AppData {
  /* people */
  addUser(row: UserRow, inviteLookup: string): Promise<void>
  user(id: string): Promise<UserRow | null>
  patchUser(id: string, patch: { timezone?: string; pacing?: { time: string; minutes: number } }): Promise<void>

  /* plans */
  plan(userId: string, stateflipId: string): Promise<PlanRow | null>
  addPlan(row: PlanRow, meta: { family: string; brainVersion: string }): Promise<void>

  /* offers */
  /** Saving the same offer id twice keeps the first (a replayed turn returns the same offer). */
  addOffer(row: OfferRow): Promise<void>
  offer(userId: string, id: string): Promise<OfferRow | null>
  /** The newest offer of this practice that has not been taken and has not expired. */
  latestOffer(userId: string, practiceId: string, nowMs: number): Promise<OfferRow | null>

  /* chapters */
  /**
   * Starts a chapter from an offer, as one step: the offer is taken and the chapter exists, or neither.
   * False when the offer was already taken or the plan already has that chapter number (two devices, a double tap).
   */
  startChapter(row: ChapterRow, offerId: string): Promise<boolean>
  chapter(userId: string, id: string): Promise<ChapterRow | null>
  patchChapter(userId: string, id: string, patch: { status?: ChapterStatus; listenedSec?: number | null }): Promise<void>
  /** For the admin's cost page: how many chapters were started between two times (ms). No rows, only the count. */
  chaptersStartedBetween(fromMs: number, toMs: number): Promise<number>

  /* check-ins */
  checkInByClientId(userId: string, clientCheckInId: string): Promise<CheckInRow | null>
  checkInBefore(userId: string, chapterId: string): Promise<CheckInRow | null>
  /** False when this client id was already stored (the same check-in sent twice). */
  addCheckIn(row: CheckInRow): Promise<boolean>

  /* media */
  mediaJob(userId: string, id: string): Promise<MediaJobRow | null>
  mediaJobByKey(userId: string, idempotencyKey: string): Promise<MediaJobRow | null>
  addMediaJob(row: MediaJobRow): Promise<void>

  /* the person's rights */
  addExportJob(row: ExportJobRow): Promise<void>
  exportJob(userId: string, id: string): Promise<ExportJobRow | null>
  addDeletion(row: DeletionRow): Promise<void>
  /** The person's own request that is not done yet, if any (asking twice gives the same one back). */
  openDeletion(userId: string): Promise<DeletionRow | null>
  exportOf(userId: string): Promise<PersonExport>

  /* the review queue (staff) */
  /** One item per thing reviewed: false when `kind` + `refId` is already in the queue. */
  raiseReview(row: ReviewRow): Promise<boolean>
  reviews(filter?: { status?: string }): Promise<ReviewRow[]>
  review(id: string): Promise<ReviewRow | null>
  resolveReview(id: string, status: 'resolved' | 'escalated', at: string): Promise<void>

  /* the nightly job */
  /**
   * Retention, and every deletion request that is due. `eraseCoach` removes the person from the coach's own
   * store first (state, messages, consents), so nothing of them is left on either side.
   */
  runRetention(nowMs: number, eraseCoach: (userId: string) => Promise<void>): Promise<RetentionSummary>
}
