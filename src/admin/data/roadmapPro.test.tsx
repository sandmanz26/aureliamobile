import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { RoadmapPage } from '../pages/RoadmapPage'
import { goal, targetOf } from './productGoals'
import { BARS, LANES, PHASES, PHASE_PLANS, PRO_BRANCHES, PRO_COMPETITORS, PRO_GTM, PRO_METRICS, PRO_TRACK, RACI, schedule } from './roadmap'

afterEach(cleanup)

const renderAt = (search = '') => render(<MemoryRouter initialEntries={[`/admin/roadmap${search}`]}><RoadmapPage /></MemoryRouter>)

describe('Aurelia Pro track', () => {
  it('has a Pro lane with deliverables, bars and an owner role in every phase', () => {
    expect(LANES.map((l) => l.id)).toContain('pro')
    for (const p of PHASES) expect(p.deliverables.pro.length, p.id).toBeGreaterThan(0)
    for (const s of schedule()) expect(BARS.some((b) => b.lane === 'pro' && b.from < s.end && b.to > s.start), s.id).toBe(true)
    expect(RACI.find((r) => r.lane === 'pro')?.accountable).toBeTruthy()
  })

  it('covers offer, ICP, pricing, motion, gate KPIs, dependencies, team and budget per phase', () => {
    expect(PRO_TRACK.map((t) => t.phase)).toEqual(PHASES.map((p) => p.id))
    PRO_TRACK.forEach((t, i) => {
      expect(t.offer.length && t.pricing.length && t.dependencies.length && t.gate.kpis.length, t.phase).toBeTruthy()
      expect(t.icp.size && t.icp.industries && t.icp.buyer && t.motion && t.team, t.phase).toBeTruthy()
      expect(t.icp.buyer).toMatch(/HR|People/)
      for (const k of t.gate.kpis) expect(k.target && k.branchBelow, k.kpi).toBeTruthy()
      expect(t.budget[1]).toBeGreaterThan(t.budget[0])
      expect(t.budget[1], t.phase).toBeLessThanOrEqual(PHASE_PLANS[i].budget[1])
      expect(t.pricing.join(' ')).toMatch(/\$/)
    })
    const all = PRO_TRACK.flatMap((t) => [...t.offer, ...t.dependencies]).join(' ')
    for (const w of [/sign-on/i, /HR report/i, /burnout/i, /manager/i, /privacy/i, /EAP/, /GDPR/, /SOC 2/, /aggregate/i]) expect(all).toMatch(w)
  })

  it('reads its seat targets from the product goals', () => {
    expect(PRO_TRACK[1].gate.kpis[0].target).toBe(`${Math.round(targetOf('pro-activation') * 100)}%`)
    expect(PRO_METRICS.map((m) => m.id)).toEqual(['pro-activation', 'pro-mas', 'pro-pilot-paid', 'pro-renewal'])
    for (const m of PRO_METRICS) expect(m.values).toEqual(goal(m.id).phases)
  })

  it('gives every Pro worst case a trigger, warning, contingency and an owner role, and cites competitors', () => {
    expect(PRO_BRANCHES.map((b) => b.id).sort()).toEqual(['pro-activation', 'pro-privacy', 'pro-sales-cycle'])
    for (const b of PRO_BRANCHES) expect(b.trigger && b.earlyWarning && b.contingency && b.owner && b.impact, b.id).toBeTruthy()
    expect(PRO_COMPETITORS.map((c) => c.name)).toEqual(expect.arrayContaining(['Headspace for Work', 'Calm Business', 'Modern Health', 'Spring Health', 'Unmind']))
    for (const c of PRO_COMPETITORS) expect(c.url).toMatch(/^https:\/\//)
    expect(PRO_GTM.map((g) => g.phase)).toEqual(PHASES.map((p) => p.id))
    expect(PRO_GTM.flatMap((g) => g.channels.map((c) => c.channel)).join(' ')).toMatch(/LinkedIn/)
  })

  it('shows Pro gates on the Gantt and the phone timeline, and opens the Pro detail', () => {
    const { container } = renderAt()
    for (const t of PRO_TRACK) {
      expect(container.querySelector(`[data-tl-pro-gate="${t.phase}"]`), t.phase).not.toBeNull()
      expect(container.querySelector(`[data-roadmap-vertical] [data-vt-pro-gate="${t.phase}"]`), t.phase).not.toBeNull()
    }
    fireEvent.click(container.querySelector('[data-vt-pro-gate="p1"]')!)
    expect(document.body.textContent).toContain(PRO_TRACK[1].motion)
    expect(document.body.textContent).not.toMatch(/\bU\d{3}\b|\bJ\d{3}\b|src\//)
  })

  it.each([
    ['phases', '[data-pro-track]'],
    ['marketing', '[data-gtm-b2b]'],
    ['risks', '[data-pro-risks]'],
    ['milestones', '[data-ship="pro-pilot"]'],
    ['metrics', '[data-pro-metrics]'],
  ])('shows Pro in the %s view', (v, sel) => {
    const { container } = renderAt(`?view=${v}`)
    expect(container.querySelector(sel)).not.toBeNull()
  })

  it('opens the HR dashboard mock plan with the privacy rule', () => {
    const { container } = renderAt('?view=phases')
    fireEvent.click(container.querySelector('[data-pro-wireframe-open]')!)
    expect(document.querySelector('[data-pro-wireframe]')).not.toBeNull()
    expect(document.body.textContent).toMatch(/under 10 people is never shown/)
    document.querySelectorAll('[data-pro-wireframe] *').forEach((el) => {
      const cls = typeof el.className === 'string' ? el.className : ''
      expect(cls).not.toMatch(/(?:^|\s)text-\[(?:[0-9]|1[0-2])px\]/)
    })
  })
})
