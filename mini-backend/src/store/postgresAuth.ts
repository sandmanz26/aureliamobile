// Sign-in and the audit log on Postgres: invite codes, refresh sessions, revocations and the hash-chained
// audit log. Same `Db` port as postgres.ts (no driver here), same interfaces as the in-memory classes in
// auth/invite.ts, auth/tokens.ts and audit/auditLog.ts; authContract.ts holds the checks both must pass.
//
// Who does what in the database:
// - an invite is created by staff (admin role) and read and used by the API before anyone is signed in;
// - a session is written as the person it belongs to, and found by its id through `aurelia.session_by_id`
//   (a refresh arrives before the person is known);
// - the audit log is insert-only for the API; the database itself refuses a row that is not the next link.

import { AuditConflict, type AuditEntry, type AuditStore } from '../audit/auditLog.js'
import type { InviteRecord, InviteStore } from '../auth/invite.js'
import { SESSION_ABSOLUTE_S, type RevocationStore, type SessionRecord, type SessionStore } from '../auth/tokens.js'
import type { Db } from './postgres.js'

type Row = Record<string, unknown>
const ms = (v: unknown) => new Date(v as string | Date).getTime()
const isoOf = (v: unknown) => new Date(v as string | Date).toISOString().replace('.000Z', 'Z')

export class PgInvites implements InviteStore {
  private db: Db
  constructor(db: Db) {
    this.db = db
  }

  /** Only a code that can still be used is visible to the API: an expired or revoked one reads as absent. */
  async get(lookup: string): Promise<InviteRecord | null> {
    const rows = await this.db.run({ role: 'app' }, (sql) => sql.query('select * from aurelia.invite_codes where lookup = $1', [lookup]))
    if (!rows.length) return null
    const r = rows[0]
    return {
      lookup: r.lookup as string, salt: r.salt as string, hash: r.code_hash as string, params: r.hash_params as InviteRecord['params'], cohort: r.cohort as string,
      maxUses: Number(r.max_uses), used: Number(r.used), expiresAtMs: ms(r.expires_at), revokedAtMs: r.revoked_at === null ? null : ms(r.revoked_at), createdAtMs: ms(r.created_at),
    }
  }

  async put(rec: InviteRecord) {
    await this.db.run({ role: 'admin' }, (sql) =>
      sql.query(
        `insert into aurelia.invite_codes (lookup, salt, code_hash, hash_params, cohort, max_uses, used, expires_at, created_at)
         values ($1, $2, $3, $4::jsonb, $5, $6, 0, $7, $8)`,
        [rec.lookup, rec.salt, rec.hash, JSON.stringify(rec.params), rec.cohort, rec.maxUses, new Date(rec.expiresAtMs), new Date(rec.createdAtMs)],
      ),
    )
  }

  /** One statement, so two people redeeming the last use at the same moment cannot both succeed. */
  async consume(lookup: string, nowMs: number) {
    const rows = await this.db.run({ role: 'app' }, (sql) =>
      sql.query('update aurelia.invite_codes set used = used + 1 where lookup = $1 and revoked_at is null and expires_at > $2 and used < max_uses returning used', [lookup, new Date(nowMs)]),
    )
    return rows.length === 1
  }
}

const sessionOf = (r: Row): SessionRecord => ({
  id: r.id as string, userId: r.user_id as string, aud: r.audience as SessionRecord['aud'], roles: r.roles as string[], amr: r.amr as string[],
  currentHash: r.refresh_hash as string, usedHashes: r.used_hashes as string[], createdAtMs: ms(r.created_at), lastUsedAtMs: ms(r.last_used_at),
  revokedAtMs: r.revoked_at === null ? null : ms(r.revoked_at), revokeReason: (r.revoke_reason as string | null) ?? null,
})

/** Participants' sessions. Staff sign in through the organisation's own sign-in, not through this table. */
export class PgSessions implements SessionStore {
  private db: Db
  constructor(db: Db) {
    this.db = db
  }

  async get(id: string): Promise<SessionRecord | null> {
    const rows = await this.db.run({ role: 'app' }, (sql) => sql.query('select * from aurelia.session_by_id($1)', [id]))
    return rows.length ? sessionOf(rows[0]) : null
  }

  async put(s: SessionRecord) {
    await this.db.run({ role: 'app', userId: s.userId }, (sql) =>
      sql.query(
        `insert into aurelia.sessions (id, user_id, roles, amr, refresh_hash, used_hashes, audience, last_used_at, expires_at, revoked_at, revoke_reason, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         on conflict (id) do update set refresh_hash = excluded.refresh_hash, used_hashes = excluded.used_hashes, last_used_at = excluded.last_used_at,
           revoked_at = excluded.revoked_at, revoke_reason = excluded.revoke_reason`,
        [s.id, s.userId, s.roles, s.amr, s.currentHash, s.usedHashes, s.aud, new Date(s.lastUsedAtMs), new Date(s.createdAtMs + SESSION_ABSOLUTE_S[s.aud] * 1000),
          s.revokedAtMs === null ? null : new Date(s.revokedAtMs), s.revokeReason, new Date(s.createdAtMs)],
      ),
    )
  }
}

export class PgRevocations implements RevocationStore {
  private db: Db
  constructor(db: Db) {
    this.db = db
  }
  private async set(kind: 'token' | 'session', id: string, untilMs: number) {
    await this.db.run({ role: 'app' }, (sql) =>
      sql.query('insert into aurelia.revocations (kind, id, until) values ($1, $2, $3) on conflict (kind, id) do update set until = greatest(aurelia.revocations.until, excluded.until)', [kind, id, new Date(untilMs)]),
    )
  }
  private async has(kind: 'token' | 'session', id: string, nowMs: number) {
    const rows = await this.db.run({ role: 'app' }, (sql) => sql.query('select 1 from aurelia.revocations where kind = $1 and id = $2 and until > $3', [kind, id, new Date(nowMs)]))
    return rows.length > 0
  }
  revokeToken(jti: string, untilMs: number) {
    return this.set('token', jti, untilMs)
  }
  isTokenRevoked(jti: string, nowMs: number) {
    return this.has('token', jti, nowMs)
  }
  revokeSession(sid: string, untilMs: number) {
    return this.set('session', sid, untilMs)
  }
  isSessionRevoked(sid: string, nowMs: number) {
    return this.has('session', sid, nowMs)
  }
}

const auditOf = (r: Row): AuditEntry => ({
  seq: Number(r.seq), at: isoOf(r.at), actorRole: r.actor_role as string, actorId: r.actor_id as string, action: r.action as string, target: r.target as string,
  result: r.result as AuditEntry['result'], requestId: r.request_id as string, prevHash: r.prev_hash as string, hash: r.hash as string,
})

export class PgAudit implements AuditStore {
  private db: Db
  constructor(db: Db) {
    this.db = db
  }
  async head() {
    const rows = await this.db.run({ role: 'admin' }, (sql) => sql.query('select * from aurelia.audit_log order by seq desc limit 1'))
    return rows.length ? auditOf(rows[0]) : null
  }
  /** The database checks the link itself; when another request wrote first, the caller reads the head again and retries. */
  async append(e: AuditEntry) {
    try {
      await this.db.run({ role: 'app' }, (sql) =>
        sql.query(
          `insert into aurelia.audit_log (seq, actor_role, actor_id, action, target, result, request_id, at, prev_hash, hash)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [e.seq, e.actorRole, e.actorId, e.action, e.target, e.result, e.requestId, e.at, e.prevHash, e.hash],
        ),
      )
    } catch (err) {
      const text = err instanceof Error ? err.message : String(err)
      if (/audit_log: (seq|prev_hash)|duplicate key/.test(text)) throw new AuditConflict()
      throw err
    }
  }
  async all() {
    const rows = await this.db.run({ role: 'admin' }, (sql) => sql.query('select * from aurelia.audit_log order by seq'))
    return rows.map(auditOf)
  }
}
