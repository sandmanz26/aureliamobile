import { describe, expect, it } from 'vitest'
import { NEG_WEIGHT, POS_WEIGHT, WeightBook, band, evidence, freshWeight, mean, normalFrom, rank, sd, thompson, trend, updateWeight } from './akpWeights'

describe('learned weights, minus heavy and plus light (U308)', () => {
  it('starts at 0.5 with a wide band', () => {
    const w = freshWeight('x', 'X', 'akp')
    expect(mean(w)).toBe(0.5)
    expect(sd(w)).toBeGreaterThan(0.2)
    expect(band(w)[0]).toBeLessThan(0.2)
  })

  it('a minus moves the weight twice as much as the same plus', () => {
    expect(NEG_WEIGHT / POS_WEIGHT).toBe(2)
    expect(evidence(2)).toEqual({ pos: 1, neg: 0 })
    expect(evidence(-2)).toEqual({ pos: 0, neg: 2 })
    const w = freshWeight('x', 'X', 'akp')
    const up = updateWeight(w, 2), down = updateWeight(w, -2)
    expect(mean(up) - 0.5).toBeGreaterThan(0)
    expect(0.5 - mean(down)).toBeGreaterThan(mean(up) - 0.5)
    // +2 and −1 cancel out exactly
    expect(mean(updateWeight(updateWeight(w, 2), -1))).toBe(0.5)
  })

  it('never mutates, keeps history, narrows with evidence and reports a trend', () => {
    const w = freshWeight('x', 'X', 'akp')
    let v = w
    for (let i = 0; i < 6; i++) v = updateWeight(v, 1)
    expect(w.n).toBe(0)
    expect(v.n).toBe(6)
    expect(v.history).toHaveLength(6)
    expect(sd(v)).toBeLessThan(sd(w))
    expect(trend(v)).toBeGreaterThan(0)
    expect(trend(w)).toBe(0)
  })

  it('ranks by weight, then evidence', () => {
    const a = updateWeight(freshWeight('a', 'A', 'akp'), 2)
    const b = updateWeight(freshWeight('b', 'B', 'akp'), -2)
    const c = freshWeight('c', 'C', 'akp')
    expect(rank([b, c, a]).map((x) => x.id)).toEqual(['a', 'c', 'b'])
  })

  it('Thompson sampling: deterministic given the uniforms, explores an unknown candidate sometimes', () => {
    expect(normalFrom(0.5, 0)).toBeCloseTo(Math.sqrt(-2 * Math.log(0.5)), 6)
    let known = freshWeight('k', 'Known good', 'akp')
    for (let i = 0; i < 20; i++) known = updateWeight(known, 1)
    const unknown = freshWeight('u', 'Unknown', 'akp')
    const median = thompson([known, unknown], () => [0.5, 0.25]) // z = 0: means decide
    expect(median.pick.id).toBe('k')
    const lucky = thompson([known, unknown], (id) => (id === 'u' ? [0.01, 0] : [0.5, 0.25]))
    expect(lucky.pick.id).toBe('u')
    expect(lucky.draws).toHaveLength(2)
    expect(() => thompson([], () => [0.5, 0.5])).toThrow()
  })

  it('a weight book updates by id', () => {
    const b = new WeightBook('agent')
    b.update('Front coach', 'Front coach', 2)
    b.update('Front coach', 'Front coach', -1)
    expect(b.get('Front coach').n).toBe(2)
    expect(b.ranked()[0].id).toBe('Front coach')
    expect(b.has('nobody')).toBe(false)
  })
})
