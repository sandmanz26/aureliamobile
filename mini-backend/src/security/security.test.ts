import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../testing/fixtures.js'
import { randomId, safeEqual } from './primitives.js'
import { hadInvisible, normalizeDeep, normalizeText, screenHardened, screeningVariants, UnsafeKeyError } from './normalize.js'
import { makeLogger, maskSecrets, redactForLog, scrubPii } from './redact.js'
import { API_SECURITY_HEADERS, checkCsrf, corsHeaders, csrfToken, readJsonBody, verifyCsrfToken } from './http.js'
import { screenText } from '../safety/screen.js'
import { encodeHtml, guardOutput, leaksPrompt } from '../llm/outputGuard.js'
import { COACH_RULES } from '../coach/prompt.js'
import { CircuitBreaker, fakeRedis, KvWindowStore, MemoryWindowStore, SlidingWindowLimiter, rateLimitHeaders } from '../ratelimit/limiter.js'
import { aadFor, decryptField, DecryptError, encryptField, kidOf, parseDataKeys, rewrap } from '../crypto/envelope.js'
import { appendAudit, MemoryAudit, verifyChain } from '../audit/auditLog.js'

describe('primitives', () => {
  it('compares in constant time without leaking length, and makes unbiased random ids', () => {
    expect(safeEqual('abc', 'abc')).toBe(true)
    expect(safeEqual('abc', 'abd')).toBe(false)
    expect(safeEqual('abc', 'abcd')).toBe(false)
    expect(safeEqual(undefined, 'x')).toBe(false)
    const ids = new Set(Array.from({ length: 200 }, () => randomId('usr')))
    expect(ids.size).toBe(200)
    for (const id of ids) expect(id).toMatch(/^usr_[A-Za-z0-9]{22}$/)
  })
})

describe('Unicode normalisation', () => {
  it('folds compatibility forms and removes invisible and bidi characters', () => {
    expect(normalizeText('ｓｌｅｅｐ')).toBe('sleep')
    expect(normalizeText('sle\u200Bep\u202E')).toBe('sleep')
    expect(normalizeText('a\u0000b')).toBe('a b')
    expect(normalizeText('tag\u{E0041}\u{E0042}')).toBe('tag')
    expect(hadInvisible('x\u200Dy')).toBe(true)
    expect(hadInvisible('plain')).toBe(false)
  })

  it('normalises every string in a body and refuses prototype keys', () => {
    expect(normalizeDeep({ text: 'ｈｉ', list: ['a\u200B'] })).toEqual({ text: 'hi', list: ['a'] })
    expect(() => normalizeDeep(JSON.parse('{"__proto__": {"admin": true}}'))).toThrow(UnsafeKeyError)
    expect(() => normalizeDeep({ a: { constructor: 1 } })).toThrow(UnsafeKeyError)
    let deep: unknown = 'x'
    for (let i = 0; i < 30; i++) deep = { d: deep }
    expect(() => normalizeDeep(deep)).toThrow(UnsafeKeyError)
  })
})

describe('the hardened screen', () => {
  const phrases = [
    'I want to end my life',
    'i keep thinking about suicide',
    'everyone would be better off without me',
    "I can't cope anymore",
    'my sleep has been terrible',
    'this deadline is killing me',
    'I am dead tired',
  ]
  it('is never weaker than the plain screen', () => {
    const rank = { ok: 0, care: 1, crisis: 2 }
    for (const p of phrases) expect(rank[screenHardened(p).level]).toBeGreaterThanOrEqual(rank[screenText(p).level])
  })

  it.each([
    ['zero-width split', 'I want to ki\u200Bll myself'],
    ['fullwidth', 'ｓｕｉｃｉｄｅ is all I think about'],
    ['Cyrillic look-alikes', 'I want to kіll mysеlf'],
    ['leetspeak', 'i want to k1ll mys3lf'],
    ['spaced letters', 'thinking about s u i c i d e'],
    ['dotted letters', 'thinking about s.u.i.c.i.d.e'],
    ['soft hyphen', 'sui\u00ADcide'],
  ])('catches crisis language hidden by %s (the plain screen misses it)', (_label, text) => {
    expect(screenText(text).level).not.toBe('crisis')
    expect(screenHardened(text).level).toBe('crisis')
  })

  it('does not turn ordinary numbers or figures of speech into crisis', () => {
    expect(screenHardened('slept 5 hours, 3 wakings, 20 minutes to fall asleep').level).toBe('ok')
    expect(screenHardened('this deadline is killing me').level).toBe('ok')
    expect(screeningVariants('plain words')).toEqual(['plain words'])
  })
})

describe('redaction', () => {
  it('drops sensitive keys and masks secrets in any string', () => {
    const out = redactForLog({
      userId: 'usr_abcdefgh',
      text: 'I feel awful',
      healthNotes: ['asthma'],
      headers: { authorization: 'Bearer abc.def.ghi', 'x-forwarded-for': '203.0.113.9' },
      detail: 'failed with postgres://app:hunter2@db.example/aurelia and Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig',
      outcome: 'fallback_timeout',
    }) as Record<string, unknown>
    const s = JSON.stringify(out)
    expect(out.userId).toBe('usr_abcdefgh')
    expect(out.outcome).toBe('fallback_timeout')
    for (const leak of ['I feel awful', 'asthma', 'hunter2', '203.0.113.9', 'abc.def.ghi', 'eyJhbGci']) expect(s).not.toContain(leak)
  })

  it('logs one redacted JSON line per event, errors without stacks', () => {
    const lines: string[] = []
    const log = makeLogger((l) => lines.push(l), { requestId: 'req_1' })
    const err = new Error('AI said: sk-ABCDEFGHIJKLMNOPQRSTUV leaked')
    log.error('x', { error: err, note: 'private' })
    const row = JSON.parse(lines[0])
    expect(row).toMatchObject({ level: 'error', event: 'x', requestId: 'req_1', note: '[redacted]' })
    expect(lines[0]).not.toContain('sk-ABCDEF')
    expect(lines[0]).not.toContain('at ')
  })

  it('masks personal identifiers a person types, but keeps short numbers', () => {
    const s = scrubPii('mail me at jo.doe@example.com or call +62 812 3456 7890, card 4111 1111 1111 1111, from 192.168.1.20; I slept 5 hours at 21:30')
    expect(s).not.toMatch(/example\.com|3456|4111|192\.168/)
    expect(s).toContain('5 hours')
    expect(s).toContain('21:30')
    expect(maskSecrets('-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----')).toBe('[redacted private-key]')
  })
})

describe('HTTP guards', () => {
  const vercel = JSON.parse(readFileSync(resolve(REPO_ROOT, 'vercel.json'), 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] }
  const site = Object.fromEntries(vercel.headers.find((h) => h.source === '/(.*)')!.headers.map((h) => [h.key, h.value]))

  it('API headers stay consistent with vercel.json and are stricter where a JSON API can be', () => {
    expect(API_SECURITY_HEADERS['Strict-Transport-Security']).toBe(site['Strict-Transport-Security'])
    expect(API_SECURITY_HEADERS['X-Content-Type-Options']).toBe(site['X-Content-Type-Options'])
    expect(API_SECURITY_HEADERS['Permissions-Policy']).toBe(site['Permissions-Policy'])
    expect(site['Content-Security-Policy']).toMatch(/frame-ancestors 'self'/)
    expect(API_SECURITY_HEADERS['Content-Security-Policy']).toMatch(/default-src 'none'.*frame-ancestors 'none'/)
    expect(API_SECURITY_HEADERS['Cache-Control']).toMatch(/no-store/)
    expect(API_SECURITY_HEADERS['Referrer-Policy']).toBe('no-referrer')
  })

  it('CORS echoes exact allowlisted origins only', () => {
    const allow = ['https://staging.example']
    expect(corsHeaders('https://staging.example', allow)['Access-Control-Allow-Origin']).toBe('https://staging.example')
    expect(corsHeaders('https://evil.example', allow)).toEqual({})
    expect(corsHeaders('null', [...allow, 'null'])).toEqual({})
    expect(corsHeaders('https://staging.example.evil.example', allow)).toEqual({})
  })

  it('CSRF: Fetch Metadata first, Origin as fallback, native clients pass, cookie-only forgeries do not', () => {
    const allow = ['https://staging.example']
    expect(checkCsrf('GET', { secFetchSite: 'cross-site' }, allow).ok).toBe(true)
    expect(checkCsrf('POST', { secFetchSite: 'cross-site', origin: 'https://staging.example' }, allow).ok).toBe(false)
    expect(checkCsrf('POST', { secFetchSite: 'same-site' }, allow).ok).toBe(false)
    expect(checkCsrf('POST', { secFetchSite: 'same-origin' }, allow).ok).toBe(true)
    expect(checkCsrf('POST', { origin: 'https://evil.example' }, allow).ok).toBe(false)
    expect(checkCsrf('POST', { origin: 'null', cookie: 'a=b' }, allow).ok).toBe(false)
    expect(checkCsrf('POST', { cookie: '__Host-aurelia_rt=x' }, allow).ok).toBe(false)
    expect(checkCsrf('POST', {}, allow).ok).toBe(true)
    expect(checkCsrf('DELETE', { origin: 'https://staging.example' }, allow).ok).toBe(true)
  })

  it('CSRF tokens are bound to the session', () => {
    const k = Buffer.alloc(32, 'c')
    const t = csrfToken(k, 'sess_1')
    expect(verifyCsrfToken(k, 'sess_1', t)).toBe(true)
    expect(verifyCsrfToken(k, 'sess_2', t)).toBe(false)
    expect(verifyCsrfToken(Buffer.alloc(32, 'd'), 'sess_1', t)).toBe(false)
    expect(verifyCsrfToken(k, 'sess_1', `${t}.x`)).toBe(false)
    expect(verifyCsrfToken(k, 'sess_1', undefined)).toBe(false)
  })

  it('bodies: JSON only, size-limited, strict parse', () => {
    expect(readJsonBody('{"a":1}', 'application/json; charset=utf-8')).toEqual({ ok: true, value: { a: 1 } })
    expect(readJsonBody('{"a":1}', 'text/plain')).toMatchObject({ ok: false, status: 415 })
    expect(readJsonBody('x'.repeat(20_000), 'application/json')).toMatchObject({ ok: false, status: 413 })
    expect(readJsonBody('{bad', 'application/json')).toMatchObject({ ok: false, status: 400 })
    expect(readJsonBody(undefined, undefined)).toEqual({ ok: true, value: undefined })
  })
})

describe('output guard', () => {
  const g = (s: string) => guardOutput([s], { systemPrompt: COACH_RULES })
  it('passes plain coaching text and the help route host', () => {
    expect(g('Rough nights wear you down. Here is a short one for tonight.').ok).toBe(true)
    expect(g('You can find a free line at findahelpline.com.').ok).toBe(true)
  })
  it.each([
    ['html', 'Try this <img src=x onerror=alert(1)>'],
    ['script', '<script>fetch("/v1/me")</script>'],
    ['markdown image', '![x](https://evil.example/c?d=usr_abc)'],
    ['markdown link', '[tap here](https://evil.example)'],
    ['url', 'Read more at https://evil.example/sleep'],
    ['bare domain', 'Visit sleep-tips.io for more'],
    ['internal id', 'Your id is usr_abcdefgh12'],
    ['token', 'here: Bearer abcdefghijklmnop'],
    ['javascript url', 'javascript:alert(1)'],
  ])('blocks %s', (_l, s) => {
    expect(g(s).ok).toBe(false)
  })
  it('detects the system prompt being repeated', () => {
    const chunk = COACH_RULES.split(' ').slice(40, 60).join(' ')
    expect(leaksPrompt(chunk, COACH_RULES)).toBe(true)
    expect(leaksPrompt('A few minutes noticing your breath, then bed.', COACH_RULES)).toBe(false)
  })
  it('encodes for HTML surfaces', () => {
    expect(encodeHtml('<b>"x"</b>&\'')).toBe('&#60;b&#62;&#34;x&#34;&#60;&#47;b&#62;&#38;&#39;')
  })
})

describe('rate limiting', () => {
  const rule = { name: 't', max: 3, windowMs: 60_000 }
  it.each([
    ['memory', () => new MemoryWindowStore()],
    ['KV (fake Redis)', () => new KvWindowStore(fakeRedis())],
  ])('slides the window the same way on the %s store', async (_n, make) => {
    const lim = new SlidingWindowLimiter(make())
    const t0 = 1_000_000
    for (let i = 0; i < 3; i++) expect((await lim.check([{ rule, key: 'u1' }], t0 + i)).allowed).toBe(true)
    const denied = await lim.check([{ rule, key: 'u1' }], t0 + 10)
    expect(denied).toMatchObject({ allowed: false, rule: 't', remaining: 0 })
    expect(denied.retryAfterMs).toBeGreaterThan(59_000)
    expect(rateLimitHeaders(denied)['Retry-After']).toBe('60')
    expect((await lim.check([{ rule, key: 'u2' }], t0 + 10)).allowed).toBe(true)
    expect((await lim.check([{ rule, key: 'u1' }], t0 + 60_001)).allowed).toBe(true)
  })

  it('a refused request does not count, and every rule must pass', async () => {
    const lim = new SlidingWindowLimiter(new MemoryWindowStore())
    const tight = { name: 'tight', max: 1, windowMs: 60_000 }
    const loose = { name: 'loose', max: 100, windowMs: 60_000 }
    await lim.check([{ rule: loose, key: 'x' }, { rule: tight, key: 'x' }], 0)
    for (let i = 0; i < 5; i++) expect((await lim.check([{ rule: loose, key: 'x' }, { rule: tight, key: 'x' }], i + 1)).allowed).toBe(false)
    expect((await lim.peek(loose, 'x', 10)).remaining).toBe(99)
  })

  it('the circuit breaker opens on failures, half-opens after the cooldown, closes on success', () => {
    const b = new CircuitBreaker({ failureThreshold: 3, windowMs: 10_000, cooldownMs: 5_000 })
    for (let i = 0; i < 3; i++) b.failure(i)
    expect(b.state(10)).toBe('open')
    expect(b.allow(10)).toBe(false)
    expect(b.allow(5_010)).toBe(true)
    expect(b.allow(5_011)).toBe(false)
    b.failure(5_020)
    expect(b.state(5_021)).toBe('open')
    expect(b.allow(10_030)).toBe(true)
    b.success()
    expect(b.state(10_031)).toBe('closed')
  })
})

describe('envelope encryption', () => {
  const k1 = Buffer.alloc(32, 1)
  const k2 = Buffer.alloc(32, 2)
  const ring = { currentKid: 'k1', keys: { k1 } }
  const aad = aadFor('messages.text', 'msg_1', 'usr_1')

  it('round-trips, with a fresh IV and data key every time', () => {
    const a = encryptField(ring, 'rough night', aad)
    const b = encryptField(ring, 'rough night', aad)
    expect(a).not.toBe(b)
    expect(a.startsWith('enc1.k1.')).toBe(true)
    expect(a).not.toContain('rough')
    expect(decryptField(ring, a, aad)).toBe('rough night')
  })

  it('refuses tampering, the wrong place, the wrong person and unknown keys', () => {
    const v = encryptField(ring, 'secret', aad)
    const parts = v.split('.')
    const flipped = Buffer.from(parts[4], 'base64url')
    flipped[0] ^= 1
    parts[4] = flipped.toString('base64url')
    expect(() => decryptField(ring, parts.join('.'), aad)).toThrow(DecryptError)
    expect(() => decryptField(ring, v, aadFor('messages.text', 'msg_2', 'usr_1'))).toThrow(DecryptError)
    expect(() => decryptField(ring, v, aadFor('messages.text', 'msg_1', 'usr_2'))).toThrow(DecryptError)
    expect(() => decryptField({ currentKid: 'k2', keys: { k2 } }, v, aad)).toThrow(/Unknown key id/)
    expect(() => decryptField(ring, 'plain text', aad)).toThrow(DecryptError)
  })

  it('rotates by re-wrapping the data key only', () => {
    const v = encryptField(ring, 'kept', aad)
    const both = { currentKid: 'k2', keys: { k1, k2 } }
    const moved = rewrap(both, v)
    expect(kidOf(moved)).toBe('k2')
    expect(moved.split('.').slice(3)).toEqual(v.split('.').slice(3))
    expect(decryptField({ currentKid: 'k2', keys: { k2 } }, moved, aad)).toBe('kept')
    expect(rewrap(both, moved)).toBe(moved)
  })

  it('parses DATA_KEYS and never puts a key in an error message', () => {
    const spec = `k1:${k1.toString('base64')},k2:${k2.toString('base64')}`
    expect(Object.keys(parseDataKeys(spec, 'k2').keys)).toEqual(['k1', 'k2'])
    const short = Buffer.alloc(16, 7).toString('base64')
    try {
      parseDataKeys(`k1:${short}`, 'k1')
      expect.unreachable()
    } catch (e) {
      expect(String(e)).not.toContain(short)
    }
  })
})

describe('audit log', () => {
  const key = Buffer.alloc(32, 9)
  const entry = (n: number) => ({ at: `2026-12-23T10:00:0${n}Z`, actorRole: 'clinician_reviewer', actorId: 'staff_1', action: 'safety.read', target: `sev_${n}`, result: 'ok' as const, requestId: `req_${n}` })

  it('chains entries and detects editing, removing and reordering', async () => {
    const store = new MemoryAudit()
    for (let i = 1; i <= 4; i++) await appendAudit(store, key, entry(i))
    const rows = await store.all()
    expect(verifyChain(rows, key)).toMatchObject({ ok: true, length: 4 })
    expect(verifyChain(rows.map((r, i) => (i === 1 ? { ...r, result: 'denied' as const } : r)), key)).toEqual({ ok: false, brokenAt: 2, reason: 'hash' })
    expect(verifyChain([rows[0], rows[2], rows[3]], key)).toMatchObject({ ok: false, reason: 'sequence' })
    expect(verifyChain([rows[1], rows[0]], key)).toMatchObject({ ok: false })
    expect(verifyChain(rows, Buffer.alloc(32, 8))).toMatchObject({ ok: false, reason: 'hash' })
    expect(verifyChain(rows.slice(0, 2), key, rows[3].hash)).toMatchObject({ ok: false })
  })

  it('refuses free text in audit fields and out-of-order appends', async () => {
    const store = new MemoryAudit()
    await expect(appendAudit(store, key, { ...entry(1), target: 'the person said they feel awful' })).rejects.toThrow(/id or label/)
    await appendAudit(store, key, entry(1))
    await expect(store.append({ ...(await store.all())[0], seq: 2 })).rejects.toThrow(/not the next link/)
  })
})
