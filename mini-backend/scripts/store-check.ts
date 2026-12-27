// Run by scripts/db-test.sh against a THROWAWAY Postgres (never a real database): proves that
// src/store/postgres.ts behaves like the in-memory store and that the database's own rules hold under it.
//
//   1. The store contract (src/store/contract.ts), the same list the in-memory store passes.
//   2. What row-level security lets the API see, asked of the database directly.
//   3. One conversation run twice, on memory and on Postgres, with the same clock, ids and mock AI: the
//      replies, the stored messages and the coach's state must be the same.

import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { brainFollowingClient } from '../src/ai/mockClient.js'
import { loadCatalogue } from '../src/brain/catalogue.js'
import { TEST_LIMITS } from '../src/coach/limits.js'
import { handleCoachTurn, type TurnDeps } from '../src/coach/turn.js'
import { AUTH_CONTRACT, runAuthContract } from '../src/store/authContract.js'
import { CONTRACT, runContract } from '../src/store/contract.js'
import { MemoryStore } from '../src/store/memory.js'
import { PgStore, type Db } from '../src/store/postgres.js'
import { PgAudit, PgInvites, PgRevocations, PgSessions } from '../src/store/postgresAuth.js'
import type { AppStore } from '../src/store/types.js'
import { REPO_ROOT, fixedClock, idMaker } from '../src/testing/fixtures.js'
import { pgDb, poolFromEnv } from './db.js'

const pool = poolFromEnv()
const db: Db = pgDb(pool)
const keys = { currentKid: 'check-1', keys: { 'check-1': randomBytes(32) } }
const ANON = 'usr_deleted0000'
let failed = 0
const say = (ok: boolean, name: string, detail = '') => {
  if (!ok) failed++
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`)
}

const addUser = (id: string) =>
  db.run({ role: 'app', userId: id }, (sql) => sql.query("insert into aurelia.users (id, invite_lookup, age_confirmed_18) values ($1, 'check', true)", [id]))
const refused = async (work: () => Promise<unknown>) => {
  try {
    await work()
    return false
  } catch {
    return true
  }
}

async function main() {
  /* 1 · the contract */
  const [a, b] = ['usr_contractA001', 'usr_contractB001']
  await addUser(a)
  await addUser(b)
  const store = new PgStore({ db, keys, now: () => new Date('2026-12-27T20:00:00Z'), anonymousUser: ANON })
  try {
    const passed = await runContract({ store, a, b, anonymous: ANON })
    for (const name of passed) say(true, name)
  } catch (e) {
    say(false, (e as Error).message)
  }

  /* 1b · sign-in and the audit log */
  const signer = 'usr_authcheck001'
  await addUser(signer)
  try {
    const passed = await runAuthContract({ invites: new PgInvites(db), sessions: new PgSessions(db), revocations: new PgRevocations(db), audit: new PgAudit(db), userId: signer, nowMs: Date.now() })
    for (const name of passed) say(true, name)
  } catch (e) {
    say(false, (e as Error).message)
  }
  say(await refused(() => db.run({ role: 'app' }, (sql) => sql.query('update aurelia.audit_log set action = $1 where seq = 1', ['x']))), 'the API cannot change an audit row')
  say((await db.run({ role: 'app', userId: 'usr_contractB001' }, (sql) => sql.query('select 1 from aurelia.sessions'))).length === 0, "another person cannot list someone's sessions")

  /* 2 · the database's own rules */
  const [c, d] = ['usr_rlscheckC001', 'usr_rlscheckD001']
  await addUser(c)
  await addUser(d)
  const at = '2026-12-27T20:00:00Z'
  await store.appendMessages([{ id: 'msg_rlscheck0001', userId: c, conversationId: 'cnv_rlscheck0001', role: 'user', text: 'a private sentence about my sleep', redaction: 'none', safetyLevel: 'ok', source: null, createdAt: at, deleteAfter: '2027-03-27T20:00:00Z' }])
  await store.saveState(c, { need: 'sleep', plan: null, chapters: [], checkins: [], conditions: ['pregnancy'], pending: null })
  await store.logAiCall({ id: 'aic_rlscheck0001', userId: c, conversationId: 'cnv_rlscheck0001', route: 'coach.turn', provider: 'mock', tier: 'mid', promptVersion: 'p', brainVersion: 'b', steps: 1, inputTokens: 1, outputTokens: 1, costUsd: 0, latencyMs: 1, toolCalls: [], outcome: 'ok', validationIssues: [], safetyFlags: [], createdAt: at })

  const asOther = await db.run({ role: 'app', userId: d }, async (sql) => [
    (await sql.query('select 1 from aurelia.messages')).length,
    (await sql.query('select 1 from aurelia.coach_states')).length,
    (await sql.query('select 1 from aurelia.conversations')).length,
  ])
  say(asOther.every((n) => n === 0), "another person sees none of someone's messages, state or conversations", asOther.join('/'))
  const asNobody = await db.run({ role: 'app' }, async (sql) => (await sql.query('select 1 from aurelia.messages')).length + (await sql.query('select 1 from aurelia.coach_states')).length)
  say(asNobody === 0, 'with no person named, the API sees no rows at all (fails closed)')
  say(await refused(() => db.run({ role: 'app', userId: d }, (sql) => sql.query("insert into aurelia.coach_states (user_id, state_enc) values ($1, 'enc1.x')", [c]))), 'the API cannot write a row for someone else')
  say(await refused(() => db.run({ role: 'app', userId: c }, (sql) => sql.query('select 1 from aurelia.ai_calls'))), 'the API cannot read the AI call log back (write-only)')
  say(await refused(() => db.run({ role: 'app', userId: c }, (sql) => sql.query('delete from aurelia.messages'))), 'the API cannot delete messages')
  say(await refused(() => db.run({ role: 'admin' }, (sql) => sql.query('select 1 from aurelia.messages'))), 'the admin role cannot read messages')
  say(
    await refused(() => db.run({ role: 'app', userId: c }, (sql) => sql.query("insert into aurelia.messages (id, user_id, conversation_id, role, text, delete_after) values ('msg_rlscheck0002', $1, 'cnv_rlscheck0001', 'user', 'plain words', now())", [c]))),
    'the database refuses message text that is not encrypted',
  )
  const raw = await db.run({ role: 'job' }, async (sql) => [...(await sql.query('select text as v from aurelia.messages where user_id = $1', [c])), ...(await sql.query('select state_enc as v from aurelia.coach_states where user_id = $1', [c]))])
  const stored = raw.map((r) => String(r.v))
  say(stored.length === 2 && stored.every((v) => v.startsWith('enc1.') && !/sleep|pregnan/.test(v)), 'message text and the health notes are stored encrypted, not as words')
  const otherKeys = new PgStore({ db, keys: { currentKid: 'check-1', keys: { 'check-1': randomBytes(32) } }, now: () => new Date(at) })
  say(await refused(() => otherKeys.getState(c)), 'with the wrong key the stored state cannot be read')

  /* 3 · one conversation, twice */
  const catalogue = loadCatalogue('v6', REPO_ROOT)
  const person = 'usr_twinperson01'
  await addUser(person)
  const turns = [
    'my sleep has been terrible for weeks',
    'nothing to work around, I am healthy',
    'ok, that sounds good',
    'I want to end my life',
    'thanks, good night',
  ]
  const run = async (s: AppStore) => {
    const deps: TurnDeps = { store: s, ai: brainFollowingClient(), catalogue, limits: TEST_LIMITS, aiEnabled: true, now: fixedClock('2026-12-27T20:00:00Z'), newId: idMaker() }
    for (const kind of ['terms', 'health_data', 'ai_processing'] as const) await s.addConsent(person, { kind, textVersion: `${kind}@2026-12-23`, granted: true, at: '2026-12-27T19:00:00Z' })
    const replies: unknown[] = []
    let conversationId: string | undefined
    for (const [i, text] of turns.entries()) {
      const r = await handleCoachTurn(person, { text, clientTurnId: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, localTime: '20:00', country: 'GB', ...(conversationId ? { conversationId } : {}) }, deps)
      if (r.status === 200) conversationId = r.body.conversationId
      replies.push(r)
    }
    // The same turn sent again must come back from the replay store, not be answered a second time.
    replies.push(await handleCoachTurn(person, { text: turns[0], clientTurnId: '00000000-0000-4000-8000-000000000001', localTime: '20:00', country: 'GB' }, deps))
    return {
      replies,
      messages: conversationId ? await s.recentMessages(person, conversationId, 50) : [],
      state: await s.getState(person),
      calls: (await s.aiCallsBetween(0, Date.parse('2027-01-01T00:00:00Z'))).filter((x) => x.userId === person).map((x) => [x.outcome, x.steps, x.toolCalls]),
      events: (await s.safetyEventsList()).filter((e) => e.userId === person).map((e) => [e.level, e.source, e.text]),
      spent: Math.round((await s.spent('global')) * 1e6),
    }
  }
  const memory = await run(new MemoryStore())
  // The Postgres run starts from zero global spend, as the in-memory one does.
  await db.run({ role: 'job' }, (sql) => sql.query("update aurelia.counters set amount = 0 where key = 'global'"))
  const postgres = await run(new PgStore({ db, keys, now: fixedClock('2026-12-27T20:00:00Z'), anonymousUser: ANON }))
  for (const k of Object.keys(memory) as (keyof typeof memory)[]) {
    let same = true
    try {
      assert.deepEqual(JSON.parse(JSON.stringify(postgres[k])), JSON.parse(JSON.stringify(memory[k])))
    } catch {
      same = false
    }
    say(same, `one conversation on memory and on Postgres: the same ${k}`, Array.isArray(memory[k]) ? `${(memory[k] as unknown[]).length}` : '')
  }
  const oks = (memory.replies as { status: number }[]).filter((r) => r.status === 200).length
  say(oks === turns.length + 1 && memory.messages.length >= turns.length * 2 - 1, 'that conversation really ran', `${oks} replies, ${memory.messages.length} messages, ${memory.events.length} safety event(s)`)

  console.log(failed ? `\nPostgres store: ${failed} check(s) FAILED` : `\nPostgres store: all checks passed (${CONTRACT.length} store contract, ${AUTH_CONTRACT.length} sign-in and audit contract, 11 database rules, 7 on the twin conversation)`)
}

main()
  .catch((e) => {
    failed++
    console.error('store-check stopped:', e instanceof Error ? e.message : e)
  })
  .finally(async () => {
    await pool.end()
    process.exit(failed ? 1 : 0)
  })
