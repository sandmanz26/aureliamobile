// Small cryptographic primitives shared by auth, CSRF, the audit log and the
// rate limiter. node:crypto only: no third-party crypto library (security/RESEARCH.md §8,
// "minimal dependencies").
//
// Rules kept here so nobody re-derives them:
// - Secrets are compared with `timingSafeEqual` on equal-length digests, never `===`.
// - Random values come from `randomBytes` (a CSPRNG), never `Math.random`.
// - Keyed hashes are HMAC-SHA256 with a purpose label, so one key can never be
//   replayed across purposes (an invite lookup hash is not a CSRF token).

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const b64url = (buf: Buffer | Uint8Array): string => Buffer.from(buf).toString('base64url')
export const fromB64url = (s: string): Buffer => Buffer.from(s, 'base64url')

/** A random opaque token of `bytes` bytes (default 32 = 256 bits), base64url. */
export const randomToken = (bytes = 32): string => b64url(randomBytes(bytes))

/** HMAC-SHA256 over `purpose` + a NUL + the message, so keys are domain-separated. */
export function hmac(key: Buffer | string, purpose: string, message: string | Buffer): Buffer {
  return createHmac('sha256', key).update(purpose).update('\0').update(message).digest()
}

export const sha256Hex = (data: string | Buffer): string => createHash('sha256').update(data).digest('hex')

/**
 * Constant-time string comparison. Both sides are hashed first so the lengths
 * always match and the comparison never leaks the length of the secret.
 */
export function safeEqual(a: string | undefined | null, b: string | undefined | null): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb) && a.length === b.length
}

/** Pseudonymous ids: random, never derived from anything about the person (SAFETY-PRIVACY.md §2). */
const ID_ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function randomId(prefix: string, length = 22): string {
  // 22 characters from a 57-letter alphabet is about 128 bits. Rejection sampling keeps it unbiased.
  let out = ''
  while (out.length < length) {
    for (const byte of randomBytes(length * 2)) {
      if (byte < 228 && out.length < length) out += ID_ALPHABET[byte % 57]
    }
  }
  return `${prefix}_${out}`
}

/** A correlation id for one request: in logs and in every problem document, never a secret. */
export const newRequestId = (): string => `req_${randomToken(12)}`
