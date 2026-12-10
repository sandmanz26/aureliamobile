import { describe, expect, it } from 'vitest'
import { brainMetrics } from './aiBrain'
import { READINESS_CONFIG } from './brainReadiness'
import { funnelMetrics } from './businessFunnel'
import { STAGES } from './costModel'
import { RECOMMENDATIONS } from './featureReview'
import { FUNNEL_IDS, GOALS, GROUPS, LOOP_STATUSES, NORTH_STAR, PHASE_IDS, PHASE_NAME, REAL_READINESS_AT_EXIT, SHORTLIST, goal, targetOf } from './productGoals'
import { currentValues, featureLoop, iterationLog, northStarNow, statusOf } from './productGoalsLive'
import { FUNNEL_TARGETS, MARKETING, PHASES, PHASE_METRICS, PHASE_PLANS } from './roadmap'
import { NEXT_FEATURES } from './whatsNext'

const ids = new Set(GOALS.map((g) => g.id))

describe('product goals: the tree', () => {
  it('every metric has a group, a target, a guardrail, an owner, a source and every phase', () => {
    const groups = new Set(GROUPS.map((g) => g.id))
    for (const g of GOALS) {
      expect(groups.has(g.group), g.id).toBe(true)
      expect(Number.isFinite(g.target), g.id).toBe(true)
      expect(Number.isFinite(g.guardrail), g.id).toBe(true)
      expect(g.owner, g.id).toBeTruthy()
      expect(g.owner, g.id).not.toMatch(/eugene/i)
      expect(g.source && g.definition && g.formula && g.originNote, g.id).toBeTruthy()
      for (const p of PHASE_IDS) expect(g.phases[p], `${g.id} ${p}`).toBeTruthy()
      // The guardrail sits on the far side of the target, never past it.
      if (g.better === 'up') expect(g.guardrail, g.id).toBeLessThanOrEqual(g.target)
      else expect(g.guardrail, g.id).toBeGreaterThanOrEqual(g.target)
    }
    for (const gr of GROUPS) expect(GOALS.some((g) => g.group === gr.id), gr.id).toBe(true)
  })

  it('the North Star is built from its two input targets', () => {
    expect(NORTH_STAR.target).toBe(Math.round(1000 * targetOf('d7') * targetOf('felt')))
    for (const i of NORTH_STAR.inputs) expect(ids.has(i)).toBe(true)
    expect(northStarNow().value).toBeGreaterThanOrEqual(0)
  })

  it('every one of the ten shortlist metrics is placed', () => {
    expect(SHORTLIST.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    for (const s of SHORTLIST) if (s.goal) expect(ids.has(s.goal), s.label).toBe(true)
  })
})

describe('product goals: one source of truth', () => {
  it('the Business funnel reads its targets from the goals', () => {
    const live = funnelMetrics(3, 3, 1)
    expect(live.map((m) => m.id)).toEqual([...FUNNEL_IDS])
    for (const m of live) expect(m.target, m.id).toBe(targetOf(m.id as (typeof FUNNEL_IDS)[number]))
  })

  it('the roadmap’s targets, phases and readiness ranges are the goals’', () => {
    for (const [id, t] of Object.entries(FUNNEL_TARGETS)) expect(t, id).toBe(targetOf(id as keyof typeof FUNNEL_TARGETS))
    expect(PHASES.map((p) => p.id)).toEqual(PHASE_IDS)
    for (const p of PHASES) {
      expect(p.name, p.id).toBe(PHASE_NAME[p.id as keyof typeof PHASE_NAME])
      expect(p.realAtExit).toEqual(REAL_READINESS_AT_EXIT[p.id as keyof typeof REAL_READINESS_AT_EXIT])
    }
    expect(PHASE_METRICS.find((m) => m.id === 'paid')!.values).toEqual(goal('plus').phases)
    expect(READINESS_CONFIG.stageAt.pilotReal).toBe(goal('real-readiness').target)
    expect(READINESS_CONFIG.stageAt.marketReal).toBe(REAL_READINESS_AT_EXIT.p3[0])
  })

  it('the AI brain’s twelve MVP targets are goals with the same numbers', () => {
    const m = Object.fromEntries(brainMetrics().map((x) => [x.id, x.target]))
    expect(Object.keys(m)).toHaveLength(12)
    expect(m['w-chance']).toBe(targetOf('stateflip'))
    expect(m['w-chance']).toBe(STAGES[1].success)
    expect(m['w-cover']).toBe(targetOf('flip-coverage'))
    expect(m['w-cost']).toBe(targetOf('cost-flip'))
    expect(m['b-paid']).toBe(targetOf('plus'))
    for (const id of FUNNEL_IDS) expect(m[`f-${id}`], id).toBe(targetOf(id))
    expect(GOALS.filter((g) => g.mvp)).toHaveLength(11) // b-paid and f-plus share one goal
  })
})

describe('product goals: Aurelia Pro (B2B)', () => {
  const pro = GOALS.filter((g) => g.group === 'b2b')
  it('has the four seat and buying goals, each with a target per phase, a guardrail, an owner role and a source', () => {
    expect(pro.map((g) => g.id)).toEqual(['pro-activation', 'pro-mas', 'pro-pilot-paid', 'pro-renewal'])
    for (const g of pro) {
      expect(g.unit, g.id).toBe('share')
      expect(g.guardrail, g.id).toBeLessThan(g.target)
      expect(g.owner).toMatch(/lead|owner/i)
      expect(g.mvp, g.id).toBe(false)
      for (const p of PHASE_IDS) expect(g.phases[p], `${g.id} ${p}`).toBeTruthy()
    }
  })

  it('agrees with the roadmap’s existing employer numbers and does not touch the consumer goals', () => {
    expect(PHASE_PLANS.find((p) => p.phase === 'p3')!.gateKpis.find((k) => k.kpi === 'Employer renewal')!.target).toBe(`${Math.round(targetOf('pro-renewal') * 100)}% or more`)
    expect(MARKETING.find((m) => m.phase === 'p1')!.hypotheses.join(' ')).toContain(`${Math.round(targetOf('pro-activation') * 100)}% or more of invited seats`)
    for (const id of FUNNEL_IDS) expect(goal(id).group).not.toBe('b2b')
    expect(NORTH_STAR.inputs.every((i) => goal(i).group !== 'b2b')).toBe(true)
  })
})

describe('feature → value → iterate loop', () => {
  it('every What’s next feature maps to goals, with a threshold, measurement, status and both next steps', () => {
    for (const f of NEXT_FEATURES) {
      expect(f.loop.metrics.length, f.id).toBeGreaterThan(0)
      expect(f.loop.metrics[0], f.id).toBe(f.metric)
      for (const m of f.loop.metrics) expect(ids.has(m), `${f.id} ${m}`).toBe(true)
      expect(LOOP_STATUSES).toContain(f.loop.status)
      expect(f.loop.doneWhen && f.loop.measureNow && f.loop.measureLater && f.loop.ifMet && f.loop.ifNotMet, f.id).toBeTruthy()
    }
  })

  it('every feature review item maps to a goal', () => {
    for (const r of RECOMMENDATIONS) expect(ids.has(r.metric), r.id).toBe(true)
  })

  it('computes the simulated uplift where a lever exists', () => {
    const rows = featureLoop()
    const match = rows.find((r) => r.feature.id === 'match')!
    expect(match.sim).not.toBeNull()
    expect(match.sim!.after).toBeGreaterThan(match.sim!.before)
    for (const r of rows) expect(r.baseline.kind).toBeTruthy()
    expect(iterationLog().length).toBeGreaterThan(0)
  })

  it('status follows target and guardrail', () => {
    const d7 = goal('d7')
    expect(statusOf(d7, 0.2)).toBe('met')
    expect(statusOf(d7, 0.12)).toBe('below')
    expect(statusOf(d7, 0.05)).toBe('alarm')
    expect(statusOf(d7, null)).toBe('unmeasured')
    expect(statusOf(goal('safety-misses'), 1)).toBe('alarm')
    for (const g of GOALS) expect(currentValues()[g.id], g.id).toBeDefined()
  })
})
