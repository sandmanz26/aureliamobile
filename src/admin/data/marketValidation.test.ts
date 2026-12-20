import { describe, expect, it } from 'vitest'
import { goal, type MetricId } from './productGoals'
import { simulationQuality } from './simulationQuality'
import { BENCHMARKS, CALIBRATION_FACTOR, SAFETY_PROBES, SMV_CRITERIA, calibrate, calibration, clearMarketCaches, designProfile, headline, runJourneys, sensitivity, validate } from './marketValidation'

describe('simulated market validation', () => {
  it('is deterministic: the same seed gives the same journeys after the caches are cleared', () => {
    const a = runJourneys('v10', 3)
    const snap = JSON.stringify({ v: a.values, c: a.classic })
    clearMarketCaches()
    const b = runJourneys('v10', 3)
    expect(b).not.toBe(a)
    expect(JSON.stringify({ v: b.values, c: b.classic })).toBe(snap)
  })

  it('reads every criterion target from productGoals', () => {
    const v = validate('v10')
    expect(v.criteria.map((c) => c.id)).toEqual(SMV_CRITERIA)
    for (const c of v.criteria) {
      expect(c.target).toBe(goal(c.id as MetricId).target)
      expect(c.label).toBe(goal(c.id as MetricId).label)
      expect(c.p10).toBeLessThanOrEqual(c.p50)
      expect(c.p50).toBeLessThanOrEqual(c.p90)
    }
    expect(v.agents).toBe(1000)
    expect(headline(v)).toBe(`Simulated market validation: ${v.passed} of 6 criteria pass (v10) · Real validation: not tested.`)
  })

  it('leaves production v5 as it was: simulation quality 74, and the v5 journey numbers pinned', () => {
    expect(simulationQuality(undefined, 3).score).toBe(74)
    const v5 = validate('v5')
    const p50 = Object.fromEntries(v5.criteria.map((c) => [c.id, Math.round(c.p50 * 1000) / 1000]))
    expect(p50).toMatchSnapshot()
    expect(v5.criteria.find((c) => c.id === 'safety-misses')!.p50).toBe(SAFETY_PROBES.length)
  })

  it('v10 screens only add: v10 beats v5 on retention and feels better', () => {
    const a = validate('v10')
    const b = validate('v5')
    const at = (v: typeof a, id: string) => v.criteria.find((c) => c.id === id)!.p50
    for (const id of ['d7', 'd30', 'felt']) expect(at(a, id)).toBeGreaterThan(at(b, id))
    expect(designProfile('v10').safetyRoute).toBe(true)
    expect(designProfile('v5').safetyRoute).toBe(false)
  })

  it('calibrates the generic profile to the published medians within the stated tolerance', () => {
    const c = calibration()
    expect(c.rows.map((r) => r.id)).toEqual(BENCHMARKS.map((b) => b.id))
    for (const r of c.rows) expect(Math.abs(r.error)).toBeLessThanOrEqual(BENCHMARKS.find((b) => b.id === r.id)!.tolerance)
    expect(c.allWithin).toBe(true)
    expect(calibrate()).toBe(CALIBRATION_FACTOR)
  })

  it('ranks the assumptions by swing', () => {
    const s = sensitivity()
    expect(s).toHaveLength(6)
    for (let i = 1; i < s.length; i++) expect(s[i - 1].swing).toBeGreaterThanOrEqual(s[i].swing)
  })
})
