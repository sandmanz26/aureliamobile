import { describe, expect, it } from 'vitest'
import type { ConsentRecord } from '../contracts/account.js'
import { currentConsents, requireConsent } from './consent.js'
import { DELETE_CONFIRMATION, exportUserData, verifyExport, verifyForDeletion, verifyForExport } from './rights.js'
import { MemoryTables, runRetentionJob, verifyDeleted, verifyRetention } from '../jobs/retentionExecutor.js'
import { aadFor, encryptField } from '../crypto/envelope.js'
import type { AccessClaims } from '../auth/tokens.js'
import { handleCoachTurn, type TurnDeps } from '../coach/turn.js'
import { scriptedClient, textStep } from '../ai/mockClient.js'
import { MemoryStore } from '../store/memory.js'
import { TEST_LIMITS } from '../coach/limits.js'
import { catalogue, fixedClock, idMaker, USER } from '../testing/fixtures.js'

const row = (kind: ConsentRecord['kind'], granted: boolean, at: string, textVersion = `${kind}@2026-12-23`): ConsentRecord => ({ kind, granted, at, textVersion })
const base = [row('terms', true, '2026-12-01T00:00:00Z'), row('health_data', true, '2026-12-01T00:00:00Z'), row('ai_processing', true, '2026-12-01T00:00:00Z')]

describe('consent: the newest row per kind decides', () => {
  it('honours a withdrawal made after a grant', () => {
    const v = currentConsents([...base, row('health_data', false, '2026-12-10T00:00:00Z')])
    expect(requireConsent(v, 'chat')).toEqual({ ok: false, missing: ['health_data'] })
    const back = currentConsents([...base, row('health_data', false, '2026-12-10T00:00:00Z'), row('health_data', true, '2026-12-11T00:00:00Z')])
    expect(requireConsent(back, 'chat').ok).toBe(true)
  })

  it('separates purposes: AI, research text, analytics', () => {
    const v = currentConsents([...base, row('ai_processing', false, '2026-12-02T00:00:00Z')])
    expect(requireConsent(v, 'chat').ok).toBe(true)
    expect(requireConsent(v, 'ai').ok).toBe(false)
    expect(requireConsent(v, 'research_text').ok).toBe(false)
    expect(requireConsent(currentConsents(base), 'analytics').ok).toBe(false)
    expect(requireConsent(currentConsents([row('terms', true, '2026-12-01T00:00:00Z'), row('health_data', true, '2026-12-01T00:00:00Z')]), 'chat')).toEqual({ ok: false, missing: ['ai_processing'] })
  })

  it('asks again when the text version changed', () => {
    const v = currentConsents(base, { health_data: 'health_data@2027-01-15' })
    expect(requireConsent(v, 'chat')).toEqual({ ok: false, missing: ['health_data'] })
  })
})

describe('consent is enforced in the coach turn', () => {
  const setup = (rows: ConsentRecord[]) => {
    const store = new MemoryStore()
    store.consentRows.set(USER, rows)
    const ai = scriptedClient([textStep('Okay.')])
    const deps: TurnDeps = { store, ai, catalogue: catalogue(), limits: TEST_LIMITS, aiEnabled: true, now: fixedClock(), newId: idMaker() }
    return { store, ai, deps }
  }
  const body = { text: 'sleep is bad', clientTurnId: '00000000-0000-4000-8000-00000000c001', localTime: '20:00' }

  it('withdrawn health data: 422 before anything is processed or stored', async () => {
    const { store, ai, deps } = setup([...base, row('health_data', false, '2026-12-20T00:00:00Z')])
    const r = await handleCoachTurn(USER, body, deps)
    expect(r.status).toBe(422)
    expect(ai.calls).toHaveLength(0)
    expect(store.messages).toHaveLength(0)
    expect(store.safetyEvents).toHaveLength(0)
  })

  it('withdrawn AI processing: the virtual brain answers and the AI is never called', async () => {
    const { store, ai, deps } = setup([...base, row('ai_processing', false, '2026-12-20T00:00:00Z')])
    const r = await handleCoachTurn(USER, body, deps)
    expect(r.status === 200 && r.body.source).toBe('virtual_brain')
    expect(ai.calls).toHaveLength(0)
    expect(store.aiCalls).toHaveLength(0)
  })
})

describe('export and deletion rights', () => {
  const claims = (iatS: number): AccessClaims => ({ sub: 'usr_a', aud: 'user', roles: ['user'], amr: ['invite'], sid: 's', jti: 'j', iat: iatS, exp: iatS + 900 })
  const now = Date.parse('2026-12-23T10:00:00Z')

  it('need a recent sign-in, and deletion the confirmation word', () => {
    expect(verifyForExport(claims(now / 1000 - 60), now).ok).toBe(true)
    expect(verifyForExport(claims(now / 1000 - 600), now)).toEqual({ ok: false, reason: 'reauth_required' })
    expect(verifyForDeletion(claims(now / 1000 - 60), now, 'delete')).toEqual({ ok: false, reason: 'confirmation_required' })
    expect(verifyForDeletion(claims(now / 1000 - 60), now, DELETE_CONFIRMATION).ok).toBe(true)
  })

  it('export holds only the person\'s rows, decrypted, and no secret material', () => {
    const ring = { currentKid: 'k1', keys: { k1: Buffer.alloc(32, 3) } }
    const db = new MemoryTables()
    db.insert('users', { id: 'usr_a', cohort: 'mvp-1', inviteCodeHash: 'h', createdAt: '2026-12-01T00:00:00Z' })
    db.insert('users', { id: 'usr_b', cohort: 'mvp-1', createdAt: '2026-12-01T00:00:00Z' })
    db.insert('messages', { id: 'msg_1', userId: 'usr_a', text: encryptField(ring, 'rough night', aadFor('messages.text', 'msg_1', 'usr_a')), createdAt: '2026-12-20T00:00:00Z' })
    db.insert('messages', { id: 'msg_2', userId: 'usr_b', text: encryptField(ring, 'not yours', aadFor('messages.text', 'msg_2', 'usr_b')), createdAt: '2026-12-20T00:00:00Z' })
    db.insert('sessions', { id: 'sess_1', userId: 'usr_a', refreshHash: 'secret-hash' })
    const out = exportUserData(db, 'usr_a', ring)
    expect(out.messages).toEqual([{ id: 'msg_1', userId: 'usr_a', text: 'rough night', createdAt: '2026-12-20T00:00:00Z' }])
    expect(JSON.stringify(out)).not.toMatch(/not yours|secret-hash|inviteCodeHash/)
    expect(verifyExport(out, 'usr_a')).toEqual([])
    expect(verifyExport({ messages: [{ id: 'm', userId: 'usr_b' }] }, 'usr_a')).toHaveLength(1)
  })
})

describe('retention and deletion jobs, verified', () => {
  const now = new Date('2026-12-23T03:00:00Z')
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString()

  function seed() {
    const db = new MemoryTables()
    db.insert('users', { id: 'usr_a', cohort: 'mvp-1', createdAt: ago(300), timezone: 'Asia/Jakarta', healthNotesEnc: 'enc1.x' })
    db.insert('users', { id: 'usr_b', cohort: 'mvp-1', createdAt: ago(10) })
    db.insert('messages', { id: 'm_old_text', userId: 'usr_b', text: 'enc1.x', createdAt: ago(95) })
    db.insert('messages', { id: 'm_old_row', userId: 'usr_b', text: null, createdAt: ago(181) })
    db.insert('messages', { id: 'm_new', userId: 'usr_b', text: 'enc1.x', createdAt: ago(1) })
    db.insert('messages', { id: 'm_a', userId: 'usr_a', text: 'enc1.x', createdAt: ago(2) })
    db.insert('events', { id: 'e_old', userId: 'usr_b', createdAt: ago(200) })
    db.insert('ai_calls', { id: 'a_old', userId: 'usr_b', createdAt: ago(401) })
    db.insert('safety_events', { id: 's_text', userId: 'usr_b', text: 'enc1.x', createdAt: ago(31) })
    db.insert('safety_events', { id: 's_a', userId: 'usr_a', text: null, createdAt: ago(5) })
    db.insert('checkins', { id: 'c_a', userId: 'usr_a', createdAt: ago(3) })
    db.insert('export_jobs', { id: 'x_old', userId: 'usr_b', createdAt: ago(2) })
    return db
  }

  it('a dry run lists the actions and changes nothing', () => {
    const db = seed()
    const before = JSON.stringify([...db.data])
    const { actions } = runRetentionJob(db, [], now, true)
    expect(actions.length).toBeGreaterThan(0)
    expect(JSON.stringify([...db.data])).toBe(before)
    expect(verifyRetention(db, now).length).toBeGreaterThan(0)
  })

  it('leaves nothing past its period and nothing of a deleted person', () => {
    const db = seed()
    runRetentionJob(db, [{ id: 'del_a', userId: 'usr_a', status: 'scheduled', scheduledFor: ago(1) }], now)
    expect(verifyRetention(db, now)).toEqual([])
    expect(verifyDeleted(db, 'usr_a')).toEqual([])
    expect(db.rows('users').find((u) => u.id === 'usr_a')).toEqual({ id: 'usr_a', cohort: 'mvp-1', createdAt: ago(300), status: 'tombstone' })
    expect(db.rows('safety_events').find((s) => s.id === 's_a')?.userId).toBeNull()
    expect(db.rows('messages').map((m) => m.id).sort()).toEqual(['m_new', 'm_old_text'])
    expect(db.rows('messages').find((m) => m.id === 'm_old_text')?.text).toBeNull()
    expect(db.rows('users').find((u) => u.id === 'usr_b')).toBeTruthy()
  })

  it('fails loudly when an executor misses something', () => {
    const db = seed()
    const broken = { ...db, rows: db.rows.bind(db), insert: db.insert.bind(db), update: () => {}, remove: () => 0 }
    expect(() => runRetentionJob(broken, [], now)).toThrow(/verification failed/)
  })
})
