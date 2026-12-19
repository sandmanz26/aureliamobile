import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FACES, FORMATS, READING, WORDS, bandOf, formatAt, normaliseCode, pilotEvent, valueOf } from './shape'
import { OUTBOX_KEY, PILOT_KEY, flushOutbox, join, leavePilot, newPid, nextFormat, readPilot, recordChapter, recordCheckin } from './store'

/** The real check-in pilot on the device (U317, J424): the simulator's check-in, the id, the outbox, joining and leaving. */

describe('pilot check-in shape', () => {
  it('asks and records exactly as the simulator does (voices3.mjs)', async () => {
    const docs = resolve(__dirname, '../../docs/simulation/board/series-b/iteration3/voices3.mjs')
    const v3 = (await import(/* @vite-ignore */ pathToFileURL(docs).href)) as { FORMATS: string[]; FACES: string[]; WORDS: string[]; READING: number[]; bandOf: (v: number) => number }
    expect(FORMATS).toEqual(v3.FORMATS)
    expect([...FACES]).toEqual(v3.FACES)
    expect([...WORDS]).toEqual(v3.WORDS)
    expect([...READING]).toEqual(v3.READING)
    for (let v = 0; v <= 10; v++) expect(bandOf(v)).toBe(v3.bandOf(v))
  })

  it('rotates face, word, face, word, number and records a band as its top', () => {
    expect([0, 1, 2, 3, 4, 5].map(formatAt)).toEqual(['face', 'word', 'face', 'word', 'number', 'face'])
    expect(valueOf('face', 0)).toBe(2)
    expect(valueOf('word', 4)).toBe(10)
    expect(valueOf('number', 7)).toBe(7)
  })

  it('reads an invite code however it is typed, and refuses look-alikes', () => {
    expect(normaliseCode('abcd efgh')).toBe('ABCDEFGH')
    expect(normaliseCode('ABCD-2345')).toBe('ABCD2345')
    expect(normaliseCode('ABCDEFG0')).toBeNull()
    expect(normaliseCode('short')).toBeNull()
    expect(normaliseCode(null)).toBeNull()
  })

  it('has no field for a name, email, contact or location', () => {
    const keys = pilotEvent.options.flatMap((o) => Object.keys(o.shape))
    expect([...new Set(keys)].sort()).toEqual(['after', 'at', 'before', 'ch', 'flip', 'format', 'lead', 'listened', 'minutes', 'note', 'safety', 'type', 'v'])
  })
})

describe('pilot store', () => {
  const sent: { method: string; body: Record<string, unknown> }[] = []
  let answer: (body: Record<string, unknown>, method: string) => Response
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    sent.length = 0
    answer = () => new Response(JSON.stringify({ configured: true, stored: true }))
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body ?? '{}')) as Record<string, unknown>
      sent.push({ method: String(init.method), body })
      return answer(body, String(init.method))
    }))
  })

  it('makes a random pseudonymous id', () => {
    const a = newPid(), b = newPid()
    expect(a).toMatch(/^p-[a-z2-7]{20}$/)
    expect(a).not.toBe(b)
  })

  it('joins only when the server takes the consent', async () => {
    answer = () => new Response(JSON.stringify({ configured: true, error: 'This invite is not valid' }), { status: 403 })
    expect(await join('ABCDEFGH')).toEqual({ ok: false, reason: 'invalid' })
    expect(readPilot()).toBeNull()
    answer = () => new Response(JSON.stringify({ configured: false }))
    expect(await join('ABCDEFGH')).toEqual({ ok: false, reason: 'not-open' })
    expect(readPilot()).toBeNull()
    answer = () => new Response(JSON.stringify({ configured: true, stored: true }))
    expect(await join('ABCDEFGH', 1_000)).toEqual({ ok: true })
    expect(readPilot()).toMatchObject({ code: 'ABCDEFGH', consentedAt: 1_000, played: 0, answered: 0 })
    expect(sent.at(-1)!.body).toMatchObject({ code: 'ABCDEFGH', event: { type: 'consent', v: 1 } })
    expect(Object.keys(localStorage).sort()).toEqual([PILOT_KEY])
  })

  it('counts chapters, rotates formats and keeps an offline check-in in the outbox', async () => {
    await join('ABCDEFGH')
    expect(recordChapter({ flip: 'sleep', lead: 'Respiratory Awareness', minutes: 10, listened: 600 })).toBe(1)
    expect(nextFormat(readPilot()!)).toBe('face')
    answer = () => { throw new TypeError('offline') }
    const r = await recordCheckin({ ch: 1, format: 'face', before: 4, after: 8 })
    expect(r).toEqual({ ok: false, reason: 'offline' })
    expect(nextFormat(readPilot()!)).toBe('word')
    expect(JSON.parse(localStorage.getItem(OUTBOX_KEY)!).length).toBeGreaterThan(0)
    answer = () => new Response(JSON.stringify({ configured: true, stored: true }))
    expect(await flushOutbox()).toEqual({ ok: true })
    expect(JSON.parse(localStorage.getItem(OUTBOX_KEY)!)).toEqual([])
    expect(sent.filter((s) => s.method === 'POST').map((s) => (s.body.event as { type: string }).type)).toContain('checkin')
  })

  it('deletes on the server first, and keeps the id when the server cannot be reached', async () => {
    await join('ABCDEFGH')
    answer = () => { throw new TypeError('offline') }
    expect(await leavePilot()).toEqual({ ok: false })
    expect(readPilot()).not.toBeNull()
    answer = () => new Response(JSON.stringify({ configured: true, deleted: true }))
    const pid = readPilot()!.pid
    expect(await leavePilot()).toEqual({ ok: true })
    expect(sent.at(-1)).toMatchObject({ method: 'DELETE', body: { pid } })
    expect(readPilot()).toBeNull()
    expect(localStorage.getItem(OUTBOX_KEY)).toBeNull()
  })
})
