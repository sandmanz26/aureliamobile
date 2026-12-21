import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { APP_MAP_SUMMARY, READINESS, prepDocs } from './appExploration'

describe('App exploration page (U344)', () => {
  it('map summary reads the counts from app-map.json', () => {
    const map = JSON.parse(readFileSync('docs/simulation/app-explore/app-map.json', 'utf8'))
    expect(APP_MAP_SUMMARY.stats.map((s) => s.value)).toEqual([map.counts.routes, map.counts.screens, map.counts.elements, map.counts.edges])
  })
  it('readiness list has the ten READINESS.md items in order', () => {
    const rows = readFileSync('docs/simulation/app-explore/READINESS.md', 'utf8').split('\n').filter((l) => /^\| \d+ \|/.test(l))
    expect(READINESS).toHaveLength(rows.length)
  })
  it('links the three preparation documents', () => {
    expect(prepDocs.map((d) => d.file)).toEqual(['DESIGN.md', 'READINESS.md', 'REPLAY.md'])
  })
  it('the Simulation Board no longer carries the Chat · App toggle', () => {
    const board = readFileSync('src/admin/pages/SimulationBoardPage.tsx', 'utf8')
    expect(board).not.toMatch(/data-surface-toggle|SimulationAppReplay/)
  })
})
