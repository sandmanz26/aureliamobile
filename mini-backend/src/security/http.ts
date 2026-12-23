// HTTP-level guards for any future route: security headers, CORS with a strict allowlist, CSRF
// (Fetch Metadata + Origin + a session-bound signed token), content type and body size, safe errors.
//
// The strategy (security/RESEARCH.md §6, OWASP CSRF cheat sheet):
// 1. The API is same-origin with the app (Vercel functions on the same host), so CORS is OFF by
//    default: no `Access-Control-Allow-Origin` at all. If the API ever moves to its own host, only the
//    exact origins in `CORS_ORIGINS` are echoed back, never `*`, never a pattern.
// 2. Participants authenticate API calls with `Authorization: Bearer` (a custom header a cross-site form
//    cannot send). The only cookie is the refresh cookie (SameSite=Strict, HttpOnly, `__Host-`), used by
//    `POST /v1/auth/refresh` alone.
// 3. Every state-changing request (POST, PUT, PATCH, DELETE) from a browser must pass `checkCsrf`:
//    `Sec-Fetch-Site` must be `same-origin` (or `none` for a typed request) when the browser sends it,
//    and otherwise `Origin` must be in the allowlist; a missing or `null` Origin is refused when a cookie
//    is present. The refresh route also needs the signed double-submit token bound to the session
//    (`csrfToken` / `verifyCsrfToken`), whatever the client.

import { b64url, hmac, newRequestId, randomToken, safeEqual } from './primitives.js'
import type { Problem, ProblemCode } from '../contracts/common.js'
import { makeProblem } from '../contracts/common.js'

/* ----------------------------------------------------------------- headers */

/**
 * Headers for every API response. Consistent with vercel.json (HSTS value, nosniff, Permissions-Policy)
 * but stricter where a JSON API can be: no framing at all, no referrer, nothing cached, and a CSP that
 * allows nothing (a JSON response never needs to load anything). vercel.json's catch-all CSP would also
 * apply to /v1 responses; browsers enforce both policies, so the stricter one wins (security/HEADERS.md).
 */
export const API_SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cache-Control': 'no-store, max-age=0',
  'Content-Type': 'application/json; charset=utf-8',
}

/** CORS headers for an allowlisted origin, or none at all. Exact string match only. */
export function corsHeaders(origin: string | undefined, allowlist: readonly string[]): Record<string, string> {
  if (!origin || origin === 'null' || !allowlist.includes(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Idempotency-Key, X-CSRF-Token',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  }
}

/* -------------------------------------------------------------------- CSRF */

export const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export type CsrfDecision = { ok: true } | { ok: false; reason: 'cross_site' | 'origin_missing' | 'origin_not_allowed' }

/**
 * Fetch Metadata first, Origin as the mandatory fallback. Safe methods always pass.
 *
 * A request with no Origin, no Sec-Fetch-Site and no Cookie is a native client (the Flutter app, curl):
 * it carries no ambient credential a forged cross-site request could ride on (bearer tokens are never
 * attached by a browser on its own), so it passes here and is authenticated by its bearer token. A
 * request that carries a cookie but neither browser header is refused: that is the shape of a forged one.
 */
export function checkCsrf(method: string, headers: { origin?: string; secFetchSite?: string; cookie?: string }, allowlist: readonly string[]): CsrfDecision {
  if (!UNSAFE_METHODS.has(method.toUpperCase())) return { ok: true }
  const site = headers.secFetchSite?.toLowerCase()
  const origin = headers.origin
  if (!site && !origin && !headers.cookie) return { ok: true }
  if (site && site !== 'same-origin' && site !== 'none') return { ok: false, reason: 'cross_site' }
  if (!origin || origin === 'null') return site === 'same-origin' || site === 'none' ? { ok: true } : { ok: false, reason: 'origin_missing' }
  return allowlist.includes(origin) ? { ok: true } : { ok: false, reason: 'origin_not_allowed' }
}

/** A signed double-submit token bound to the session id (OWASP: "always bind the CSRF token to session-specific data"). */
export function csrfToken(key: Buffer, sessionId: string): string {
  const nonce = randomToken(16)
  return `${nonce}.${b64url(hmac(key, 'csrf', `${sessionId}.${nonce}`))}`
}

export function verifyCsrfToken(key: Buffer, sessionId: string, token: string | undefined): boolean {
  const [nonce, mac, extra] = (token ?? '').split('.')
  if (!nonce || !mac || extra !== undefined) return false
  return safeEqual(mac, b64url(hmac(key, 'csrf', `${sessionId}.${nonce}`)))
}

/* --------------------------------------------------- content type and size */

export const MAX_BODY_BYTES = 16 * 1024

export type BodyResult = { ok: true; value: unknown } | { ok: false; status: 400 | 413 | 415; code: ProblemCode; title: string }

/**
 * Read a raw request body: JSON content type required, a byte limit, strict JSON. Duplicate keys and
 * prototype keys are handled later by `normalizeDeep`. An empty body is `undefined`.
 */
export function readJsonBody(raw: string | Buffer | undefined, contentType: string | undefined, maxBytes = MAX_BODY_BYTES): BodyResult {
  const size = raw === undefined ? 0 : Buffer.byteLength(raw)
  if (size > maxBytes) return { ok: false, status: 413, code: 'invalid_request', title: 'The request body is too large' }
  if (size === 0) return { ok: true, value: undefined }
  const type = (contentType ?? '').split(';')[0].trim().toLowerCase()
  if (type !== 'application/json') return { ok: false, status: 415, code: 'invalid_request', title: 'Send JSON (Content-Type: application/json)' }
  try {
    return { ok: true, value: JSON.parse(Buffer.isBuffer(raw) ? raw.toString('utf8') : (raw as string)) }
  } catch {
    return { ok: false, status: 400, code: 'invalid_request', title: 'The body is not valid JSON' }
  }
}

/* ------------------------------------------------------------ safe errors */

/**
 * Turn any thrown value into a problem document with a correlation id and nothing else: no message,
 * no stack, no class name reaches the client. The caller logs the error (redacted) with the same id.
 */
export function safeError(requestId: string = newRequestId()): Problem {
  return makeProblem('internal', 'Something went wrong on our side', requestId)
}
