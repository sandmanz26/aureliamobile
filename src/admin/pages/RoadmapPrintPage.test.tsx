import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BARS, BRANCHES, DECISIONS, PHASES, PRO_BRANCHES, PRO_TRACK } from '../data/roadmap'
import { METRICS_HEADER, MILESTONES_HEADER, metricsCsv, milestonesCsv } from '../data/roadmapExport'
import { RoadmapPrintPage } from './RoadmapPrintPage'

afterEach(cleanup)

const rows = (csv: string) => csv.replace(/^﻿/, '').split('\r\n').filter(Boolean)

describe('roadmap print route', () => {
  it('renders the cover, summary, timeline, a page per phase, Pro, marketing, risks, milestones, metrics and decisions, with no internal ids', () => {
    render(<MemoryRouter initialEntries={['/admin/roadmap/print']}><RoadmapPrintPage /></MemoryRouter>)
    const root = document.querySelector('[data-print-report]')!
    expect(root).toBeTruthy()
    const t = root.textContent ?? ''
    for (const s of ['Roadmap', 'Executive summary', 'Where we are today', 'Timeline, gates and worst-case branches', 'Aurelia Pro', 'Positioning', 'What could go wrong', 'What ships, and what it waits for', 'Targets per phase', 'decisions for the business owner', 'Assumptions']) expect(t, s).toContain(s)
    // The timeline is on its own landscape page and carries the Pro lane, the gates and the branches.
    const land = root.querySelector('.rmp-land')!
    expect(land.querySelector('[data-roadmap-timeline]')).toBeTruthy()
    expect(land.querySelectorAll('[data-tl-gate]').length).toBe(PHASES.length)
    expect(land.querySelectorAll('[data-tl-branch]').length).toBe(BRANCHES.length)
    expect(land.querySelectorAll('[data-tl-pro-gate]').length).toBe(PRO_TRACK.length)
    expect(land.querySelectorAll('[data-tl-bar]').length).toBe(BARS.length)
    // Every phase has its goal and gate; every worst case and decision is present.
    for (const ph of PHASES) { expect(t).toContain(ph.goal); expect(t).toContain(ph.gate.name) }
    for (const b of [...BRANCHES, ...PRO_BRANCHES]) expect(t, b.risk).toContain(b.risk)
    for (const d of DECISIONS) expect(t).toContain(d.question)
    // No internal ids: no update, request or question ids, no bar or branch slugs, no bare phase or gate keys.
    expect(t).not.toMatch(/\b[UJOA]\d{2,3}\b/)
    for (const b of [...BARS, ...BRANCHES, ...PRO_BRANCHES]) expect(t.includes(b.id) && b.id.includes('-'), b.id).toBe(false)
    expect(t).not.toMatch(/\b[pg][0-3]\b/)
  })
})

describe('roadmap CSV exports', () => {
  it('milestones: the expected header, one row per item and gate, five columns each', () => {
    const csv = milestonesCsv()
    const r = rows(csv)
    expect(MILESTONES_HEADER).toEqual(['Month', 'Workstream', 'Item', 'Blocked by', 'Phase'])
    expect(r[0]).toBe(MILESTONES_HEADER.map((h) => `"${h}"`).join(','))
    expect(r.length - 1).toBe(BARS.length + PHASES.length)
    for (const line of r) expect(line.split('","').length).toBe(5)
    expect(csv.startsWith('﻿')).toBe(true)
    expect(r.some((l) => l.includes('"Aurelia Pro (corporate)"'))).toBe(true)
  })

  it('metrics: the expected header and one row per consumer and Pro target', () => {
    const r = rows(metricsCsv())
    expect(METRICS_HEADER[0]).toBe('Group')
    expect(METRICS_HEADER.length).toBe(2 + PHASES.length)
    expect(r[0]).toBe(METRICS_HEADER.map((h) => `"${h}"`).join(','))
    expect(r.length - 1).toBe(6 + 4)
    expect(r.filter((l) => l.startsWith('"Aurelia Pro"')).length).toBe(4)
    for (const line of r) expect(line.split('","').length).toBe(2 + PHASES.length)
  })
})
