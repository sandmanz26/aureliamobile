import { describe, expect, it } from 'vitest'
import { METRICS } from '../../../brain/metrics'
import { VALUES, valuesOnBoard } from './iterationValues'
import { ITERATIONS, MODULES, MODULE_IDS, TAB_ORDER, boardTabs, displayRunName, hasModule, tabMeasured, type IterationEntry } from './simulation'

describe('the iteration registry (U309)', () => {
  it('every declared module, metric and value exists', () => {
    for (const it of ITERATIONS) {
      for (const m of it.modules) expect(MODULE_IDS).toContain(m)
      for (const m of it.metrics) expect(METRICS.map((x) => x.id)).toContain(m)
      for (const v of it.values) expect(VALUES.map((x) => x.id)).toContain(v)
    }
    for (const m of MODULE_IDS) expect(TAB_ORDER).toContain(MODULES[m].tab)
  })

  it('Iteration 1st has every module today, and its old name maps to the new one', () => {
    expect(ITERATIONS[0].label).toBe('Iteration 1st')
    expect(ITERATIONS[0].id).toBe('series-b-iteration-1')
    expect(boardTabs()).toEqual(TAB_ORDER)
    expect(displayRunName('Series B · Iteration 1-control: x')).toBe('Iteration 1st-control: x')
  })

  it('a later iteration with a new module plugs in; an older one without it reads as not measured', () => {
    const older: IterationEntry = { ...ITERATIONS[0], id: 'old', modules: ['outcomes', 'replay'], values: ['stateflips'] }
    const later: IterationEntry = { ...ITERATIONS[0], id: 'new', values: [...ITERATIONS[0].values, 'goal-score'] }
    expect(hasModule(older, 'multiSeed')).toBe(false)
    expect(tabMeasured(older, 'learning')).toBe(false)
    expect(tabMeasured(older, 'results')).toBe(true)
    expect(boardTabs([older])).toEqual(['results', 'simulation'])
    expect(boardTabs([older, later])).toEqual(TAB_ORDER)
    expect(valuesOnBoard([older.values, later.values]).map((v) => v.id)).toEqual(VALUES.map((v) => v.id))
  })
})
