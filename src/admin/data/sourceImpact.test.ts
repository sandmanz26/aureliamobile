import { describe, expect, it } from 'vitest'
import type { SimData } from './simulation/simulation'
import raw from './simulation/seriesB-iteration1.json'
import { impactTotals, rulesFor, sourceImpact, statusOf } from './sourceImpact'
import { RULES } from './signalRules'
import { sourceById } from './sourceRegistry'

const d = raw as unknown as SimData
const by = (id: string) => sourceImpact(d).find((x) => x.source.id === id)!

describe('sourceImpact', () => {
  it('maps only to rules that exist', () => {
    const ids = new Set(RULES.map((r) => r.id))
    for (const x of sourceImpact(null)) for (const r of x.rules) expect(ids.has(r)).toBe(true)
  })
  it('gives Todoist the late-tasks rule and Garmin the stress and energy rules', () => {
    expect(rulesFor(sourceById('todoist')!)).toContain('late-tasks')
    expect(rulesFor(sourceById('garmin')!)).toEqual(expect.arrayContaining(['high-stress', 'low-energy', 'dose-down']))
    expect(rulesFor(sourceById('location')!)).toEqual([])
  })
  it('marks open decisions and live sources', () => {
    expect(statusOf(sourceById('whoop')!)).toBe('decision')
    expect(statusOf(sourceById('apple-health')!)).toBe('live')
  })
  it('counts Series B iteration 1 honestly', () => {
    expect(by('garmin').personas).toEqual([])
    expect(by('garmin').fired).toBe(0)
    expect(by('todoist').byRule['late-tasks'].fired).toBe(27)
    expect(by('health-connect').byRule.missing.fired).toBe(3)
    const t = impactTotals(d)
    expect(t.personas).toBe(10)
    // J423: with the natural-turns composer, the brain's reminder move (out of the kids' bedtime) now decides Siti's
    // chapter 2 (played on the third day at p 0.67 instead of 0.57): 0 → 1 outcome changed by data sources.
    expect(t.changed).toBe(1)
  })
})
