import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { RoadmapPage } from '../pages/RoadmapPage'
import { READINESS_HISTORY } from './brainReadiness'
import { funnelMetrics } from './businessFunnel'
import { BARS, BRANCHES, DECISIONS, FUNNEL_TARGETS, HORIZON_WEEKS, LANES, MARKETING, NEXT_TWO_WEEKS, PHASES, gateRanges, schedule, whereWeAre } from './roadmap'

afterEach(cleanup)

describe('roadmap data', () => {
  it('has four phases in order, each with a range, all four lanes, exit criteria and a gate', () => {
    expect(PHASES.map((p) => p.n)).toEqual([0, 1, 2, 3])
    for (const p of PHASES) {
      expect(p.weeks[0]).toBeGreaterThan(0)
      expect(p.weeks[1]).toBeGreaterThan(p.weeks[0])
      expect(p.realAtExit[1]).toBeGreaterThanOrEqual(p.realAtExit[0])
      for (const l of LANES) expect(p.deliverables[l.id].length, `${p.id} ${l.id}`).toBeGreaterThan(0)
      expect(p.exit.length).toBeGreaterThan(0)
      expect(p.gate.go && p.gate.noGo && p.gate.question).toBeTruthy()
      expect(p.headcount).toMatch(/\d/)
    }
  })

  it('raises the expected real readiness phase after phase', () => {
    for (let i = 1; i < PHASES.length; i++) expect(PHASES[i].realAtExit[0]).toBeGreaterThanOrEqual(PHASES[i - 1].realAtExit[1])
  })

  it('uses the Business funnel’s own targets', () => {
    const live = funnelMetrics(1, 1, 1)
    for (const [id, target] of Object.entries(FUNNEL_TARGETS)) expect(live.find((m) => m.id === id)?.target, id).toBe(target)
  })

  it('reads where we are from the live readiness model', () => {
    const now = whereWeAre()
    const last = READINESS_HISTORY[READINESS_HISTORY.length - 1]
    expect(now.real).toBe(last.real)
    expect(now.built).toBe(last.built)
  })

  it('schedules gates end to end and ranges that contain the middle', () => {
    const s = schedule()
    const g = gateRanges()
    s.forEach((x, i) => {
      if (i > 0) expect(x.start).toBe(s[i - 1].end)
      expect(x.end).toBeGreaterThanOrEqual(g[i].lo)
      expect(x.end).toBeLessThanOrEqual(g[i].hi)
    })
  })

  it('keeps bars inside the horizon, on known lanes, without overlap on a track', () => {
    const lanes = new Set(LANES.map((l) => l.id))
    for (const b of BARS) expect(lanes.has(b.lane)).toBe(true)
    for (const b of BARS) {
      expect(b.from).toBeGreaterThanOrEqual(0)
      expect(b.to).toBeLessThanOrEqual(HORIZON_WEEKS)
      expect(b.to).toBeGreaterThan(b.from)
      // ~7px a character at 13px plus padding, 20px a week: the label fits its bar.
      expect(b.label.length * 7 + 16, b.label).toBeLessThanOrEqual((b.to - b.from) * 20)
    }
    for (const l of LANES)
      for (const t of [0, 1]) {
        const row = BARS.filter((b) => b.lane === l.id && b.track === t).sort((a, b) => a.from - b.from)
        for (let i = 1; i < row.length; i++) expect(row[i].from, `${l.id} ${t}`).toBeGreaterThanOrEqual(row[i - 1].to)
      }
  })

  it('gives every gate but the last at least one worst-case branch, each with a trigger and a path', () => {
    const gates = new Set(PHASES.map((p) => p.gate.id))
    for (const b of BRANCHES) {
      expect(gates.has(b.gate)).toBe(true)
      expect(b.trigger && b.path && b.detail && b.cost).toBeTruthy()
    }
    for (const p of PHASES) expect(BRANCHES.filter((b) => b.gate === p.gate.id).length, p.gate.id).toBeGreaterThan(0)
    for (const p of PHASES) expect(BRANCHES.filter((b) => b.gate === p.gate.id).length).toBeLessThanOrEqual(2)
  })

  it('has marketing for every phase, decisions and the next two weeks', () => {
    expect(MARKETING.map((m) => m.phase)).toEqual(PHASES.map((p) => p.id))
    for (const m of MARKETING) expect(m.funnel.length && m.channels.length && m.hypotheses.length).toBeTruthy()
    expect(DECISIONS.length).toBeGreaterThan(0)
    expect(NEXT_TWO_WEEKS.length).toBeGreaterThan(0)
  })
})

describe('roadmap page', () => {
  it('draws every phase, gate and branch, and opens their detail', () => {
    const { container } = render(<MemoryRouter><RoadmapPage /></MemoryRouter>)
    for (const p of PHASES) expect(container.querySelector(`[data-tl-gate="${p.gate.id}"]`)).not.toBeNull()
    for (const b of BRANCHES) expect(container.querySelector(`[data-tl-branch="${b.id}"]`)).not.toBeNull()
    fireEvent.click(container.querySelector(`[data-tl-branch="${BRANCHES[0].id}"]`)!)
    expect(document.body.textContent).toContain(BRANCHES[0].detail)
    fireEvent.click(container.querySelector(`[data-tl-phase="p1"]`)!)
    expect(document.body.textContent).toContain(PHASES[1].gate.go)
    expect(document.body.textContent).not.toMatch(/\bU\d{3}\b|\bJ\d{3}\b|src\//)
  })
})
