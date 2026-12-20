import { describe, expect, it } from 'vitest'
import { CURRENT_DESIGN, LIVE_DESIGN, MOCK_WEIGHT, V10_OFFERS, creditWeight, report } from './buyerSim'
import { currentValues, designComparison, northStarNow, shippedBeforeAfter, shippedResults } from './productGoalsLive'
import { SCREEN_CREDITS, screenCreditPoints, simulationQuality } from './simulationQuality'
import { readiness, readinessOn } from './brainReadiness'
import { evaluateSet, shippedForecast } from './predictions'

/** U262 (J351): the scores are computed on design v10; production's v5 numbers stay as they were. */
describe('scoring by design version', () => {
  it('v11, the newest design, is the default design for scoring', () => {
    expect(CURRENT_DESIGN).toBe(11)
    expect(LIVE_DESIGN).toBe(3)
    expect(currentValues()).toBe(currentValues(11))
    expect(northStarNow()).toEqual(northStarNow(11))
    expect(simulationQuality()).toBe(simulationQuality(undefined, 11))
    expect(readiness()).toEqual(readinessOn(11))
    expect(evaluateSet([])).toBe(evaluateSet([], 1, 11))
  })

  it('the v5 numbers are unchanged', () => {
    const v5 = currentValues(LIVE_DESIGN)
    expect(northStarNow(LIVE_DESIGN).value).toBe(35)
    expect(v5.activation.value).toBeCloseTo(0.8889, 3)
    expect(v5.completion.value).toBeCloseTo(0.53125, 4)
    expect(v5.d7.value).toBeCloseTo(0.06472, 4)
    expect(v5.d30.value).toBeCloseTo(0.02556, 4)
    expect(v5.felt.value).toBeCloseTo(0.54529, 4)
    expect(v5.ellis.value).toBeCloseTo(0.43348, 4)
    expect(v5.cap.value).toBeCloseTo(0.15222, 4)
    expect(v5.plus.value).toBeCloseTo(0.08969, 4)
    expect(simulationQuality(undefined, LIVE_DESIGN).score).toBe(74)
    const r = readinessOn(LIVE_DESIGN)
    expect([r.real, r.built, r.thinking]).toEqual([2, 52, 69])
  })

  it('v10 moves the funnel up and production readiness not at all', () => {
    const rows = Object.fromEntries(designComparison().map((x) => [x.id, x]))
    expect(rows['north-star'].current).toBeGreaterThan(rows['north-star'].live)
    for (const id of ['completion', 'd7', 'felt'] as const) expect(rows[id].current).toBeGreaterThan(rows[id].live)
    expect(readinessOn(10).real).toBe(readinessOn(3).real)
  })

  it('is deterministic', () => {
    expect(report(3, 10)).toEqual(report(3, 10))
    expect(designComparison()).toEqual(designComparison())
    expect(shippedBeforeAfter()).toEqual(shippedBeforeAfter())
    expect(shippedResults().map((r) => r.verdict)).toEqual(['met', 'not-met', 'not-met', 'not-met', 'not-met', 'not-met', 'met'])
    expect(shippedForecast().before).toBe(evaluateSet([], 1, 3))
  })

  it('gives mock features reduced weight', () => {
    expect(MOCK_WEIGHT).toBeLessThan(1)
    for (const o of V10_OFFERS) expect(creditWeight(o.credit)).toBe(o.credit === 'mock' ? MOCK_WEIGHT : 1)
    for (const id of ['first-wait', 'proactive', 'recap', 'safety-notes']) expect(V10_OFFERS.find((o) => o.id === id)!.credit).toBe('mock')
    for (const c of SCREEN_CREDITS) expect(screenCreditPoints(c)).toBe(c.credit === 'mock' ? c.points * MOCK_WEIGHT : c.points)
    // The recap is mock: day 7 → day 30 carries 0.40 + 0.05 × MOCK_WEIGHT where the cap does not bind.
    const w = report(3, 10).walks.find((x) => x.d7 > 0 && x.d7 * 0.5 < 0.15)!
    expect(w.d30 / w.d7).toBeCloseTo(0.4 + 0.05 * MOCK_WEIGHT, 1)
    // A mock screen never improves a step: impatient people still stall at the counted wait.
    const stalls = report(3, 10).walks.flatMap((x) => x.steps.filter((s) => s.id === 'onboarding' && s.reason.includes('counted wait')))
    expect(stalls.every((s) => s.outcome === 'stall')).toBe(true)
  })
})
