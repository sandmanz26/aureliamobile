import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { RoadmapPage } from '../pages/RoadmapPage'
import { READINESS_HISTORY } from './brainReadiness'
import { funnelMetrics } from './businessFunnel'
import { BARS, BRANCHES, DECISIONS, DEPENDENCIES, FUNNEL_TARGETS, GTM, HORIZON_WEEKS, LANES, MARKETING, NEXT_TWO_WEEKS, PHASES, PHASE_METRICS, PHASE_PLANS, RACI, RISKS, criticalPath, gateRanges, milestones, schedule, whereWeAre } from './roadmap'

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

describe('roadmap v2 data', () => {
  it('gives every worst case a trigger, an early warning, a contingency, time and cost impact, an owner role and a next fork', () => {
    for (const b of BRANCHES) {
      expect(b.trigger && b.earlyWarning && b.path && b.cost && b.costImpact && b.owner, b.id).toBeTruthy()
      expect(b.then.trigger && b.then.path, b.id).toBeTruthy()
      expect(b.owner, b.id).not.toMatch(/[A-Z][a-z]+ [A-Z][a-z]+$/) // a role, never a person's name
    }
  })

  it('gives every risk in the register a trigger, a contingency and an owner', () => {
    for (const r of RISKS) expect(r.trigger && r.mitigation && r.owner, r.risk).toBeTruthy()
  })

  it('links dependencies between known bars, forward in time, and the critical path is one chain', () => {
    const ids = new Map(BARS.map((b) => [b.id, b]))
    expect(ids.size).toBe(BARS.length)
    for (const d of DEPENDENCIES) {
      const a = ids.get(d.from)
      const z = ids.get(d.to)
      expect(a && z, `${d.from} → ${d.to}`).toBeTruthy()
      expect(z!.from, `${d.from} → ${d.to}`).toBeGreaterThanOrEqual(a!.from)
      expect(z!.to, `${d.from} → ${d.to}`).toBeGreaterThanOrEqual(a!.to)
    }
    const crit = criticalPath()
    expect(crit.length).toBeGreaterThanOrEqual(3)
    for (let i = 1; i < crit.length; i++) expect(DEPENDENCIES.some((d) => d.from === crit[i - 1].id && d.to === crit[i].id), crit[i].id).toBe(true)
    // Workstreams depend on each other, not only on themselves.
    expect(DEPENDENCIES.some((d) => ids.get(d.from)!.lane !== ids.get(d.to)!.lane)).toBe(true)
  })

  it('has a plan per phase: rising budget ranges, hiring, gate KPIs and what we will not do', () => {
    expect(PHASE_PLANS.map((p) => p.phase)).toEqual(PHASES.map((p) => p.id))
    PHASE_PLANS.forEach((p, i) => {
      expect(p.budget[1]).toBeGreaterThan(p.budget[0])
      if (i > 1) expect(p.budget[0]).toBeGreaterThan(PHASE_PLANS[i - 1].budget[0])
      expect(p.hiring.length && p.gateKpis.length && p.notDo.length && p.budgetSplit.length, p.phase).toBeTruthy()
      for (const k of p.gateKpis) expect(k.target && k.branchBelow, k.kpi).toBeTruthy()
    })
  })

  it('has one owner role per workstream', () => {
    expect(RACI.map((r) => r.lane).sort()).toEqual(LANES.map((l) => l.id).sort())
    for (const r of RACI) expect(r.accountable && r.responsible && r.consulted && r.informed).toBeTruthy()
  })

  it('has a go-to-market plan per phase with channels and budgets', () => {
    expect(GTM.map((g) => g.phase)).toEqual(PHASES.map((p) => p.id))
    for (const g of GTM) {
      expect(g.budget[1]).toBeGreaterThan(g.budget[0])
      expect(g.budget[1], g.phase).toBeLessThanOrEqual(PHASE_PLANS.find((p) => p.phase === g.phase)!.budget[1])
      expect(g.channelPlan.length && g.pricingExperiments.length && g.contentThemes.length && g.launchMoments.length && g.partnerships.length && g.brandPr.length, g.phase).toBeTruthy()
      for (const c of g.channelPlan) expect(c.budget).toMatch(/\$/)
    }
  })

  it('has every metric for every phase, and readiness from the phases', () => {
    expect(PHASE_METRICS.map((m) => m.id)).toEqual(['activation', 'd7', 'd30', 'nps', 'paid', 'readiness'])
    for (const m of PHASE_METRICS) for (const p of PHASES) expect(m.values[p.id], `${m.id} ${p.id}`).toBeTruthy()
    expect(PHASE_METRICS.find((m) => m.id === 'readiness')!.values.p1).toBe(`${PHASES[1].realAtExit[0]}–${PHASES[1].realAtExit[1]}`)
  })

  it('lists every bar once in the month-by-month table, with every gate', () => {
    const rows = milestones()
    const shipped = rows.flatMap((r) => r.ships.map((s) => s.id))
    expect(shipped.sort()).toEqual(BARS.map((b) => b.id).sort())
    expect(rows.flatMap((r) => r.gates)).toHaveLength(PHASES.length)
    expect(rows[0].month).toMatch(/2027|2026/)
  })

  it('says the backend plan has not been read', () => {
    const { container } = render(<MemoryRouter><RoadmapPage /></MemoryRouter>)
    expect(container.querySelector('[data-backend-note]')?.textContent).toMatch(/not yet read/i)
  })
})

const VIEWS = ['timeline', 'phases', 'marketing', 'risks', 'milestones', 'metrics'] as const
const MARKER: Record<(typeof VIEWS)[number], string> = {
  timeline: '[data-roadmap-vertical]',
  phases: '[data-phase-card="p0"]',
  marketing: '[data-gtm="p1"]',
  risks: '[data-risk-tree]',
  milestones: '[data-milestones]',
  metrics: '[data-metrics-cards]',
}
const renderAt = (search = '') => render(<MemoryRouter initialEntries={[`/admin/roadmap${search}`]}><RoadmapPage /></MemoryRouter>)

describe('roadmap page', () => {
  it('draws every phase, gate and branch, and opens their detail', () => {
    const { container } = renderAt()
    for (const p of PHASES) expect(container.querySelector(`[data-tl-gate="${p.gate.id}"]`)).not.toBeNull()
    for (const b of BRANCHES) expect(container.querySelector(`[data-tl-branch="${b.id}"]`)).not.toBeNull()
    fireEvent.click(container.querySelector(`[data-tl-branch="${BRANCHES[0].id}"]`)!)
    expect(document.body.textContent).toContain(BRANCHES[0].detail)
    expect(document.body.textContent).toContain(BRANCHES[0].earlyWarning)
    fireEvent.click(container.querySelector(`[data-tl-phase="p1"]`)!)
    expect(document.body.textContent).toContain(PHASES[1].gate.go)
    expect(document.body.textContent).not.toMatch(/\bU\d{3}\b|\bJ\d{3}\b|src\//)
  })

  it.each(VIEWS)('renders the %s view from ?view=, with no internal ids', (v) => {
    const { container } = renderAt(`?view=${v}`)
    expect(container.querySelector(`[data-view="${v}"]`)).not.toBeNull()
    expect(container.querySelector(MARKER[v]), v).not.toBeNull()
    expect(container.querySelector(`[data-view-tab="${v}"]`)?.getAttribute('aria-selected')).toBe('true')
    expect(container.textContent).not.toMatch(/\bU\d{3}\b|\bJ\d{3}\b|src\/|\.ts\b/)
  })

  it('switches view from the switcher and falls back to the timeline on an unknown view', () => {
    const { container } = renderAt('?view=nope')
    expect(container.querySelector('[data-view="timeline"]')).not.toBeNull()
    fireEvent.click(container.querySelector('[data-view-tab="risks"]')!)
    expect(container.querySelector('[data-view="risks"]')).not.toBeNull()
    for (const b of BRANCHES) expect(container.querySelector(`[data-risk-branch="${b.id}"]`)).not.toBeNull()
  })

  it('on a phone: the Gantt is desktop only, the vertical timeline carries every gate and branch, nothing is wider than 402px', () => {
    const { container } = renderAt()
    const svg = container.querySelector('[data-roadmap-timeline]')!
    expect(svg.closest('.hidden')?.className).toMatch(/\blg:block\b/)
    const vt = container.querySelector('[data-roadmap-vertical]')!
    expect(vt.className).toMatch(/\blg:hidden\b/)
    for (const p of PHASES) expect(vt.querySelector(`[data-vt-gate="${p.gate.id}"]`)).not.toBeNull()
    for (const b of BRANCHES) expect(vt.querySelector(`[data-vt-branch="${b.id}"]`)).not.toBeNull()
    for (const v of VIEWS) {
      cleanup()
      const { container: c } = renderAt(`?view=${v}`)
      c.querySelectorAll('*').forEach((el) => {
        if (el.closest('.hidden') || el.closest('svg')) return
        const cls = typeof el.className === 'string' ? el.className : ''
        // Unprefixed fixed widths above the phone frame, and type under 13px (12px eyebrows included).
        for (const m of cls.matchAll(/(?:^|\s)(?:min-)?w-\[(\d+)px\]/g)) expect(Number(m[1]), `${v}: ${cls}`).toBeLessThanOrEqual(402)
        expect(cls, `${v}: ${cls}`).not.toMatch(/(?:^|\s)text-\[(?:[0-9]|1[0-2])px\]/)
      })
    }
  })
})
