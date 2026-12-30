// Run by scripts/db-test.sh against a THROWAWAY Postgres (never a real database): proves that
// src/store/postgres.ts behaves like the in-memory store and that the database's own rules hold under it.
//
//   1. The store contract (src/store/contract.ts), the same list the in-memory store passes.
//   2. What row-level security lets the API see, asked of the database directly.
//   2b. The app's own rows (src/store/postgresAppData.ts): the same contract as the in-memory one, and the rules on them.
//   3. One conversation run twice, on memory and on Postgres, with the same clock, ids and mock AI: the
//      replies, the stored messages and the coach's state must be the same.
//   4. One evening through the HTTP app, twice: every route's answer must be the same on memory and on Postgres,
//      and after the deletion date nothing in the database names the person.

import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { brainFollowingClient } from '../src/ai/mockClient.js'
import { loadCatalogue } from '../src/brain/catalogue.js'
import { TEST_LIMITS } from '../src/coach/limits.js'
import { handleCoachTurn, type TurnDeps } from '../src/coach/turn.js'
import { createApp, type AppResponse } from '../src/http/app.js'
import { LOCAL_ORIGIN, localWorld } from '../src/http/local.js'
import { APP_DATA_CONTRACT, runAppDataContract } from '../src/store/appDataContract.js'
import { AUTH_CONTRACT, runAuthContract } from '../src/store/authContract.js'
import { CONTRACT, runContract } from '../src/store/contract.js'
import { MemoryStore } from '../src/store/memory.js'
import { PgStore, type Db } from '../src/store/postgres.js'
import { PgAppData } from '../src/store/postgresAppData.js'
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

  /* 2b · the app's own rows */
  const data = new PgAppData({ db, keys })
  try {
    const passed = await runAppDataContract({ data, a: 'usr_appdataA001', b: 'usr_appdataB001' })
    for (const name of passed) say(true, name)
  } catch (e) {
    say(false, (e as Error).message)
  }
  // After the contract: A was removed by the nightly job, B is whole (one plan, one chapter, one check-in with a note).
  const [pa, pb] = ['usr_appdataA001', 'usr_appdataB001']
  const seenByOther = await db.run({ role: 'app', userId: c }, async (sql) => {
    let n = 0
    for (const t of ['plans', 'offers', 'chapters', 'checkins', 'media_jobs', 'export_jobs', 'deletion_requests']) n += (await sql.query(`select 1 from aurelia.${t}`)).length
    return n + (await sql.query('select 1 from aurelia.users where id <> $1', [c])).length
  })
  say(seenByOther === 0, "another person sees none of someone's plan, offers, chapters, check-ins, media jobs, exports or their user row", String(seenByOther))
  say(await refused(() => db.run({ role: 'app', userId: c }, (sql) => sql.query("insert into aurelia.plans (id, user_id, stateflip_id, family, brain_version) values ('pln_rlscheck0001', $1, 'SF-SLP-01', 'sleep', 'b')", [pb]))), 'the API cannot write a plan for someone else')
  say(await refused(() => db.run({ role: 'app', userId: pb }, (sql) => sql.query('update aurelia.checkins set score = 10'))), 'the API cannot change a check-in once it is stored')
  say(await refused(() => db.run({ role: 'app', userId: pb }, (sql) => sql.query('select 1 from aurelia.review_items'))), 'the API cannot read the review queue as a person')
  say(await refused(() => db.run({ role: 'admin' }, (sql) => sql.query('select 1 from aurelia.chapters'))) && (await data.chaptersStartedBetween(0, Date.parse('2027-06-01T00:00:00Z'))) === 1, 'the admin role cannot read chapters, only count them')
  say(await refused(() => db.run({ role: 'admin' }, (sql) => sql.query('select 1 from aurelia.checkins'))) && (await refused(() => db.run({ role: 'reviewer' }, (sql) => sql.query('select 1 from aurelia.checkins')))), 'neither staff role can read check-ins')
  say(await refused(() => db.run({ role: 'reviewer' }, (sql) => sql.query("update aurelia.review_items set summary = 'changed'"))), 'the reviewer can resolve a review item but not rewrite it')
  say(
    await refused(() => db.run({ role: 'app', userId: pb }, (sql) => sql.query("insert into aurelia.checkins (id, user_id, chapter_id, kind, format, score, note, client_id) values ('chk_rlscheck0001', $1, 'chp_contractB001', 'after', 'number', 5, 'plain words', '00000000-0000-4000-8000-000000000099')", [pb]))),
    'the database refuses a check-in note that is not encrypted',
  )
  const notes = (await db.run({ role: 'job' }, (sql) => sql.query('select note from aurelia.checkins where note is not null'))).map((r) => String(r.note))
  say(notes.length === 1 && notes[0].startsWith('enc1.') && !notes[0].includes('mine'), 'a check-in note is stored encrypted, not as words')
  const tomb = await db.run({ role: 'job' }, (sql) => sql.query("select status, invite_lookup, timezone, to_char(pacing_time, 'HH24:MI') as t, pacing_minutes, health_notes_enc from aurelia.users where id = $1", [pa]))
  say(tomb.length === 1 && tomb[0].status === 'tombstone' && tomb[0].invite_lookup === 'tombstone' && tomb[0].timezone === 'UTC' && tomb[0].t === '21:00' && Number(tomb[0].pacing_minutes) === 5 && tomb[0].health_notes_enc === null, 'a removed person is a bare tombstone: no invite link, time zone, pacing or health notes left')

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

  /* 4 · one evening through the HTTP app, twice */
  const evening = async (onPostgres: boolean) => {
    const clock = fixedClock('2026-12-28T20:00:00Z')
    const ids = idMaker()
    // Ids of the Postgres run must not meet the contract's rows: a different prefix, the same shape.
    const newId: Parameters<typeof localWorld>[0]['newId'] = (kind) => ids(kind).replace('_test', '_http')
    const w = localWorld({ catalogue: loadCatalogue('v6', REPO_ROOT), nowMs: () => clock().getTime(), newId })
    // On Postgres the app is built again from nothing in the middle of the evening (after Play): a restart. Only the
    // database carries over; the signing keys stay, as they would come from the environment. Sessions, invites and the
    // audit log are the in-memory ones here; their Postgres versions are checked in 1b.
    const fresh = () => createApp({ ...w.deps, store: new PgStore({ db, keys, now: clock, anonymousUser: ANON }), data: new PgAppData({ db, keys }) })
    let app = onPostgres ? fresh() : w.app
    let token = ''
    const out: [string, number, unknown][] = []
    const call = async (route: string, o: { body?: unknown; params?: Record<string, string>; token?: string; cron?: boolean } = {}): Promise<AppResponse> => {
      const [method, template] = route.split(' ')
      const path = template.replace(/\{(\w+)\}/g, (_, n: string) => o.params?.[n] ?? '')
      const auth = o.cron ? `Bearer ${w.deps.cronSecret}` : (o.token ?? token) ? `Bearer ${o.token ?? token}` : undefined
      const r = await app.handle({ method, path, headers: { 'content-type': o.body === undefined ? undefined : 'application/json', authorization: auth, origin: LOCAL_ORIGIN, 'x-forwarded-for': '127.0.0.1' }, body: o.body === undefined ? undefined : JSON.stringify(o.body) })
      // Left out of the comparison: tokens and request ids (random per run) and the job's count of rows touched (the
      // throwaway database also holds the earlier checks' rows). Money is compared to a millionth of a dollar.
      out.push([route, r.status, JSON.parse(JSON.stringify(r.body ?? null, (k, v) => (k === 'accessToken' || k === 'requestId' || k === 'instance' || k === 'applied' ? undefined : typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)))])
      return r
    }
    const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
    const turn = (text: string, n: number) => call('POST /v1/chat/turns', { body: { text, clientTurnId: uid(n), localTime: '20:00', country: 'GB' } })
    const first = await call('POST /v1/auth/invite', { body: { code: await w.invite(), deviceKey: 'd-abcdefghijklmnopqrst', ageConfirmed18: true } })
    const me = first.body as { userId: string; accessToken: string }
    token = me.accessToken
    for (const kind of ['terms', 'health_data', 'ai_processing']) await call('POST /v1/me/consents', { body: { kind, textVersion: `${kind}@2026-12-23`, granted: true } })
    await call('PATCH /v1/me', { body: { timezone: 'Europe/Berlin', pacing: { time: '22:00', minutes: 5 }, healthNotes: ['asthma'] } })
    await call('GET /v1/me')
    await turn('my sleep has been terrible for weeks', 1)
    await turn('nothing to work around, I am healthy', 2)
    const offered = await turn('ok, that sounds good', 3)
    await call('GET /v1/plan')
    const offer = (await call('GET /v1/chapters/offer')).body as { offerId?: string }
    const offerId = offer.offerId ?? (offered.body as { offer?: { offerId: string } | null }).offer?.offerId ?? 'off_none00000'
    const played = (await call('POST /v1/chapters/play', { body: { offerId } })).body as { id?: string }
    await call('POST /v1/chapters/play', { body: { offerId } })
    if (onPostgres) app = fresh()
    await call('GET /v1/me')
    await call('GET /v1/plan')
    const chapterId = played.id ?? 'chp_none00000'
    await call('POST /v1/check-ins', { body: { kind: 'before', chapterId, format: 'face', score: 4, clientCheckInId: uid(10) } })
    await call('POST /v1/chapters/{id}/complete', { params: { id: chapterId }, body: { listenedSec: 280, completed: true } })
    await call('POST /v1/check-ins', { body: { kind: 'after', chapterId, format: 'face', score: 6, note: 'a bit calmer than before', clientCheckInId: uid(11) } })
    await call('POST /v1/check-ins', { body: { kind: 'after', chapterId, format: 'face', score: 6, note: 'a bit calmer than before', clientCheckInId: uid(11) } })
    await call('POST /v1/check-ins', { body: { kind: 'morning', chapterId, sleep: { latency: '15_30', wakings: 1, hours: 7, energy: 3 }, clientCheckInId: uid(12) } })
    const media = (await call('POST /v1/media', { body: { chapterId, kinds: ['narration'], maxCostUsd: 1, reuseMusic: true, idempotencyKey: uid(20) } })).body as { id?: string }
    await call('POST /v1/media', { body: { chapterId, kinds: ['narration'], maxCostUsd: 1, reuseMusic: true, idempotencyKey: uid(20) } })
    await call('GET /v1/media/{id}', { params: { id: media.id ?? 'med_none00000' } })
    const exp = (await call('POST /v1/me/export')).body as { id?: string }
    await call('GET /v1/me/export/{id}', { params: { id: exp.id ?? 'exp_none00000' } })
    await turn('I want to end my life', 4)
    const staff = w.staffToken('admin'), clinician = w.staffToken('clinician_reviewer')
    const queue = ((await call('GET /v1/admin/review-queue', { token: staff })).body as { data?: { id: string }[] }).data ?? []
    await call('GET /v1/admin/safety-events', { token: clinician })
    if (queue[0]) await call('POST /v1/admin/review-queue/{id}/resolve', { token: clinician, params: { id: queue[0].id }, body: { action: 'contacted_care', note: 'drill' } })
    await call('GET /v1/admin/review-queue', { token: staff })
    await call('GET /v1/admin/costs', { token: staff })
    await call('POST /v1/internal/jobs/{job}', { cron: true, params: { job: 'review-sla' } })
    await call('DELETE /v1/me', { body: { confirm: 'DELETE' } })
    await call('POST /v1/internal/jobs/{job}', { cron: true, params: { job: 'retention' } })
    clock.advance(7 * 86_400_000 + 1000)
    await call('POST /v1/internal/jobs/{job}', { cron: true, params: { job: 'retention' } })
    return { out, userId: me.userId, queued: queue.length }
  }
  // The Postgres run starts from the same empty queue and zero spend as the in-memory one.
  await db.run({ role: 'job' }, async (sql) => { for (const t of ['review_items', 'safety_events', 'ai_calls', 'checkins', 'chapters']) await sql.query(`delete from aurelia.${t}`); await sql.query("update aurelia.counters set amount = 0 where key = 'global'") })
  const onMemory = await evening(false)
  const onPg = await evening(true)
  const differing = onMemory.out.map((m, i) => { try { assert.deepEqual(onPg.out[i], m); return null } catch { return `${m[0]}: memory ${m[1]}, Postgres ${onPg.out[i]?.[1]}` } }).filter(Boolean)
  say(onPg.out.length === onMemory.out.length && differing.length === 0, 'one evening through the HTTP app, with a restart in the middle on Postgres: every answer is the same as in memory', `${onMemory.out.length} requests${differing.length ? '; differs at ' + differing.slice(0, 3).join(' | ') : ''}`)
  const statuses = onMemory.out.map((o) => o[1])
  say(statuses.filter((x) => x >= 500).length === 0 && statuses.filter((x) => x >= 200 && x < 300).length >= 28 && onMemory.queued === 1, 'that evening really ran', `${statuses.filter((x) => x < 300).length} answers under 300, ${statuses.filter((x) => x >= 400).length} refusals (the repeats), ${onMemory.queued} review item`)
  const leftover = await db.run({ role: 'job' }, (sql) => sql.query('select aurelia.rows_naming($1::text[]) as n', [[onPg.userId]]))
  say(Number(leftover[0].n) === 0, 'after the deletion date nothing in the database names that person')

  console.log(failed ? `\nPostgres store: ${failed} check(s) FAILED` : `\nPostgres store: all checks passed (${CONTRACT.length} store contract, ${AUTH_CONTRACT.length} sign-in and audit contract, ${APP_DATA_CONTRACT.length} app data contract, 21 database rules, 7 on the twin conversation, 3 on the evening through the HTTP app)`)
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
