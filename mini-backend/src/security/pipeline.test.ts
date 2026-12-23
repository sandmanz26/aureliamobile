import { describe, expect, it } from 'vitest'
import { ROUTES } from '../contracts/index.js'
import { MemoryRevocations, signAccess, type KeyRing } from '../auth/tokens.js'
import { MemoryWindowStore, SlidingWindowLimiter } from '../ratelimit/limiter.js'
import { guard, matchRoute, ROUTE_GUARDS, type PipelineContext, type RawRequest } from './pipeline.js'

const ring: KeyRing = { currentKid: 'k1', keys: { k1: Buffer.alloc(32, 'k') } }
const NOW = Date.parse('2026-12-23T10:00:00Z')
const ORIGIN = 'https://staging.example'
const ctx = (over: Partial<PipelineContext> = {}): PipelineContext => ({
  nowMs: NOW,
  ring,
  revocations: new MemoryRevocations(),
  limiter: new SlidingWindowLimiter(new MemoryWindowStore()),
  pepper: Buffer.alloc(32, 'p'),
  originAllowlist: [ORIGIN],
  corsAllowlist: [],
  adminGate: { mode: 'mfa', allowlist: [] },
  cronSecret: 'C'.repeat(40),
  ...over,
})
const userToken = (sub = 'usr_aaaaaaaaaaaa') => signAccess(ring, { sub, aud: 'user', roles: ['user'], amr: ['invite'], sid: 'sess_1' }, NOW).token
const staffToken = (roles: string[], amr: string[]) => signAccess(ring, { sub: 'staff_1', aud: 'staff', roles, amr, sid: 'sess_s' }, NOW).token
const turn = { text: 'rough night', clientTurnId: '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b', localTime: '22:15' }
const req = (over: Partial<RawRequest> = {}): RawRequest => ({
  method: 'POST',
  path: '/v1/chat/turns',
  headers: { 'content-type': 'application/json', authorization: `Bearer ${userToken()}`, origin: ORIGIN, 'sec-fetch-site': 'same-origin', 'x-forwarded-for': '203.0.113.7' },
  body: JSON.stringify(turn),
  ...over,
})

describe('the route table', () => {
  it('names every route in the contract with a permission and a body schema', () => {
    expect(Object.keys(ROUTE_GUARDS).sort()).toEqual([...ROUTES].sort())
    for (const r of ROUTES) {
      expect(ROUTE_GUARDS[r].permission, r).toBeTruthy()
      expect(ROUTE_GUARDS[r].body, r).toBeTruthy()
    }
    expect(Object.entries(ROUTE_GUARDS).filter(([, g]) => g.auth === 'none' || g.auth === 'refresh_cookie').map(([r]) => r)).toEqual(['POST /v1/auth/invite', 'POST /v1/auth/refresh'])
    expect(Object.entries(ROUTE_GUARDS).filter(([r]) => r.includes('/admin/')).every(([, g]) => g.auth === 'staff')).toBe(true)
  })

  it('matches templates and refuses unknown routes', () => {
    expect(matchRoute('POST', '/v1/chapters/chp_abcdefgh/complete')).toEqual({ route: 'POST /v1/chapters/{id}/complete', params: { id: 'chp_abcdefgh' } })
    expect(matchRoute('GET', '/v1/chapters/x/y/complete')).toBeNull()
    expect(matchRoute('TRACE', '/v1/me')).toBeNull()
  })
})

describe('the request pipeline', () => {
  it('lets a valid participant turn through with security headers and a request id', async () => {
    const g = await guard(req(), ctx())
    expect(g.ok).toBe(true)
    if (!g.ok) return
    expect(g.principal).toMatchObject({ kind: 'user', id: 'usr_aaaaaaaaaaaa' })
    expect(g.headers['X-Content-Type-Options']).toBe('nosniff')
    expect(g.headers['X-Request-Id']).toMatch(/^req_/)
    expect(g.headers['Access-Control-Allow-Origin']).toBeUndefined()
  })

  it.each([
    ['an unknown field', { body: JSON.stringify({ ...turn, email: 'a@b.c' }) }, 400],
    ['a prototype key', { body: `{"text":"x","clientTurnId":"${turn.clientTurnId}","localTime":"22:15","__proto__":{"admin":true}}` }, 400],
    ['a wrong content type', { headers: { ...req().headers, 'content-type': 'text/plain' } }, 415],
    ['an oversized body', { body: JSON.stringify({ ...turn, text: 'x'.repeat(17_000) }) }, 413],
    ['broken JSON', { body: '{"text":' }, 400],
    ['a cross-site request', { headers: { ...req().headers, 'sec-fetch-site': 'cross-site' } }, 403],
    ['a foreign origin', { headers: { ...req().headers, 'sec-fetch-site': undefined, origin: 'https://evil.example' } }, 403],
    ['no token', { headers: { ...req().headers, authorization: undefined } }, 401],
    ['a forged token', { headers: { ...req().headers, authorization: `Bearer ${userToken().slice(0, -4)}AAAA` } }, 401],
    ['a staff token on a participant route', { headers: { ...req().headers, authorization: `Bearer ${staffToken(['admin'], ['totp'])}` } }, 401],
    ['an unknown route', { path: '/v1/admin/everything' }, 404],
    ['a bad path id', { method: 'GET', path: '/v1/media/../../etc', body: undefined }, 404],
  ])('refuses %s', async (_l, over, status) => {
    const g = await guard(req(over as Partial<RawRequest>), ctx())
    expect(g.ok).toBe(false)
    if (g.ok) return
    expect(g.status).toBe(status)
    expect(JSON.stringify(g.body)).not.toMatch(/stack|Error:|at Object/)
    expect(g.body.requestId).toMatch(/^req_/)
  })

  it('normalises text before validation (fullwidth and zero-width characters)', async () => {
    const g = await guard(req({ body: JSON.stringify({ ...turn, text: 'ｒｏｕｇｈ\u200B night' }) }), ctx())
    expect(g.ok && (g.body as { text: string }).text).toBe('rough night')
  })

  it('staff routes need the staff audience, the role and a second factor', async () => {
    const get = (token: string) => req({ method: 'GET', path: '/v1/admin/safety-events', body: undefined, headers: { authorization: `Bearer ${token}`, origin: ORIGIN } })
    expect((await guard(get(staffToken(['clinician_reviewer'], ['sso', 'totp'])), ctx())).ok).toBe(true)
    expect(await guard(get(staffToken(['clinician_reviewer'], ['sso'])), ctx())).toMatchObject({ ok: false, status: 403 })
    expect(await guard(get(staffToken(['admin'], ['sso', 'totp'])), ctx())).toMatchObject({ ok: false, status: 403 })
    expect(await guard(get(userToken()), ctx())).toMatchObject({ ok: false, status: 401 })
    // Allowlist mode: a token-only staff principal from the office network passes, from elsewhere it does not.
    const office = ctx({ adminGate: { mode: 'allowlist', allowlist: ['198.51.100.0/24'] } })
    const fromOffice = { ...get(staffToken(['clinician_reviewer'], ['token'])), headers: { ...get('x').headers, authorization: `Bearer ${staffToken(['clinician_reviewer'], ['token'])}`, 'x-forwarded-for': '198.51.100.20' } }
    expect((await guard(fromOffice, office)).ok).toBe(true)
    expect((await guard({ ...fromOffice, headers: { ...fromOffice.headers, 'x-forwarded-for': '203.0.113.1' } }, office)).ok).toBe(false)
  })

  it('internal jobs need the cron secret, compared in constant time', async () => {
    const job = (auth?: string) => req({ path: '/v1/internal/jobs/retention', body: undefined, headers: { authorization: auth } })
    expect((await guard(job(`Bearer ${'C'.repeat(40)}`), ctx())).ok).toBe(true)
    expect(await guard(job(`Bearer ${'C'.repeat(39)}D`), ctx())).toMatchObject({ ok: false, status: 401 })
    expect(await guard(job(`Bearer ${userToken()}`), ctx())).toMatchObject({ ok: false, status: 401 })
    expect(await guard(job(`Bearer ${'C'.repeat(40)}`), ctx({ cronSecret: undefined }))).toMatchObject({ ok: false, status: 401 })
    expect(await guard(req({ path: '/v1/internal/jobs/drop-tables', body: undefined, headers: { authorization: `Bearer ${'C'.repeat(40)}` } }), ctx())).toMatchObject({ ok: false, status: 400 })
  })

  it('rate-limits a person at 20 turns a minute, with RateLimit headers', async () => {
    const c = ctx()
    for (let i = 0; i < 20; i++) expect((await guard(req(), c)).ok).toBe(true)
    const g = await guard(req(), c)
    expect(g).toMatchObject({ ok: false, status: 429 })
    if (g.ok) return
    expect(g.headers['Retry-After']).toBeTruthy()
    expect(g.body.resetAt).toMatch(/Z$/)
    // Another person is not affected.
    expect((await guard(req({ headers: { ...req().headers, authorization: `Bearer ${userToken('usr_bbbbbbbbbbbb')}`, 'x-forwarded-for': '203.0.113.8' } }), c)).ok).toBe(true)
  })
})
