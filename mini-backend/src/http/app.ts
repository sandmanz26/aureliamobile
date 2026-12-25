// The whole backend as one function: a raw request in, a response out (J504). Every route of api/openapi.yaml goes
// through the guard (security/pipeline.ts) and then its handler here. No network, no clock and no environment are read
// in this file: everything comes in through `AppDeps`, so the same code runs in the unit tests, in the local server
// (scripts/local-server.ts, phase 0) and, later, behind thin files in `api/` (ROLLOUT.md phase 1).
//
// What is real here: auth (invite, tokens, refresh, sign-out), consent, the profile, the plan, the coach turn with its
// safety screen and fallback, offers, chapters, check-ins, the low-mood pause, the review queue, safety events, costs,
// retention and deletion. What is a stand-in: media (no supplier: a job that says so) and the export link (no signed
// storage: the job stays queued). Both are named in the response, never faked.

import type { AiClient } from '../ai/client.js'
import { GENESIS, appendAudit, type AuditStore } from '../audit/auditLog.js'
import type { AdminGateMode } from '../auth/adminGate.js'
import { redeemInvite, type InviteStore } from '../auth/invite.js'
import { REFRESH_COOKIE, bearer, clearRefreshCookie, createSession, readCookie, refreshCookie, rotateRefresh, signAccess, signOut, verifyAccess, ACCESS_TTL_S, SESSION_IDLE_S, type AccessClaims, type KeyRing, type RevocationStore, type SessionStore } from '../auth/tokens.js'
import type { Catalogue } from '../brain/catalogue.js'
import { lowMoodPause, setPlan } from '../brain/tools.js'
import { budgetState, type Limits } from '../coach/limits.js'
import { handleCoachTurn } from '../coach/turn.js'
import { REQUIRED_CONSENTS, type ConsentKind, type ConsentRecord } from '../contracts/account.js'
import { stageOf } from '../contracts/coach.js'
import { ID_PREFIXES, makeProblem, type IdKind, type Problem, type ProblemCode } from '../contracts/common.js'
import { runRetentionJob, verifyDeleted, type Row, type TableStore } from '../jobs/retentionExecutor.js'
import { currentConsents } from '../privacy/consent.js'
import { verifyForDeletion, verifyForExport } from '../privacy/rights.js'
import type { SlidingWindowLimiter } from '../ratelimit/limiter.js'
import { screenText } from '../safety/screen.js'
import { guard, type PipelineContext, type RawRequest } from '../security/pipeline.js'
import type { MemoryStore } from '../store/memory.js'

export interface AppDeps {
  nowMs: () => number
  newId: (kind: IdKind) => string
  ring: KeyRing
  pepper: Buffer
  auditKey: Buffer
  cronSecret: string | undefined
  adminGate: { mode: AdminGateMode; allowlist: readonly string[] }
  origins: { allowed: readonly string[]; cors: readonly string[] }
  /** The coach's store. The local server and the tests use the in-memory one; phase 1 brings the Postgres adapter. */
  store: MemoryStore
  tables: TableStore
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
  const { store, tables } = deps
  const ctx = (): PipelineContext => ({ nowMs: deps.nowMs(), ring: deps.ring, revocations: deps.revocations, limiter: deps.limiter, pepper: deps.pepper, originAllowlist: deps.origins.allowed, corsAllowlist: deps.origins.cors, adminGate: deps.adminGate, cronSecret: deps.cronSecret })
  const one = (table: string, id: string, userId?: string) => tables.rows(table).find((r) => r.id === id && (userId === undefined || r.userId === userId))
  const audit = (actorId: string, action: string, target: string, requestId: string, actorRole = actorId === 'cron' ? 'cron' : actorId.startsWith('usr_') ? 'user' : 'staff') => appendAudit(deps.audit, deps.auditKey, { at: iso(deps.nowMs()), actorRole, actorId, action, target, result: 'ok', requestId })

  async function profileOf(userId: string) {
    const u = one('users', userId)
    if (!u) return null
    return { userId, locale: 'en' as const, timezone: u.timezone as string, pacing: u.pacing as { time: string; minutes: number }, healthNotes: (await store.getState(userId)).conditions, consents: await store.consents(userId), createdAt: u.createdAt as string }
  }
  async function planOf(userId: string) {
    const s = await store.getState(userId)
    if (!s.plan) return null
    const f = deps.catalogue.stateflips.find((x) => x.id === s.plan!.stateflipId)
    // A plan the coach set inside a chat turn gets its row the first time anybody asks for it.
    let row = tables.rows('plans').find((r) => r.userId === userId && r.stateflipId === s.plan!.stateflipId)
    if (!row) { row = { id: deps.newId('plan'), userId, stateflipId: s.plan.stateflipId, createdAt: iso(deps.nowMs()) }; tables.insert('plans', row) }
    const paused = lowMoodPause(s)
    return { id: row.id, stateflipId: s.plan.stateflipId, stateflipName: f?.name ?? s.plan.stateflipId, family: f?.family ?? s.need ?? 'unknown', stage: stageOf(s.chapters.length + 1), chaptersDone: s.chapters.length, status: paused ? ('paused' as const) : ('active' as const), pauseReason: paused ? ('low_mood' as const) : null, startedAt: row.createdAt as string }
  }
  const chapterWire = (r: Row) => ({ id: r.id, planId: r.planId, number: r.number, practiceId: r.practiceId, minutes: r.minutes, status: r.status, offeredAt: r.offeredAt, playedAt: r.playedAt ?? null, listenedSec: r.listenedSec ?? null, mediaJobId: r.mediaJobId ?? null })
  const mediaWire = (r: Row) => ({ id: r.id, chapterId: r.chapterId, status: r.status, assets: [], costActualUsd: 0, error: r.error ?? null, createdAt: r.createdAt, finishedAt: r.finishedAt ?? null })
  const reviewWire = (r: Row) => ({ id: r.id, kind: r.kind, refId: r.refId, severity: r.severity, status: r.status, summary: r.summary, createdAt: r.createdAt, dueBy: r.dueBy })
  /** A crisis or care event always lands in the review queue, with its deadline (24 h crisis, 72 h care). */
  function queueReviews() {
    for (const e of store.safetyEvents) {
      if (tables.rows('reviews').some((r) => r.refId === e.id)) continue
      const at = Date.parse(e.createdAt)
      tables.insert('reviews', { id: deps.newId('review'), kind: 'safety_event', refId: e.id, severity: e.level === 'crisis' ? 'high' : 'medium', status: 'open', summary: `A ${e.level} message in ${e.source.replace('_', ' ')}; patterns: ${e.matched.join(', ') || 'none named'}.`.slice(0, 300), createdAt: e.createdAt, dueBy: iso(at + (e.level === 'crisis' ? 1 : 3) * DAY) })
    }
  }

  async function handle(req: RawRequest): Promise<AppResponse> {
    const g = await guard(req, ctx())
    if (!g.ok) return { status: g.status, headers: g.headers, body: g.body }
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
        tables.insert('users', { id: userId, userId, cohort: r.cohort, timezone: 'UTC', pacing: { time: '21:30', minutes: 10 }, createdAt: iso(now) })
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
        store.consentRows.set(uid, [...(await store.consents(uid)), rec])
        await audit(uid, rec.granted ? 'consent.granted' : 'consent.withdrawn', rec.kind, g.requestId)
        return ok(201, rec)
      }
      case 'GET /v1/me': {
        const p = await profileOf(uid)
        return p ? ok(200, p) : problem('not_found', 'No such person')
      }
      case 'PATCH /v1/me': {
        if (!one('users', uid)) return problem('not_found', 'No such person')
        const patch: Partial<Row> = {}
        if (body.timezone) patch.timezone = body.timezone
        if (body.pacing) patch.pacing = body.pacing
        tables.update('users', uid, patch)
        if (body.healthNotes) { const s = await store.getState(uid); await store.saveState(uid, { ...s, conditions: body.healthNotes as typeof s.conditions }) }
        return ok(200, await profileOf(uid))
      }
      case 'DELETE /v1/me': {
        const c = await claims('user')
        const v = c ? verifyForDeletion(c, now, body.confirm) : ({ ok: false, reason: 'reauth_required' } as const)
        if (!v.ok) return problem('unauthenticated', 'Sign in again to delete your account', 401)
        const row = { id: deps.newId('deletion'), userId: uid, status: 'received', scheduledFor: iso(now + 7 * DAY), requestedAt: iso(now), createdAt: iso(now) }
        tables.insert('deletion_requests', row)
        if (c) await signOut(deps.sessions, deps.revocations, c, now)
        await audit(uid, 'account.deletion_requested', uid, g.requestId)
        return ok(202, { id: row.id, status: row.status, scheduledFor: row.scheduledFor, requestedAt: row.requestedAt }, { 'Set-Cookie': clearRefreshCookie() })
      }
      case 'POST /v1/me/export': {
        const c = await claims('user')
        if (!c || !verifyForExport(c, now).ok) return problem('unauthenticated', 'Sign in again to export your data', 401)
        const row = { id: deps.newId('export'), userId: uid, status: 'queued', url: null, requestedAt: iso(now), createdAt: iso(now) }
        tables.insert('export_jobs', row)
        await audit(uid, 'account.export_requested', uid, g.requestId)
        return ok(202, { id: row.id, status: 'queued', url: null, requestedAt: row.requestedAt })
      }
      case 'GET /v1/me/export/{id}': {
        const r = one('export_jobs', g.params.id, uid)
        return r ? ok(200, { id: r.id, status: r.status, url: r.url ?? null, requestedAt: r.requestedAt }) : problem('not_found', 'No such export')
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
        if (!tables.rows('plans').some((x) => x.userId === uid && x.stateflipId === body.stateflipId)) tables.insert('plans', { id: deps.newId('plan'), userId: uid, stateflipId: body.stateflipId, createdAt: iso(now) })
        return ok(200, await planOf(uid))
      }
      case 'POST /v1/chat/turns': {
        const r = await handleCoachTurn(uid, g.body, { store, ai: deps.ai, catalogue: deps.catalogue, limits: deps.limits, aiEnabled: deps.flags.aiEnabled, now: () => new Date(deps.nowMs()), newId: deps.newId, consentVersions: deps.consentVersions })
        if (r.status === 200 && r.body.offer && !one('offers', r.body.offer.offerId)) tables.insert('offers', { ...r.body.offer, id: r.body.offer.offerId, userId: uid, createdAt: iso(now) })
        queueReviews()
        return r.status === 200 ? ok(200, r.body) : { status: r.status, headers: { ...g.headers, 'Content-Type': 'application/problem+json', ...(r.headers ?? {}) }, body: r.body }
      }
      case 'GET /v1/chat/conversations/{id}/messages': {
        const limit = (g.query.limit as number | undefined) ?? 50
        const rows = store.messages.filter((m) => m.userId === uid && m.conversationId === g.params.id).slice(-limit)
        return ok(200, { data: rows.map((m) => ({ id: m.id, role: m.role, text: m.text, createdAt: m.createdAt })), nextCursor: null })
      }
      case 'GET /v1/chapters/offer': {
        const s = await store.getState(uid)
        const o = s.pending && tables.rows('offers').filter((r) => r.userId === uid && r.practiceId === s.pending!.practiceId && Date.parse(r.expiresAt as string) > now).at(-1)
        return o ? ok(200, { offerId: o.id, chapterNumber: o.chapterNumber, practiceId: o.practiceId, minutes: o.minutes, plainWords: o.plainWords, expiresAt: o.expiresAt }) : problem('not_found', 'Nothing on offer right now')
      }
      case 'POST /v1/chapters/play': {
        const o = one('offers', body.offerId as string, uid)
        if (!o || Date.parse(o.expiresAt as string) <= now) return problem('not_found', 'That offer is gone')
        const s = await store.getState(uid)
        const today = iso(now).slice(0, 10)
        if (lowMoodPause(s)) return problem('plan_paused', 'The plan is resting for now')
        if (s.chapters.some((c) => c.day === today)) return problem('chapter_limit_reached', 'One chapter a day')
        const plan = await planOf(uid)
        if (!plan?.id) return problem('conflict', 'Choose a plan first', 409)
        const row = { id: deps.newId('chapter'), userId: uid, planId: plan.id, number: s.chapters.length + 1, practiceId: o.practiceId, minutes: o.minutes, status: 'playing', offeredAt: o.createdAt, playedAt: iso(now), listenedSec: null, mediaJobId: null, createdAt: iso(now) }
        tables.insert('chapters', row)
        tables.remove('offers', (r) => r.id === o.id)
        await store.saveState(uid, { ...s, pending: null, chapters: [...s.chapters, { day: today, practiceId: o.practiceId as string, minutes: o.minutes as number }] })
        return ok(201, chapterWire(row))
      }
      case 'POST /v1/chapters/{id}/complete': {
        const r = one('chapters', g.params.id, uid)
        if (!r) return problem('not_found', 'No such chapter')
        tables.update('chapters', r.id, { status: 'played', listenedSec: body.listenedSec })
        return ok(200, chapterWire({ ...r, status: 'played', listenedSec: body.listenedSec }))
      }
      case 'POST /v1/check-ins': {
        const ch = one('chapters', body.chapterId as string, uid)
        if (!ch) return problem('not_found', 'No such chapter')
        const dup = tables.rows('checkins').find((r) => r.userId === uid && r.clientCheckInId === body.clientCheckInId)
        const screen = screenText(String(body.note ?? ''), 'other')
        const id = (dup?.id as string) ?? deps.newId('checkIn')
        let s = await store.getState(uid)
        if (!dup) {
          tables.insert('checkins', { id, userId: uid, chapterId: ch.id, kind: body.kind, score: body.score ?? null, sleep: body.sleep ?? null, note: body.note ?? null, clientCheckInId: body.clientCheckInId, createdAt: iso(now) })
          if (body.kind === 'after') {
            const before = tables.rows('checkins').find((r) => r.userId === uid && r.chapterId === ch.id && r.kind === 'before')
            s = { ...s, checkins: [...s.checkins, { day: iso(now).slice(0, 10), before: (before?.score as number) ?? (body.score as number), after: body.score as number, practiceId: ch.practiceId as string }] }
            await store.saveState(uid, s)
            tables.update('chapters', ch.id, { status: 'checked_in' })
          }
          if (screen.level !== 'ok') { await store.logSafetyEvent({ id: deps.newId('safetyEvent'), userId: uid, level: screen.level, source: 'checkin_note', matched: screen.matched, text: null, reviewStatus: 'open', createdAt: iso(now) }); queueReviews() }
        }
        const paused = lowMoodPause(s)
        return ok(201, { checkInId: id, sleepScore: body.kind === 'morning' ? sleepScore(body.sleep as Parameters<typeof sleepScore>[0]) : null, planState: { lowMoodPause: paused, nextChapterFrom: paused ? null : iso(Date.parse(`${iso(now + DAY).slice(0, 10)}T00:00:00Z`)) }, safety: { level: screen.level, route: screen.level === 'ok' ? null : screen.route, careLine: screen.careLine } })
      }
      case 'POST /v1/media': {
        const ch = one('chapters', body.chapterId as string, uid)
        if (!ch) return problem('not_found', 'No such chapter')
        const dup = tables.rows('media_jobs').find((r) => r.userId === uid && r.idempotencyKey === body.idempotencyKey)
        if (dup) return ok(202, mediaWire(dup))
        // No supplier is connected (CHECKLIST 45): the job says so instead of pretending to make something.
        const row = { id: deps.newId('media'), userId: uid, chapterId: ch.id, status: 'failed', error: { code: deps.flags.mediaEnabled ? 'no_media_adapter' : 'media_disabled', retryable: false }, idempotencyKey: body.idempotencyKey, createdAt: iso(now), finishedAt: iso(now) }
        tables.insert('media_jobs', row)
        return ok(202, mediaWire(row))
      }
      case 'GET /v1/media/{id}': {
        const r = one('media_jobs', g.params.id, uid)
        return r ? ok(200, mediaWire(r)) : problem('not_found', 'No such media job')
      }
      case 'GET /v1/admin/review-queue': {
        queueReviews()
        const rows = tables.rows('reviews').filter((r) => !g.query.status || r.status === g.query.status)
        await audit(uid, 'admin.review_queue_read', 'reviews', g.requestId)
        return ok(200, { data: rows.map(reviewWire), nextCursor: null })
      }
      case 'POST /v1/admin/review-queue/{id}/resolve': {
        const r = one('reviews', g.params.id)
        if (!r) return problem('not_found', 'No such review item')
        const status = body.action === 'escalated' ? 'escalated' : 'resolved'
        tables.update('reviews', r.id, { status, resolvedBy: uid, action: body.action, resolvedAt: iso(now) })
        const e = store.safetyEvents.find((x) => x.id === r.refId)
        if (e) e.reviewStatus = status
        await audit(uid, `admin.review_${status}`, r.id, g.requestId)
        return ok(200, reviewWire({ ...r, status }))
      }
      case 'GET /v1/admin/safety-events': {
        const rows = store.safetyEvents.filter((e) => (!g.query.status || e.reviewStatus === g.query.status) && (!g.query.level || e.level === g.query.level))
        await audit(uid, 'admin.safety_events_read', 'safety_events', g.requestId)
        return ok(200, { data: rows.map((e) => { const rv = tables.rows('reviews').find((r) => r.refId === e.id); return { id: e.id, userId: e.userId, at: e.createdAt, level: e.level, source: e.source, matched: e.matched, textStored: e.text !== null, reviewStatus: e.reviewStatus, reviewedAt: (rv?.resolvedAt as string) ?? null, escalatedAt: rv?.status === 'escalated' ? ((rv.resolvedAt as string) ?? null) : null } }), nextCursor: null })
      }
      case 'GET /v1/admin/costs': {
        const from = Date.parse((g.query.from as string) ?? iso(now - 30 * DAY)), to = Date.parse((g.query.to as string) ?? iso(now))
        const calls = store.aiCalls.filter((c) => { const t = Date.parse(c.createdAt); return t >= from && t <= to })
        const ai = calls.reduce((s, c) => s + c.costUsd, 0)
        const byTier: Record<string, number> = { small: 0, mid: 0, top: 0 }
        for (const c of calls) byTier[c.tier] += c.costUsd
        const lat = calls.map((c) => c.latencyMs).sort((a, b) => a - b), pct = (p: number) => (lat.length ? lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] : 0)
        const chapters = tables.rows('chapters').filter((r) => { const t = Date.parse(r.createdAt as string); return t >= from && t <= to }).length
        const users = new Set(calls.map((c) => c.userId)).size
        const spent = await store.spent('global')
        return ok(200, { from: iso(from), to: iso(to), totalUsd: ai, byKind: { ai, media: 0, infra: 0 }, byTier, chaptersPlayed: chapters, perChapterUsd: chapters ? ai / chapters : null, activeUsers: users, perUserUsd: users ? ai / users : null, fallbackRate: calls.length ? calls.filter((c) => c.outcome !== 'ok').length / calls.length : 0, latencyMs: { p50: pct(0.5), p95: pct(0.95) }, budget: { capUsd: deps.limits.globalCapUsd, spentUsd: spent, alerts: [...deps.limits.alertAt], state: budgetState(spent, deps.limits.globalCapUsd, deps.limits.alertAt) } })
      }
      case 'POST /v1/internal/jobs/{job}': {
        const started = iso(now)
        let summary: Record<string, number | string | boolean> = {}
        if (g.params.job === 'retention') {
          const requests = tables.rows('deletion_requests').filter((r) => r.status !== 'done')
          const due = requests.filter((r) => Date.parse(r.scheduledFor as string) <= now)
          const r = runRetentionJob(tables, requests as unknown as Parameters<typeof runRetentionJob>[1], new Date(now))
          for (const d of due) {
            // The coach's own store holds the person's state, messages and consents: they go with the account.
            const id = d.userId as string
            store.states.delete(id); store.consentRows.delete(id)
            store.messages = store.messages.filter((m) => m.userId !== id)
            // Cost and safety rows are kept for the books and the review, without the person (SAFETY-PRIVACY.md §2; Legal item 31).
            for (const x of store.aiCalls) if (x.userId === id) x.userId = ANONYMOUS_USER
            for (const x of store.safetyEvents) if (x.userId === id) x.userId = ANONYMOUS_USER
            for (const k of [...store.turns.keys()]) if (k.startsWith(`${id}:`)) store.turns.delete(k)
            for (const t of ['users', 'plans', 'chapters', 'offers', 'checkins', 'media_jobs', 'export_jobs']) tables.remove(t, (x) => x.userId === id)
            tables.update('deletion_requests', d.id, { status: 'done', userId: null })
          }
          summary = { actions: r.actions.length, applied: r.applied, accountsDeleted: due.length, leftBehind: due.reduce((n, d) => n + verifyDeleted(tables, d.userId as string).length, 0) }
        } else if (g.params.job === 'budget-check') {
          const spent = await store.spent('global')
          summary = { spentUsd: spent, capUsd: deps.limits.globalCapUsd, state: budgetState(spent, deps.limits.globalCapUsd, deps.limits.alertAt) }
        } else if (g.params.job === 'review-sla') {
          queueReviews()
          const late = tables.rows('reviews').filter((r) => (r.status === 'open' || r.status === 'in_review') && Date.parse(r.dueBy as string) < now)
          summary = { open: tables.rows('reviews').filter((r) => r.status === 'open').length, overdue: late.length }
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
