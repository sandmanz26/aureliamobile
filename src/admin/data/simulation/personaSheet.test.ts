import { describe, expect, it } from 'vitest'
import { buildPersonaSheet, compareRows, formatValue, playStats, statsFrom } from './personaSheet'
import type { SimData } from './simulation'
import RAW from './seriesB-iteration8a1.json'

const d = RAW as unknown as SimData
const IT = { id: 'series-b-iteration-8a1', label: 'Iteration 8th, attempt 1' }

describe('persona character sheet loader (J460)', () => {
  it('builds every panel for every persona, from the files', () => {
    for (const p of d.personas) {
      const s = buildPersonaSheet(p, IT)
      expect(s.panels.map((x) => x.id)).toEqual(expect.arrayContaining(['personality', 'ai', 'use', 'texting', 'life', 'status']))
      expect(s.bigFive).toHaveLength(5)
      expect(s.mbti).toMatch(/^[EI][NS][FT][JP]$/)
      for (const panel of s.panels) for (const st of panel.stats) expect(st.source).toBeTruthy()
    }
  })

  it('status follows the run: outcome, chapter and the measured texting stats of that iteration', () => {
    const maya = d.personas.find((p) => p.id === 'maya')!
    const s = buildPersonaSheet(maya, IT)
    expect(s.status.kind).toBe(maya.end.outcome === 'care' ? 'paused' : maya.end.outcome === 'drop' ? 'dropped' : 'flipped')
    const status = s.panels.find((p) => p.id === 'status')!
    expect(status.stats.find((x) => x.key === 'reached')!.value).toBe(`${maya.end.ch} of ${maya.plan.flipChapter}`)
    expect(status.stats.find((x) => x.key === 'played')!.value).toBe(String(playStats(maya).played))
    const texting = s.panels.find((p) => p.id === 'texting')!
    expect(texting.stats.some((x) => x.source.startsWith('measured'))).toBe(true)
    // an iteration texting-norms does not cover says so instead of borrowing numbers
    const other = buildPersonaSheet(maya, { id: 'series-b-iteration-3', label: 'Iteration 3rd' }).panels.find((p) => p.id === 'texting')!
    expect(other.stats.some((x) => x.source.startsWith('measured'))).toBe(false)
    expect(other.note).toMatch(/not measured/)
  })

  it('reads the natural-use file generically: a new field appears with its own unit and description', () => {
    const rows = statsFrom({ newThing: { value: 0.42, unit: '%', description: 'A field added later' }, plainKey: 3, nested: { readWpm: 240 } }, 'A-use')
    expect(rows[0]).toMatchObject({ label: 'New Thing', value: '42%', meaning: 'A field added later', bar: 0.42 })
    expect(rows[1]).toMatchObject({ label: 'Plain Key', value: '3' })
    expect(rows[2]).toMatchObject({ key: 'nested.readWpm', value: '240 wpm' })
    const maya = buildPersonaSheet(d.personas.find((p) => p.id === 'maya')!, IT)
    expect(maya.panels.find((p) => p.id === 'use')!.stats.some((x) => x.key === 'reading.readWpm' && x.meaning === 'Silent reading speed.')).toBe(true)
  })

  it('formats clock times and compares two personas on shared keys', () => {
    expect(formatValue(1270, 'clock')).toBe('21:10')
    const [a, b] = d.personas.map((p) => buildPersonaSheet(p, IT))
    const rows = compareRows(a, b)
    expect(rows.length).toBeGreaterThan(20)
    expect(rows.find((r) => r.label === 'Openness')).toBeTruthy()
  })
})

describe('attribute rows are the primary source when a natural-use file has them', () => {
  it('renders a row with its own label, unit, description and source', async () => {
    const { statFromRow } = await import('./personaSheet')
    expect(statFromRow({ group: 'human', key: 'newKnob', label: 'New knob', value: 0.3, unit: 'chance per screen', description: 'd', source: 'S' })).toMatchObject({ key: 'human.newKnob', value: '30%', bar: 0.3, meaning: 'd', source: 'S' })
    expect(statFromRow({ group: 'x', key: 'plainKey', value: 9, unit: 's' })).toMatchObject({ label: 'Plain Key', value: '9 s' })
  })
})
