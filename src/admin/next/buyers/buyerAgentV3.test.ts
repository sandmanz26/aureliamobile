import { describe, expect, it } from 'vitest'
import { BUYER_AGENT_VERSION, BUYER_AGENT_VERSIONS, runV2Buyers, v2Tallies } from '../../data/buyerAgentV2'
import { generatePersonasV5 } from '../../data/personasV5'

// Snapshot buyer agent v2 BEFORE the prepared module is imported or run.
const before = JSON.stringify({ t: v2Tallies(runV2Buyers()), versions: BUYER_AGENT_VERSIONS, v: BUYER_AGENT_VERSION })

describe('buyer agent v3 on AKP 2.1 (prepared)', async () => {
  const mod = await import('./buyerAgentV3')
  const c = mod.compareBuyers()

  it('leaves buyer agent v2 unchanged (294 of 975, $70)', () => {
    mod.runV3Buyers()
    expect(JSON.stringify({ t: v2Tallies(runV2Buyers()), versions: BUYER_AGENT_VERSIONS, v: BUYER_AGENT_VERSION })).toBe(before)
    expect(c.v2.buyers).toBe(294)
    expect(c.v2.n).toBe(975)
    expect(c.v2.bestPrice).toBe(70)
    expect(BUYER_AGENT_VERSIONS.map((v) => v.version)).toEqual([1, 2])
  })

  it('is versioned v3, prepared', () => {
    expect(c.version.version).toBe(3)
    expect(c.version.status).toBe('prepared')
  })

  it('is deterministic for its seed', () => {
    const a = JSON.stringify(mod.runV3Buyers(mod.V3_SEED + 1))
    expect(JSON.stringify(mod.runV3Buyers(mod.V3_SEED + 1))).toBe(a)
    expect(JSON.stringify(mod.runV3Buyers())).toBe(JSON.stringify(mod.runV3Buyers()))
  })

  it('runs one buyer per v5 person, every cluster, with their own StateFlip', () => {
    const ps = generatePersonasV5()
    const bs = mod.runV3Buyers()
    expect(bs.length).toBe(ps.length)
    expect(c.v3.clusters).toBe(195)
    bs.forEach((b, i) => {
      expect(b.personaId).toBe(ps[i].id)
      expect(b.cluster).toBe(ps[i].cluster.name)
    })
    expect(bs.filter((b, i) => b.flipId === ps[i].primary.id).length).toBe(bs.length)
  })

  it('keeps its numbers internally consistent', () => {
    const t = c.v3Tallies
    expect(t.buyers).toBe(mod.runV3Buyers().filter((b) => b.buys).length)
    expect(c.v3.conversion).toBeCloseTo(t.buyers / t.n, 2)
    expect(t.offers.reduce((s, o) => s + o.n, 0)).toBe(t.n)
    expect(t.offers.reduce((s, o) => s + o.buyers, 0)).toBe(t.buyers)
    expect(t.objections.reduce((s, o) => s + o.count, 0)).toBe(t.n - t.buyers)
    const dims = mod.byDimension(mod.runV3Buyers())
    expect(dims.objections.reduce((s, d) => s + d.count, 0)).toBe(t.n - t.buyers)
    expect(dims.offers.reduce((s, o) => s + o.buyers, 0)).toBe(t.buyers)
    for (const d of [...Object.values(mod.OBJECTION_DIM), ...Object.values(mod.OFFER_DIM)]) expect(mod.dimName(d)).not.toBe(d)
  })
})
