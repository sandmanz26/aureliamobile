// TOTP (RFC 6238, HMAC-SHA1, 30-second steps, 6 digits) for staff second factor.
// node:crypto only. Tested against the RFC's own test vectors (totp.test.ts).
//
// - A code is accepted for the current step and one step either side (clock drift).
// - A code is accepted once: the caller stores the last step used per staff member and passes
//   it back, so a shoulder-surfed or replayed code fails (RFC 6238 §5.2).
// - The shared secret is a staff credential: stored encrypted (src/crypto/envelope.ts), never logged.

import { createHmac, timingSafeEqual } from 'node:crypto'

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/=+$/g, '').replace(/\s+/g, '')
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const ch of clean) {
    const idx = B32.indexOf(ch)
    if (idx < 0) throw new Error('Invalid base32')
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

export function hotp(key: Buffer, counter: number, digits = 6, algo: 'sha1' | 'sha256' | 'sha512' = 'sha1'): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(counter))
  const mac = createHmac(algo, key).update(msg).digest()
  const offset = mac[mac.length - 1] & 0x0f
  const bin = ((mac[offset] & 0x7f) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3]
  return String(bin % 10 ** digits).padStart(digits, '0')
}

export const STEP_SECONDS = 30

export function totpAt(key: Buffer, unixSeconds: number, digits = 6, algo: 'sha1' | 'sha256' | 'sha512' = 'sha1'): string {
  return hotp(key, Math.floor(unixSeconds / STEP_SECONDS), digits, algo)
}

export type TotpResult = { ok: true; step: number } | { ok: false; reason: 'format' | 'mismatch' | 'replayed' }

/**
 * Verify a 6-digit code at `nowMs`, allowing ±`window` steps, refusing any step at or before
 * `lastUsedStep` (replay). On success, store the returned step as the new `lastUsedStep`.
 */
export function verifyTotp(key: Buffer, code: string, nowMs: number, lastUsedStep: number | null, window = 1): TotpResult {
  if (!/^\d{6}$/.test(code)) return { ok: false, reason: 'format' }
  const current = Math.floor(nowMs / 1000 / STEP_SECONDS)
  let matched: number | null = null
  for (let d = -window; d <= window; d++) {
    const expected = Buffer.from(hotp(key, current + d))
    // Every candidate is compared (no early exit), in constant time.
    if (timingSafeEqual(expected, Buffer.from(code)) && matched === null) matched = current + d
  }
  if (matched === null) return { ok: false, reason: 'mismatch' }
  if (lastUsedStep !== null && matched <= lastUsedStep) return { ok: false, reason: 'replayed' }
  return { ok: true, step: matched }
}
