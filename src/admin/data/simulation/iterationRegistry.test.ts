import { describe, expect, it } from 'vitest'
import { METRICS } from '../../../brain/metrics'
import { VALUES, valuesOnBoard } from './iterationValues'
import { FROM_4_ON, ITERATIONS, MODULES, MODULE_IDS, TAB_ORDER, boardTabs, displayRunName, hasModule, iterationById, tabMeasured, type IterationEntry } from './simulation'

describe('the iteration registry (U309)', () => {
  it('every declared module, metric and value exists', () => {
    for (const it of ITERATIONS) {
      for (const m of it.modules) expect(MODULE_IDS).toContain(m)
      for (const m of it.metrics) expect(METRICS.map((x) => x.id)).toContain(m)
      for (const v of it.values) expect(VALUES.map((x) => x.id)).toContain(v)
    }
    for (const m of MODULE_IDS) expect(TAB_ORDER).toContain(MODULES[m].tab)
  })

  it('newest first; each iteration declares what it measured; old names map to new ones', () => {
    const by = (id: string) => ITERATIONS.find((x) => x.id === id)!
    expect(ITERATIONS.at(-1)!.id).toBe('series-b-iteration-1')
    expect(by('series-b-iteration-1').label).toBe('Iteration 1st')
    expect(by('series-b-iteration-2').label).toBe('Iteration 2nd')
    expect(by('series-b-iteration-3').label).toBe('Iteration 3rd')
    expect(by('series-b-iteration-4').label).toBe('Iteration 4th')
    // U313 (J420): Iteration 4th is one iteration (two attempts); its old rerun id is an alias, not an entry.
    expect(ITERATIONS.some((x) => x.id === 'series-b-iteration-4-rerun')).toBe(false)
    expect(iterationById('series-b-iteration-4-rerun')?.id).toBe('series-b-iteration-4')
    const NEW3 = ['safety', 'replyVariety', 'ablations', 'insightAgent', 'lifeEvents']
    const NEW4 = ['improvement', 'poolDiagnosis', 'featureNeeds', 'uiNeeds']
    // J431 (U324): the way-back section is 5th's own; 1st to 4th read “not measured”.
    const NEW5 = ['wayBack']
    // J432 (U325): the life-event section is 6th's own.
    const NEW6 = ['lifeView']
    expect(MODULE_IDS.filter((m) => !hasModule(by('series-b-iteration-1'), m))).toEqual(['vsBaseline', 'expectedActual', ...NEW3, ...NEW4, ...NEW5, ...NEW6])
    expect(MODULE_IDS.filter((m) => !hasModule(by('series-b-iteration-2'), m))).toEqual([...NEW3, ...NEW4, ...NEW5, ...NEW6])
    expect(MODULE_IDS.filter((m) => !hasModule(by('series-b-iteration-3'), m))).toEqual([...NEW4, ...NEW5, ...NEW6])
    for (const id of ['series-b-iteration-4']) expect(MODULE_IDS.filter((m) => !hasModule(by(id), m))).toEqual(['safety', 'replyVariety', 'ablations', 'insightAgent', ...NEW5, ...NEW6])
    expect(boardTabs()).toEqual(TAB_ORDER)
    expect(displayRunName('Series B · Iteration 2 (one change)')).toBe('Iteration 2nd (one change)')
    expect(displayRunName('Series B · Iteration 1-control: x')).toBe('Iteration 1st-control: x')
  })

  it('a later iteration with a new module plugs in; an older one without it reads as not measured', () => {
    const older: IterationEntry = { ...ITERATIONS[0], id: 'old', modules: ['outcomes', 'replay'], values: ['stateflips'] }
    const full = ITERATIONS.find((x) => x.id === 'series-b-iteration-4')!
    const later: IterationEntry = { ...full, id: 'new', values: [...full.values, 'goal-score'] }
    expect(hasModule(older, 'multiSeed')).toBe(false)
    expect(tabMeasured(older, 'learning')).toBe(false)
    expect(tabMeasured(older, 'results')).toBe(true)
    expect(boardTabs([older])).toEqual(['results', 'simulation'])
    expect(boardTabs([older, later])).toEqual(TAB_ORDER)
    expect(valuesOnBoard([older.values, later.values]).map((v) => v.id)).toEqual(VALUES.map((v) => v.id))
  })

  it('every iteration from 2nd on says what changed, what was added and what stayed; the first is the baseline (J417)', () => {
    const oldest = ITERATIONS[ITERATIONS.length - 1]
    expect(oldest.changes.baseline).toBe(true)
    for (const it of ITERATIONS.slice(0, -1)) {
      const c = it.changes
      if (c.baseline) throw new Error(`${it.id} has no changes`)
      expect(ITERATIONS.some((x) => x.id === c.against)).toBe(true)
      expect(c.changed.length).toBeGreaterThan(0)
      expect(c.added.length).toBeGreaterThan(0)
      expect(c.same.length).toBeGreaterThan(0)
      for (const l of [...c.changed, ...c.added]) expect(l.tip.length).toBeGreaterThan(l.text.length)
    }
    for (const it of ITERATIONS) expect(hasModule(it, 'changes')).toBe(true)
  })

  it('every iteration from 4th on carries feature needs; 1st to 3rd do not (U314, J421)', () => {
    const fourth = ITERATIONS.findIndex((x) => x.id === 'series-b-iteration-4')
    expect(fourth).toBeGreaterThanOrEqual(0)
    ITERATIONS.forEach((it, i) => {
      // newest first: everything at or before 4th's index is 4th or later
      for (const m of FROM_4_ON) expect(hasModule(it, m), `${it.id} ${m}`).toBe(i <= fourth)
    })
    expect(MODULES.featureNeeds.tab).toBe('results')
    expect(MODULES.uiNeeds.tab).toBe('next')
  })
})
