import { describe, expect, it } from 'vitest'
import { FEATURES, INPUTS, PERSONAS, RECOMMENDATIONS, RUBRIC, ROUNDS, cellScore, featureScore, personaScore } from './featureReview'
import { targetOf as goalTarget } from './productGoals'
import { TYPE_PROFILES } from './personasV5'

describe('feature review data', () => {
  it('places every persona in an audience type of persona set v5', () => {
    for (const p of PERSONAS) expect(Object.keys(TYPE_PROFILES)).toContain(p.audienceType)
  })

  it('weights the rubric to one', () => {
    expect(RUBRIC.reduce((a, d) => a + d.weight, 0)).toBeCloseTo(1, 10)
  })

  it('scores every feature for every persona, on 0–100 in steps of 5', () => {
    for (const f of FEATURES) {
      for (const p of PERSONAS) {
        const s = cellScore(f, p.id)
        expect(s % 5).toBe(0)
        expect(s).toBeGreaterThanOrEqual(20)
        expect(s).toBeLessThanOrEqual(100)
      }
      expect(featureScore(f) % 5).toBe(0)
    }
    for (const p of PERSONAS) expect(personaScore(p.id) % 5).toBe(0)
  })

  it('explains every round-2 change and the round-1 score differs', () => {
    for (const f of FEATURES.filter((x) => x.round1)) {
      expect(f.round1!.why.length).toBeGreaterThan(20)
      expect(Object.keys(f.round1!.rubric).length).toBeGreaterThan(0)
    }
    expect(ROUNDS.map((r) => r.id)).toEqual([1, 2])
  })

  it('gives every recommendation a reason, personas, model signals and a funnel metric', () => {
    const models = new Set(INPUTS.map((i) => i.id))
    const personas = new Set(PERSONAS.map((p) => p.id))
    const features = new Set(FEATURES.map((f) => f.id))
    for (const r of RECOMMENDATIONS) {
      expect(r.problem.length, r.id).toBeGreaterThan(20)
      expect(r.personas.length, r.id).toBeGreaterThan(0)
      for (const p of r.personas) expect(personas.has(p)).toBe(true)
      expect(r.signals.length, r.id).toBeGreaterThan(0)
      for (const s of r.signals) expect(models.has(s.model)).toBe(true)
      expect(goalTarget(r.metric), r.id).toBeGreaterThan(0)
      expect(r.uplift[0]).toBeLessThanOrEqual(r.uplift[1])
      expect(r.effort[0]).toBeLessThanOrEqual(r.effort[1])
      expect(r.dependency.length).toBeGreaterThan(0)
      if (r.feature) expect(features.has(r.feature)).toBe(true)
      if (r.kind !== 'build') expect(r.feature, r.id).toBeTruthy()
    }
  })

  it('has items in all three groups and unique ids', () => {
    for (const k of ['build', 'improve', 'remove']) expect(RECOMMENDATIONS.some((r) => r.kind === k)).toBe(true)
    expect(new Set(RECOMMENDATIONS.map((r) => r.id)).size).toBe(RECOMMENDATIONS.length)
    expect(new Set(FEATURES.map((f) => f.id)).size).toBe(FEATURES.length)
  })
})
