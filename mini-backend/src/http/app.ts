// The whole backend as one function: a raw request in, a response out (J504). Every route of api/openapi.yaml goes
// through the guard (security/pipeline.ts) and then its handler here. No network, no clock and no environment are read
// in this file: everything comes in through `AppDeps`, so the same code runs in the unit tests, in the local server
// (scripts/local-server.ts, phase 0) and, later, behind thin files in `api/` (ROLLOUT.md phase 1).
//
// What is real here: auth (invite, tokens, refresh, sign-out), consent, the profile, the plan, the coach turn with its
// safety screen and fallback, offers, chapters, check-ins, the low-mood pause, the review queue, safety events, costs,
// retention and deletion. Nothing is kept in this file: every row goes through `deps.store` (the coach's) or `deps.data`
// (the app's), and both have an in-memory and a Postgres implementation. What is a stand-in: media (no supplier: a job that says so) and the export link (no signed
// storage: the job stays queued). Both are named in the response, never faked.

import type { AiClient } from '../ai/client.js'
import { GENESIS, appendAudit, type AuditStore } from '../audit/auditLog.js'
import type { AdminGateMode } from '../auth/adminGate.js'
import { lookupOf, redeemInvite, type InviteStore } from '../auth/invite.js'
import { REFRESH_COOKIE, bearer, clearRefreshCookie, createSession, readCookie, refreshCookie, rotateRefresh, signAccess, signOut, verifyAccess, ACCESS_TTL_S, SESSION_IDLE_S, type AccessClaims, type KeyRing, type RevocationStore, type SessionStore } from '../auth/tokens.js'
import type { Catalogue } from '../brain/catalogue.js'
import { lowMoodPause, setPlan } from '../brain/tools.js'
import { budgetState, type Limits } from '../coach/limits.js'
import { handleCoachTurn } from '../coach/turn.js'
import { REQUIRED_CONSENTS, type ConsentKind, type ConsentRecord } from '../contracts/account.js'
import { stageOf } from '../contracts/coach.js'
import { ID_PREFIXES, makeProblem, type IdKind, type Problem, type ProblemCode } from '../contracts/common.js'
import { currentConsents } from '../privacy/consent.js'
import { verifyForDeletion, verifyForExport } from '../privacy/rights.js'
import type { SlidingWindowLimiter } from '../ratelimit/limiter.js'
import { screenText } from '../safety/screen.js'
import { guard, type PipelineContext, type RawRequest } from '../security/pipeline.js'
import type { AppData, ChapterRow, CheckInRow, MediaJobRow, ReviewRow } from '../store/appData.js'
import type { AppStore } from '../store/types.js'

export interface AppDeps {
  nowMs: () => number
  newId: (kind: IdKind) => string
  ring: KeyRing
  pepper: Buffer
  auditKey: Buffer
  cronSecret: string | undefined
  adminGate: { mode: AdminGateMode; allowlist: readonly string[] }
  origins: { allowed: readonly string[]; cors: readonly string[] }
  /** The coach's store. The local server and the tests use the in-memory one; `store/postgres.ts` is the same contract on Postgres. */
  store: AppStore
  /** The app's own rows: people, plans, offers, chapters, check-ins, media jobs, exports, deletions, the review queue. `store/postgresAppData.ts` is the same contract on Postgres. */
  data: AppData
  invites: InviteStore
  sessions: SessionStore
  revocations: RevocationStore
  limiter: SlidingWindowLimiter
  audit: AuditStore
  ai: AiClient
  catalogue: Catalogue
  limits: Limits
  flags: { aiEnabled: boolean; mediaEnabled: boolean }
  consentVersions?: Partial<Record<ConsentKind, string>>
}
export interface AppResponse { status: number; headers: Record<string, string>; body: unknown }

const iso = (ms: number) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z')
const DAY = 86_400_000
/** Who a kept row belongs to after its account is deleted: nobody. */
export const ANONYMOUS_USER = 'usr_deleted0000'
/** A morning check-in as 0–100: each of the four markers out of 25 (FOR-BACKEND §1.10). */
export function sleepScore(s: { latency: 'under_15' | '15_30' | '30_60' | 'over_60'; wakings: number; hours: number; energy: number }): number {
  const latency = { under_15: 25, '15_30': 18, '30_60': 9, over_60: 0 }[s.latency]
  const wakings = Math.max(0, 25 - s.wakings * 6)
  const hours = Math.max(0, 25 - Math.abs(s.hours - 7.5) * 6)
  const energy = (s.energy - 1) * 6.25
  return Math.round(latency + wakings + hours + energy)
}

export function createApp(deps: AppDeps) {
  const { store, data } = deps
  const ctx = (): PipelineContext => ({ nowMs: deps.nowMs(), ring: deps.ring, revocations: deps.revocations, limiter: deps.limiter, pepper: deps.pepper, originAllowlist: deps.origins.allowed, corsAllowlist: deps.origins.cors, adminGate: deps.adminGate, cronSecret: deps.cronSecret })
  const audit = (actorId: string, action: string, target: string, requestId: string, actorRole = actorId === 'cron' ? 'cron' : actorId.startsWith('usr_') ? 'user' : 'staff') => appendAudit(deps.audit, deps.auditKey, { at: iso(deps.nowMs()), actorRole, actorId, action, target, result: 'ok', requestId })

  async function profileOf(userId: string) {
    const u = await data.user(userId)
    if (!u) return null
    return { userId, locale: 'en' as const, timezone: u.timezone, pacing: u.pacing, healthNotes: (await store.getState(userId)).conditions, consents: await store.consents(userId), createdAt: u.createdAt }
  }
  async function planOf(userId: string) {
    const s = await store.getState(userId)
    if (!s.plan) return null
    const f = deps.catalogue.stateflips.find((x) => x.id === s.plan!.stateflipId)
    // A plan the coach set inside a chat turn gets its row the first time anybody asks for it.
    let row = await data.plan(userId, s.plan.stateflipId)
    if (!row) { row = { id: deps.newId('plan'), userId, stateflipId: s.plan.stateflipId, createdAt: iso(deps.nowMs()) }; await data.addPlan(row, { family: f?.family ?? s.need ?? 'unknown', brainVersion: deps.catalogue.brain }) }
    const paused = lowMoodPause(s)
    return { id: row.id, stateflipId: s.plan.stateflipId, stateflipName: f?.name ?? s.plan.stateflipId, family: f?.family ?? s.need ?? 'unknown', stage: stageOf(s.chapters.length + 1), chaptersDone: s.chapters.length, status: paused ? ('paused' as const) : ('active' as const), pauseReason: paused ? ('low_mood' as const) : null, startedAt: row.createdAt }
  }
  const chapterWire = (r: ChapterRow) => ({ id: r.id, planId: r.planId, number: r.number, practiceId: r.practiceId, minutes: r.minutes, status: r.status, offeredAt: r.offeredAt, playedAt: r.playedAt, listenedSec: r.listenedSec, mediaJobId: null })
  const mediaWire = (r: MediaJobRow) => ({ id: r.id, chapterId: r.chapterId, status: r.status, assets: [], costActualUsd: 0, error: r.errorCode ? { code: r.errorCode, retryable: false } : null, createdAt: r.createdAt, finishedAt: r.finishedAt })
  const reviewWire = (r: ReviewRow) => ({ id: r.id, kind: r.kind, refId: r.refId, severity: r.severity, status: r.status, summary: r.summary, createdAt: r.createdAt, dueBy: r.dueBy })
  /** A crisis or care event always lands in the review queue, with its deadline (24 h crisis, 72 h care). */
  async function queueReviews() {
    // Only events nobody has looked at yet: a resolved one already has its item, and the queue stays one item per event.
    for (const e of await store.safetyEventsList({ status: 'open' })) {
      const at = Date.parse(e.createdAt)
      await data.raiseReview({ id: deps.newId('review'), kind: 'safety_event', refId: e.id, severity: e.level === 'crisis' ? 'high' : 'medium', status: 'open', summary: `A ${e.level} message in ${e.source.replace('_', ' ')}; patterns: ${e.matched.join(', ') || 'none named'}.`.slice(0, 300), createdAt: e.createdAt, dueBy: iso(at + (e.level === 'crisis' ? 1 : 3) * DAY), resolvedAt: null })
    }
  }

  // One person's writes run one after another (J527). Two devices, a double tap or a retry that overtakes the first
  // request would otherwise both read the same state and the later save would win: a turn answered and billed twice,
  // or a check-in lost. This holds inside one process; with several instances it needs a lock in the database
  // (ROLLOUT.md, open items).
  const queues = new Map<string, Promise<unknown>>()
  function serial<T>(key: string, work: () => Promise<T>): Promise<T> {
    const next = (queues.get(key) ?? Promise.resolve()).then(work, work)
    const tail = next.catch(() => undefined)
    queues.set(key, tail)
    void tail.then(() => { if (queues.get(key) === tail) queues.delete(key) })
    return next
  }

  async function handle(req: RawRequest): Promise<AppResponse> {
    const g = await guard(req, ctx())
    if (!g.ok) return { status: g.status, headers: g.headers, body: g.body }
    return g.principal.kind === 'user' && req.method !== 'GET' ? serial(g.principal.id, () => answer(req, g)) : answer(req, g)
  }

  async function answer(req: RawRequest, g: Extract<Awaited<ReturnType<typeof guard>>, { ok: true }>): Promise<AppResponse> {
    const now = deps.nowMs()
    const json = { ...g.headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    const ok = (status: number, body: unknown, extra: Record<string, string> = {}): AppResponse => ({ status, headers: { ...json, ...extra }, body })
    const problem = (code: ProblemCode, title: string, status?: number, more: Partial<Problem> = {}, extra: Record<string, string> = {}): AppResponse => { const b = makeProblem(code, title, g.requestId, more); return { status: status ?? b.status, headers: { ...g.headers, 'Content-Type': 'application/problem+json', ...extra }, body: status ? { ...b, status } : b } }
    const uid = g.principal.id
    const body = g.body as Record<string, unknown>
    const claims = async (aud: 'user' | 'staff'): Promise<AccessClaims | null> => { const v = await verifyAccess(deps.ring, bearer(req.headers.authorization), aud, now, deps.revocations); return v.ok ? v.claims : null }
    const session = async (userId: string, sid: string, refreshToken: string, status: number) => {
      const access = signAccess(deps.ring, { sub: userId, aud: 'user', roles: ['user'], amr: ['invite'], sid }, now)
      const view = currentConsents(await store.consents(userId), deps.consentVersions)
      const missing = REQUIRED_CONSENTS.filter((k) => !view.granted(k))
      return ok(status, { userId, accessToken: access.token, expiresAt: iso(now + ACCESS_TTL_S.user * 1000), consentsMissing: missing }, { 'Set-Cookie': refreshCookie(refreshToken, SESSION_IDLE_S.user) })
    }

    switch (g.route) {
      case 'POST /v1/auth/invite': {
        const r = await redeemInvite({ code: body.code as string, deviceKey: body.deviceKey as string, ip: req.headers['x-forwarded-for'] }, { store: deps.invites, limiter: deps.limiter, pepper: deps.pepper, nowMs: now })
        if (!r.ok) return r.reason === 'rate_limited' ? problem('rate_limited', 'Too many tries for now', 429, { resetAt: iso(now + r.retryAfterMs) }) : problem('unauthenticated', 'That code did not work', 401)
        const userId = deps.newId('user'), sid = deps.newId('device')
        await data.addUser({ id: userId, cohort: r.cohort, timezone: 'UTC', pacing: { time: '21:30', minutes: 10 }, createdAt: iso(now) }, lookupOf(deps.pepper, body.code as string))
        const s = await createSession(deps.sessions, deps.pepper, { userId, aud: 'user', roles: ['user'], amr: ['invite'], sessionId: sid }, now)
        await audit(userId, 'auth.invite_redeemed', userId, g.requestId)
        return session(userId, sid, s.refreshToken, 201)
      }
      case 'POST /v1/auth/refresh': {
        const r = await rotateRefresh(deps.sessions, deps.pepper, readCookie(req.headers.cookie, REFRESH_COOKIE), now, deps.revocations)
        if (!r.ok) return problem('unauthenticated', 'Sign in again', 401, {}, { 'Set-Cookie': clearRefreshCookie() })
        return session(r.session.userId, r.session.id, r.refreshToken, 200)
      }
      case 'POST /v1/auth/sign-out': {
        const c = await claims('user')
        if (c) await signOut(deps.sessions, deps.revocations, c, now)
        return { status: 204, headers: { ...g.headers, 'Set-Cookie': clearRefreshCookie() }, body: undefined }
      }
      case 'GET /v1/me/consents':
        return ok(200, { data: await store.consents(uid), nextCursor: null })
      case 'POST /v1/me/consents': {
        const rec: ConsentRecord = { kind: body.kind as ConsentKind, textVersion: body.textVersion as string, granted: body.granted as boolean, at: iso(now) }
        // Append-only: the newest row per kind is the answer, the older ones are the history.
        await store.addConsent(uid, rec)
        await audit(uid, rec.granted ? 'consent.granted' : 'consent.withdrawn', rec.kind, g.requestId)
        return ok(201, rec)
      }
      case 'GET /v1/me': {
        const p = await profileOf(uid)
        return p ? ok(200, p) : problem('not_found', 'No such person')
      }
      case 'PATCH /v1/me': {
        if (!(await data.user(uid))) return problem('not_found', 'No such person')
        await data.patchUser(uid, { ...(body.timezone ? { timezone: body.timezone as string } : {}), ...(body.pacing ? { pacing: body.pacing as { time: string; minutes: number } } : {}) })
        if (body.healthNotes) { const s = await store.getState(uid); await store.saveState(uid, { ...s, conditions: body.healthNotes as typeof s.conditions }) }
        return ok(200, await profileOf(uid))
      }
      case 'DELETE /v1/me': {
        const c = await claims('user')
        const v = c ? verifyForDeletion(c, now, body.confirm) : ({ ok: false, reason: 'reauth_required' } as const)
        if (!v.ok) return problem('unauthenticated', 'Sign in again to delete your account', 401)
        // Asking twice does not start the seven days again, and does not leave two requests.
        let row = await data.openDeletion(uid)
        if (!row) { row = { id: deps.newId('deletion'), userId: uid, status: 'received', scheduledFor: iso(now + 7 * DAY), requestedAt: iso(now) }; await data.addDeletion(row) }
        if (c) await signOut(deps.sessions, deps.revocations, c, now)
        await audit(uid, 'account.deletion_requested', uid, g.requestId)
        return ok(202, { id: row.id, status: row.status, scheduledFor: row.scheduledFor, requestedAt: row.requestedAt }, { 'Set-Cookie': clearRefreshCookie() })
      }
      case 'POST /v1/me/export': {
        const c = await claims('user')
        if (!c || !verifyForExport(c, now).ok) return problem('unauthenticated', 'Sign in again to export your data', 401)
        const row = { id: deps.newId('export'), userId: uid, status: 'queued' as const, requestedAt: iso(now) }
        await data.addExportJob(row)
        await audit(uid, 'account.export_requested', uid, g.requestId)
        return ok(202, { id: row.id, status: 'queued', url: null, requestedAt: row.requestedAt })
      }
      case 'GET /v1/me/export/{id}': {
        const r = await data.exportJob(uid, g.params.id as string)
        return r ? ok(200, { id: r.id, status: r.status, url: null, requestedAt: r.requestedAt }) : problem('not_found', 'No such export')
      }
      case 'GET /v1/plan': {
        const p = await planOf(uid)
        return p ? ok(200, p) : problem('not_found', 'No plan yet')
      }
      case 'PUT /v1/plan': {
        const s = await store.getState(uid)
        const r = setPlan(deps.catalogue, s, body.stateflipId as string, iso(now).slice(0, 10))
        if (!r.ok) return problem('invalid_request', 'That plan is not in the catalogue', 422)
        await store.saveState(uid, r.state)
        return ok(200, await planOf(uid))
      }
      case 'POST /v1/chat/turns': {
        const r = await handleCoachTurn(uid, g.body, { store, ai: deps.ai, catalogue: deps.catalogue, limits: deps.limits, aiEnabled: deps.flags.aiEnabled, now: () => new Date(deps.nowMs()), newId: deps.newId, consentVersions: deps.consentVersions })
        if (r.status === 200 && r.body.offer) { const o = r.body.offer; await data.addOffer({ id: o.offerId, userId: uid, chapterNumber: o.chapterNumber, practiceId: o.practiceId, minutes: o.minutes, plainWords: o.plainWords, source: r.body.source === 'ai' ? 'ai' : 'virtual_brain', expiresAt: o.expiresAt, createdAt: iso(now) }) }
        // Only a turn that raised a safety event has something new for the queue; the queue read and the SLA job sweep too.
        if (r.status === 200 && r.body.safety.level !== 'ok') await queueReviews()
        return r.status === 200 ? ok(200, r.body) : { status: r.status, headers: { ...g.headers, 'Content-Type': 'application/problem+json', ...(r.headers ?? {}) }, body: r.body }
      }
      case 'GET /v1/chat/conversations/{id}/messages': {
        const limit = (g.query.limit as number | undefined) ?? 50
        const rows = await store.recentMessages(uid, g.params.id as string, limit)
        return ok(200, { data: rows.map((m) => ({ id: m.id, role: m.role, text: m.text, createdAt: m.createdAt })), nextCursor: null })
      }
      case 'GET /v1/chapters/offer': {
        const s = await store.getState(uid)
        const o = s.pending ? await data.latestOffer(uid, s.pending.practiceId, now) : null
        return o ? ok(200, { offerId: o.id, chapterNumber: o.chapterNumber, practiceId: o.practiceId, minutes: o.minutes, plainWords: o.plainWords, expiresAt: o.expiresAt }) : problem('not_found', 'Nothing on offer right now')
      }
      case 'POST /v1/chapters/play': {
        const o = await data.offer(uid, body.offerId as string)
        if (!o || Date.parse(o.expiresAt) <= now) return problem('not_found', 'That offer is gone')
        const s = await store.getState(uid)
        const today = iso(now).slice(0, 10)
        if (lowMoodPause(s)) return problem('plan_paused', 'The plan is resting for now')
        if (s.chapters.some((c) => c.day === today)) return problem('chapter_limit_reached', 'One chapter a day')
        const plan = await planOf(uid)
        if (!plan?.id) return problem('conflict', 'Choose a plan first', 409)
        const row: ChapterRow = { id: deps.newId('chapter'), userId: uid, planId: plan.id, number: s.chapters.length + 1, practiceId: o.practiceId, minutes: o.minutes, plainWords: o.plainWords, source: o.source, status: 'playing', day: today, offeredAt: o.createdAt, playedAt: iso(now), listenedSec: null, createdAt: iso(now) }
        // Two devices, or a double tap: only one of them starts the chapter.
        if (!(await data.startChapter(row, o.id))) return problem('chapter_limit_reached', 'One chapter a day')
        await store.saveState(uid, { ...s, pending: null, chapters: [...s.chapters, { day: today, practiceId: o.practiceId, minutes: o.minutes }] })
        return ok(201, chapterWire(row))
      }
      case 'POST /v1/chapters/{id}/complete': {
        const r = await data.chapter(uid, g.params.id as string)
        if (!r) return problem('not_found', 'No such chapter')
        // A check-in that arrived first is not undone by a late "complete".
        const status = r.status === 'checked_in' ? r.status : 'played'
        await data.patchChapter(uid, r.id, { status, listenedSec: body.listenedSec as number })
        return ok(200, chapterWire({ ...r, status, listenedSec: body.listenedSec as number }))
      }
      case 'POST /v1/check-ins': {
        const ch = await data.chapter(uid, body.chapterId as string)
        if (!ch) return problem('not_found', 'No such chapter')
        const dup = await data.checkInByClientId(uid, body.clientCheckInId as string)
        const screen = screenText(String(body.note ?? ''), 'other')
        const id = dup?.id ?? deps.newId('checkIn')
        let s = await store.getState(uid)
        const sleep = (body.sleep as CheckInRow['sleep'] | undefined) ?? null
        // The note is kept only when the screen said ok; on crisis or care only the flag stays (db/schema.sql, checkins).
        const row: CheckInRow = { id, userId: uid, chapterId: ch.id, kind: body.kind as CheckInRow['kind'], format: (body.format as CheckInRow['format'] | undefined) ?? null, score: (body.score as number | undefined) ?? null, sleep, sleepScore: sleep ? sleepScore(sleep) : null, note: screen.level === 'ok' ? ((body.note as string | undefined) ?? null) : null, safety: screen.level === 'ok' ? null : screen.level, clientCheckInId: body.clientCheckInId as string, createdAt: iso(now) }
        // False when another request stored the same check-in a moment ago: then nothing below runs twice.
        if (!dup && (await data.addCheckIn(row))) {
          if (body.kind === 'after') {
            const before = await data.checkInBefore(uid, ch.id)
            s = { ...s, checkins: [...s.checkins, { day: iso(now).slice(0, 10), before: before?.score ?? (body.score as number), after: body.score as number, practiceId: ch.practiceId }] }
            await store.saveState(uid, s)
            await data.patchChapter(uid, ch.id, { status: 'checked_in' })
          }
          if (screen.level !== 'ok') { await store.logSafetyEvent({ id: deps.newId('safetyEvent'), userId: uid, level: screen.level, source: 'checkin_note', matched: screen.matched, text: null, reviewStatus: 'open', createdAt: iso(now) }); await queueReviews() }
        }
        const paused = lowMoodPause(s)
        return ok(201, { checkInId: id, sleepScore: sleep ? sleepScore(sleep) : null, planState: { lowMoodPause: paused, nextChapterFrom: paused ? null : iso(Date.parse(`${iso(now + DAY).slice(0, 10)}T00:00:00Z`)) }, safety: { level: screen.level, route: screen.level === 'ok' ? null : screen.route, careLine: screen.careLine } })
      }
      case 'POST /v1/media': {
        const ch = await data.chapter(uid, body.chapterId as string)
        if (!ch) return problem('not_found', 'No such chapter')
        const dup = await data.mediaJobByKey(uid, body.idempotencyKey as string)
        if (dup) return ok(202, mediaWire(dup))
        // No supplier is connected (CHECKLIST 45): the job says so instead of pretending to make something.
        const row: MediaJobRow = { id: deps.newId('media'), userId: uid, chapterId: ch.id, kinds: body.kinds as string[], maxCostUsd: body.maxCostUsd as number, status: 'failed', errorCode: deps.flags.mediaEnabled ? 'no_media_adapter' : 'media_disabled', idempotencyKey: body.idempotencyKey as string, createdAt: iso(now), finishedAt: iso(now) }
        await data.addMediaJob(row)
        return ok(202, mediaWire(row))
      }
      case 'GET /v1/media/{id}': {
        const r = await data.mediaJob(uid, g.params.id as string)
        return r ? ok(200, mediaWire(r)) : problem('not_found', 'No such media job')
      }
      case 'GET /v1/admin/review-queue': {
        await queueReviews()
        const rows = await data.reviews({ status: g.query.status as string | undefined })
        await audit(uid, 'admin.review_queue_read', 'reviews', g.requestId)
        return ok(200, { data: rows.map(reviewWire), nextCursor: null })
      }
      case 'POST /v1/admin/review-queue/{id}/resolve': {
        const r = await data.review(g.params.id as string)
        if (!r) return problem('not_found', 'No such review item')
        const status = body.action === 'escalated' ? 'escalated' : 'resolved'
        // Who resolved it and how is in the audit log (below), which cannot be edited.
        await data.resolveReview(r.id, status, iso(now))
        if (r.kind === 'safety_event') await store.setSafetyReview(r.refId, status)
        await audit(uid, `admin.review_${status}.${String(body.action)}`.slice(0, 64), r.id, g.requestId)
        return ok(200, reviewWire({ ...r, status }))
      }
      case 'GET /v1/admin/safety-events': {
        const rows = await store.safetyEventsList({ status: g.query.status as string | undefined, level: g.query.level as string | undefined })
        await audit(uid, 'admin.safety_events_read', 'safety_events', g.requestId)
        const items = new Map((await data.reviews()).filter((r) => r.kind === 'safety_event').map((r) => [r.refId, r]))
        return ok(200, { data: rows.map((e) => { const rv = items.get(e.id); return { id: e.id, userId: e.userId, at: e.createdAt, level: e.level, source: e.source, matched: e.matched, textStored: e.text !== null, reviewStatus: e.reviewStatus, reviewedAt: rv?.resolvedAt ?? null, escalatedAt: rv?.status === 'escalated' ? rv.resolvedAt : null } }), nextCursor: null })
      }
      case 'GET /v1/admin/costs': {
        const from = Date.parse((g.query.from as string) ?? iso(now - 30 * DAY)), to = Date.parse((g.query.to as string) ?? iso(now))
        const calls = await store.aiCallsBetween(from, to)
        const ai = calls.reduce((s, c) => s + c.costUsd, 0)
        const byTier: Record<string, number> = { small: 0, mid: 0, top: 0 }
        for (const c of calls) byTier[c.tier] += c.costUsd
        const lat = calls.map((c) => c.latencyMs).sort((a, b) => a - b), pct = (p: number) => (lat.length ? lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] : 0)
        const chapters = await data.chaptersStartedBetween(from, to)
        const users = new Set(calls.map((c) => c.userId)).size
        const spent = await store.spent('global')
        return ok(200, { from: iso(from), to: iso(to), totalUsd: ai, byKind: { ai, media: 0, infra: 0 }, byTier, chaptersPlayed: chapters, perChapterUsd: chapters ? ai / chapters : null, activeUsers: users, perUserUsd: users ? ai / users : null, fallbackRate: calls.length ? calls.filter((c) => c.outcome !== 'ok').length / calls.length : 0, latencyMs: { p50: pct(0.5), p95: pct(0.95) }, budget: { capUsd: deps.limits.globalCapUsd, spentUsd: spent, alerts: [...deps.limits.alertAt], state: budgetState(spent, deps.limits.globalCapUsd, deps.limits.alertAt) } })
      }
      case 'POST /v1/internal/jobs/{job}': {
        const started = iso(now)
        let summary: Record<string, number | string | boolean> = {}
        if (g.params.job === 'retention') {
          // The coach's own store holds the person's state, messages and consents: they go with the account. Cost and
          // safety rows are kept for the books and the review, without the person (SAFETY-PRIVACY.md §2; Legal item 31).
          const r = await data.runRetention(now, (id) => store.eraseUser(id, ANONYMOUS_USER))
          summary = { applied: r.applied, accountsDeleted: r.accountsDeleted, leftBehind: r.leftBehind }
          if (r.leftBehind) await store.alert('retention', `${r.leftBehind} row(s) still name a deleted person`)
        } else if (g.params.job === 'budget-check') {
          const spent = await store.spent('global')
          summary = { spentUsd: spent, capUsd: deps.limits.globalCapUsd, state: budgetState(spent, deps.limits.globalCapUsd, deps.limits.alertAt) }
        } else if (g.params.job === 'review-sla') {
          await queueReviews()
          const all = await data.reviews()
          const late = all.filter((r) => (r.status === 'open' || r.status === 'in_review') && Date.parse(r.dueBy) < now)
          summary = { open: all.filter((r) => r.status === 'open').length, overdue: late.length }
          if (late.length) await store.alert('review_sla', `${late.length} review item(s) past their deadline`)
        } else summary = { ran: false, reason: 'the learning job is not wired (CHECKLIST 39)' }
        await audit('cron', `job.${g.params.job}`, g.params.job, g.requestId)
        return ok(200, { job: g.params.job, startedAt: started, finishedAt: iso(deps.nowMs()), ok: true, summary })
      }
    }
    return problem('not_found', 'No such route')
  }
  return { handle, deps, GENESIS, ID_PREFIXES }
}
