// The checks the sign-in and audit stores must pass, in memory (authContract.test.ts) and on Postgres
// (scripts/store-check.ts). They drive the real functions (redeem, refresh, sign out, append), not the
// stores alone, so what is proven is the behaviour a person meets.

import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { AuditConflict, appendAudit, verifyChain, type AuditStore } from '../audit/auditLog.js'
import { SCRYPT_TEST, createInvite, redeemInvite, type InviteStore } from '../auth/invite.js'
import { createSession, rotateRefresh, signOut, type AccessClaims, type RevocationStore, type SessionStore } from '../auth/tokens.js'
import { MemoryWindowStore, SlidingWindowLimiter } from '../ratelimit/limiter.js'

export interface AuthWorld {
  invites: InviteStore
  sessions: SessionStore
  revocations: RevocationStore
  audit: AuditStore
  /** A person who already exists (sessions belong to someone). */
  userId: string
  nowMs: number
}

const DAY = 86_400_000
const key = (n: number) => `d-${String(n).padStart(4, '0')}-${randomBytes(24).toString('base64url')}`

export const AUTH_CONTRACT: { name: string; run: (w: AuthWorld) => Promise<void> }[] = [
  {
    name: 'invite: the right code works as many times as it allows and no more; a wrong code never does',
    async run({ invites, nowMs }) {
      const pepper = randomBytes(32)
      const deps = () => ({ store: invites, limiter: new SlidingWindowLimiter(new MemoryWindowStore()), pepper, nowMs })
      const { code, record } = await createInvite(pepper, { cohort: 'contract-1', maxUses: 2, params: SCRYPT_TEST }, nowMs)
      await invites.put(record)
      assert.deepEqual(await invites.get(record.lookup), record)
      const wrong = code.slice(0, 7) + (code[7] === 'A' ? 'B' : 'A')
      assert.equal((await redeemInvite({ code: wrong, deviceKey: key(1), ip: '10.0.0.1' }, deps())).ok, false)
      const first = await redeemInvite({ code, deviceKey: key(2), ip: '10.0.0.2' }, deps())
      assert.equal(first.ok && first.cohort, 'contract-1')
      assert.equal((await redeemInvite({ code, deviceKey: key(3), ip: '10.0.0.3' }, deps())).ok, true)
      assert.equal((await redeemInvite({ code, deviceKey: key(4), ip: '10.0.0.4' }, deps())).ok, false)
      assert.equal(await invites.consume(record.lookup, nowMs), false)
    },
  },
  {
    name: 'invite: an expired code is refused',
    async run({ invites, nowMs }) {
      const pepper = randomBytes(32)
      const { record } = await createInvite(pepper, { cohort: 'contract-1', params: SCRYPT_TEST }, nowMs - 30 * DAY)
      await invites.put(record)
      assert.ok(record.expiresAtMs < nowMs)
      assert.equal(await invites.consume(record.lookup, nowMs), false)
    },
  },
  {
    name: 'session: a refresh gives a new secret; the old secret used again closes the session (theft)',
    async run({ sessions, revocations, userId, nowMs }) {
      const pepper = randomBytes(32)
      const made = await createSession(sessions, pepper, { userId, aud: 'user', roles: ['user'], amr: ['invite'], sessionId: 'dev_contract0001' }, nowMs)
      assert.deepEqual(await sessions.get('dev_contract0001'), made.session)
      assert.equal(await sessions.get('dev_contract9999'), null)
      const second = await rotateRefresh(sessions, pepper, made.refreshToken, nowMs + 60_000, revocations)
      assert.equal(second.ok, true)
      if (!second.ok) return
      assert.notEqual(second.refreshToken, made.refreshToken)
      assert.equal((await sessions.get('dev_contract0001'))?.usedHashes.length, 1)
      const replayed = await rotateRefresh(sessions, pepper, made.refreshToken, nowMs + 120_000, revocations)
      assert.equal(replayed.ok, false)
      const closed = await sessions.get('dev_contract0001')
      assert.equal(closed?.revokeReason, 'reuse_detected')
      assert.equal((await rotateRefresh(sessions, pepper, second.refreshToken, nowMs + 180_000, revocations)).ok, false)
    },
  },
  {
    name: 'session: signing out closes it and refuses its tokens until they would have run out',
    async run({ sessions, revocations, userId, nowMs }) {
      const pepper = randomBytes(32)
      const made = await createSession(sessions, pepper, { userId, aud: 'user', roles: ['user'], amr: ['invite'], sessionId: 'dev_contract0002' }, nowMs)
      const claims: AccessClaims = { sub: userId, aud: 'user', roles: ['user'], amr: ['invite'], sid: 'dev_contract0002', jti: 'jti_contract0002', iat: Math.floor(nowMs / 1000), exp: Math.floor(nowMs / 1000) + 900 }
      assert.equal(await revocations.isSessionRevoked('dev_contract0002', nowMs), false)
      await signOut(sessions, revocations, claims, nowMs)
      assert.equal((await sessions.get('dev_contract0002'))?.revokeReason, 'sign_out')
      assert.equal(await revocations.isSessionRevoked('dev_contract0002', nowMs + 1000), true)
      assert.equal(await revocations.isTokenRevoked('jti_contract0002', nowMs + 1000), true)
      assert.equal(await revocations.isTokenRevoked('jti_contract0002', nowMs + 365 * DAY), false)
      assert.equal(await revocations.isTokenRevoked('jti_other', nowMs), false)
      assert.equal((await rotateRefresh(sessions, pepper, made.refreshToken, nowMs + 2000, revocations)).ok, false)
    },
  },
  {
    name: 'audit: entries chain, the chain verifies, a row that is not the next link is refused, two writers at once both land',
    async run({ audit, nowMs }) {
      const k = randomBytes(32)
      const at = new Date(nowMs).toISOString().replace(/\.\d{3}Z$/, 'Z')
      const entry = (action: string) => ({ at, actorRole: 'staff', actorId: 'staff_contract', action, target: 'usr_contract0001', result: 'ok' as const, requestId: 'req_contract0001' })
      const first = await appendAudit(audit, k, entry('admin.one'))
      await appendAudit(audit, k, entry('admin.two'))
      await assert.rejects(() => audit.append({ ...first, action: 'admin.forged' }), AuditConflict)
      await Promise.all([appendAudit(audit, k, entry('admin.three')), appendAudit(audit, k, entry('admin.four'))])
      const all = await audit.all()
      assert.equal(all.length, 4)
      assert.deepEqual(verifyChain(all, k), { ok: true, length: 4, head: all[3].hash })
      assert.equal((await audit.head())?.seq, 4)
    },
  },
]

export async function runAuthContract(w: AuthWorld): Promise<string[]> {
  const passed: string[] = []
  for (const c of AUTH_CONTRACT) {
    try {
      await c.run(w)
    } catch (e) {
      throw new Error(`auth contract failed at "${c.name}": ${e instanceof Error ? e.message : String(e)}`)
    }
    passed.push(c.name)
  }
  return passed
}
