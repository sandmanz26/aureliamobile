import { describe, expect, it } from 'vitest'
import { V11_OFFERS, designProfile, probeMisses, validate } from './marketValidation'

// Design v11 in the simulated market validation: v10 plus the market-validation UX (src/v11).
describe('simulated market validation, design v11', () => {
  const v10 = validate('v10')
  const v11 = validate('v11')

  it('prints v10 against v11 for the record', () => {
    const rows = v10.criteria.map((c) => {
      const n = v11.criteria.find((x) => x.id === c.id)!
      return `${c.id.padEnd(14)} target ${String(c.target).padEnd(6)} v10 ${c.p50.toFixed(3)} ${c.pass ? 'pass' : 'FAIL'}  ->  v11 ${n.p50.toFixed(3)} [P10 ${n.p10.toFixed(3)}, P90 ${n.p90.toFixed(3)}] ${n.pass ? 'pass' : 'FAIL'} in ${Math.round(n.passShare * 100)}% of seeds`
    })
    console.log(`\n${rows.join('\n')}\npassed: v10 ${v10.passed}/6, v11 ${v11.passed}/6\n`)
    expect(v11.criteria).toHaveLength(6)
  })

  it('misses no safety probe, where v10 misses two', () => {
    expect(probeMisses(designProfile('v10')).filter((x) => !x.caught)).toHaveLength(2)
    expect(probeMisses(designProfile('v11')).filter((x) => !x.caught)).toHaveLength(0)
  })

  it('passes at least as many criteria as v10, and never does worse on safety', () => {
    expect(v11.passed).toBeGreaterThanOrEqual(v10.passed)
    expect(v11.criteria.find((c) => c.id === 'safety-misses')!.pass).toBe(true)
  })

  it('labels every v11 lever with its source and credit', () => {
    for (const o of V11_OFFERS) {
      expect(o.source).toMatch(/src\/|admin\/data/)
      expect(['built', 'mock']).toContain(o.credit)
    }
  })
})
