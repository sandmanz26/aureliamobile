import { describe, expect, it } from 'vitest'
import { MemoryAudit } from '../audit/auditLog.js'
import { MemoryInvites } from '../auth/invite.js'
import { MemoryRevocations, MemorySessions } from '../auth/tokens.js'
import { AUTH_CONTRACT, runAuthContract } from './authContract.js'

describe('the sign-in and audit contract', () => {
  it('the in-memory stores pass every check (the Postgres ones run the same list in npm run mb:db-test)', async () => {
    const passed = await runAuthContract({ invites: new MemoryInvites(), sessions: new MemorySessions(), revocations: new MemoryRevocations(), audit: new MemoryAudit(), userId: 'usr_contractA001', nowMs: Date.parse('2026-12-27T20:00:00Z') })
    expect(passed).toHaveLength(AUTH_CONTRACT.length)
  })
})
