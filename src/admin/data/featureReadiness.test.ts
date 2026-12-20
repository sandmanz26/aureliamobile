import { describe, expect, it } from 'vitest'
import { APPROVED_FEATURE_IDS } from './productGoals'
import { STAGES, featureReadiness, readinessOf, stageTotals } from './featureReadiness'

describe('feature readiness', () => {
  it('lists the seven approved features first, then the v10 extras and the review items', () => {
    const rows = featureReadiness()
    expect(rows.slice(0, 7).map((r) => r.id)).toEqual(APPROVED_FEATURE_IDS)
    expect(rows.some((r) => r.kind === 'v10 extra')).toBe(true)
    expect(rows.some((r) => r.kind === 'review')).toBe(true)
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
  })

  it('never credits a backend or a review that does not exist', () => {
    for (const r of featureReadiness()) {
      expect(r.stages.backend === null || r.stages.backend === 0).toBe(true)
      expect(r.stages.reviewed === null || r.stages.reviewed === 0).toBe(true)
    }
    expect(stageTotals().find((s) => s.id === 'backend')!.done).toBe(0)
  })

  it('weights the applicable stages', () => {
    expect(STAGES.reduce((t, s) => t + s.weight, 0)).toBe(100)
    expect(readinessOf({ model: 1, ui: 0.5, backend: 0, reviewed: 0 })).toBe(38)
    expect(readinessOf({ model: 1, ui: 1, backend: null, reviewed: 0 })).toBe(71)
  })
})
