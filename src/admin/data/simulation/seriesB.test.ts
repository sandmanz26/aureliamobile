import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { decideFromSignals } from '../signalRules'
import { simulatedSignals } from './personaSignals'
import { dataEffect, decisionTally, findingsB, typedRate } from './seriesB'
import { DEFAULT_ITERATION, ITERATIONS, iterationGroups, thread, type SimData } from './simulation'
import { toItems, withBuilds } from './toThread'

const d = JSON.parse(readFileSync(resolve(__dirname, 'seriesB-iteration1.json'), 'utf8')) as SimData
const P = (id: string) => d.personas.find((p) => p.id === id)!

describe('Series B · Iteration 1', () => {
  it('archives Series A under its own group and opens on Series B', async () => {
    expect(DEFAULT_ITERATION.id).toBe('series-b-iteration-1')
    expect(DEFAULT_ITERATION.series).toBe('B')
    const groups = iterationGroups()
    expect(groups.map((g) => g.label)).toEqual(['Series B · current', 'Archived · Series A'])
    expect(groups[1].items.map((x) => x.id)).toEqual(['iteration-1', 'iteration-2'])
    expect(groups[1].items.every((x) => x.archived && x.series === 'A' && x.label.startsWith('Series A (archived)'))).toBe(true)
    expect(ITERATIONS.filter((x) => !x.archived).map((x) => x.label)).toEqual(['Series B · Iteration 1'])
    const loaded = await DEFAULT_ITERATION.load()
    expect(loaded.series).toBe('B')
  })

  it('gives every persona an explicit severity and a sources entry', () => {
    expect(d.personas).toHaveLength(10)
    for (const p of d.personas) {
      expect(['mild', 'moderate', 'severe']).toContain(p.badState?.severity)
      expect(Array.isArray(p.sources)).toBe(true)
      expect(p.consent).toBeDefined()
      expect(p.sourcesWhy).toBeTruthy()
      expect(d.dataSources!.table[p.id].sources).toEqual(p.sources)
    }
    expect(P('arjun').sources).toEqual(['apple-health'])
    expect(P('budi').sources).toEqual(['todoist', 'google-calendar'])
    expect(P('ken').sources).toEqual([])
  })

  it('generates the same signals for the same persona and dates', () => {
    const p = { id: 'arjun', badState: P('arjun').badState, sources: ['apple-health'] }
    expect(simulatedSignals(p, '2026-05-04', 127)).toEqual(simulatedSignals(p, '2026-05-04', 127))
    expect(simulatedSignals(p, '2026-05-04', 127).every((r) => r.simulated)).toBe(true)
  })

  it('respects consent: a paused source gives no decision', () => {
    const sofia = P('sofia')
    expect(sofia.consent).toEqual({ 'google-calendar': 'paused' })
    for (const c of sofia.chapters) {
      expect(c.data!.used).toEqual([])
      expect(c.data!.ignored).toEqual(['google-calendar'])
      expect(c.data!.decisions.filter((x) => x.type !== 'already-ok')).toEqual([])
    }
    // The same readings, connected, would fire: the pause is what stops them.
    const readings = simulatedSignals({ id: 'sofia', badState: sofia.badState, sources: ['google-calendar'] }, '2026-01-20', 14)
    const bs = { flipId: sofia.badState!.flipId, severity: sofia.badState!.severity, trigger: sofia.badState!.trigger }
    expect(decideFromSignals({ now: '2026-01-20T21:00:00', readings, consent: { 'google-calendar': 'connected' }, badState: bs }).insights.length).toBeGreaterThan(0)
    const paused = decideFromSignals({ now: '2026-01-20T21:00:00', readings, consent: { 'google-calendar': 'paused' }, badState: bs })
    expect(paused.insights).toEqual([])
    expect(paused.usedSources).toEqual([])
  })

  it('puts brain decisions into the chapter steps and the phone', () => {
    const maya = P('maya')
    const c = maya.chapters.find((x) => x.log.some((e) => e.card?.brain?.length))!
    expect(c).toBeDefined()
    const steps = withBuilds(c, thread(maya, c))
    const items = toItems(maya, c, steps, steps.length, false)
    const card = items.find((x) => x.type === 'card' && !!x.card.brain?.length)
    expect(card && card.type === 'card' && card.card.lines[0]).toBe(c.data!.decisions.find((x) => x.type === 'insight' && x.shown)!.text)
    const lina = P('lina')
    const ask = lina.chapters.find((x) => x.log.some((e) => e.brain === 'missing'))!
    expect(thread(lina, ask).some((s) => s.k === 'ai' && s.e.brain === 'missing')).toBe(true)
    expect(ask.data!.decisions.some((x) => x.type === 'missing' && x.rule === 'missing')).toBe(true)
    const dose = d.personas.flatMap((p) => p.chapters).find((x) => x.data?.decisions.some((y) => y.type === 'dose-down'))!
    expect(dose.play.minutes).toBeLessThan(dose.brain.minutes)
    for (const p of d.personas) for (const x of p.chapters) for (const y of x.data?.decisions ?? []) expect(y.rule).toBeTruthy()
  })

  it('places all 100 actions on every plan shape used', () => {
    const shapes = new Set(d.personas.map((p) => p.plan.key))
    expect(d.coverage).toHaveLength(100)
    for (const k of shapes) expect(d.coverage.filter((c) => c.planned[k].length > 0)).toHaveLength(100)
  })

  it('keeps slot 1 typed (no chips change) and computes the summary from the data', () => {
    expect(d.personas.some((p) => p.chapters.some((c) => c.log.some((e) => e.sayMore)))).toBe(false)
    const t = typedRate(d)
    expect(t.all).toBeGreaterThan(0)
    const tally = decisionTally(d)
    expect(tally.reduce((s, x) => s + x.fired, 0)).toBe(d.personas.reduce((s, p) => s + p.chapters.reduce((u, c) => u + (c.data?.decisions.length ?? 0), 0), 0))
    const e = dataEffect(d)!
    expect(e.control).toBeDefined()
    const f = findingsB(d)
    expect(f.findings).toHaveLength(3)
    for (const x of f.findings) for (const c of x.cites) expect(P(c.persona).chapters.some((ch) => ch.n === c.ch)).toBe(true)
  })

  it('reruns to byte-identical output with the same seed', () => {
    const root = resolve(__dirname, '../../../..')
    const out = execFileSync('node', ['docs/simulation/board/series-b/iteration1/simulate.mjs', '--check'], { cwd: root, encoding: 'utf8', timeout: 180_000 })
    expect(out).toContain('control check: no data sources reproduces Series A iteration 2-control exactly')
    expect(out).toContain('check: identical to seriesB-iteration1.json')
  }, 200_000)
})
