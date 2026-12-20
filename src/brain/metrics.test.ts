import { describe, expect, it } from 'vitest'
import { GOALS } from '../admin/data/productGoals'
import { density, fmtMetric, metric, METRICS, settledAt, settling, slope, status } from './metrics'

describe('brain metric registry (U307)', () => {
  it('has unique ids, a definition, formula and simulated stand-in for each', () => {
    expect(new Set(METRICS.map((m) => m.id)).size).toBe(METRICS.length)
    for (const m of METRICS) for (const k of ['name', 'definition', 'formula', 'source', 'sim', 'targetFrom'] as const) expect(m[k], `${m.id}.${k}`).toBeTruthy()
  })

  it('takes every product target from Product goals and invents none', () => {
    for (const m of METRICS) {
      if (m.goal) expect(m.target).toBe(GOALS.find((g) => g.id === m.goal)!.target)
      else expect(m.target, m.id).toBeNull()
    }
  })

  it('covers the MVP goals the board scores, in all five groups', () => {
    for (const id of ['activation', 'felt', 'stateflip', 'd7', 'd30', 'chapters-week', 'cost-flip', 'goal-score', 'cost-chapter']) expect(metric(id), id).toBeTruthy()
    expect(new Set(METRICS.map((m) => m.group))).toEqual(new Set(['wellness', 'product', 'cost', 'brain', 'intelligence']))
  })

  it('formats and judges by direction', () => {
    const cost = metric('cost-flip')!
    expect(status(cost, cost.target! - 1)).toBe('met')
    expect(status(cost, cost.target! + 1)).toBe('missed')
    expect(status(metric('goal-score')!, 3)).toBe('none')
    expect(fmtMetric(cost, 4.5)).toBe('$4.50')
    expect(fmtMetric(metric('felt')!, 0.6)).toBe('60%')
  })

  it('velocity and density (U308): slope, per interaction and per dollar, settling', () => {
    expect(slope([[1, 0], [2, 2], [3, 4]])).toBe(2)
    expect(slope([[1, 5]])).toBe(0)
    expect(slope([[2, 1], [2, 3]])).toBe(0)
    expect(density(6, 3, 2)).toEqual({ perInteraction: 2, perDollar: 3 })
    expect(density(6, 0, 0)).toEqual({ perInteraction: null, perDollar: null })
    expect(settledAt([['a'], ['b'], ['c'], ['c']])).toBe(2)
    expect(settledAt([['a'], ['a']])).toBe(0)
    expect(settling([3, 3, 3, 1, 1, 1, 0, 0, 0])).toEqual({ early: 3, late: 0 })
    for (const id of ['velocity-goal', 'velocity-accuracy', 'velocity-weights', 'density-interaction', 'density-dollar']) expect(metric(id)?.group, id).toBe('intelligence')
  })
})
