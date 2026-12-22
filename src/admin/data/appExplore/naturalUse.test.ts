// J456: the app explorer's natural-use parameters (docs/simulation/app-explore/natural-use.mjs, one JSON per persona,
// assumption A-use) and the naturalness gate for app event logs (use-gate.mjs). Pure; no browser.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = resolve(__dirname, '../../../../docs/simulation/app-explore')
const series = resolve(__dirname, '../../../../docs/simulation/board/series-b')
type Log = { human?: boolean; j461?: boolean; events: Record<string, unknown>[]; decisions?: Record<string, unknown>[]; typed?: string[]; persona?: { age?: number } }
type Gate = { lintUse: (log: Log, o?: { minActionMs?: number }) => { counts: Record<string, number>; failed: number } }
type NU = { naturalUseFileOf: (id: string, a: unknown) => Record<string, Record<string, unknown>>; ROUTINE: Record<string, unknown> }
const load = async <T,>(f: string) => (await import(/* @vite-ignore */ pathToFileURL(f).href)) as T
const IDS = ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana']

describe('natural-use parameters (A-use)', () => {
  it('each persona file is current and inside its bounds', async () => {
    const nu = await load<NU>(resolve(dir, 'natural-use.mjs'))
    const psych = JSON.parse(readFileSync(resolve(series, 'lib/world/persona-psychology.json'), 'utf8'))
    const { PERSONAS } = await load<{ PERSONAS: { id: string; age: number }[] }>(resolve(series, '../v4/personas.mjs'))
    const { FINGERPRINT } = await load<{ FINGERPRINT: Record<string, unknown> }>(resolve(series, 'iteration1/natural.mjs'))
    for (const id of IDS) {
      const P = PERSONAS.find((x) => x.id === id)!
      const want = nu.naturalUseFileOf(id, { age: P.age, psych: psych.people[id], fp: FINGERPRINT[id], routine: nu.ROUTINE[id] })
      const file = JSON.parse(readFileSync(resolve(dir, `natural-use/${id}.json`), 'utf8'))
      expect(file).toEqual(JSON.parse(JSON.stringify(want)))
      expect(file.reading.readShare).toBeGreaterThanOrEqual(0.1)
      expect(file.reading.readShare).toBeLessThanOrEqual(0.8)
      expect(file.errors.backTapPerScreen).toBeLessThanOrEqual(0.2)
      expect(file.leaving.waitBudgetS).toBeGreaterThanOrEqual(3)
      // J459: every attribute row is machine-readable for the persona character sheet
      for (const a of file.attributes) for (const k of ['group', 'key', 'label', 'unit', 'description', 'source']) expect(a[k], `${id} ${a.key} ${k}`).toBeTruthy()
    }
  })
  it('older personas read slower, use larger text and slip more on small targets', () => {
    const ken = JSON.parse(readFileSync(resolve(dir, 'natural-use/ken.json'), 'utf8'))
    const hana = JSON.parse(readFileSync(resolve(dir, 'natural-use/hana.json'), 'utf8'))
    expect(ken.reading.readWpm).toBeLessThan(hana.reading.readWpm)
    expect(ken.device.textScale).toBeGreaterThan(hana.device.textScale)
    expect(ken.errors.misTapOnSmallTarget).toBeGreaterThan(hana.errors.misTapOnSmallTarget)
  })
})

describe('app event-log gate (U1–U8)', () => {
  it('passes the J449 dry run', async () => {
    const g = await load<Gate>(resolve(dir, 'use-gate.mjs'))
    const log = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/reports/app-explore/dry-run/events.json'), 'utf8'))
    expect(g.lintUse(log).failed).toBe(0)
  })
  it('fails impossible speed, a perfect path every time and typed text that breaks the voice rules', async () => {
    const g = await load<Gate>(resolve(dir, 'use-gate.mjs'))
    const at = (s: number) => new Date(Date.UTC(2026, 11, 21, 20, 30, s)).toISOString()
    const ev: Record<string, unknown>[] = []
    for (const sid of ['a', 'b', 'c']) ev.push({ type: 'view', t: at(0), sid, page: '/home' }, { type: 'click', t: at(0), sid, page: '/home', label: 'Play' })
    const r = g.lintUse({ events: ev, typed: ['Thanks, love this app', 'slept 6 hours'] })
    expect(r.counts.U2).toBeGreaterThan(0)
    expect(r.counts.U3).toBeGreaterThan(0)
    expect(r.counts.U5).toBe(1)
    expect(r.counts.U7).toBe(2)
  })
  it('J459: on a log of the human model, fails a tap with no expectation, an uncaused frustration, a confusion on a clear label and resuming without re-reading', async () => {
    const g = await load<Gate>(resolve(dir, 'use-gate.mjs'))
    const at = (s: number) => new Date(Date.UTC(2026, 11, 21, 20, 30, s)).toISOString()
    const ev: Record<string, unknown>[] = [
      { type: 'view', t: at(0), sid: 'a', page: '/home' },
      { type: 'click', t: at(5), sid: 'a', page: '/home', label: 'Play tonight', why: 'goal' },
      { type: 'click', t: at(9), sid: 'a', page: '/home', label: 'Me', why: 'goal', expect: '/profile', got: '/profile', match: true, feel: 'calm', confused: true, amb: 0 },
      { type: 'interrupt', t: at(12), sid: 'a', page: '/home' },
      { type: 'resume', t: at(20), sid: 'a', page: '/home' },
      { type: 'click', t: new Date(Date.parse(at(20)) + 200).toISOString(), sid: 'a', page: '/home', label: 'Discover', why: 'goal', expect: '/explore', got: '/explore', match: false, feel: 'calm' },
      { type: 'leave', t: at(40), sid: 'b', page: '/home', why: 'frustrated' },
    ]
    const r = g.lintUse({ events: ev, human: true } as Log)
    expect(r.counts.U9).toBe(2)
    expect(r.counts.U11).toBe(1)
    expect(r.counts.U12).toBe(1)
    expect(r.counts.U13).toBe(1)
    expect(g.lintUse({ events: ev }).counts.U9).toBe(0) // a log from before the human model is not judged on U9–U13
  })
  it('J461: fails a banner skip with no ad-likeness, a re-find from nowhere, a network exit with no load, a tap below the fold with no scroll, an uncaused slip, scripted gaps and a commit with no pause', async () => {
    const g = await load<Gate>(resolve(dir, 'use-gate.mjs'))
    const at = (s: number) => new Date(Date.UTC(2026, 11, 21, 20, 30, s)).toISOString()
    const ev: Record<string, unknown>[] = [
      { type: 'view', t: at(0), sid: 'a', page: '/home' },
      { type: 'skip', t: at(3), sid: 'a', day: 2, page: '/home', label: 'Me', ad: 0 },
      { type: 'refind', t: at(4), sid: 'a', day: 2, page: '/home', target: '/sessions', seenDay: 2 },
      { type: 'click', t: at(6), sid: 'a', page: '/home', label: 'Explore other sessions', below: true },
      { type: 'click', t: at(8), sid: 'a', page: '/home', label: 'Me', why: 'slip, small target', size: 64, zone: 'natural' },
      { type: 'leave', t: at(10), sid: 'a', page: '/home', why: 'slow network' },
      { type: 'view', t: at(20), sid: 'b', page: '/start#plan' },
      { type: 'click', t: new Date(Date.parse(at(20)) + 600).toISOString(), sid: 'b', page: '/start#plan', label: 'Begin chapter #', commit: true },
      ...Array.from({ length: 6 }, (_, i) => ({ type: 'view', t: new Date(Date.parse(at(30)) + i * 20000).toISOString(), sid: 'c', page: '/home' })),
    ]
    const r = g.lintUse({ events: ev, human: true, j461: true } as Log)
    for (const k of ['U14', 'U15', 'U16', 'U17', 'U18', 'U19', 'U20']) expect(r.counts[k], k).toBeGreaterThan(0)
    expect(g.lintUse({ events: ev, human: true } as Log).counts.U14).toBe(0) // a log from before J461 is not judged on U14–U20
  })
  it('J461: older personas get a longer page, and every new parameter has an attribute row with a source', async () => {
    const maya = JSON.parse(readFileSync(resolve(dir, 'natural-use/maya.json'), 'utf8'))
    const grace = JSON.parse(readFileSync(resolve(dir, 'natural-use/grace.json'), 'utf8'))
    expect(grace.vision.scrollStretch).toBeGreaterThan(maya.vision.scrollStretch)
    expect(grace.reach.slipOnSmall).toBeGreaterThan(maya.reach.slipOnSmall)
    for (const k of ['bannerBlind', 'idlePerScreen', 'recallTauDays', 'refindPerSession', 'retapAfterS', 'abandonAfterS', 'scrollStretch', 'slipOnSmall', 'hardZoneMs', 'weekendShiftMin', 'progressPeek', 'commitPauseS', 'fatiguePerScreen']) {
      const row = grace.attributes.find((a: { key: string }) => a.key === k)
      expect(row, k).toBeTruthy()
      for (const f of ['group', 'label', 'unit', 'description', 'source']) expect(row[f], `${k}.${f}`).toBeTruthy()
    }
  })
})

