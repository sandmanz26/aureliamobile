// Column encryption for sensitive fields (message text, check-in notes, health notes, safety-event text,
// staff TOTP secrets) with envelope encryption. AES-256-GCM via node:crypto. GDPR Art. 32(1)(a) names
// "pseudonymisation and encryption"; the database host also encrypts at rest, but that does not protect
// against a leaked connection string, a careless SQL export or a backup copied elsewhere. This does.
//
// Format (one string, stored in the existing text column; db/security.sql checks the prefix):
//   enc1.<kid>.<wrapped DEK, b64url>.<iv, b64url>.<ciphertext, b64url>.<tag, b64url>
// - A fresh 256-bit data key (DEK) per value encrypts the text (AES-256-GCM, 96-bit random IV).
// - The DEK is wrapped by a key-encryption key (KEK) named by `kid` (AES-256-GCM again: iv | tag | wrapped).
// - Additional authenticated data (AAD) binds a value to its place: `table.column:rowId:userId`. A value
//   copied to another row or another person fails to decrypt instead of reading as theirs.
// Key rotation: KEKs live in `DATA_KEYS` (kid:base64 pairs) with one `DATA_KEY_CURRENT`. New values use the
// current KEK. `rewrap` re-wraps the DEK under the current KEK without touching the ciphertext, so a
// rotation job re-wraps every row cheaply; when no row names the old kid, it is removed from DATA_KEYS.
// Losing every copy of a KEK loses the data it protects: KEKs are backed up by the business owner's role
// outside the hosting provider (security/DATABASE.md).
// In production the KEK should come from a KMS (the cloud provider's key service); the `KeyRing` interface
// is the seam: `unwrap` and `wrap` are the only two operations that touch a KEK.

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { b64url, fromB64url } from '../security/primitives.js'

export interface DataKeyRing {
  currentKid: string
  keys: Record<string, Buffer>
}

export class DecryptError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DecryptError'
  }
}

export const ENC_PREFIX = 'enc1.'

export function assertDataKeyRing(ring: DataKeyRing): void {
  if (!ring.keys[ring.currentKid]) throw new Error('Data key ring: the current kid has no key')
  for (const [kid, k] of Object.entries(ring.keys)) {
    if (!/^[a-z0-9-]{1,16}$/.test(kid)) throw new Error('Data key ring: kid must be 1-16 of a-z 0-9 -')
    if (k.length !== 32) throw new Error(`Data key ring: key "${kid}" must be exactly 32 bytes (AES-256)`)
  }
}

function gcmEncrypt(key: Buffer, plain: Buffer, aad: Buffer) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key, iv)
  c.setAAD(aad)
  const ct = Buffer.concat([c.update(plain), c.final()])
  return { iv, ct, tag: c.getAuthTag() }
}

function gcmDecrypt(key: Buffer, iv: Buffer, ct: Buffer, tag: Buffer, aad: Buffer): Buffer {
  if (iv.length !== 12 || tag.length !== 16) throw new DecryptError('Bad iv or tag length')
  const d = createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 })
  d.setAAD(aad)
  d.setAuthTag(tag)
  try {
    return Buffer.concat([d.update(ct), d.final()])
  } catch {
    throw new DecryptError('Authentication failed (wrong key, wrong place, or tampered)')
  }
}

const wrap = (kek: Buffer, dek: Buffer, kid: string) => {
  const w = gcmEncrypt(kek, dek, Buffer.from(`dek:${kid}`))
  return Buffer.concat([w.iv, w.tag, w.ct])
}
const unwrap = (kek: Buffer, blob: Buffer, kid: string) => gcmDecrypt(kek, blob.subarray(0, 12), blob.subarray(28), blob.subarray(12, 28), Buffer.from(`dek:${kid}`))

/** Where a value lives: binds the ciphertext to its row and owner. */
export const aadFor = (field: string, rowId: string, userId: string) => `${field}:${rowId}:${userId}`

export function encryptField(ring: DataKeyRing, plaintext: string, aad: string): string {
  assertDataKeyRing(ring)
  const dek = randomBytes(32)
  const body = gcmEncrypt(dek, Buffer.from(plaintext, 'utf8'), Buffer.from(aad))
  const wrapped = wrap(ring.keys[ring.currentKid], dek, ring.currentKid)
  dek.fill(0)
  return [ENC_PREFIX.slice(0, -1), ring.currentKid, b64url(wrapped), b64url(body.iv), b64url(body.ct), b64url(body.tag)].join('.')
}

function parse(value: string) {
  const parts = value.split('.')
  if (parts.length !== 6 || parts[0] !== 'enc1') throw new DecryptError('Not an enc1 value')
  const [, kid, wrapped, iv, ct, tag] = parts
  return { kid, wrapped: fromB64url(wrapped), iv: fromB64url(iv), ct: fromB64url(ct), tag: fromB64url(tag) }
}

export function decryptField(ring: DataKeyRing, value: string, aad: string): string {
  const p = parse(value)
  const kek = Object.prototype.hasOwnProperty.call(ring.keys, p.kid) ? ring.keys[p.kid] : undefined
  if (!kek) throw new DecryptError(`Unknown key id "${p.kid}"`)
  const dek = unwrap(kek, p.wrapped, p.kid)
  try {
    return gcmDecrypt(dek, p.iv, p.ct, p.tag, Buffer.from(aad)).toString('utf8')
  } finally {
    dek.fill(0)
  }
}

/** The kid a stored value was wrapped with (for the rotation job's progress query). */
export const kidOf = (value: string) => parse(value).kid

/** Re-wrap a value's DEK under the current KEK. The ciphertext and its AAD are unchanged. */
export function rewrap(ring: DataKeyRing, value: string): string {
  assertDataKeyRing(ring)
  const p = parse(value)
  if (p.kid === ring.currentKid) return value
  const old = Object.prototype.hasOwnProperty.call(ring.keys, p.kid) ? ring.keys[p.kid] : undefined
  if (!old) throw new DecryptError(`Unknown key id "${p.kid}"`)
  const dek = unwrap(old, p.wrapped, p.kid)
  const wrapped = wrap(ring.keys[ring.currentKid], dek, ring.currentKid)
  dek.fill(0)
  return ['enc1', ring.currentKid, b64url(wrapped), b64url(p.iv), b64url(p.ct), b64url(p.tag)].join('.')
}

/** Parse `DATA_KEYS` ("k1:<base64>,k2:<base64>") into a ring. Throws with a message that never contains a key. */
export function parseDataKeys(spec: string, currentKid: string): DataKeyRing {
  const keys: Record<string, Buffer> = {}
  for (const pair of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const i = pair.indexOf(':')
    if (i <= 0) throw new Error('DATA_KEYS: each entry must be kid:base64')
    keys[pair.slice(0, i)] = Buffer.from(pair.slice(i + 1), 'base64')
  }
  const ring = { currentKid, keys }
  assertDataKeyRing(ring)
  return ring
}
