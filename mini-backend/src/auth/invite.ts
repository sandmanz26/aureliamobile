// Invite-code sign-in: hashed codes, single use, expiry and attempt lockout (DECISIONS.md D3).
//
// How a code is stored (never in plain text):
// - `lookup` = HMAC-SHA256(pepper, code): finds the row without a scan. Without the pepper (an env var,
//   never in the database) a stolen table cannot be searched by guessing codes.
// - `hash`   = scrypt(code, 16-byte random salt): verified after the lookup. If the pepper ALSO leaks,
//   each guess still costs a memory-hard scrypt run (OWASP Password Storage: scrypt N=2^17, r=8, p=1).
//   node:crypto has scrypt on every supported Node; argon2id only from Node 24.7, so scrypt is the choice
//   while `engines` allows Node 20 (security/RESEARCH.md §4).
//
// Code strength: 8 characters from a 31-letter alphabet (no look-alikes, as api/_lib/pilot.ts) is
// 31^8 ≈ 8.5 × 10^11 (≈ 39.6 bits). With 200 live codes, one guess succeeds with probability ≈ 2.3 × 10^-10;
// the limits below allow at most 100 failed guesses an hour for the whole deployment, so the expected
// time to one success by guessing is far beyond the pilot's life. That only holds while the limits hold:
// they are not optional.
//
// Lockout: every attempt counts against the device key (5/hour) and the client IP (10/hour); every
// FAILED attempt counts against a global budget (100/hour) that, when spent, locks redemption for
// everyone until the hour rolls (it fails closed: a guessing attack stops all sign-ups, it never lets
// one through). The person sees one error for unknown, used, expired and revoked codes (no oracle).

import { randomBytes, randomInt, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { b64url, fromB64url, hmac } from '../security/primitives.js'
import type { SlidingWindowLimiter } from '../ratelimit/limiter.js'
import { ipKey, RULES } from '../ratelimit/limiter.js'

export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CODE_RE = /^[A-HJKMNP-Z2-9]{8}$/

export interface ScryptParams {
  N: number
  r: number
  p: number
  keyLen: number
}

/** OWASP Password Storage Cheat Sheet's first scrypt setting (128 MiB). */
export const SCRYPT_DEFAULT: ScryptParams = { N: 2 ** 17, r: 8, p: 1, keyLen: 32 }
/** For unit tests only: fast, weak. `config.ts` refuses it outside `NODE_ENV=test`. */
export const SCRYPT_TEST: ScryptParams = { N: 2 ** 10, r: 8, p: 1, keyLen: 32 }

const scrypt = (pw: string, salt: Buffer, p: ScryptParams) =>
  new Promise<Buffer>((resolve, reject) =>
    scryptCb(pw, salt, p.keyLen, { N: p.N, r: p.r, p: p.p, maxmem: 256 * p.N * p.r + 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key))),
  )

export interface InviteRecord {
  lookup: string
  salt: string
  hash: string
  params: ScryptParams
  cohort: string
  maxUses: number
  used: number
  expiresAtMs: number
  revokedAtMs: number | null
  createdAtMs: number
}

export interface InviteStore {
  get(lookup: string): Promise<InviteRecord | null>
  put(rec: InviteRecord): Promise<void>
  /** Atomically use one: succeeds only if used < maxUses, not revoked, not expired (a compare-and-set in SQL). */
  consume(lookup: string, nowMs: number): Promise<boolean>
}

export const lookupOf = (pepper: Buffer, code: string) => b64url(hmac(pepper, 'invite-lookup', code))

export function newInviteCode(): string {
  let s = ''
  for (let i = 0; i < 8; i++) s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  return s
}

/** Make a code and the record to store. The plain code is returned once, to hand to the person, and never stored. */
export async function createInvite(
  pepper: Buffer,
  opts: { cohort: string; maxUses?: number; ttlDays?: number; params?: ScryptParams },
  nowMs: number,
): Promise<{ code: string; record: InviteRecord }> {
  const code = newInviteCode()
  const salt = randomBytes(16)
  const params = opts.params ?? SCRYPT_DEFAULT
  const hash = await scrypt(code, salt, params)
  return {
    code,
    record: {
      lookup: lookupOf(pepper, code),
      salt: b64url(salt),
      hash: b64url(hash),
      params,
      cohort: opts.cohort,
      maxUses: opts.maxUses ?? 1,
      used: 0,
      expiresAtMs: nowMs + (opts.ttlDays ?? 14) * 86_400_000,
      revokedAtMs: null,
      createdAtMs: nowMs,
    },
  }
}

export type RedeemResult =
  | { ok: true; cohort: string }
  | { ok: false; reason: 'rate_limited'; retryAfterMs: number; internal: string }
  | { ok: false; reason: 'invalid'; internal: 'format' | 'unknown' | 'mismatch' | 'expired' | 'revoked' | 'used' }

export interface RedeemDeps {
  store: InviteStore
  limiter: SlidingWindowLimiter
  pepper: Buffer
  nowMs: number
}

export async function redeemInvite(input: { code: string; deviceKey: string; ip: string | undefined }, deps: RedeemDeps): Promise<RedeemResult> {
  const { limiter, pepper, nowMs } = deps
  // The global failure budget is checked first, without adding a hit: when it is spent, nobody redeems.
  const lockedOut = await limiter.peek(RULES.inviteFailGlobalHour, 'fail', nowMs)
  if (!lockedOut.allowed) return { ok: false, reason: 'rate_limited', retryAfterMs: lockedOut.retryAfterMs, internal: 'global_lockout' }
  const attempt = await limiter.check(
    [
      { rule: RULES.inviteAttemptPerDeviceHour, key: b64url(hmac(pepper, 'device', input.deviceKey)).slice(0, 22) },
      { rule: RULES.inviteAttemptPerIpHour, key: ipKey(pepper, input.ip) },
    ],
    nowMs,
  )
  if (!attempt.allowed) return { ok: false, reason: 'rate_limited', retryAfterMs: attempt.retryAfterMs, internal: attempt.rule ?? 'attempts' }

  const fail = async (internal: Extract<RedeemResult, { reason: 'invalid' }>['internal']): Promise<RedeemResult> => {
    await limiter.record(RULES.inviteFailGlobalHour, 'fail', nowMs)
    return { ok: false, reason: 'invalid', internal }
  }

  if (!CODE_RE.test(input.code)) return fail('format')
  const rec = await deps.store.get(lookupOf(pepper, input.code))
  if (!rec) return fail('unknown')
  const computed = await scrypt(input.code, fromB64url(rec.salt), rec.params)
  const stored = fromB64url(rec.hash)
  if (computed.length !== stored.length || !timingSafeEqual(computed, stored)) return fail('mismatch')
  if (rec.revokedAtMs !== null) return fail('revoked')
  if (nowMs >= rec.expiresAtMs) return fail('expired')
  if (!(await deps.store.consume(rec.lookup, nowMs))) return fail('used')
  return { ok: true, cohort: rec.cohort }
}

export class MemoryInvites implements InviteStore {
  rows = new Map<string, InviteRecord>()
  async get(lookup: string) {
    const r = this.rows.get(lookup)
    return r ? structuredClone(r) : null
  }
  async put(rec: InviteRecord) {
    this.rows.set(rec.lookup, structuredClone(rec))
  }
  async consume(lookup: string, nowMs: number) {
    const r = this.rows.get(lookup)
    if (!r || r.revokedAtMs !== null || nowMs >= r.expiresAtMs || r.used >= r.maxUses) return false
    r.used += 1
    return true
  }
}
