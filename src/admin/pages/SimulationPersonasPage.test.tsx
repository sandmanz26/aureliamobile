import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { PersonaDetail } from './SimulationPersonasPage'
import { buildPersonaSheet } from '../data/simulation/personaSheet'
import type { SimData } from '../data/simulation/simulation'
import RAW from '../data/simulation/seriesB-iteration8a1.json'
import { V2_FILES, buildPersonaSheetV2, startOf, v2Tiles } from '../data/simulation/personasV2'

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

describe('persona set v2 on the page (J469)', () => {
  it('Expert view renders every attribute of every v2 persona; the tiles are the v2 ones', () => {
    for (const f of V2_FILES) {
      const s = buildPersonaSheetV2(f)
      const total = s.panels.reduce((n, x) => n + x.stats.length, 0)
      const { container, unmount } = render(<PersonaDetail sheet={s} start={startOf(f)} expert setExpert={() => {}} extra={{ tiles: v2Tiles(f), now: 'Not run yet.' }} />)
      expect(container.querySelectorAll('[data-stat]')).toHaveLength(total)
      expect(container.querySelector('[data-summary-tiles]')?.textContent).toContain('Week 4')
      unmount()
    }
  })
})
