// An in-memory world for the app (J504): the unit tests and the local server (ROLLOUT.md phase 0) use it. Every secret
// is made at start from the system's random source and lives only in memory: nothing is read from a file or the
// environment, and nothing survives a restart. Never used with real people.

import { randomBytes } from 'node:crypto'
import { brainFollowingClient } from '../ai/mockClient.js'
import type { AiClient } from '../ai/client.js'
import { MemoryAudit } from '../audit/auditLog.js'
import { MemoryInvites, SCRYPT_TEST, createInvite } from '../auth/invite.js'
import { MemoryRevocations, MemorySessions, signAccess } from '../auth/tokens.js'
import type { Catalogue } from '../brain/catalogue.js'
import { TEST_LIMITS, type Limits } from '../coach/limits.js'
import { ID_PREFIXES, type IdKind } from '../contracts/common.js'
import { MemoryAppData } from '../store/memoryAppData.js'
import { MemoryWindowStore, SlidingWindowLimiter } from '../ratelimit/limiter.js'
import { randomId } from '../security/primitives.js'
import { MemoryStore } from '../store/memory.js'
import { createApp, type AppDeps } from './app.js'

export const LOCAL_ORIGIN = 'http://localhost:5173'

export function localWorld(opts: { catalogue: Catalogue; nowMs?: () => number; ai?: AiClient; limits?: Limits; aiEnabled?: boolean; newId?: (kind: IdKind) => string }) {
  const deps: AppDeps & { store: MemoryStore; data: MemoryAppData } = {
    nowMs: opts.nowMs ?? (() => Date.now()),
    newId: opts.newId ?? ((kind) => randomId(ID_PREFIXES[kind], 16)),
    ring: { currentKid: 'local-1', keys: { 'local-1': randomBytes(32) } },
    pepper: randomBytes(32),
    auditKey: randomBytes(32),
    cronSecret: randomBytes(24).toString('hex'),
    adminGate: { mode: 'mfa', allowlist: [] },
    origins: { allowed: [LOCAL_ORIGIN], cors: [LOCAL_ORIGIN] },
    store: new MemoryStore(),
    data: new MemoryAppData(),
    invites: new MemoryInvites(),
    sessions: new MemorySessions(),
    revocations: new MemoryRevocations(),
    limiter: new SlidingWindowLimiter(new MemoryWindowStore()),
    audit: new MemoryAudit(),
    ai: opts.ai ?? brainFollowingClient(),
    catalogue: opts.catalogue,
    limits: opts.limits ?? TEST_LIMITS,
    flags: { aiEnabled: opts.aiEnabled ?? true, mediaEnabled: false },
  }
  const app = createApp(deps)
  return {
    app, deps,
    /** One invite code, shown once. */
    async invite(cohort = 'local') {
      const { code, record } = await createInvite(deps.pepper, { cohort, params: SCRYPT_TEST }, deps.nowMs())
      await deps.invites.put(record)
      return code
    },
    /** A staff token with a second factor, for the admin routes. Local and tests only. */
    staffToken(role: 'admin' | 'clinician_reviewer' = 'admin') {
      return signAccess(deps.ring, { sub: 'staff_local', aud: 'staff', roles: [role], amr: ['pwd', 'totp'], sid: 'dev_stafflocal0001' }, deps.nowMs()).token
    },
  }
}
