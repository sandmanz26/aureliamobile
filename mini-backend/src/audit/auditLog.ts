// The audit log for admin and safety access: append-only and tamper-evident with a hash chain.
//
// Every staff read of a safety event, every review decision, every flag change, every export and
// deletion, every job run and every denied staff request writes one entry (SECURITY.md §3).
//
// Tamper evidence: entry n stores `hash_n = HMAC(AUDIT_HMAC_KEY, hash_{n-1} | canonical(entry_n))`.
// Changing, removing or reordering any entry breaks every hash after it, and `verifyChain` says where.
// Using an HMAC (not a bare hash) means someone with write access to the database but not the key
// cannot rebuild a valid chain after editing it. The database side (db/security.sql) adds: no UPDATE or
// DELETE for any role, a trigger that refuses them even for the table owner, and a check that each new
// row's prev_hash equals the current head. The head hash is also sent with the daily budget alert, so a
// copy exists outside the database (an anchor: a full rewrite with the key is still detectable against it).
// Entries carry ids and roles only: never message text, notes or health notes.

import { hmac } from '../security/primitives.js'

export interface AuditEntry {
  seq: number
  at: string
  actorRole: string
  actorId: string
  action: string
  target: string
  result: 'ok' | 'denied' | 'error'
  /** Correlation id of the request that wrote it. */
  requestId: string
  prevHash: string
  hash: string
}

export type AuditInput = Omit<AuditEntry, 'seq' | 'prevHash' | 'hash'>

export const GENESIS = '0'.repeat(64)

/** A fixed field order, so the same entry always hashes the same. */
export const canonical = (e: Omit<AuditEntry, 'hash'>) =>
  JSON.stringify([e.seq, e.at, e.actorRole, e.actorId, e.action, e.target, e.result, e.requestId, e.prevHash])

export const entryHash = (key: Buffer, e: Omit<AuditEntry, 'hash'>) => hmac(key, 'audit-chain', canonical(e)).toString('hex')

export interface AuditStore {
  head(): Promise<AuditEntry | null>
  append(e: AuditEntry): Promise<void>
  all(): Promise<AuditEntry[]>
}

/** Another request appended first: the entry is not the next link any more. Read the head again and retry. */
export class AuditConflict extends Error {
  constructor() {
    super('Audit append: the entry is not the next link')
    this.name = 'AuditConflict'
  }
}

const SAFE_FIELD = /^[A-Za-z0-9_.:@/-]{1,128}$/

export async function appendAudit(store: AuditStore, key: Buffer, input: AuditInput): Promise<AuditEntry> {
  for (const f of ['actorRole', 'actorId', 'action', 'target', 'requestId'] as const) {
    // Ids and labels only: a sentence (or a person's words) in an audit field is a bug.
    if (!SAFE_FIELD.test(input[f])) throw new Error(`Audit field ${f} must be an id or label`)
  }
  // Two requests can read the same head. The store refuses the second one; it then links to the new head.
  for (let attempt = 1; ; attempt++) {
    const head = await store.head()
    const base = { ...input, seq: (head?.seq ?? 0) + 1, prevHash: head?.hash ?? GENESIS }
    const entry: AuditEntry = { ...base, hash: entryHash(key, base) }
    try {
      await store.append(entry)
      return entry
    } catch (e) {
      if (!(e instanceof AuditConflict) || attempt >= 5) throw e
    }
  }
}

export type ChainCheck = { ok: true; length: number; head: string } | { ok: false; brokenAt: number; reason: 'hash' | 'link' | 'sequence' }

export function verifyChain(entries: readonly AuditEntry[], key: Buffer, anchorHead?: string): ChainCheck {
  let prev = GENESIS
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]
    if (e.seq !== i + 1) return { ok: false, brokenAt: i + 1, reason: 'sequence' }
    if (e.prevHash !== prev) return { ok: false, brokenAt: e.seq, reason: 'link' }
    const { hash, ...rest } = e
    if (entryHash(key, rest) !== hash) return { ok: false, brokenAt: e.seq, reason: 'hash' }
    prev = hash
  }
  if (anchorHead !== undefined && !entries.some((e) => e.hash === anchorHead) && anchorHead !== GENESIS) return { ok: false, brokenAt: entries.length, reason: 'link' }
  return { ok: true, length: entries.length, head: prev }
}

export class MemoryAudit implements AuditStore {
  rows: AuditEntry[] = []
  async head() {
    return this.rows.at(-1) ?? null
  }
  async append(e: AuditEntry) {
    const head = this.rows.at(-1)
    if ((head?.hash ?? GENESIS) !== e.prevHash) throw new AuditConflict()
    this.rows.push({ ...e })
  }
  async all() {
    return this.rows.map((r) => ({ ...r }))
  }
}
