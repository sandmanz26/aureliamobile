import { describe, expect, it } from 'vitest'
import data from './iteration9b.json'
import { armMeans, gateRisks, type Data9b } from './iteration9b'

const d = data as unknown as Data9b

describe('iteration 9b (J466, exploratory)', () => {
  it('has three people with both arms side by side and a judge score for each', () => {
    expect(d.personas.map((p) => p.id)).toEqual(['maya', 'hana', 'noor'])
    for (const p of d.personas) for (const c of p.chapters) for (const r of c.rows) expect(r.brain.length).toBeGreaterThan(0)
    const m = armMeans(d)
    for (const v of [...Object.values(m.ai), ...Object.values(m.brain)]) expect(v).toBeGreaterThanOrEqual(1)
  })
  it('every id the AI coach cites is in the catalogue snapshot', () => {
    for (const p of d.personas) for (const c of p.chapters) for (const r of c.rows) for (const x of r.cited) expect(x.valid, x.id).toBe(true)
    expect(d.gate.ai.catalogue.invalid).toEqual([])
  })
  it('reports the AI arm gate as found (not zero) and lists each finding as a risk', () => {
    const n = d.gate.ai.j423.length + d.gate.ai.zero.length
    expect(gateRisks(d).length).toBeGreaterThanOrEqual(n)
    expect(d.gate.ai.medical).toEqual([])
  })
  it('costs the AI chat per StateFlip under the $4.98 target at every tier', () => {
    for (const p of d.personas) for (const t of Object.values(p.cost.byTier)) expect(t.perStateFlip).toBeLessThan(d.target)
  })
})
