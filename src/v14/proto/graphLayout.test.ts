import { describe, expect, it } from 'vitest'
import { BOX, layoutGraph, STAGE_GRID } from './graphLayout'
import { protoHome } from './protoHome'
import { scenarioGraph, STAGES } from './scenarioGraph'

describe('Journey graph layout (U290)', () => {
  it('places every moment once, inside its stage block, with no two boxes overlapping', () => {
    const g = scenarioGraph()
    const l = layoutGraph(g)
    expect(STAGE_GRID.flat().sort()).toEqual(STAGES.map((s) => s.id).sort())
    expect(l.nodes.map((n) => n.id).sort()).toEqual(g.nodes.map((n) => n.id).sort())
    for (const p of l.nodes) {
      const s = l.stages.find((x) => x.id === p.stage)!
      expect(p.x >= s.x && p.x + BOX.w <= s.x + s.w && p.y >= s.y && p.y + BOX.h <= s.y + s.h, p.id).toBe(true)
      for (const q of l.nodes) if (q !== p) expect(Math.abs(p.x - q.x) >= BOX.w || Math.abs(p.y - q.y) >= BOX.h, `${p.id} ${q.id}`).toBe(true)
    }
    expect(l.edges.length).toBe(g.nodes.reduce((t, n) => t + n.choices.length + (n.routes?.length ?? 0), 0))
    expect(l.width).toBeLessThanOrEqual(1040)
  })

  it('Progress tells the simulated journey only while the prototype runs', () => {
    const home = { sentence: 'A', title: 'B', minutes: '3 min', why: 'C', works: null }
    expect(protoHome(home, null)).toBe(home)
    const snap = { active: true, day: 4, time: '21:30', chapter: 3, flipChapter: 40, flipLabel: 'Sleep', demoState: 'active' as const, sentence: 'Chapter 3 done. It’s a start.', tonight: { title: 'Chapter 4 · Breath', minutes: '5 min', why: 'Builds on last night' }, node: { id: 'coach_tonight', title: 'Before tonight', screen: 'create', copy: 'x', coach: 'tonight', choices: [] } }
    expect(protoHome(home, snap)).toMatchObject({ sentence: 'Chapter 3 done. It’s a start.', title: 'Chapter 4 · Breath', minutes: '5 min' })
  })
})
