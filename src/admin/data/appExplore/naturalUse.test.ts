// J456: the app explorer's natural-use parameters (docs/simulation/app-explore/natural-use.mjs, one JSON per persona,
// assumption A-use) and the naturalness gate for app event logs (use-gate.mjs). Pure; no browser.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = resolve(__dirname, '../../../../docs/simulation/app-explore')
const series = resolve(__dirname, '../../../../docs/simulation/board/series-b')
type Log = { events: Record<string, unknown>[]; decisions?: Record<string, unknown>[]; typed?: string[]; persona?: { age?: number } }
type Gate = { lintUse: (log: Log, o?: { minActionMs?: number }) => { counts: Record<string, number>; failed: number } }
type NU = { naturalUseOf: (id: string, a: unknown) => Record<string, Record<string, unknown>>; ROUTINE: Record<string, unknown> }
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
      const want = nu.naturalUseOf(id, { age: P.age, psych: psych.people[id], fp: FINGERPRINT[id], routine: nu.ROUTINE[id] })
      const file = JSON.parse(readFileSync(resolve(dir, `natural-use/${id}.json`), 'utf8'))
      expect(file).toEqual(JSON.parse(JSON.stringify(want)))
      expect(file.reading.readShare).toBeGreaterThanOrEqual(0.1)
      expect(file.reading.readShare).toBeLessThanOrEqual(0.8)
      expect(file.errors.backTapPerScreen).toBeLessThanOrEqual(0.2)
      expect(file.leaving.waitBudgetS).toBeGreaterThanOrEqual(3)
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
})
