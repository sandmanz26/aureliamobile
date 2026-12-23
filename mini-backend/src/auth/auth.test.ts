import { describe, expect, it } from 'vitest'
import { ANONYMOUS, authorize, ownsResource, PERMISSIONS, type Principal } from './rbac.js'
import { ipAllowed, secondFactorOk } from './adminGate.js'
import { base32Decode, hotp, totpAt, verifyTotp } from './totp.js'
import {
  bearer,
  clearRefreshCookie,
  createSession,
  MemoryRevocations,
  MemorySessions,
  readCookie,
  refreshCookie,
  rotateRefresh,
  signAccess,
  signOut,
  verifyAccess,
  type KeyRing,
} from './tokens.js'
import { createInvite, CODE_RE, lookupOf, MemoryInvites, newInviteCode, redeemInvite, SCRYPT_TEST } from './invite.js'
import { MemoryWindowStore, SlidingWindowLimiter } from '../ratelimit/limiter.js'

const key = (c: string) => Buffer.alloc(32, c)
const ring: KeyRing = { currentKid: 'k2', keys: { k1: key('a'), k2: key('b') } }
const T0 = Date.parse('2026-12-23T10:00:00Z')
const user = (over: Partial<Principal> = {}): Principal => ({ kind: 'user', id: 'usr_aaaaaaaaaaaa', roles: ['user'], amr: ['invite'], ...over })
const staff = (roles: Principal['roles'], amr: string[] = ['sso', 'totp']): Principal => ({ kind: 'staff', id: 'staff_1', roles, amr })

describe('TOTP (RFC 6238 test vectors, SHA-1, 8 digits)', () => {
  const secret = Buffer.from('12345678901234567890')
  it.each([
    [59, '94287082'],
    [1111111109, '07081804'],
    [1111111111, '14050471'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
    [20000000000, '65353130'],
  ])('at %i s gives %s', (t, code) => {
    expect(totpAt(secret, t, 8)).toBe(code)
  })

  it('matches RFC 4226 HOTP values and decodes base32', () => {
    expect(hotp(secret, 0)).toBe('755224')
    expect(hotp(secret, 9)).toBe('520489')
    expect(base32Decode('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ').toString()).toBe('12345678901234567890')
  })

  it('accepts ±1 step, refuses replays and wrong codes', () => {
    const now = 1_700_000_000_000
    const code = totpAt(secret, now / 1000 - 30)
    const r = verifyTotp(secret, code, now, null)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(verifyTotp(secret, code, now, r.step)).toEqual({ ok: false, reason: 'replayed' })
    expect(verifyTotp(secret, totpAt(secret, now / 1000 - 120), now, null)).toEqual({ ok: false, reason: 'mismatch' })
    expect(verifyTotp(secret, '12345', now, null)).toEqual({ ok: false, reason: 'format' })
  })
})

describe('access tokens', () => {
  it('verify, carry claims and rotate keys by kid', async () => {
    const rev = new MemoryRevocations()
    const { token, claims } = signAccess(ring, { sub: 'usr_aaaaaaaaaaaa', aud: 'user', roles: ['user'], amr: ['invite'], sid: 'sess_1' }, T0)
    expect(token.startsWith('at1.k2.')).toBe(true)
    expect(claims.exp - claims.iat).toBe(900)
    const ok = await verifyAccess(ring, token, 'user', T0 + 60_000, rev)
    expect(ok.ok && ok.claims.sub).toBe('usr_aaaaaaaaaaaa')
    // A token signed by the previous key still verifies while that key is in the ring…
    const old = signAccess({ currentKid: 'k1', keys: ring.keys }, { sub: 'usr_a', aud: 'user', roles: [], amr: [], sid: 's' }, T0)
    expect((await verifyAccess(ring, old.token, 'user', T0, rev)).ok).toBe(true)
    // …and not once it has been removed.
    expect(await verifyAccess({ currentKid: 'k2', keys: { k2: ring.keys.k2 } }, old.token, 'user', T0, rev)).toEqual({ ok: false, reason: 'unknown_key' })
  })

  it('refuse tampering, expiry, the wrong audience, junk and revoked tokens', async () => {
    const rev = new MemoryRevocations()
    const { token, claims } = signAccess(ring, { sub: 'usr_a', aud: 'user', roles: ['user'], amr: [], sid: 's1' }, T0)
    const [v, kid, payload, sig] = token.split('.')
    const forged = Buffer.from(JSON.stringify({ ...claims, roles: ['admin'], aud: 'staff' })).toString('base64url')
    expect(await verifyAccess(ring, `${v}.${kid}.${forged}.${sig}`, 'staff', T0, rev)).toEqual({ ok: false, reason: 'bad_signature' })
    expect(await verifyAccess(ring, `${v}.${kid}.${payload}.${sig.slice(0, -2)}AA`, 'user', T0, rev)).toEqual({ ok: false, reason: 'bad_signature' })
    expect(await verifyAccess(ring, token, 'user', T0 + 16 * 60_000, rev)).toEqual({ ok: false, reason: 'expired' })
    expect(await verifyAccess(ring, token, 'staff', T0, rev)).toEqual({ ok: false, reason: 'wrong_audience' })
    expect(await verifyAccess(ring, 'eyJhbGciOiJub25lIn0.e30.', 'user', T0, rev)).toEqual({ ok: false, reason: 'malformed' })
    expect(await verifyAccess(ring, undefined, 'user', T0, rev)).toEqual({ ok: false, reason: 'malformed' })
    await rev.revokeToken(claims.jti, claims.exp * 1000)
    expect(await verifyAccess(ring, token, 'user', T0, rev)).toEqual({ ok: false, reason: 'revoked' })
  })

  it('refuse a key ring with short keys and read only well-formed bearer headers', () => {
    expect(() => signAccess({ currentKid: 'k', keys: { k: Buffer.alloc(16) } }, { sub: 'x', aud: 'user', roles: [], amr: [], sid: 's' }, T0)).toThrow(/32 bytes/)
    expect(bearer('Bearer abc.def.ghi.jkl')).toBe('abc.def.ghi.jkl')
    expect(bearer('Basic abc')).toBeUndefined()
    expect(bearer('Bearer a b')).toBeUndefined()
  })
})

describe('refresh tokens and sessions', () => {
  const pepper = key('p')

  it('rotate on every use and revoke the session when an old secret comes back', async () => {
    const store = new MemorySessions()
    const rev = new MemoryRevocations()
    const { refreshToken } = await createSession(store, pepper, { userId: 'usr_a', aud: 'user', roles: ['user'], amr: ['invite'], sessionId: 'sess_abcdefgh' }, T0)
    const r1 = await rotateRefresh(store, pepper, refreshToken, T0 + 1000, rev)
    expect(r1.ok).toBe(true)
    if (!r1.ok) return
    expect(r1.refreshToken).not.toBe(refreshToken)
    // The thief replays the first token: the whole session dies, including the legitimate new token.
    expect(await rotateRefresh(store, pepper, refreshToken, T0 + 2000, rev)).toEqual({ ok: false, reason: 'reuse_detected' })
    expect(await rotateRefresh(store, pepper, r1.refreshToken, T0 + 3000, rev)).toEqual({ ok: false, reason: 'revoked' })
    expect(await rev.isSessionRevoked('sess_abcdefgh', T0 + 3000)).toBe(true)
    expect(JSON.stringify([...store.rows.values()])).not.toContain(refreshToken.split('.')[2])
  })

  it('expire after the idle and absolute timeouts', async () => {
    const store = new MemorySessions()
    const rev = new MemoryRevocations()
    const s1 = await createSession(store, pepper, { userId: 'u', aud: 'staff', roles: ['admin'], amr: ['sso', 'totp'], sessionId: 'sess_staff001' }, T0)
    expect(await rotateRefresh(store, pepper, s1.refreshToken, T0 + 31 * 60_000, rev)).toEqual({ ok: false, reason: 'expired' })
    const s2 = await createSession(store, pepper, { userId: 'u', aud: 'user', roles: ['user'], amr: [], sessionId: 'sess_user0001' }, T0)
    let tok = s2.refreshToken
    for (let d = 1; d <= 29; d++) {
      const r = await rotateRefresh(store, pepper, tok, T0 + d * 86_400_000, rev)
      expect(r.ok).toBe(true)
      if (r.ok) tok = r.refreshToken
    }
    expect(await rotateRefresh(store, pepper, tok, T0 + 30 * 86_400_000, rev)).toEqual({ ok: false, reason: 'expired' })
    expect(await rotateRefresh(store, pepper, 'rt1.bad', T0, rev)).toEqual({ ok: false, reason: 'malformed' })
  })

  it('sign out revokes the session and the current access token', async () => {
    const store = new MemorySessions()
    const rev = new MemoryRevocations()
    const s = await createSession(store, pepper, { userId: 'usr_a', aud: 'user', roles: ['user'], amr: [], sessionId: 'sess_out00001' }, T0)
    const { token, claims } = signAccess(ring, { sub: 'usr_a', aud: 'user', roles: ['user'], amr: [], sid: 'sess_out00001' }, T0)
    await signOut(store, rev, claims, T0 + 1000)
    expect((await verifyAccess(ring, token, 'user', T0 + 2000, rev)).ok).toBe(false)
    expect((await rotateRefresh(store, pepper, s.refreshToken, T0 + 2000, rev)).ok).toBe(false)
  })

  it('set the refresh cookie as __Host-, Secure, HttpOnly, SameSite=Strict', () => {
    const c = refreshCookie('rt1.sess_x.abc', 3600)
    expect(c).toMatch(/^__Host-aurelia_rt=rt1\.sess_x\.abc; Path=\/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict$/)
    expect(c).not.toMatch(/Domain=/)
    expect(clearRefreshCookie()).toMatch(/Max-Age=0/)
    expect(() => refreshCookie('a;b=c', 1)).toThrow()
    expect(readCookie('x=1; __Host-aurelia_rt=tok; y=2', '__Host-aurelia_rt')).toBe('tok')
  })
})

describe('invite codes', () => {
  const pepper = key('i')
  const setup = () => ({ store: new MemoryInvites(), limiter: new SlidingWindowLimiter(new MemoryWindowStore()) })

  it('are stored hashed, single use, and expire', async () => {
    const { store, limiter } = setup()
    const { code, record } = await createInvite(pepper, { cohort: 'mvp-1', params: SCRYPT_TEST }, T0)
    expect(code).toMatch(CODE_RE)
    expect(JSON.stringify(record)).not.toContain(code)
    await store.put(record)
    const ok = await redeemInvite({ code, deviceKey: 'd-aaaaaaaaaaaaaaaaaaaa', ip: '203.0.113.5' }, { store, limiter, pepper, nowMs: T0 })
    expect(ok).toEqual({ ok: true, cohort: 'mvp-1' })
    const again = await redeemInvite({ code, deviceKey: 'd-bbbbbbbbbbbbbbbbbbbb', ip: '203.0.113.6' }, { store, limiter, pepper, nowMs: T0 })
    expect(again).toMatchObject({ ok: false, reason: 'invalid', internal: 'used' })
    const late = await createInvite(pepper, { cohort: 'mvp-1', params: SCRYPT_TEST, ttlDays: 1 }, T0)
    await store.put(late.record)
    expect(await redeemInvite({ code: late.code, deviceKey: 'd-cccccccccccccccccccc', ip: '203.0.113.7' }, { store, limiter, pepper, nowMs: T0 + 2 * 86_400_000 })).toMatchObject({ reason: 'invalid', internal: 'expired' })
  })

  it('give one answer for unknown, used, expired and revoked (no oracle)', async () => {
    const { store, limiter } = setup()
    const revoked = await createInvite(pepper, { cohort: 'c', params: SCRYPT_TEST }, T0)
    await store.put({ ...revoked.record, revokedAtMs: T0 })
    const a = await redeemInvite({ code: revoked.code, deviceKey: 'd-aaaaaaaaaaaaaaaaaaaa', ip: '198.51.100.1' }, { store, limiter, pepper, nowMs: T0 })
    const b = await redeemInvite({ code: 'ZZZZZZZZ', deviceKey: 'd-aaaaaaaaaaaaaaaaaaab', ip: '198.51.100.2' }, { store, limiter, pepper, nowMs: T0 })
    expect(a.ok === false && a.reason).toBe('invalid')
    expect(b.ok === false && b.reason).toBe('invalid')
    expect(lookupOf(pepper, 'ZZZZZZZZ')).not.toBe(lookupOf(key('j'), 'ZZZZZZZZ'))
    expect(new Set(Array.from({ length: 50 }, newInviteCode)).size).toBe(50)
  })

  it('lock out a device after 5 attempts an hour, and everyone after 100 failures an hour', async () => {
    const { store, limiter } = setup()
    for (let i = 0; i < 5; i++) await redeemInvite({ code: 'AAAAAAAA', deviceKey: 'd-aaaaaaaaaaaaaaaaaaaa', ip: `192.0.2.${i}` }, { store, limiter, pepper, nowMs: T0 + i })
    const sixth = await redeemInvite({ code: 'AAAAAAAA', deviceKey: 'd-aaaaaaaaaaaaaaaaaaaa', ip: '192.0.2.99' }, { store, limiter, pepper, nowMs: T0 + 10 })
    expect(sixth).toMatchObject({ ok: false, reason: 'rate_limited' })

    const g = setup()
    const real = await createInvite(pepper, { cohort: 'c', params: SCRYPT_TEST }, T0)
    await g.store.put(real.record)
    for (let i = 0; i < 100; i++) {
      await redeemInvite({ code: 'BBBBBBBB', deviceKey: `d-device-${i}`, ip: `10.0.${Math.floor(i / 9)}.${i}` }, { store: g.store, limiter: g.limiter, pepper, nowMs: T0 + i })
    }
    // Even the right code is refused while the global failure budget is spent: it fails closed.
    const blocked = await redeemInvite({ code: real.code, deviceKey: 'd-zzzzzzzzzzzzzzzzzzzz', ip: '10.9.9.9' }, { store: g.store, limiter: g.limiter, pepper, nowMs: T0 + 200 })
    expect(blocked).toMatchObject({ ok: false, reason: 'rate_limited', internal: 'global_lockout' })
    const later = await redeemInvite({ code: real.code, deviceKey: 'd-zzzzzzzzzzzzzzzzzzzz', ip: '10.9.9.9' }, { store: g.store, limiter: g.limiter, pepper, nowMs: T0 + 3_700_000 })
    expect(later).toEqual({ ok: true, cohort: 'c' })
  })
})

describe('RBAC: deny by default', () => {
  it('lets a participant do only participant things', () => {
    expect(authorize(user(), 'chat:turn').allowed).toBe(true)
    for (const p of ['review:read', 'review:resolve', 'safety:read', 'costs:read', 'jobs:run'] as const) expect(authorize(user(), p).allowed).toBe(false)
  })

  it('never lets a participant token claim a staff role', () => {
    expect(authorize(user({ roles: ['user', 'admin', 'clinician_reviewer'] }), 'safety:read', true).allowed).toBe(false)
  })

  it('separates the reviewer from ops, and needs a second factor for both', () => {
    expect(authorize(staff(['clinician_reviewer']), 'safety:read', true).allowed).toBe(true)
    expect(authorize(staff(['clinician_reviewer']), 'costs:read', true).allowed).toBe(false)
    expect(authorize(staff(['admin']), 'safety:read', true).allowed).toBe(false)
    expect(authorize(staff(['admin']), 'costs:read', true).allowed).toBe(true)
    expect(authorize(staff(['admin']), 'costs:read', false)).toEqual({ allowed: false, reason: 'second_factor_required' })
    expect(authorize(staff(['admin']), 'chat:turn', true).allowed).toBe(false)
  })

  it('refuses anonymous callers, unknown roles and unknown permissions; only cron runs jobs', () => {
    for (const p of PERMISSIONS) if (p !== 'auth:public') expect(authorize(ANONYMOUS, p).allowed).toBe(false)
    expect(authorize(staff(['superuser' as never]), 'costs:read', true).allowed).toBe(false)
    expect(authorize(user(), 'delete:everything' as never).allowed).toBe(false)
    expect(authorize({ kind: 'cron', id: 'cron', roles: [], amr: [] }, 'jobs:run').allowed).toBe(true)
    expect(authorize(staff(['admin']), 'jobs:run', true).allowed).toBe(false)
  })

  it('checks object ownership (OWASP API1)', () => {
    expect(ownsResource(user(), 'usr_aaaaaaaaaaaa')).toBe(true)
    expect(ownsResource(user(), 'usr_bbbbbbbbbbbb')).toBe(false)
    expect(ownsResource(user(), null)).toBe(false)
    expect(ownsResource(staff(['admin']), 'usr_aaaaaaaaaaaa')).toBe(false)
  })
})

describe('admin gate', () => {
  it('needs a second factor in mfa mode, a network in allowlist mode, both in the strict mode', () => {
    const withTotp = staff(['admin'], ['sso', 'totp'])
    const tokenOnly = staff(['admin'], ['token'])
    const ctx = (mode: 'mfa' | 'allowlist' | 'mfa_and_allowlist', ip = '203.0.113.9') => ({ mode, ip, allowlist: ['203.0.113.0/24'] })
    expect(secondFactorOk(withTotp, ctx('mfa'))).toBe(true)
    expect(secondFactorOk(tokenOnly, ctx('mfa'))).toBe(false)
    expect(secondFactorOk(tokenOnly, ctx('allowlist'))).toBe(true)
    expect(secondFactorOk(tokenOnly, ctx('allowlist', '198.51.100.1'))).toBe(false)
    expect(secondFactorOk(withTotp, ctx('mfa_and_allowlist', '198.51.100.1'))).toBe(false)
    expect(secondFactorOk(withTotp, ctx('mfa_and_allowlist'))).toBe(true)
    expect(secondFactorOk(user({ amr: ['totp'] }), ctx('mfa'))).toBe(false)
  })

  it('matches CIDRs and exact addresses only', () => {
    expect(ipAllowed('10.1.2.3', ['10.0.0.0/8'])).toBe(true)
    expect(ipAllowed('11.1.2.3', ['10.0.0.0/8'])).toBe(false)
    expect(ipAllowed('2001:db8::1', ['2001:DB8::1'])).toBe(true)
    expect(ipAllowed(undefined, ['10.0.0.0/8'])).toBe(false)
    expect(ipAllowed('10.1.2.3', ['10.0.0.0/4'])).toBe(false)
  })
})
