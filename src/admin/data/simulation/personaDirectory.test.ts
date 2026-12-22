import { describe, expect, it } from 'vitest'
import { buildPersonaSheet, type PersonaSheet } from './personaSheet'
import { ageBand, compareByGroup, directoryRow, filterRows, groupsOf, sourceKind, summaryOf } from './personaDirectory'
import type { SimData } from './simulation'
import RAW from './seriesB-iteration8a1.json'

const d = RAW as unknown as SimData
const IT = { id: 'series-b-iteration-8a1', label: 'Iteration 8th, attempt 1' }
const sheets = d.personas.map((p) => buildPersonaSheet(p, IT))
const keysOf = (s: PersonaSheet) => s.panels.flatMap((p) => p.stats.map((x) => `${p.id}:${x.key}`)).sort()

describe('persona directory and layered detail (J462)', () => {
  it('drops no attribute: every stat of the sheet sits in exactly one group', () => {
    for (const s of sheets) {
      const groups = groupsOf(s)
      const grouped = groups.flatMap((g) => g.parts.flatMap((p) => p.stats.map((x) => `${p.id}:${x.key}`))).sort()
      expect(grouped).toEqual(keysOf(s))
      expect(groups.reduce((n, g) => n + g.count, 0)).toBe(grouped.length)
      for (const g of groups) expect(g.summary.length).toBeGreaterThan(0)
    }
  })

  it('stays generic: a new panel or a new attribute row still appears, in a group', () => {
    const s = sheets[0]
    const extra: PersonaSheet = {
      ...s,
      panels: [...s.panels, { id: 'use-newgroup', title: 'New group', stats: [{ key: 'newgroup.knob', label: 'Knob', value: '3', source: 'A-use' }] }, { id: 'later', title: 'Later', stats: [{ key: 'x', label: 'X', value: '1', source: 'A-x' }] }],
    }
    const g = groupsOf(extra)
    expect(g.find((x) => x.id === 'app')!.parts.some((p) => p.id === 'use-newgroup')).toBe(true)
    expect(g.find((x) => x.id === 'later')!.count).toBe(1)
  })

  it('names sources in plain words', () => {
    expect(sourceKind('measured · Iteration 8th')).toBe('measured')
    expect(sourceKind('seriesB-report')).toBe('measured')
    expect(sourceKind('Brysbaert 2019')).toBe('research')
    expect(sourceKind('WCAG 2.1 1.4.4 (share assumed)')).toBe('research')
    expect(sourceKind('A-psych')).toBe('assumption')
    expect(sourceKind('J448 persona-psychology.json')).toBe('assumption')
  })

  it('summarises in plain words and big numbers, copied from the sheet', () => {
    const maya = d.personas.find((p) => p.id === 'maya')!
    const s = buildPersonaSheet(maya, IT)
    const sm = summaryOf(s, maya.start)
    expect(sm.who).toContain(String(maya.age))
    expect(sm.tiles.find((t) => t.label === 'Reached')!.value).toBe(`${maya.end.ch} of ${maya.plan.flipChapter}`)
    expect(sm.now).toContain(s.status.label)
  })

  it('filters, sorts and compares', () => {
    const rows = d.personas.map((p, i) => directoryRow(p, sheets[i]))
    expect(filterRows(rows, { q: '', need: '', status: '', band: '' }, 'age').map((r) => r.age)).toEqual([...rows.map((r) => r.age)].sort((a, b) => a - b))
    expect(filterRows(rows, { q: 'maya', need: '', status: '', band: '' }, 'name').map((r) => r.id)).toEqual(['maya'])
    expect(filterRows(rows, { q: '', need: '', status: '', band: '45+' }, 'name').every((r) => r.age >= 45)).toBe(true)
    expect(ageBand(29)).toBe('under 30')
    const cmp = compareByGroup(sheets[0], sheets[1])
    expect(cmp.some((r) => !r.same)).toBe(true)
    expect(cmp.find((r) => r.label === 'Openness')).toBeTruthy()
  })
})
