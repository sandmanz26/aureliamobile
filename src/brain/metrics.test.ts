import { describe, expect, it } from 'vitest'
import { GOALS } from '../admin/data/productGoals'
import { fmtMetric, metric, METRICS, status } from './metrics'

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

  it('covers the MVP goals the board scores, in all four groups', () => {
    for (const id of ['activation', 'felt', 'stateflip', 'd7', 'd30', 'chapters-week', 'cost-flip', 'goal-score', 'cost-chapter']) expect(metric(id), id).toBeTruthy()
    expect(new Set(METRICS.map((m) => m.group))).toEqual(new Set(['wellness', 'product', 'cost', 'brain']))
  })

  it('formats and judges by direction', () => {
    const cost = metric('cost-flip')!
    expect(status(cost, cost.target! - 1)).toBe('met')
    expect(status(cost, cost.target! + 1)).toBe('missed')
    expect(status(metric('goal-score')!, 3)).toBe('none')
    expect(fmtMetric(cost, 4.5)).toBe('$4.50')
    expect(fmtMetric(metric('felt')!, 0.6)).toBe('60%')
  })
})
