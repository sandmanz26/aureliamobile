import { describe, expect, it } from 'vitest'
import { RULES } from './signalRules'
import { detailSources, featureChain, featuresFor, SOURCE_FEATURES } from './sourceFeatures'
import { DATA_SOURCES, sourceById } from './sourceRegistry'

describe('sourceFeatures', () => {
  it('lists features for every source with a detail page, and only for known sources', () => {
    for (const s of detailSources()) expect(featuresFor(s).length).toBeGreaterThan(0)
    for (const id of Object.keys(SOURCE_FEATURES)) expect(DATA_SOURCES.some((s) => s.id === id)).toBe(true)
  })
  it('uses only signals the registry says the source gives, and never claims a signal for a never-read feature', () => {
    for (const s of detailSources()) for (const ft of featuresFor(s)) {
      for (const sig of ft.signals) expect(s.signals).toContain(sig)
      if (ft.never) expect(ft.signals).toEqual([])
    }
  })
  it('maps every used signal to rules that exist', () => {
    const ids = new Set(RULES.map((r) => r.id))
    for (const s of detailSources()) for (const ft of featuresFor(s)) for (const r of featureChain(ft).rules) expect(ids.has(r)).toBe(true)
  })
  it('chains Apple Health honestly', () => {
    const ah = featuresFor(sourceById('apple-health')!)
    const by = (n: string) => featureChain(ah.find((x) => x.name === n)!)
    expect(by('Workouts')).toMatchObject({ state: 'used', rules: ['late-workout'] })
    expect(by('Workouts').areas).toEqual(['Sleep', 'Stress', 'Anxiety'])
    expect(by('State of Mind').state).toBe('not-used')
    expect(by('Steps').state).toBe('collected')
    expect(by('Resting heart rate').rules).toEqual(expect.arrayContaining(['poor-recovery', 'dose-down']))
  })
})
