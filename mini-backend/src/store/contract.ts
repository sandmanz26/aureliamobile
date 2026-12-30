// The checks every store must pass: the in-memory one (contract.test.ts) and the Postgres one
// (scripts/store-check.ts, on a throwaway database). One list, so the two cannot drift apart.

import assert from 'node:assert/strict'
import { freshState, type CoachState } from '../brain/tools.js'
import type { ChatTurnResponse } from '../contracts/coach.js'
import type { AiCallRow, AppStore, MessageRow, SafetyEventRow } from './types.js'

export interface ContractWorld {
  store: AppStore
  /** Two people who already exist, and the id a removed person reads as. */
  a: string
  b: string
  anonymous: string
}

const T0 = Date.parse('2026-12-27T20:00:00Z')
const at = (min: number) => new Date(T0 + min * 60_000).toISOString().replace('.000Z', 'Z')
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

const message = (id: string, userId: string, conversationId: string, role: MessageRow['role'], text: string | null, min: number): MessageRow => ({
  id, userId, conversationId, role, text,
  redaction: text === null ? 'withheld_safety' : 'none',
  safetyLevel: text === null ? 'crisis' : 'ok',
  source: role === 'assistant' ? 'ai' : null,
  createdAt: at(min),
  deleteAfter: at(min + 90 * 1440),
})

const aiCall = (id: string, userId: string, min: number, outcome: AiCallRow['outcome'] = 'ok'): AiCallRow => ({
  id, userId, conversationId: 'cnv_contract0001', route: 'coach.turn', provider: 'mock', tier: 'mid', promptVersion: 'p1', brainVersion: 'b1',
  steps: 3, inputTokens: 5700, outputTokens: 120, costUsd: 0.0123, latencyMs: 840, toolCalls: ['practices_for', 'offer_chapter'], outcome,
  validationIssues: [], safetyFlags: [], createdAt: at(min),
})

const safetyEvent = (id: string, userId: string, level: SafetyEventRow['level'], text: string | null, min: number): SafetyEventRow => ({
  id, userId, level, source: 'chat', matched: ['pattern-1'], text, reviewStatus: 'open', createdAt: at(min),
})

export const CONTRACT: { name: string; run: (w: ContractWorld) => Promise<void> }[] = [
  {
    name: 'state: fresh until saved, then the same document back, one person at a time',
    async run({ store, a, b }) {
      assert.deepEqual(await store.getState(a), freshState())
      const state: CoachState = { ...freshState(), need: 'sleep', plan: { stateflipId: 'SF-SLP-01', since: '2026-12-27' }, conditions: ['pregnancy'], healthAsked: true, chapters: [{ day: '2026-12-27', practiceId: 'PR-V6-ACCEPTANCE', minutes: 5 }], checkins: [{ day: '2026-12-27', before: 3, after: 6 }] }
      await store.saveState(a, state)
      assert.deepEqual(await store.getState(a), state)
      await store.saveState(a, { ...state, need: 'stress' })
      assert.equal((await store.getState(a)).need, 'stress')
      assert.deepEqual(await store.getState(b), freshState())
    },
  },
  {
    name: 'consents: append-only, oldest first, own rows only',
    async run({ store, a, b }) {
      await store.addConsent(a, { kind: 'terms', textVersion: 'terms@2026-12-23', granted: true, at: at(0) })
      await store.addConsent(a, { kind: 'health_data', textVersion: 'health_data@2026-12-23', granted: true, at: at(1) })
      await store.addConsent(a, { kind: 'health_data', textVersion: 'health_data@2026-12-23', granted: false, at: at(2) })
      const rows = await store.consents(a)
      assert.deepEqual(rows.map((r) => [r.kind, r.granted, r.at]), [['terms', true, at(0)], ['health_data', true, at(1)], ['health_data', false, at(2)]])
      assert.deepEqual(await store.consents(b), [])
    },
  },
  {
    name: 'replay: a stored reply comes back for the same person and turn, and for nobody else',
    async run({ store, a, b }) {
      const reply = { conversationId: 'cnv_contract0001', reply: { text: 'Hello.' }, offer: null } as unknown as ChatTurnResponse
      assert.equal(await store.findTurn(a, uuid(1)), null)
      await store.saveTurn(a, uuid(1), reply)
      assert.deepEqual(await store.findTurn(a, uuid(1)), reply)
      assert.equal(await store.findTurn(b, uuid(1)), null)
      assert.equal(await store.findTurn(a, uuid(2)), null)
    },
  },
  {
    name: 'messages: kept in order, newest N oldest first, withheld text stays empty, own conversation only',
    async run({ store, a, b }) {
      await store.appendMessages([message('msg_contract0001', a, 'cnv_contract0001', 'user', 'I cannot sleep.', 0), message('msg_contract0002', a, 'cnv_contract0001', 'assistant', 'That sounds tiring.', 0)])
      await store.appendMessages([message('msg_contract0003', a, 'cnv_contract0001', 'user', null, 1), message('msg_contract0004', b, 'cnv_contract0002', 'user', 'Mine.', 1)])
      const last2 = await store.recentMessages(a, 'cnv_contract0001', 2)
      assert.deepEqual(last2.map((m) => [m.id, m.text, m.redaction]), [['msg_contract0002', 'That sounds tiring.', 'none'], ['msg_contract0003', null, 'withheld_safety']])
      const all = await store.recentMessages(a, 'cnv_contract0001', 50)
      assert.deepEqual(all[0], message('msg_contract0001', a, 'cnv_contract0001', 'user', 'I cannot sleep.', 0))
      assert.deepEqual(await store.recentMessages(a, 'cnv_contract0002', 50), [])
      assert.equal((await store.recentMessages(b, 'cnv_contract0002', 50)).length, 1)
    },
  },
  {
    name: 'AI calls: logged whole, read back by time',
    async run({ store, a, b }) {
      await store.logAiCall(aiCall('aic_contract0001', a, 0))
      await store.logAiCall(aiCall('aic_contract0002', b, 5, 'safety_escalation'))
      assert.deepEqual(await store.aiCallsBetween(T0, T0 + 60_000), [aiCall('aic_contract0001', a, 0)])
      assert.deepEqual((await store.aiCallsBetween(T0, T0 + 600_000)).map((c) => c.outcome), ['ok', 'safety_escalation'])
    },
  },
  {
    name: 'safety events: logged, filtered, reviewed',
    async run({ store, a, b }) {
      await store.logSafetyEvent(safetyEvent('sev_contract0001', a, 'crisis', 'the words, kept with the research consent', 0))
      await store.logSafetyEvent(safetyEvent('sev_contract0002', b, 'care', null, 1))
      assert.deepEqual(await store.safetyEventsList(), [safetyEvent('sev_contract0001', a, 'crisis', 'the words, kept with the research consent', 0), safetyEvent('sev_contract0002', b, 'care', null, 1)])
      assert.deepEqual((await store.safetyEventsList({ level: 'care' })).map((e) => e.id), ['sev_contract0002'])
      await store.setSafetyReview('sev_contract0002', 'resolved')
      assert.deepEqual((await store.safetyEventsList({ status: 'open' })).map((e) => e.id), ['sev_contract0001'])
      assert.equal((await store.safetyEventsList({ status: 'resolved' }))[0].reviewStatus, 'resolved')
    },
  },
  {
    name: 'counters: hits in order, spend adds up by key, an alert is taken',
    async run({ store, a }) {
      assert.deepEqual(await store.hits(`turn:${a}`), [])
      await store.addHit(`turn:${a}`, T0)
      await store.addHit(`turn:${a}`, T0 + 1500)
      assert.deepEqual(await store.hits(`turn:${a}`), [T0, T0 + 1500])
      assert.equal(await store.spent('global'), 0)
      await store.addSpend(`user:${a}:2026-12-27`, 0.0123)
      await store.addSpend(`user:${a}:2026-12-27`, 0.0077)
      await store.addSpend('global', 0.02)
      await store.addSpend(`tok:user:${a}:2026-12-27`, 5820)
      assert.ok(Math.abs((await store.spent(`user:${a}:2026-12-27`)) - 0.02) < 1e-9)
      assert.ok(Math.abs((await store.spent('global')) - 0.02) < 1e-9)
      assert.equal(await store.spent(`tok:user:${a}:2026-12-27`), 5820)
      await store.alert('budget', 'Global spend crossed 50% of $10')
    },
  },
  {
    name: 'removal: the person is gone, the cost and safety rows stay without them, the other person is untouched',
    async run({ store, a, b, anonymous }) {
      await store.eraseUser(a, anonymous)
      assert.deepEqual(await store.getState(a), freshState())
      assert.deepEqual(await store.consents(a), [])
      assert.deepEqual(await store.recentMessages(a, 'cnv_contract0001', 50), [])
      assert.equal(await store.findTurn(a, uuid(1)), null)
      assert.deepEqual(await store.hits(`turn:${a}`), [])
      assert.equal(await store.spent(`user:${a}:2026-12-27`), 0)
      assert.ok((await store.spent('global')) > 0)
      const calls = await store.aiCallsBetween(T0, T0 + 600_000)
      assert.deepEqual(calls.map((c) => c.userId), [anonymous, b])
      const events = await store.safetyEventsList()
      assert.deepEqual(events.map((e) => [e.userId, e.text]), [[anonymous, null], [b, null]])
      assert.equal((await store.recentMessages(b, 'cnv_contract0002', 50)).length, 1)
    },
  },
]

/** Runs every check in order (they build on each other) and returns the names that passed. */
export async function runContract(w: ContractWorld): Promise<string[]> {
  const passed: string[] = []
  for (const c of CONTRACT) {
    try {
      await c.run(w)
    } catch (e) {
      throw new Error(`store contract failed at "${c.name}": ${e instanceof Error ? e.message : String(e)}`)
    }
    passed.push(c.name)
  }
  return passed
}
