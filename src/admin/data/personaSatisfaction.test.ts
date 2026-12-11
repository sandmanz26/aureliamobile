import { describe, expect, it } from 'vitest'
import { PERSONAS } from './featureReview'
import { audienceTypeSatisfaction, personaSatisfaction, weakestPersonas } from './personaSatisfaction'

describe('persona satisfaction', () => {
  it('covers the six personas and all 1,000 agents', () => {
    const rows = personaSatisfaction()
    expect(rows.map((r) => r.id)).toEqual(PERSONAS.map((p) => p.id))
    expect(rows.reduce((t, r) => t + r.v10.agents, 0)).toBe(1000)
    for (const r of rows) {
      expect(r.v10.satisfaction).toBeGreaterThanOrEqual(r.v5.satisfaction)
      expect(r.v10.wouldContinue).toBeGreaterThanOrEqual(0)
      for (const x of r.raise) expect(x.gain).toBeGreaterThan(0)
    }
    expect(weakestPersonas(2)).toHaveLength(2)
  })

  it('has the 38 audience types for the drawer', () => {
    const t = audienceTypeSatisfaction()
    expect(t).toHaveLength(38)
    expect(t.every((x) => x.persona !== null)).toBe(true)
  })
})
