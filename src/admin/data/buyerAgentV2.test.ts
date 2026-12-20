import { describe, expect, it } from 'vitest'
import { BUYER_AGENT_VERSION, BUYER_AGENT_VERSIONS, OFFERS, PER_CLUSTER, V2_SEED, runV2Buyers, v1Headline, v2Deltas, v2Findings, v2Tallies } from './buyerAgentV2'
import { v9Tallies } from './buyerRunV9'

describe('buyer agent v2 (U197)', () => {
  it('is versioned: the registry ends on this module and numbers count up', () => {
    expect(BUYER_AGENT_VERSION).toBe(2)
    expect(BUYER_AGENT_VERSIONS.map((v) => v.version)).toEqual([1, 2])
    expect(v2Tallies().version).toBe(BUYER_AGENT_VERSION)
  })

  it('is deterministic: the same seed gives the same buyers', () => {
    expect(JSON.stringify(runV2Buyers(V2_SEED + 1))).toBe(JSON.stringify(runV2Buyers(V2_SEED + 1)))
    expect(JSON.stringify(runV2Buyers())).toBe(JSON.stringify(runV2Buyers(V2_SEED)))
    expect(v2Tallies().buyers).toBe(V2_PIN.buyers)
    expect(v2Tallies().bestPrice).toBe(V2_PIN.bestPrice)
  })

  it('has one buyer per cluster × persona and shares that sum', () => {
    const x = v2Tallies()
    expect(x.clusters).toBe(195)
    expect(x.n).toBe(195 * PER_CLUSTER)
    expect(x.offers.map((o) => o.offer)).toEqual(OFFERS)
    expect(x.offers.reduce((t, o) => t + o.n, 0)).toBe(x.n)
    expect(x.offers.reduce((t, o) => t + o.buyers, 0)).toBe(x.buyers)
    expect(x.objections.reduce((t, o) => t + o.count, 0) + x.buyers).toBe(x.n)
    expect(x.states.reduce((t, s) => t + s.n, 0)).toBe(x.n)
    expect(x.clusters_.reduce((t, r) => t + r.n, 0)).toBe(x.n)
    expect(x.segments.reduce((t, r) => t + r.n, 0)).toBe(x.n)
    expect(x.business.reduce((t, r) => t + r.n, 0)).toBe(x.n)
  })

  it('ranks by margin × likelihood, highest first', () => {
    const r = v2Tallies().clusters_
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score)
  })

  it('every buyer is consistent: buys only with a price, margin = revenue − cost', () => {
    for (const b of runV2Buyers()) {
      if (b.buys) expect(b.price).not.toBeNull()
      expect(b.objection === 'none').toBe(b.buys)
      expect(Math.abs(b.margin - (b.revenue - b.cost))).toBeLessThan(0.02)
      expect(b.p).toBeGreaterThanOrEqual(0)
      expect(b.p).toBeLessThanOrEqual(0.95)
    }
  })

  it('leaves v1 unchanged (test 9 pinned)', () => {
    const x = v9Tallies()
    expect([x.n, x.payA.yes, x.payB.yes, x.paidA, x.paidB]).toEqual(V1_PIN)
    expect(v1Headline().payYes).toBe(x.payB.yes)
  })

  it('writes deltas and findings', () => {
    expect(v2Deltas().length).toBe(5)
    expect(v2Findings().length).toBe(5)
  })
})

const V1_PIN = [975, 170, 245, 286.5, 373]
const V2_PIN = { buyers: 294, bestPrice: 70 }
