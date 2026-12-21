import { describe, expect, it } from 'vitest'
import { TREND, keptPath, keptSums } from './trend'
import { trendFixture } from './trendFixture'

/** J447: the header trend's kept product path, for the real series and for any N (a 30- and a 50-step fixture). */
describe('kept path (J447)', () => {
  it('the real series: 1st → 3rd → 5th·2 → 7th → 8th (2nd folded: Same)', () => {
    expect(keptPath(TREND).map((id) => id.replace(/^.*-/, ''))).toEqual(['1', '3', '5b', '7a1', '8a1'])
  })
  it('the running sum is the kept steps’ paired changes added up (folded steps included)', () => {
    const sum = (m: 'mood' | 'played') => ['2', '3', '5b', '7a1', '8a1'].reduce((a, k) => a + TREND.steps.find((s) => s.id.endsWith(`-${k}`))!.points[m].delta, 0)
    expect(keptSums('mood').at(-1)!.sum).toBeCloseTo(sum('mood'), 4)
    expect(keptSums('played').at(-1)!.sum).toBeCloseTo(sum('played'), 4)
    expect(keptSums('mood').map((p) => p.id)).toEqual(keptPath())
  })
  it.each([30, 50])('a %i-step fixture: every kept step is Better (or the baseline) and built on the one before', (n) => {
    const t = trendFixture(n)
    expect(t.steps).toHaveLength(n)
    const path = keptPath(t)
    expect(path[0]).toBe(t.baseline)
    for (const id of path.slice(1)) expect(t.steps.find((s) => s.id === id)!.verdict).toBe('better')
    for (let i = 1; i < path.length; i++) expect(t.steps.find((s) => s.id === path[i])!.baseline).toBe(path[i - 1])
    expect(trendFixture(n)).toEqual(t)
  })
})
