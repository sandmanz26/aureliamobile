import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Req, Res } from './kv.js'
import { NOTE_MAX, participantPost, screenNote, storedEvent, tokenMatches } from './pilot.js'

/**
 * /api/pilot (U317, J424). KV is an in-memory Redis behind a mocked fetch, so the endpoint runs as it would on
 * Vercel: the codes hash, the participants set, one list per participant, the rate counters.
 */

const TOKEN = 'test-token-0123456789abcdefXYZ'

class FakeRedis {
  strings = new Map<string, string>()
  hashes = new Map<string, Map<string, string>>()
  sets = new Map<string, Set<string>>()
  lists = new Map<string, string[]>()
  commands: unknown[][] = []
  run(c: (string | number)[]): unknown {
    this.commands.push(c)
    const [op, key, ...a] = c as [string, string, ...(string | number)[]]
    const h = () => this.hashes.get(key) ?? this.hashes.set(key, new Map()).get(key)!
    const s = () => this.sets.get(key) ?? this.sets.set(key, new Set()).get(key)!
    const l = () => this.lists.get(key) ?? this.lists.set(key, []).get(key)!
    switch (op) {
      case 'GET': return this.strings.get(key) ?? null
      case 'INCR': { const n = Number(this.strings.get(key) ?? 0) + 1; this.strings.set(key, String(n)); return n }
      case 'EXPIRE': return 1
      case 'HGETALL': return [...h()].flat()
      case 'HGET': return h().get(String(a[0])) ?? null
      case 'HSET': h().set(String(a[0]), String(a[1])); return 1
      case 'HSETNX': if (h().has(String(a[0]))) return 0; h().set(String(a[0]), String(a[1])); return 1
      case 'HLEN': return h().size
      case 'SADD': { const had = s().has(String(a[0])); s().add(String(a[0])); return had ? 0 : 1 }
      case 'SREM': return s().delete(String(a[0])) ? 1 : 0
      case 'SISMEMBER': return s().has(String(a[0])) ? 1 : 0
      case 'SMEMBERS': return [...s()]
      case 'RPUSH': l().push(String(a[0])); return l().length
      case 'LRANGE': return [...l()]
      case 'LLEN': return l().length
      case 'DEL': { const had = this.lists.delete(key) || this.strings.delete(key); return had ? 1 : 0 }
      default: throw new Error(`fake redis: ${op}`)
    }
  }
}

let kv: FakeRedis
beforeEach(() => {
  kv = new FakeRedis()
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => new Response(JSON.stringify({ result: kv.run(JSON.parse(String(init.body))) }))))
})

function mockRes() {
  const out = { code: 0, body: undefined as unknown as Record<string, unknown>, headers: {} as Record<string, string> }
  const api: Res = { status: (c) => ((out.code = c), api), json: (b) => void (out.body = b as Record<string, unknown>), setHeader: (k, v) => void (out.headers[k] = v) }
  return { out, api }
}

async function load({ kvOn = true, token = TOKEN, env = 'preview', ref = 'web_app' } = {}) {
  vi.resetModules()
  vi.stubEnv('KV_REST_API_URL', kvOn ? 'https://kv.example' : '')
  vi.stubEnv('KV_REST_API_TOKEN', kvOn ? 'kv' : '')
  vi.stubEnv('PILOT_ADMIN_TOKEN', token)
  vi.stubEnv('VERCEL_ENV', env)
  vi.stubEnv('VERCEL_GIT_COMMIT_REF', ref)
  const handler = (await import('../pilot.ts')).default as (req: Req, res: Res) => Promise<void>
  return async (req: Req) => {
    const { out, api } = mockRes()
    await handler(req, api)
    return out
  }
}

const PID = 'p-abcdefghijklmnopqrst'
const adminHeaders = { 'x-pilot-admin-token': TOKEN }
const now = Date.now()

async function withCode(call: Awaited<ReturnType<typeof load>>) {
  const made = await call({ method: 'POST', headers: adminHeaders, body: { admin: 'create-code', label: 'Team 1' } })
  expect(made.code).toBe(200)
  return (made.body.code as { code: string }).code
}

describe('/api/pilot', () => {
  it('reports configured:false without KV, without a token, with a short token, and on production', async () => {
    for (const opts of [{ kvOn: false }, { token: '' }, { token: 'short' }, { env: 'production', ref: 'web_prod' }]) {
      const call = await load(opts)
      const r = await call({ method: 'GET' })
      expect(r.code).toBe(200)
      expect(r.body).toMatchObject({ configured: false, stored: false })
      expect(r.headers['Cache-Control']).toContain('no-store')
      const post = await call({ method: 'POST', body: { code: 'ABCDEFGH', pid: PID, event: { type: 'consent', at: now, v: 1 } } })
      expect(post.body).toMatchObject({ configured: false, stored: false })
    }
    expect(kv.commands).toEqual([])
  })

  it('never answers a read without the admin token, and throttles wrong tokens', async () => {
    const call = await load()
    expect((await call({ method: 'GET' })).code).toBe(401)
    expect((await call({ method: 'GET', headers: { 'x-pilot-admin-token': 'wrong' } })).code).toBe(401)
    expect((await call({ method: 'POST', body: { admin: 'create-code' } })).code).toBe(401)
    let last = 0
    for (let i = 0; i < 25; i++) last = (await call({ method: 'GET', headers: { 'x-pilot-admin-token': `nope${i}` } })).code
    expect(last).toBe(429)
  })

  it('scopes every key per deployment', async () => {
    const call = await load()
    await withCode(call)
    expect(kv.commands.every((c) => String(c[1]).startsWith('aurelia:pilot:web_app:'))).toBe(true)
  })

  it('takes consent, a chapter and a check-in on a valid code; the admin reads them back', async () => {
    const call = await load()
    const code = await withCode(call)
    expect((await call({ method: 'POST', body: { code, pid: PID, event: { type: 'consent', at: now, v: 1 } } })).body).toMatchObject({ stored: true })
    expect((await call({ method: 'POST', body: { code, pid: PID, event: { type: 'chapter', at: now, ch: 1, flip: 'sleep', lead: 'Respiratory Awareness', minutes: 10, listened: 540 } } })).code).toBe(200)
    expect((await call({ method: 'POST', body: { code, pid: PID, event: { type: 'checkin', at: now, ch: 1, format: 'face', before: 4, after: 8, note: 'calmer than I thought' } } })).code).toBe(200)
    const read = await call({ method: 'GET', headers: adminHeaders })
    expect(read.code).toBe(200)
    const people = read.body.participants as { pid: string; events: Record<string, unknown>[] }[]
    expect(people).toHaveLength(1)
    expect(people[0].pid).toBe(PID)
    expect(people[0].events.map((e) => e.type)).toEqual(['consent', 'chapter', 'checkin'])
    expect(people[0].events[2]).toMatchObject({ note: 'calmer than I thought', code })
    expect(JSON.stringify(read.body)).not.toMatch(/@|name|email/i)
  })

  it('refuses an unknown or revoked code, events before consent, and a note over the cap', async () => {
    const call = await load()
    expect((await call({ method: 'POST', body: { code: 'ABCDEFGH', pid: PID, event: { type: 'consent', at: now, v: 1 } } })).code).toBe(403)
    const code = await withCode(call)
    expect((await call({ method: 'POST', body: { code, pid: PID, event: { type: 'chapter', at: now, ch: 1, flip: 'sleep', lead: 'x', minutes: 10, listened: 1 } } })).body).toMatchObject({ error: 'Consent first' })
    await call({ method: 'POST', body: { code, pid: PID, event: { type: 'consent', at: now, v: 1 } } })
    const long = await call({ method: 'POST', body: { code, pid: PID, event: { type: 'checkin', at: now, ch: 1, format: 'number', before: 3, after: 5, note: 'x'.repeat(NOTE_MAX + 1) } } })
    expect(long.code).toBe(400)
    const extra = await call({ method: 'POST', body: { code, pid: PID, email: 'a@b.c', event: { type: 'consent', at: now, v: 1 } } })
    expect(extra.code).toBe(400)
    expect((await call({ method: 'POST', headers: adminHeaders, body: { admin: 'revoke-code', code } })).code).toBe(200)
    expect((await call({ method: 'POST', body: { code, pid: PID, event: { type: 'consent', at: now, v: 1 } } })).code).toBe(403)
  })

  it('stores only the flag when a note carries a safety word, even from a client that did not screen it', async () => {
    const call = await load()
    const code = await withCode(call)
    await call({ method: 'POST', body: { code, pid: PID, event: { type: 'consent', at: now, v: 1 } } })
    const r = await call({ method: 'POST', body: { code, pid: PID, event: { type: 'checkin', at: now, ch: 1, format: 'word', before: 2, after: 2, note: 'honestly I want to die' } } })
    expect(r.body).toMatchObject({ stored: true, safety: 'crisis' })
    const stored = [...kv.lists.values()].flat().join('\n')
    expect(stored).not.toMatch(/die/)
    expect(stored).toMatch(/"safety":"crisis"/)
  })

  it('rate-limits a participant', async () => {
    const call = await load()
    const code = await withCode(call)
    await call({ method: 'POST', body: { code, pid: PID, event: { type: 'consent', at: now, v: 1 } } })
    let last = 0
    for (let i = 0; i < 65; i++) last = (await call({ method: 'POST', body: { code, pid: PID, event: { type: 'checkin', at: now, ch: 1, format: 'number', before: 3, after: 4 } } })).code
    expect(last).toBe(429)
  })

  it('deletes a participant’s data, and later events need consent again', async () => {
    const call = await load()
    const code = await withCode(call)
    await call({ method: 'POST', body: { code, pid: PID, event: { type: 'consent', at: now, v: 1 } } })
    expect((await call({ method: 'DELETE', body: { pid: PID } })).body).toMatchObject({ deleted: true })
    const read = await call({ method: 'GET', headers: adminHeaders })
    expect(read.body).toMatchObject({ participants: [], deleted: 1 })
    expect([...kv.lists.keys()]).toEqual([])
    expect((await call({ method: 'DELETE', query: { pid: 'nope' } })).code).toBe(400)
    expect((await call({ method: 'POST', body: { code, pid: PID, event: { type: 'checkin', at: now, ch: 1, format: 'number', before: 3, after: 4 } } })).code).toBe(403)
  })

  it('answers 405 to other methods and 400 to a malformed body', async () => {
    const call = await load()
    expect((await call({ method: 'PUT' })).code).toBe(405)
    expect((await call({ method: 'POST', body: '{bad' })).code).toBe(400)
  })
})

describe('pilot rules', () => {
  it('compares tokens only when one of the minimum length is configured', () => {
    expect(tokenMatches(TOKEN, TOKEN)).toBe(true)
    expect(tokenMatches('x', TOKEN)).toBe(false)
    expect(tokenMatches(undefined, TOKEN)).toBe(false)
    expect(tokenMatches('short', 'short')).toBe(false)
  })

  it('keeps a plain note and drops a flagged one', () => {
    expect(storedEvent({ type: 'checkin', at: 1, ch: 1, format: 'face', before: 4, after: 6, note: ' slept ok ' })).toMatchObject({ note: 'slept ok' })
    const flagged = storedEvent({ type: 'checkin', at: 1, ch: 1, format: 'face', before: 4, after: 6, safety: 'care' })
    expect(flagged).toMatchObject({ safety: 'care' })
    expect(flagged).not.toHaveProperty('note')
    expect(screenNote('dead tired after work')).toBeNull()
  })

  it('screens notes the same way as the app’s safety screen (screenBriefV11)', async () => {
    const client = (await import('../../src/admin/data/safetyScreen' + '.ts')) as { screenBriefV11: (t: string) => { level: string } }
    const probes = [
      'I want to die', 'everyone would be better off without me', 'I keep hurting myself', 'thinking of ending it all',
      'I feel hopeless', "can't get out of bed", 'dead tired', 'killing it at work today', 'slept better', 'I want to disappear forever',
      'he hits me', 'hearing voices again', 'drinking to sleep', 'better off dead', 'had a long day', 'I am a burden',
    ]
    for (const p of probes) {
      const level = client.screenBriefV11(p).level
      expect(screenNote(p) ?? 'ok', p).toBe(level)
    }
  })

  it('accepts and refuses the same events as the client shape', async () => {
    const client = (await import('../../src/pilot/shape' + '.ts')) as { pilotEvent: { safeParse: (x: unknown) => { success: boolean } } }
    const events: unknown[] = [
      { type: 'consent', at: now, v: 1 },
      { type: 'consent', at: now, v: 2 },
      { type: 'chapter', at: now, ch: 3, flip: 'stress', lead: 'Breathing techniques', minutes: 10, listened: 600 },
      { type: 'chapter', at: now, ch: 0, flip: 'stress', lead: 'x', minutes: 10, listened: 600 },
      { type: 'checkin', at: now, ch: 3, format: 'number', before: 3, after: 7 },
      { type: 'checkin', at: now, ch: 3, format: 'emoji', before: 3, after: 7 },
      { type: 'checkin', at: now, ch: 3, format: 'face', before: 3, after: 11 },
      { type: 'checkin', at: now, ch: 3, format: 'face', before: 4, after: 6, note: 'x'.repeat(NOTE_MAX) },
      { type: 'checkin', at: now, ch: 3, format: 'face', before: 4, after: 6, name: 'someone' },
    ]
    for (const e of events) {
      const server = participantPost.safeParse({ code: 'ABCDEFGH', pid: PID, event: e }).success
      expect(server, JSON.stringify(e)).toBe(client.pilotEvent.safeParse(e).success)
    }
  })
})
