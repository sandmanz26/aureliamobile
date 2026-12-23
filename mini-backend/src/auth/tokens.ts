// Session tokens: short-lived signed access tokens, rotating refresh tokens with reuse detection,
// a revocation list, and the cookie settings. node:crypto only.
//
// Design (security/THREAT-MODEL.md T-AUTH-*; NIST SP 800-63B-4 §5; OWASP API2):
// - Access token: `at1.<kid>.<payload>.<sig>`, HMAC-SHA256 over the first three parts with the key
//   named by `kid`. Our own fixed format, not JWT, so there is no `alg` header to confuse and no
//   "none" algorithm to accept. 15 minutes for participants, 10 for staff. Held in memory by the
//   client and sent as `Authorization: Bearer`, never in localStorage (800-63B-4 §5.1: session secrets
//   SHOULD NOT be stored in HTML5 local storage).
// - Key rotation: several keys may verify (`keys`), one signs (`currentKid`). Rotate by adding a new
//   key, making it current, and removing the old one after the longest token lifetime has passed.
// - Refresh token: `rt1.<sessionId>.<secret>`, 256 random bits, stored only as an HMAC with the pepper.
//   Rotated on every use; presenting an already-used secret revokes the whole session (token theft
//   detection). Lives in a `__Host-` cookie: Secure, HttpOnly, SameSite=Strict, Path=/.
// - Timeouts: participants 7 days idle / 30 days absolute (AAL1: overall SHOULD be ≤ 30 days); staff
//   30 minutes idle / 12 hours absolute (AAL2: ≤ 1 hour idle, ≤ 24 hours overall).
// - Revocation: sign-out revokes the session and puts the access token's `jti` on a deny list until it
//   would have expired anyway; every verify checks both.

import { hmac, randomToken, b64url, fromB64url, safeEqual } from '../security/primitives.js'

export type Audience = 'user' | 'staff'

export interface AccessClaims {
  sub: string
  aud: Audience
  roles: string[]
  amr: string[]
  sid: string
  jti: string
  iat: number
  exp: number
}

export interface KeyRing {
  currentKid: string
  /** kid → secret (≥ 32 bytes). */
  keys: Record<string, Buffer>
}

export const ACCESS_TTL_S: Record<Audience, number> = { user: 15 * 60, staff: 10 * 60 }
export const SESSION_IDLE_S: Record<Audience, number> = { user: 7 * 86_400, staff: 30 * 60 }
export const SESSION_ABSOLUTE_S: Record<Audience, number> = { user: 30 * 86_400, staff: 12 * 3600 }
const CLOCK_SKEW_S = 30
const MIN_KEY_BYTES = 32

export function assertKeyRing(ring: KeyRing): void {
  if (!ring.keys[ring.currentKid]) throw new Error('Key ring: the current kid has no key')
  for (const [kid, key] of Object.entries(ring.keys)) {
    if (!/^[a-z0-9-]{1,16}$/.test(kid)) throw new Error('Key ring: kid must be 1-16 of a-z 0-9 -')
    if (key.length < MIN_KEY_BYTES) throw new Error(`Key ring: key "${kid}" is shorter than ${MIN_KEY_BYTES} bytes`)
  }
}

export function signAccess(ring: KeyRing, claims: Omit<AccessClaims, 'iat' | 'exp' | 'jti'> & { jti?: string }, nowMs: number): { token: string; claims: AccessClaims } {
  assertKeyRing(ring)
  const iat = Math.floor(nowMs / 1000)
  const full: AccessClaims = { ...claims, jti: claims.jti ?? randomToken(16), iat, exp: iat + ACCESS_TTL_S[claims.aud] }
  const head = `at1.${ring.currentKid}.${b64url(Buffer.from(JSON.stringify(full)))}`
  const sig = b64url(hmac(ring.keys[ring.currentKid], 'access-token', head))
  return { token: `${head}.${sig}`, claims: full }
}

export type VerifyResult = { ok: true; claims: AccessClaims } | { ok: false; reason: 'malformed' | 'unknown_key' | 'bad_signature' | 'expired' | 'not_yet_valid' | 'wrong_audience' | 'revoked' }

export interface RevocationStore {
  revokeToken(jti: string, untilMs: number): Promise<void>
  isTokenRevoked(jti: string, nowMs: number): Promise<boolean>
  revokeSession(sid: string, untilMs: number): Promise<void>
  isSessionRevoked(sid: string, nowMs: number): Promise<boolean>
}

const claimsShape = (c: unknown): c is AccessClaims => {
  const x = c as Record<string, unknown>
  return (
    !!x && typeof x === 'object' && typeof x.sub === 'string' && (x.aud === 'user' || x.aud === 'staff') && Array.isArray(x.roles) && x.roles.every((r) => typeof r === 'string') &&
    Array.isArray(x.amr) && typeof x.sid === 'string' && typeof x.jti === 'string' && Number.isInteger(x.iat) && Number.isInteger(x.exp)
  )
}

export async function verifyAccess(ring: KeyRing, token: string | undefined, expected: Audience, nowMs: number, revocations: RevocationStore): Promise<VerifyResult> {
  if (typeof token !== 'string' || token.length > 4096) return { ok: false, reason: 'malformed' }
  const parts = token.split('.')
  if (parts.length !== 4 || parts[0] !== 'at1') return { ok: false, reason: 'malformed' }
  const [, kid, payload, sig] = parts
  const key = Object.prototype.hasOwnProperty.call(ring.keys, kid) ? ring.keys[kid] : undefined
  if (!key) return { ok: false, reason: 'unknown_key' }
  const expectedSig = b64url(hmac(key, 'access-token', `at1.${kid}.${payload}`))
  if (!safeEqual(sig, expectedSig)) return { ok: false, reason: 'bad_signature' }
  let claims: unknown
  try {
    claims = JSON.parse(fromB64url(payload).toString('utf8'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (!claimsShape(claims)) return { ok: false, reason: 'malformed' }
  const now = Math.floor(nowMs / 1000)
  if (claims.exp <= now - CLOCK_SKEW_S || claims.exp - claims.iat > ACCESS_TTL_S[claims.aud]) return { ok: false, reason: 'expired' }
  if (claims.iat > now + CLOCK_SKEW_S) return { ok: false, reason: 'not_yet_valid' }
  if (claims.aud !== expected) return { ok: false, reason: 'wrong_audience' }
  if ((await revocations.isTokenRevoked(claims.jti, nowMs)) || (await revocations.isSessionRevoked(claims.sid, nowMs))) return { ok: false, reason: 'revoked' }
  return { ok: true, claims }
}

/** The bearer token from an Authorization header, or undefined. */
export function bearer(header: string | undefined): string | undefined {
  const m = /^Bearer ([A-Za-z0-9._-]{10,4096})$/.exec(header ?? '')
  return m?.[1]
}

/* ------------------------------------------------------------- refresh tokens */

export interface SessionRecord {
  id: string
  userId: string
  aud: Audience
  roles: string[]
  amr: string[]
  /** HMAC of the current refresh secret. */
  currentHash: string
  /** HMACs of secrets already rotated away: presenting one means theft. */
  usedHashes: string[]
  createdAtMs: number
  lastUsedAtMs: number
  revokedAtMs: number | null
  revokeReason: string | null
}

export interface SessionStore {
  get(id: string): Promise<SessionRecord | null>
  put(rec: SessionRecord): Promise<void>
}

const refreshHash = (pepper: Buffer, secret: string) => b64url(hmac(pepper, 'refresh-token', secret))

export async function createSession(
  store: SessionStore,
  pepper: Buffer,
  init: { userId: string; aud: Audience; roles: string[]; amr: string[]; sessionId: string },
  nowMs: number,
): Promise<{ refreshToken: string; session: SessionRecord }> {
  const secret = randomToken(32)
  const session: SessionRecord = { id: init.sessionId, userId: init.userId, aud: init.aud, roles: init.roles, amr: init.amr, currentHash: refreshHash(pepper, secret), usedHashes: [], createdAtMs: nowMs, lastUsedAtMs: nowMs, revokedAtMs: null, revokeReason: null }
  await store.put(session)
  return { refreshToken: `rt1.${init.sessionId}.${secret}`, session }
}

export type RotateResult = { ok: true; refreshToken: string; session: SessionRecord } | { ok: false; reason: 'malformed' | 'unknown' | 'revoked' | 'expired' | 'reuse_detected' }

/** Exchange a refresh token for a new one. A reused secret revokes the session. */
export async function rotateRefresh(store: SessionStore, pepper: Buffer, token: string | undefined, nowMs: number, revocations: RevocationStore): Promise<RotateResult> {
  const m = /^rt1\.([A-Za-z0-9_-]{8,64})\.([A-Za-z0-9_-]{43})$/.exec(token ?? '')
  if (!m) return { ok: false, reason: 'malformed' }
  const [, sid, secret] = m
  const s = await store.get(sid)
  if (!s) return { ok: false, reason: 'unknown' }
  if (s.revokedAtMs !== null) return { ok: false, reason: 'revoked' }
  const absoluteEnd = s.createdAtMs + SESSION_ABSOLUTE_S[s.aud] * 1000
  const idleEnd = s.lastUsedAtMs + SESSION_IDLE_S[s.aud] * 1000
  if (nowMs >= absoluteEnd || nowMs >= idleEnd) {
    await store.put({ ...s, revokedAtMs: nowMs, revokeReason: 'expired' })
    return { ok: false, reason: 'expired' }
  }
  const presented = refreshHash(pepper, secret)
  if (s.usedHashes.some((h) => safeEqual(h, presented))) {
    await store.put({ ...s, revokedAtMs: nowMs, revokeReason: 'reuse_detected' })
    await revocations.revokeSession(s.id, absoluteEnd)
    return { ok: false, reason: 'reuse_detected' }
  }
  if (!safeEqual(s.currentHash, presented)) return { ok: false, reason: 'unknown' }
  const next = randomToken(32)
  const session: SessionRecord = { ...s, currentHash: refreshHash(pepper, next), usedHashes: [...s.usedHashes, s.currentHash].slice(-50), lastUsedAtMs: nowMs }
  await store.put(session)
  return { ok: true, refreshToken: `rt1.${sid}.${next}`, session }
}

/** Sign out: revoke the session and deny-list the current access token until it expires. */
export async function signOut(store: SessionStore, revocations: RevocationStore, claims: AccessClaims, nowMs: number): Promise<void> {
  const s = await store.get(claims.sid)
  if (s && s.revokedAtMs === null) await store.put({ ...s, revokedAtMs: nowMs, revokeReason: 'sign_out' })
  await revocations.revokeToken(claims.jti, claims.exp * 1000)
  await revocations.revokeSession(claims.sid, nowMs + SESSION_ABSOLUTE_S[claims.aud] * 1000)
}

/* ------------------------------------------------------------------- cookies */

export const REFRESH_COOKIE = '__Host-aurelia_rt'

/**
 * The refresh cookie. `__Host-` forces Secure, Path=/ and no Domain (the browser refuses it otherwise);
 * HttpOnly keeps it from scripts; SameSite=Strict keeps it off cross-site requests.
 */
export function refreshCookie(value: string, maxAgeS: number): string {
  if (!/^[A-Za-z0-9._-]+$/.test(value)) throw new Error('Cookie value must be token characters only')
  return `${REFRESH_COOKIE}=${value}; Path=/; Max-Age=${Math.max(0, Math.floor(maxAgeS))}; Secure; HttpOnly; SameSite=Strict`
}

export const clearRefreshCookie = (): string => `${REFRESH_COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict`

/** Read one cookie from a Cookie header. */
export function readCookie(header: string | undefined, name: string): string | undefined {
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
  return undefined
}

/* -------------------------------------------------------- in-memory doubles */

export class MemoryRevocations implements RevocationStore {
  tokens = new Map<string, number>()
  sessions = new Map<string, number>()
  async revokeToken(jti: string, untilMs: number) {
    this.tokens.set(jti, untilMs)
  }
  async isTokenRevoked(jti: string, nowMs: number) {
    const until = this.tokens.get(jti)
    return until !== undefined && until > nowMs
  }
  async revokeSession(sid: string, untilMs: number) {
    this.sessions.set(sid, untilMs)
  }
  async isSessionRevoked(sid: string, nowMs: number) {
    const until = this.sessions.get(sid)
    return until !== undefined && until > nowMs
  }
}

export class MemorySessions implements SessionStore {
  rows = new Map<string, SessionRecord>()
  async get(id: string) {
    const r = this.rows.get(id)
    return r ? structuredClone(r) : null
  }
  async put(rec: SessionRecord) {
    this.rows.set(rec.id, structuredClone(rec))
  }
}
