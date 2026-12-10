import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { goal } from './productGoals'
import { CORE, CORE_IDS, DRAWS, FUNCTIONS, candidates, drivers, evaluateSet, phaseForecast, presets, rankFeatures, targetText } from './predictions'
import { perThousandView, VALUE_PER_FLIP } from './perThousand'
import { STAGES } from './costModel'

const inUnit = (x: number) => x >= 0 && x <= 1

describe('predictions (A51, A1, A5)', { timeout: 120_000 }, () => {
  it('covers Product, Wellness and Business with core metrics that exist in productGoals', () => {
    expect(FUNCTIONS).toEqual(['product', 'wellness', 'business'])
    for (const f of FUNCTIONS) expect(CORE[f].length).toBeGreaterThan(0)
    for (const id of CORE_IDS) expect(goal(id).id).toBe(id)
  })

  it('reads every target from productGoals and defines none of its own', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/admin/data/predictions.ts'), 'utf8')
    expect(src).not.toMatch(/target\s*:\s*[0-9]/)
    for (const id of CORE_IDS) {
      const g = goal(id)
      const t = g.unit === 'share' ? `${Math.round(g.target * 1000) / 10}%` : g.unit === 'usd' ? `$${g.target.toFixed(2)}` : `${g.target}`
      expect(targetText(id)).toBe(t)
    }
    expect(goal('cost-flip').target).toBe(STAGES[1].specCostPerFlip)
  })

  it('keeps every probability in [0, 1] and every band ordered', () => {
    for (const p of phaseForecast()) {
      const r = p.result
      expect(inUnit(r.mean) && inUnit(r.all) && inUnit(r.northStar.chance)).toBe(true)
      for (const f of FUNCTIONS) expect(inUnit(r.functions[f])).toBe(true)
      for (const id of CORE_IDS) {
        const b = r.metrics[id]
        expect(inUnit(b.chance)).toBe(true)
        expect(b.low).toBeLessThanOrEqual(b.mid)
        expect(b.mid).toBeLessThanOrEqual(b.high)
      }
    }
    for (const c of candidates()) expect(inUnit(c.chance)).toBe(true)
    for (const r of rankFeatures()) {
      if (r.own) expect(inUnit(r.own.with) && inUnit(r.own.without)).toBe(true)
      if (r.gapClosed !== null) expect(inUnit(r.gapClosed)).toBe(true)
    }
  })

  it('is deterministic', () => {
    const ids = presets()[1].ids
    expect(evaluateSet(ids)).toEqual(evaluateSet(ids))
    expect(JSON.stringify(rankFeatures().map((r) => r.candidate.id))).toBe(JSON.stringify(rankFeatures().map((r) => r.candidate.id)))
    expect(DRAWS).toBe(2000)
  })

  it('never lowers a chance by shipping more (common random numbers)', () => {
    const none = evaluateSet([])
    const all = evaluateSet(candidates().map((c) => c.id))
    for (const id of CORE_IDS) expect(all.metrics[id].chance).toBeGreaterThanOrEqual(none.metrics[id].chance)
    const fc = phaseForecast()
    expect(fc.map((p) => p.shipped)).toEqual([...fc.map((p) => p.shipped)].sort((a, b) => a - b))
  })

  it('merges duplicate features and leaves out items already shipped in the simulation', () => {
    const ids = candidates().map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const dup of ['generate', 'recap', 'nudge', 'coins', 'share', 'onboarding']) expect(ids).not.toContain(dup)
  })

  it('names drivers for every core metric', () => {
    for (const id of CORE_IDS) expect(drivers(id).length).toBeGreaterThan(0)
  })
})

describe('per 1,000 (A59)', () => {
  const v = perThousandView()
  it('reconciles each per-1,000 figure with its per-unit one', () => {
    for (const l of [...v.model, ...v.plan]) {
      expect(l.per1000Flips.cost).toBeCloseTo(1000 * l.costPerFlip, 6)
      expect(l.per1000Flips.value).toBeCloseTo(1000 * VALUE_PER_FLIP, 6)
      expect(l.per1000Sessions.cost).toBeCloseTo(1000 * l.costPerSession, 6)
      expect(l.per1000Sessions.flips * l.per1000Flips.sessions).toBeCloseTo(1e6, 3)
      expect(l.per1000Signups.flips).toBeCloseTo(l.per1000Signups.starters * l.chance, 6)
    }
  })
  it('uses the plan’s cost per StateFlip, $4.98 → $0.58', () => {
    expect(v.plan.map((l) => l.costPerFlip)).toEqual([4.98, 2.04, 0.58])
  })
  it('shows therapeutic output per dollar rising with the Causal AI stage, in the model and the plan', () => {
    for (const rows of [v.model, v.plan]) {
      expect(rows[1].flipsPerUsd1000).toBeGreaterThan(rows[0].flipsPerUsd1000)
      expect(rows[2].flipsPerUsd1000).toBeGreaterThan(rows[1].flipsPerUsd1000)
    }
    expect(v.modelGain).toBeGreaterThan(1)
    expect(v.planGain).toBeGreaterThan(1)
  })
})
