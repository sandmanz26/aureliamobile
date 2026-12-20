import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { agentFlow, engagementsOf, metricsVsTargets, runLoop } from './predictionLoop'
import type { SimData } from './simulation'

const raw = readFileSync(resolve(__dirname, 'seriesB-iteration1.json'), 'utf8')
const load = () => JSON.parse(raw) as SimData

describe('prediction loop over Series B · Iteration 1', () => {
  it('reads only what the brain can observe: changing traits, rolls and thresholds changes no prediction', () => {
    const d = load()
    const before = runLoop(d).loop.map((x) => x.p)
    const t = load()
    for (const p of t.personas) {
      Object.assign(p, { talk: 0.01, tap: 0.99, play: 0.5, traits: ['changed'], mood0: 0, gain: 9, lift: -5 })
      for (const c of p.chapters) for (const e of c.log) if (e.reply) { e.reply.roll = 0.123; e.reply.thr = 0.456 }
    }
    expect(runLoop(t).loop.map((x) => x.p)).toEqual(before)
  })

  it('takes actuals from the run, not from the prediction', () => {
    const d = load()
    const r = runLoop(d)
    const ev = d.personas.flatMap((p) => engagementsOf(p))
    expect(r.loop.map((x) => x.actual)).toEqual(ev.map((x) => x.actual))
    expect(r.baseline.map((x) => x.actual)).toEqual(ev.map((x) => x.actual))
    // the iteration itself is untouched by running the loop
    expect(JSON.stringify(d)).toBe(JSON.stringify(load()))
  })

  // J429: a conversation turn (ui 'talk', B4) is not a playbook ask and not an engagement the brain scores.
  it('counts every answered and unanswered question once (merged repeats left out)', () => {
    const d = load()
    const n = runLoop(d).loop.length
    const asked = d.personas.reduce((s, p) => s + p.chapters.reduce((t, c) => t + c.log.filter((e) => e.reply && e.reply.kind !== 'n/a' && e.ui !== 'talk' && !e.reply.rule.startsWith('merged chapter')).length, 0), 0)
    expect(n).toBe(asked)
    expect(n).toBeGreaterThan(300)
  })

  it('reports the loop against the static baseline honestly (numbers pinned)', () => {
    const r = runLoop(load())
    expect(r.overall).toMatchSnapshot()
    expect(r.chapters.map((x) => [x.from, x.loop.brier, x.baseline.brier])).toMatchSnapshot()
  })

  it('draws the agent graph of a chapter and the metrics against the product goals', () => {
    const d = load()
    const f = agentFlow(d.personas[0].chapters[0])
    expect(f.agents.length).toBeGreaterThan(1)
    expect(f.handoffs).toBe(f.agents.length - 1)
    const m = metricsVsTargets(d)
    expect(m.map((x) => x.id)).toEqual(['activation', 'felt', 'stateflip', 'd7', 'd30', 'chapters-week'])
    for (const x of m) expect(x.target).toBeGreaterThan(0)
  })
})
