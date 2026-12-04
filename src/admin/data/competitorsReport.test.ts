import { describe, expect, it } from 'vitest'
import { COMPARE_ROWS, COMPETITORS, COMPETITOR_SUMMARY } from './competitorsReport'

describe('competitors report (A13)', () => {
  it('covers the three competitors, each with cited https sources', () => {
    expect(COMPETITORS.map((c) => c.id)).toEqual(['calm', 'headspace', 'wakingup'])
    for (const c of COMPETITORS) {
      expect(c.sources.length, c.id).toBeGreaterThan(0)
      for (const s of c.sources) expect(s.url, c.id).toMatch(/^https:\/\//)
    }
  })
  it('fills every cell of the comparison and keeps the summary short', () => {
    for (const r of COMPARE_ROWS) for (const v of Object.values(r)) expect(v.trim(), r.label).not.toBe('')
    expect(COMPETITOR_SUMMARY.length).toBeLessThanOrEqual(8)
  })
  it('never names the business owner', () => {
    expect(JSON.stringify([COMPETITORS, COMPARE_ROWS, COMPETITOR_SUMMARY])).not.toMatch(/Eugene/)
  })
})
