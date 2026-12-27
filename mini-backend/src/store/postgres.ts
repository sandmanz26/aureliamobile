// The coach's store on Postgres (db/schema.sql + db/security.sql). Same contract as memory.ts; the checks
// both must pass are in contract.ts.
//
// This file imports no database driver. It talks to a `Db` port: "run this work as this role, for this
// person, in one transaction". The driver lives in scripts/db.ts, the same split as the AI provider.
//
// Three rules it keeps:
// - Every statement runs under row-level security. A person's rows are read and written as `aurelia_app`
//   with that person's id set for the transaction, so a bug here cannot hand one person another's rows.
// - Message text, safety-event text and the coach's state (it holds the health notes) are encrypted before
//   they leave this process (crypto/envelope.ts). The database refuses plain text in those columns.
// - Staff reads use the staff roles: the reviewer for safety events, the admin for AI calls, the job for removal.

import type { ConsentRecord } from '../contracts/account.js'
import type { ChatTurnResponse } from '../contracts/coach.js'
import { freshState, type CoachState } from '../brain/tools.js'
import { aadFor, decryptField, encryptField, type DataKeyRing } from '../crypto/envelope.js'
import type { AiCallRow, AppStore, MessageRow, SafetyEventRow } from './types.js'

export type DbRole = 'app' | 'admin' | 'reviewer' | 'job'
type Row = Record<string, unknown>

export interface Sql {
  query(text: string, params?: readonly unknown[]): Promise<Row[]>
}

export interface Db {
  /** One transaction as `aurelia_<role>`, with `app.user_id` set to `userId` (empty = nobody). */
  run<T>(as: { role: DbRole; userId?: string }, work: (sql: Sql) => Promise<T>): Promise<T>
}

export interface PgStoreOptions {
  db: Db
  /** The data keys for the encrypted columns. */
  keys: DataKeyRing
  now: () => Date
  /** What a removed person's id reads as in the rows that stay. */
  anonymousUser?: string
}

const DAY_MS = 86_400_000
const REPLAY_MS = DAY_MS
const AI_CALL_DAYS = 400
const HIT_KEEP_MS = 2 * DAY_MS
const DUE_MS = { crisis: DAY_MS, care: 3 * DAY_MS } as const

const iso = (v: unknown) => new Date(v as string | Date).toISOString().replace('.000Z', 'Z')
const num = (v: unknown) => Number(v)
const USER_DAY_KEY = /^user:(usr_[A-Za-z0-9]+):(\d{4}-\d{2}-\d{2})$/

export class PgStore implements AppStore {
  private db: Db
  private keys: DataKeyRing
  private now: () => Date
  private anonymous: string

  constructor(o: PgStoreOptions) {
    this.db = o.db
    this.keys = o.keys
    this.now = o.now
    this.anonymous = o.anonymousUser ?? 'usr_deleted0000'
  }

  private own<T>(userId: string, work: (sql: Sql) => Promise<T>) {
    return this.db.run({ role: 'app', userId }, work)
  }
  private seal(field: string, rowId: string, userId: string, plain: string) {
    return encryptField(this.keys, plain, aadFor(field, rowId, userId))
  }
  private open(field: string, rowId: string, userId: string, value: string) {
    return decryptField(this.keys, value, aadFor(field, rowId, userId))
  }

  /* ----------------------------------------------------------- one person */

  async getState(userId: string): Promise<CoachState> {
    const rows = await this.own(userId, (sql) => sql.query('select state_enc from aurelia.coach_states where user_id = $1', [userId]))
    if (!rows.length) return freshState()
    return JSON.parse(this.open('coach_states.state', userId, userId, rows[0].state_enc as string)) as CoachState
  }

  async saveState(userId: string, state: CoachState) {
    const enc = this.seal('coach_states.state', userId, userId, JSON.stringify(state))
    await this.own(userId, (sql) =>
      sql.query(
        `insert into aurelia.coach_states (user_id, state_enc, updated_at) values ($1, $2, $3)
         on conflict (user_id) do update set state_enc = excluded.state_enc, updated_at = excluded.updated_at`,
        [userId, enc, this.now()],
      ),
    )
  }

  async consents(userId: string): Promise<ConsentRecord[]> {
    const rows = await this.own(userId, (sql) => sql.query('select kind, text_version, granted, at from aurelia.consents where user_id = $1 order by id', [userId]))
    return rows.map((r) => ({ kind: r.kind as ConsentRecord['kind'], textVersion: r.text_version as string, granted: r.granted as boolean, at: iso(r.at) }))
  }

  async addConsent(userId: string, record: ConsentRecord) {
    await this.own(userId, (sql) =>
      sql.query('insert into aurelia.consents (user_id, kind, text_version, granted, at) values ($1, $2, $3, $4, $5)', [userId, record.kind, record.textVersion, record.granted, record.at]),
    )
  }

  async findTurn(userId: string, clientTurnId: string): Promise<ChatTurnResponse | null> {
    const rows = await this.own(userId, (sql) =>
      sql.query('select response from aurelia.turn_replays where user_id = $1 and client_turn_id = $2 and expires_at > $3', [userId, clientTurnId, this.now()]),
    )
    return rows.length ? (rows[0].response as ChatTurnResponse) : null
  }

  async saveTurn(userId: string, clientTurnId: string, response: ChatTurnResponse) {
    await this.own(userId, (sql) =>
      sql.query(
        `insert into aurelia.turn_replays (user_id, client_turn_id, response, expires_at) values ($1, $2, $3::jsonb, $4)
         on conflict (user_id, client_turn_id) do update set response = excluded.response, expires_at = excluded.expires_at`,
        [userId, clientTurnId, JSON.stringify(response), new Date(this.now().getTime() + REPLAY_MS)],
      ),
    )
  }

  async appendMessages(rows: MessageRow[]) {
    const byUser = new Map<string, MessageRow[]>()
    for (const r of rows) byUser.set(r.userId, [...(byUser.get(r.userId) ?? []), r])
    for (const [userId, mine] of byUser) {
      await this.own(userId, async (sql) => {
        for (const m of mine) {
          await sql.query(
            `insert into aurelia.conversations (id, user_id, created_at, last_message_at) values ($1, $2, $3, $3)
             on conflict (id) do update set last_message_at = excluded.last_message_at`,
            [m.conversationId, userId, m.createdAt],
          )
          await sql.query(
            `insert into aurelia.messages (id, user_id, conversation_id, role, text, redaction, safety_level, source, created_at, delete_after)
             values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [m.id, userId, m.conversationId, m.role, m.text === null ? null : this.seal('messages.text', m.id, userId, m.text), m.redaction, m.safetyLevel, m.source, m.createdAt, m.deleteAfter],
          )
        }
      })
    }
  }

  async recentMessages(userId: string, conversationId: string, limit: number): Promise<MessageRow[]> {
    const rows = await this.own(userId, (sql) =>
      sql.query(
        `select id, role, text, redaction, safety_level, source, created_at, delete_after from aurelia.messages
         where user_id = $1 and conversation_id = $2 order by seq desc limit $3`,
        [userId, conversationId, limit],
      ),
    )
    return rows.reverse().map((r) => ({
      id: r.id as string,
      userId,
      conversationId,
      role: r.role as MessageRow['role'],
      text: r.text === null ? null : this.open('messages.text', r.id as string, userId, r.text as string),
      redaction: r.redaction as MessageRow['redaction'],
      safetyLevel: r.safety_level as MessageRow['safetyLevel'],
      source: (r.source as MessageRow['source']) ?? null,
      createdAt: iso(r.created_at),
      deleteAfter: iso(r.delete_after),
    }))
  }

  /* ------------------------------------------------------------ the logs */

  async logAiCall(c: AiCallRow) {
    await this.own(c.userId, (sql) =>
      sql.query(
        `insert into aurelia.ai_calls (id, user_id, conversation_id, route, provider, tier, prompt_version, brain_version, steps, input_tokens,
           output_tokens, cost_usd, latency_ms, tool_calls, outcome, validation_issues, safety_flags, created_at, delete_after)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)`,
        [c.id, c.userId, c.conversationId, c.route, c.provider, c.tier, c.promptVersion, c.brainVersion, c.steps, c.inputTokens, c.outputTokens, c.costUsd, c.latencyMs,
          c.toolCalls, c.outcome, c.validationIssues, c.safetyFlags, c.createdAt, new Date(Date.parse(c.createdAt) + AI_CALL_DAYS * DAY_MS)],
      ),
    )
  }

  async logSafetyEvent(e: SafetyEventRow) {
    await this.own(e.userId, (sql) =>
      sql.query(
        `insert into aurelia.safety_events (id, user_id, level, source, matched, text, review_status, due_by, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [e.id, e.userId, e.level, e.source, e.matched, e.text === null ? null : this.seal('safety_events.text', e.id, e.userId, e.text), e.reviewStatus,
          new Date(Date.parse(e.createdAt) + DUE_MS[e.level]), e.createdAt],
      ),
    )
  }

  /* ---------------------------------------------- counters (no user text) */

  async hits(key: string) {
    const rows = await this.db.run({ role: 'app' }, (sql) => sql.query('select at_ms from aurelia.rate_hits where key = $1 order by at_ms', [key]))
    return rows.map((r) => num(r.at_ms))
  }

  async addHit(key: string, at: number) {
    await this.db.run({ role: 'app' }, async (sql) => {
      await sql.query('delete from aurelia.rate_hits where key = $1 and at_ms < $2', [key, at - HIT_KEEP_MS])
      await sql.query('insert into aurelia.rate_hits (key, at_ms) values ($1, $2)', [key, at])
    })
  }

  async spent(key: string) {
    const rows = await this.db.run({ role: 'app' }, (sql) => sql.query('select amount from aurelia.counters where key = $1', [key]))
    return rows.length ? num(rows[0].amount) : 0
  }

  async addSpend(key: string, amount: number) {
    // The caps read `counters`. Money also lands in spend_daily, the per-day table the admin's report reads.
    const perUser = USER_DAY_KEY.exec(key)
    const daily = perUser ? { day: perUser[2], scope: perUser[1] } : key === 'global' ? { day: this.now().toISOString().slice(0, 10), scope: 'global' } : null
    await this.db.run({ role: 'app' }, async (sql) => {
      await sql.query(
        `insert into aurelia.counters (key, amount) values ($1, $2)
         on conflict (key) do update set amount = aurelia.counters.amount + excluded.amount`,
        [key, amount],
      )
      if (daily) {
        await sql.query(
          `insert into aurelia.spend_daily (day, scope, ai_usd) values ($1, $2, $3)
           on conflict (day, scope) do update set ai_usd = aurelia.spend_daily.ai_usd + excluded.ai_usd`,
          [daily.day, daily.scope, amount],
        )
      }
    })
  }

  async alert(kind: string, detail: string) {
    await this.db.run({ role: 'app' }, (sql) => sql.query('insert into aurelia.ops_alerts (kind, detail, at) values ($1, $2, $3)', [kind, detail.slice(0, 300), this.now()]))
  }

  /* ---------------------------------------------------------------- staff */

  async safetyEventsList(filter: { status?: string; level?: string } = {}): Promise<SafetyEventRow[]> {
    const rows = await this.db.run({ role: 'reviewer' }, (sql) =>
      sql.query(
        `select id, user_id, level, source, matched, text, review_status, created_at from aurelia.safety_events
         where ($1::text is null or review_status = $1) and ($2::text is null or level = $2) order by created_at, id`,
        [filter.status ?? null, filter.level ?? null],
      ),
    )
    return rows.map((r) => ({
      id: r.id as string,
      userId: (r.user_id as string | null) ?? this.anonymous,
      level: r.level as SafetyEventRow['level'],
      source: r.source as SafetyEventRow['source'],
      matched: r.matched as string[],
      text: r.text === null || r.user_id === null ? null : this.open('safety_events.text', r.id as string, r.user_id as string, r.text as string),
      reviewStatus: r.review_status as SafetyEventRow['reviewStatus'],
      createdAt: iso(r.created_at),
    }))
  }

  async setSafetyReview(id: string, status: SafetyEventRow['reviewStatus']) {
    await this.db.run({ role: 'reviewer' }, (sql) =>
      sql.query(
        `update aurelia.safety_events set review_status = $2, reviewed_at = $3,
           escalated_at = case when $2 = 'escalated' then $3 else escalated_at end where id = $1`,
        [id, status, this.now()],
      ),
    )
  }

  async aiCallsBetween(fromMs: number, toMs: number): Promise<AiCallRow[]> {
    const rows = await this.db.run({ role: 'admin' }, (sql) =>
      sql.query('select * from aurelia.ai_calls where created_at >= $1 and created_at <= $2 order by created_at, id', [new Date(fromMs), new Date(toMs)]),
    )
    return rows.map((r) => ({
      id: r.id as string,
      userId: (r.user_id as string | null) ?? this.anonymous,
      conversationId: r.conversation_id as string,
      route: r.route as AiCallRow['route'],
      provider: r.provider as string,
      tier: r.tier as AiCallRow['tier'],
      promptVersion: r.prompt_version as string,
      brainVersion: r.brain_version as string,
      steps: num(r.steps),
      inputTokens: num(r.input_tokens),
      outputTokens: num(r.output_tokens),
      costUsd: num(r.cost_usd),
      latencyMs: num(r.latency_ms),
      toolCalls: r.tool_calls as string[],
      outcome: r.outcome as AiCallRow['outcome'],
      validationIssues: r.validation_issues as string[],
      safetyFlags: r.safety_flags as string[],
      createdAt: iso(r.created_at),
    }))
  }

  async eraseUser(userId: string) {
    await this.db.run({ role: 'job' }, async (sql) => {
      // Cost and safety rows stay for the books and the review, without the person and without the text.
      await sql.query('update aurelia.safety_events set user_id = null, text = null where user_id = $1', [userId])
      await sql.query('update aurelia.ai_calls set user_id = null where user_id = $1', [userId])
      for (const t of ['messages', 'conversations', 'consents', 'turn_replays', 'coach_states']) await sql.query(`delete from aurelia.${t} where user_id = $1`, [userId])
      await sql.query('delete from aurelia.rate_hits where key = $1', [`turn:${userId}`])
      await sql.query('delete from aurelia.counters where key like $1 or key like $2', [`user:${userId}:%`, `tok:user:${userId}:%`])
      await sql.query('delete from aurelia.spend_daily where scope = $1', [userId])
    })
  }
}
