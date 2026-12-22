import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { PersonaDetail } from './SimulationPersonasPage'
import { buildPersonaSheet } from '../data/simulation/personaSheet'
import type { SimData } from '../data/simulation/simulation'
import RAW from '../data/simulation/seriesB-iteration8a1.json'

const d = RAW as unknown as SimData
const IT = { id: 'series-b-iteration-8a1', label: 'Iteration 8th, attempt 1' }

describe('persona detail layers (J462)', () => {
  it('collapsed by default; Expert view renders every attribute the data holds, none dropped', () => {
    for (const p of d.personas) {
      const s = buildPersonaSheet(p, IT)
      const total = s.panels.reduce((n, x) => n + x.stats.length, 0)
      const closed = render(<PersonaDetail sheet={s} start={p.start} expert={false} setExpert={() => {}} />)
      expect(closed.container.querySelectorAll('[data-stat]')).toHaveLength(0)
      closed.unmount()
      const { container, unmount } = render(<PersonaDetail sheet={s} start={p.start} expert setExpert={() => {}} />)
      const keys = [...container.querySelectorAll('[data-stat]')].map((e) => e.getAttribute('data-stat'))
      expect(keys).toHaveLength(total)
      expect(new Set(keys)).toEqual(new Set(s.panels.flatMap((x) => x.stats.map((st) => st.key))))
      expect(container.querySelectorAll('[data-expert]')).toHaveLength(total)
      unmount()
    }
  })
})
