import { describe, expect, it } from 'vitest'
import { CONCEPTS, HYBRID, ablation, overload, readerOf, robustness, testConcepts } from './progressConcepts'
import { generatePersonasV4 } from './personasV4'

describe('which Progress? five concepts, 1,000 personas (U284)', () => {
  it('trend rows lead the five, and keep the lead when every weight is moved', () => {
    expect(testConcepts()[0].concept.id).toBe('trends')
    expect(robustness()[testConcepts()[0].concept.id]).toBeGreaterThan(0.9)
  })
  it('everything on one page asks more than people have left; the hybrid almost never does', () => {
    expect(testConcepts().find((r) => r.concept.id === 'dashboard')!.overloaded).toBeGreaterThan(0.9)
    expect(generatePersonasV4().filter((p) => overload(HYBRID, readerOf(p)) > 0).length / 1000).toBeLessThan(0.05)
  })
  it('the hybrid is never entered in the contest it was made from; each part of it earns its place', () => {
    expect(CONCEPTS.some((c) => c.id === HYBRID.id)).toBe(false)
    for (const a of ablation()) expect(a.change, a.without).toBeLessThan(0)
  })
})
