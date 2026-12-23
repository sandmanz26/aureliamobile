// The request pipeline every future route runs before its own code: one table, one order.
//
//   correlation id → route match → CSRF (unsafe methods) → content type + size → JSON → Unicode
//   normalisation + prototype-key refusal → Zod strict body / params / query → authenticate (bearer,
//   audience) → authorise (RBAC, deny by default; staff second factor) → rate limit (user, IP, global)
//
// `ROUTE_GUARDS` names every route in the contract (`ROUTES`) with its permission and its schemas; the
// test fails if a route is missing, so a new route cannot ship without a validation and a permission.
// A thin handler in `api/` (ROLLOUT.md phase 1) is then: `const g = await guard(req, ctx); if (!g.ok)
// return send(g.status, g.body, g.headers)`, then its own work with `g.principal` and `g.body`.

import { z } from 'zod'
import type { Problem, ProblemCode } from '../contracts/common.js'
import { makeProblem } from '../contracts/common.js'
import * as c from '../contracts/index.js'
import type { Permission, Principal } from '../auth/rbac.js'
import { ANONYMOUS, authorize } from '../auth/rbac.js'
import type { AdminGateMode } from '../auth/adminGate.js'
import { secondFactorOk } from '../auth/adminGate.js'
import type { KeyRing, RevocationStore } from '../auth/tokens.js'
import { bearer, verifyAccess } from '../auth/tokens.js'
import type { LimitDecision, SlidingWindowLimiter } from '../ratelimit/limiter.js'
import { ipKey, rateLimitHeaders, RULES } from '../ratelimit/limiter.js'
import { API_SECURITY_HEADERS, checkCsrf, corsHeaders, readJsonBody } from './http.js'
import { normalizeDeep, UnsafeKeyError } from './normalize.js'
import { newRequestId, safeEqual } from './primitives.js'

const none = z.undefined()
const idParam = (kind: Parameters<typeof c.idOf>[0]) => z.object({ id: c.idOf(kind) }).strict()
const noQuery = z.object({}).strict()

export interface RouteGuard {
  permission: Permission
  body: z.ZodType
  params?: z.ZodType
  query?: z.ZodType
  /** Which credential authenticates it. */
  auth: 'none' | 'user' | 'staff' | 'cron' | 'refresh_cookie'
}

export const ROUTE_GUARDS: Record<(typeof c.ROUTES)[number], RouteGuard> = {
  'POST /v1/auth/invite': { permission: 'auth:public', body: c.inviteRedeemRequest, auth: 'none' },
  'POST /v1/auth/refresh': { permission: 'auth:public', body: none, auth: 'refresh_cookie' },
  'POST /v1/auth/sign-out': { permission: 'self:write', body: none, auth: 'user' },
  'GET /v1/me/consents': { permission: 'self:read', body: none, auth: 'user' },
  'POST /v1/me/consents': { permission: 'self:write', body: c.consentRequest, auth: 'user' },
  'GET /v1/me': { permission: 'self:read', body: none, auth: 'user' },
  'PATCH /v1/me': { permission: 'self:write', body: c.profilePatch, auth: 'user' },
  'DELETE /v1/me': { permission: 'self:delete', body: c.deleteAccountRequest, auth: 'user' },
  'POST /v1/me/export': { permission: 'self:read', body: none, auth: 'user' },
  'GET /v1/me/export/{id}': { permission: 'self:read', body: none, params: idParam('export'), auth: 'user' },
  'GET /v1/plan': { permission: 'self:read', body: none, auth: 'user' },
  'PUT /v1/plan': { permission: 'self:write', body: c.setPlanRequest, auth: 'user' },
  'POST /v1/chat/turns': { permission: 'chat:turn', body: c.chatTurnRequest, auth: 'user' },
  'GET /v1/chat/conversations/{id}/messages': { permission: 'self:read', body: none, params: idParam('conversation'), query: z.object({ before: c.idOf('message').optional(), limit: z.coerce.number().int().min(1).max(100).optional() }).strict(), auth: 'user' },
  'GET /v1/chapters/offer': { permission: 'self:read', body: none, auth: 'user' },
  'POST /v1/chapters/play': { permission: 'self:write', body: c.playRequest, auth: 'user' },
  'POST /v1/chapters/{id}/complete': { permission: 'self:write', body: c.completeRequest, params: idParam('chapter'), auth: 'user' },
  'POST /v1/check-ins': { permission: 'self:write', body: c.checkInRequest, auth: 'user' },
  'POST /v1/media': { permission: 'self:write', body: c.mediaRequest, auth: 'user' },
  'GET /v1/media/{id}': { permission: 'self:read', body: none, params: idParam('media'), auth: 'user' },
  'GET /v1/admin/review-queue': { permission: 'review:read', body: none, query: z.object({ status: c.reviewStatus.optional() }).strict(), auth: 'staff' },
  'POST /v1/admin/review-queue/{id}/resolve': { permission: 'review:resolve', body: c.reviewResolveRequest, params: idParam('review'), auth: 'staff' },
  'GET /v1/admin/safety-events': { permission: 'safety:read', body: none, query: z.object({ status: c.reviewStatus.optional(), level: z.enum(['crisis', 'care']).optional() }).strict(), auth: 'staff' },
  'GET /v1/admin/costs': { permission: 'costs:read', body: none, query: z.object({ from: c.timestamp.optional(), to: c.timestamp.optional() }).strict(), auth: 'staff' },
  'POST /v1/internal/jobs/{job}': { permission: 'jobs:run', body: none, params: z.object({ job: c.internalJob }).strict(), auth: 'cron' },
}

export interface RawRequest {
  method: string
  /** The path without query, e.g. /v1/chat/turns. */
  path: string
  query?: Record<string, string | undefined>
  /** Lower-case header names. */
  headers: Record<string, string | undefined>
  body?: string | Buffer
}

export interface PipelineContext {
  nowMs: number
  ring: KeyRing
  revocations: RevocationStore
  limiter: SlidingWindowLimiter
  pepper: Buffer
  originAllowlist: readonly string[]
  corsAllowlist: readonly string[]
  adminGate: { mode: AdminGateMode; allowlist: readonly string[] }
  cronSecret: string | undefined
}

export type Guarded =
  | { ok: true; requestId: string; route: string; principal: Principal; body: unknown; params: Record<string, string>; query: Record<string, unknown>; headers: Record<string, string> }
  | { ok: false; requestId: string; status: number; body: Problem; headers: Record<string, string> }

/** Match `/v1/x/{id}/y` style templates. Ids are matched by the params schema afterwards. */
export function matchRoute(method: string, path: string): { route: (typeof c.ROUTES)[number]; params: Record<string, string> } | null {
  for (const r of c.ROUTES) {
    const [m, template] = r.split(' ')
    if (m !== method.toUpperCase()) continue
    const names: string[] = []
    const re = new RegExp(`^${template.replace(/\{(\w+)\}/g, (_, n: string) => (names.push(n), '([^/]{1,64})'))}$`)
    const hit = re.exec(path)
    if (hit) return { route: r, params: Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(hit[i + 1])])) }
  }
  return null
}

export async function guard(req: RawRequest, ctx: PipelineContext): Promise<Guarded> {
  const requestId = newRequestId()
  const base = { ...API_SECURITY_HEADERS, ...corsHeaders(req.headers.origin, ctx.corsAllowlist), 'X-Request-Id': requestId }
  const fail = (code: ProblemCode, title: string, status?: number, extra: Record<string, string> = {}, more: Partial<Problem> = {}): Guarded => {
    const body = makeProblem(code, title, requestId, more)
    return { ok: false, requestId, status: status ?? body.status, body: status ? { ...body, status } : body, headers: { ...base, 'Content-Type': 'application/problem+json', ...extra } }
  }

  const match = matchRoute(req.method, req.path)
  if (!match) return fail('not_found', 'No such route')
  const g = ROUTE_GUARDS[match.route]

  const csrf = checkCsrf(req.method, { origin: req.headers.origin, secFetchSite: req.headers['sec-fetch-site'], cookie: req.headers.cookie }, ctx.originAllowlist)
  if (!csrf.ok) return fail('forbidden', 'Cross-site request refused')

  const read = readJsonBody(req.body, req.headers['content-type'])
  if (!read.ok) return fail(read.code, read.title, read.status)

  let body: unknown
  let params: unknown
  let query: unknown
  try {
    body = normalizeDeep(read.value)
    params = normalizeDeep(match.params)
    query = normalizeDeep(Object.fromEntries(Object.entries(req.query ?? {}).filter(([, v]) => v !== undefined)))
  } catch (e) {
    if (e instanceof UnsafeKeyError) return fail('invalid_request', 'The request has a forbidden field')
    throw e
  }
  const issues: { path: string; message: string }[] = []
  const pb = g.body.safeParse(body)
  if (!pb.success) issues.push(...pb.error.issues.map((i) => ({ path: `body.${i.path.join('.')}`, message: i.message })))
  const pp = (g.params ?? z.object({}).strict()).safeParse(params)
  if (!pp.success) issues.push(...pp.error.issues.map((i) => ({ path: `params.${i.path.join('.')}`, message: i.message })))
  const pq = (g.query ?? noQuery).safeParse(query)
  if (!pq.success) issues.push(...pq.error.issues.map((i) => ({ path: `query.${i.path.join('.')}`, message: i.message })))
  if (issues.length) return fail('invalid_request', 'The request does not match the contract', undefined, {}, { errors: issues.slice(0, 20) })

  // Authenticate.
  let principal: Principal = ANONYMOUS
  if (g.auth === 'user' || g.auth === 'staff') {
    const v = await verifyAccess(ctx.ring, bearer(req.headers.authorization), g.auth, ctx.nowMs, ctx.revocations)
    if (!v.ok) return fail('unauthenticated', 'Sign in again', 401, { 'WWW-Authenticate': 'Bearer' })
    principal = { kind: g.auth, id: v.claims.sub, roles: v.claims.roles as Principal['roles'], amr: v.claims.amr }
  } else if (g.auth === 'cron') {
    const header = req.headers.authorization ?? ''
    if (!ctx.cronSecret || ctx.cronSecret.length < 16 || !safeEqual(header, `Bearer ${ctx.cronSecret}`)) return fail('unauthenticated', 'Not allowed', 401)
    principal = { kind: 'cron', id: 'cron', roles: [], amr: ['cron-secret'] }
  }

  // Authorise: deny by default.
  const second = principal.kind === 'staff' && secondFactorOk(principal, { ...ctx.adminGate, ip: req.headers['x-forwarded-for'] })
  const decision = authorize(principal, g.permission, second)
  if (!decision.allowed) {
    if (principal.kind === 'staff') await ctx.limiter.record(RULES.adminFailMinute, 'all', ctx.nowMs)
    return decision.reason === 'unauthenticated' ? fail('unauthenticated', 'Sign in again', 401) : fail('forbidden', 'Not allowed')
  }

  // Rate limit: global, per IP, and per person.
  const entries = [
    { rule: RULES.globalMinute, key: 'all' },
    { rule: RULES.requestPerIpMinute, key: ipKey(ctx.pepper, req.headers['x-forwarded-for']) },
  ]
  if (principal.kind === 'user' && g.permission === 'chat:turn') entries.push({ rule: RULES.turnPerUserMinute, key: principal.id }, { rule: RULES.turnPerUserDay, key: principal.id })
  const rl: LimitDecision = await ctx.limiter.check(entries, ctx.nowMs)
  if (!rl.allowed) return fail('rate_limited', 'Too many requests for now', 429, rateLimitHeaders(rl), { resetAt: new Date(ctx.nowMs + rl.retryAfterMs).toISOString().replace(/\.\d{3}Z$/, 'Z') })

  return { ok: true, requestId, route: match.route, principal, body: pb.data, params: pp.data as Record<string, string>, query: pq.data as Record<string, unknown>, headers: { ...base, ...rateLimitHeaders(rl) } }
}
