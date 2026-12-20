import { describe, expect, it } from 'vitest'
import { SUPPLIERS } from './costModel'
import { mediaCostWith } from './apiHub'
import { LATENCY, PRESETS, STEPS, TARGET_SECONDS, budget, phi, presetBudget, schedule, supplierFit } from './aiSpeedQuality'

describe('AI speed and quality: the latency budget', () => {
  it('every API Hub supplier and every in-house step has a latency, P95 ≥ P50', () => {
    for (const s of SUPPLIERS) expect(LATENCY[s.id], s.id).toBeDefined()
    for (const st of STEPS.filter((x) => !x.media)) expect(LATENCY[st.id]).toBeDefined()
    for (const l of Object.values(LATENCY)) expect(l.p95).toBeGreaterThanOrEqual(l.p50)
    for (const l of Object.values(LATENCY).filter((x) => x.label === 'vendor-claim')) expect(l.source).toMatch(/^https:/)
  })

  it('parallel steps are not added: P50 is the critical path, not the sum', () => {
    const p = PRESETS.find((x) => x.id === 'fast')!
    const steps = schedule(p.choice, p.strategy)
    const crit = steps.filter((s) => s.critical)
    const b = budget(p.choice, p.strategy)
    expect(b.p50).toBeCloseTo(crit.reduce((t, s) => t + s.p50, 0), 1)
    expect(b.p50).toBeLessThan(steps.reduce((t, s) => t + s.p50, 0))
    expect(crit.map((s) => s.id)).toEqual(['brief', 'script', 'voice', 'mix', 'deliver'])
    for (const s of steps) for (const a of STEPS.find((x) => x.id === s.id)!.after) expect(s.start).toBeGreaterThanOrEqual(steps.find((x) => x.id === a)!.end - 1e-9)
  })

  it('the recommended preset is within 30–60 s at P95 and streams first audio in under 10 s', () => {
    const b = presetBudget('fast')
    expect(b.verdict).toBe('within')
    expect(b.p95).toBeLessThanOrEqual(TARGET_SECONDS[1])
    expect(b.firstAudioP95).toBeLessThan(10)
    expect(b.p95).toBeGreaterThan(b.p50)
  })

  it('the no-cache premium preset breaks the budget and needs the fallback', () => {
    const b = presetBudget('premium')
    expect(b.p95).toBeGreaterThan(TARGET_SECONDS[1])
    expect(b.fallbackShare).toBeGreaterThan(0.2)
  })

  it('cost per session is the API Hub’s media cost, discounted by whole-session cache hits', () => {
    for (const p of PRESETS) {
      const b = budget(p.choice, p.strategy)
      const raw = (Object.keys(p.choice) as (keyof typeof p.choice)[]).reduce((t, m) => t + mediaCostWith(m, p.choice[m]), 0)
      expect(b.costPerSession).toBeCloseTo(raw * (1 - p.strategy.sessionCacheHit), 6)
    }
    expect(presetBudget('fast').costPerSession).toBeLessThan(presetBudget('premium').costPerSession)
  })

  it('a cached bed takes music time down', () => {
    const p = PRESETS.find((x) => x.id === 'balanced')!
    const fresh = schedule(p.choice, { ...p.strategy, bedCacheHit: 0 }).find((s) => s.id === 'music')!
    const cached = schedule(p.choice, { ...p.strategy, bedCacheHit: 1 }).find((s) => s.id === 'music')!
    expect(cached.p50).toBeLessThan(fresh.p50)
  })

  it('supplier fit lists every supplier fastest first; phi is a CDF', () => {
    expect(supplierFit().reduce((t, m) => t + m.rows.length, 0)).toBe(SUPPLIERS.length)
    for (const m of supplierFit()) for (let i = 1; i < m.rows.length; i++) expect(m.rows[i].p50).toBeGreaterThanOrEqual(m.rows[i - 1].p50)
    expect(phi(0)).toBeCloseTo(0.5, 6)
    expect(phi(1.645)).toBeCloseTo(0.95, 2)
  })
})
