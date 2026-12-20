import { describe, expect, it } from 'vitest'
import { BUYER_RUNS, priceRange } from './buyerRuns'
import { v8Tallies } from './buyerRunV8'
import { v9Tallies } from './buyerRunV9'
import { buyerTests } from './buyerTestList'

describe('buyer test list (U164)', () => {
  const tests = buyerTests()

  it('lists every run, newest first, with test 9 marked latest', () => {
    expect(tests.map((t) => t.version)).toEqual([...BUYER_RUNS.map((r) => r.version), 8, 9].reverse())
    expect(tests[0].version).toBe(9)
    expect(tests.filter((t) => t.latest).map((t) => t.version)).toEqual([9])
  })

  it('every test has a non-empty "made of" and "changed"; test 1 says first test', () => {
    for (const t of tests) {
      expect(t.what.length).toBeGreaterThan(10)
      expect(t.madeOf.length).toBeGreaterThanOrEqual(6)
      for (const m of t.madeOf) expect(m.value.length, `test ${t.version} ${m.label}`).toBeGreaterThan(3)
      expect(t.changed.lines.length).toBeGreaterThan(0)
      expect(t.objections.length).toBeGreaterThan(0)
      expect(t.full.to.length).toBeGreaterThan(3)
    }
    const first = tests.find((t) => t.version === 1)!
    expect(first.changed.first).toBe(true)
    expect(first.changed.lines[0].text).toMatch(/first test/)
    expect(first.delta).toBeNull()
    expect(tests.filter((t) => t.version !== 1).every((t) => !t.changed.first && t.delta && t.previous)).toBe(true)
    expect(tests.find((t) => t.version === 9)!.madeOf.find((m) => m.label === 'AKPs used')!.value).toMatch(/^\d+ catalogue AKPs/)
  })

  it('numbers equal the run data', () => {
    for (const run of BUYER_RUNS) {
      const t = tests.find((x) => x.version === run.version)!
      expect(t.panel.size).toBe(run.answers.length)
      expect(t.tryB).toEqual({ k: run.answers.filter((a) => a.tries === 'yes').length, n: run.answers.length })
      expect(t.payB).toEqual({ k: run.answers.filter((a) => a.pays === 'yes').length, n: run.answers.length })
      const band = priceRange(run.answers)
      expect(t.fair).toEqual({ low: band.low, high: band.high })
    }
    const x8 = v8Tallies()
    const x9 = v9Tallies()
    const t8 = tests.find((t) => t.version === 8)!
    const t9 = tests.find((t) => t.version === 9)!
    expect([t8.panel.size, t8.tryB.k, t8.payB.k, t8.payA!.k]).toEqual([x8.n, x8.tryB.yes, x8.payB.yes, x8.payA.yes])
    expect([t9.panel.size, t9.tryB.k, t9.payB.k, t9.payA!.k, t9.panel.excluded]).toEqual([x9.n, x9.tryB.yes, x9.payB.yes, x9.payA.yes, x9.excluded])
    const share = (c: { k: number; n: number }) => c.k / c.n
    expect(t9.delta!.pay).toBeCloseTo(Math.round((share(t9.payB) - share(t8.payB)) * 1000) / 10, 5)
    expect(t9.changed.flips!.count).toBe(x9.payUp.length + x9.payDown.length)
  })
})
