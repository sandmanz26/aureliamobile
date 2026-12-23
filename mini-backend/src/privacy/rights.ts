// Export and deletion, with verification (UU PDP Art. 7, 8, 9, 13; GDPR Art. 15, 17, 20).
//
// Verification before acting: both need a RECENT sign-in (the access token issued within the last five
// minutes, so a token lifted from a device an hour ago cannot export someone's health data), and deletion
// also needs the person to type the confirmation word. Verification after acting: deletion is checked by
// `verifyDeleted` (jobs/retentionExecutor.ts) when the job runs; the export is checked to contain only the
// requesting person's rows and none of the server's secrets.
//
// What an export holds: everything about the person, decrypted, in plain JSON. What it never holds:
// password-like material (invite, device and refresh hashes), other people's ids, pattern internals.

import type { AccessClaims } from '../auth/tokens.js'
import type { DataKeyRing } from '../crypto/envelope.js'
import { aadFor, decryptField, ENC_PREFIX } from '../crypto/envelope.js'
import type { Row, TableStore } from '../jobs/retentionExecutor.js'
import { USER_TABLES } from '../jobs/retention.js'

export const RECENT_AUTH_S = 5 * 60
export const DELETE_CONFIRMATION = 'DELETE'

export type Verification = { ok: true } | { ok: false; reason: 'reauth_required' | 'confirmation_required' }

export function verifyForExport(claims: AccessClaims, nowMs: number): Verification {
  return nowMs / 1000 - claims.iat <= RECENT_AUTH_S ? { ok: true } : { ok: false, reason: 'reauth_required' }
}

export function verifyForDeletion(claims: AccessClaims, nowMs: number, confirmation: unknown): Verification {
  const recent = verifyForExport(claims, nowMs)
  if (!recent.ok) return recent
  return confirmation === DELETE_CONFIRMATION ? { ok: true } : { ok: false, reason: 'confirmation_required' }
}

/** Columns never exported: secrets, and internal fields that mean nothing to the person. */
const NEVER_EXPORT = new Set(['inviteCodeHash', 'deviceKeyHash', 'refreshHash', 'currentHash', 'usedHashes', 'codeHash', 'promptHash', 'storagePath', 'providerRef'])
/** Fields stored encrypted, by table (db/security.sql has the same list). */
export const ENCRYPTED_FIELDS: Record<string, string[]> = { messages: ['text'], checkins: ['note'], safety_events: ['text'], users: ['healthNotes'] }

export function exportUserData(db: TableStore, userId: string, ring: DataKeyRing | null): Record<string, Row[]> {
  const out: Record<string, Row[]> = {}
  for (const table of ['users', ...USER_TABLES]) {
    const rows = db.rows(table).filter((r) => (table === 'users' ? r.id === userId : r.userId === userId))
    out[table] = rows.map((r) => {
      const copy: Row = { id: r.id }
      for (const [k, v] of Object.entries(r)) {
        if (NEVER_EXPORT.has(k)) continue
        if (ring && typeof v === 'string' && v.startsWith(ENC_PREFIX) && ENCRYPTED_FIELDS[table]?.includes(k)) copy[k] = decryptField(ring, v, aadFor(`${table}.${k}`, r.id, userId))
        else copy[k] = v
      }
      return copy
    })
  }
  return out
}

/** The export contains only this person's rows and no secret material. Empty = good. */
export function verifyExport(exported: Record<string, Row[]>, userId: string): string[] {
  const problems: string[] = []
  for (const [table, rows] of Object.entries(exported)) {
    for (const r of rows) {
      if (table === 'users' ? r.id !== userId : r.userId !== userId) problems.push(`${table}/${r.id}: another person's row`)
      for (const k of Object.keys(r)) if (NEVER_EXPORT.has(k)) problems.push(`${table}/${r.id}: secret field ${k}`)
      for (const v of Object.values(r)) if (typeof v === 'string' && v.startsWith(ENC_PREFIX)) problems.push(`${table}/${r.id}: still encrypted`)
    }
  }
  return problems
}
