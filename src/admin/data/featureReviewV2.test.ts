import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { APPROVAL, APP_FEATURES, approvedFeatures, COVERS, PERSONA_OF_TYPE, SCREENSHOTS, TOP_COUNT, agentsByPersona, impactOf, overallScore, ranked, topFeatures, waterfalls } from './featureReviewV2'
import { FEATURES, PERSONAS, RECOMMENDATIONS } from './featureReview'
import { MOCKUPS, mockupOf } from './featureMockups'
import { GOALS, goal } from './productGoals'
import { candidates } from './predictions'
import { runAgents } from './simulationQuality'

describe('feature review v2', () => {
  it('covers the 15 existing features and adds the recommended new ones', () => {
    for (const f of FEATURES) expect(APP_FEATURES.some((a) => a.id === f.id && a.status === 'existing'), f.id).toBe(true)
    expect(APP_FEATURES.filter((a) => a.status === 'new').length).toBeGreaterThan(0)
    expect(new Set(APP_FEATURES.map((f) => f.id)).size).toBe(APP_FEATURES.length)
    for (const r of RECOMMENDATIONS.filter((x) => x.kind !== 'remove' || x.feature)) expect(COVERS[r.id], r.id).toBeTruthy()
  })

  it('gives every feature screens, versions, a problem with evidence, reasons, a spec, effort and dependencies', () => {
    for (const f of APP_FEATURES) {
      expect(f.screens.length, f.id).toBeGreaterThan(0)
      if (f.status === 'existing') expect(f.versions.length, f.id).toBeGreaterThan(0)
      else expect(f.projected, f.id).toBeTruthy()
      expect(f.evidence.length, f.id).toBeGreaterThan(0)
      for (const p of PERSONAS) expect(f.reasons[p.id].length, `${f.id} ${p.id}`).toBeGreaterThan(5)
      expect(f.spec.stories.length).toBeGreaterThan(0)
      expect(f.spec.flow.length).toBeGreaterThan(2)
      expect(f.spec.states.length).toBeGreaterThan(2)
      expect(f.spec.acceptance.length).toBeGreaterThan(2)
      expect(f.effort[0]).toBeLessThanOrEqual(f.effort[1])
      expect(f.dependencies.length).toBeGreaterThan(0)
      expect(overallScore(f) % 5).toBe(0)
    }
  })

  it('gives every feature an impact on a product goal, with a range from the draws', () => {
    const ids = new Set(GOALS.map((g) => g.id))
    for (const f of APP_FEATURES) {
      expect(ids.has(f.metric), f.id).toBe(true)
      const i = impactOf(f)
      expect(i.target).toBe(goal(f.metric).target)
      expect(i.withFeature.p10).toBeLessThanOrEqual(i.withFeature.p50)
      expect(i.withFeature.p50).toBeLessThanOrEqual(i.withFeature.p90)
      expect(i.withFeature.p90).toBeGreaterThan(i.withFeature.p10)
      expect(i.meanLift, f.id).toBeGreaterThan(0)
      expect(i.chanceWith).toBeGreaterThanOrEqual(i.chanceBase)
      expect(i.agents).toBeLessThanOrEqual(1000)
      expect(['Medium', 'Low']).toContain(i.confidence)
      expect(i.basis.startsWith('Simulated')).toBe(true)
      expect(i.sensitivity).toHaveLength(3)
    }
  })

  it('uses the predictions model’s uplift and chance where the feature is a candidate there', () => {
    for (const f of APP_FEATURES.filter((x) => x.candidate)) {
      const c = candidates().find((x) => x.id === f.candidate)
      expect(c, f.id).toBeTruthy()
      expect(impactOf(f).chance).toBe(c!.chance)
    }
  })

  it('marks the top seven as approved, next to build, from the decision of 10 Dec 2026', () => {
    expect(APPROVAL.on).toBe('2026-12-10')
    expect(approvedFeatures().map((f) => f.id).sort()).toEqual(['chapter', 'generate', 'onboarding', 'paywall', 'player', 'reminder', 'safety'])
    for (const f of topFeatures()) expect(f.approved, f.id).toBe(true)
  })

  it('places every one of the 1,000 agents in a persona', () => {
    for (const a of runAgents()) expect(PERSONA_OF_TYPE[a.type], a.type).toBeTruthy()
    expect(Object.values(agentsByPersona()).reduce((a, b) => a + b, 0)).toBe(1000)
  })

  it('has a mockup or a v9 screenshot for every top feature, and the screenshots exist', () => {
    expect(topFeatures()).toHaveLength(TOP_COUNT)
    for (const f of topFeatures()) expect(!!mockupOf(f.id) || !!SCREENSHOTS[f.id], f.id).toBe(true)
    for (const s of Object.values(SCREENSHOTS)) expect(existsSync(join(process.cwd(), 'public', s.src))).toBe(true)
    const callouts = (m: (typeof MOCKUPS)[number]) => m.screens.flatMap((s) => s.blocks.map((b) => b.callout).filter(Boolean))
    for (const m of MOCKUPS) {
      expect(APP_FEATURES.some((f) => f.id === m.feature)).toBe(true)
      expect(new Set(callouts(m)).size, m.feature).toBe(m.callouts.length)
      expect(m.flow.length).toBeGreaterThan(2)
    }
  })

  it('ranks by mean uplift and builds a waterfall per top goal', () => {
    const r = ranked()
    for (let k = 1; k < r.length; k++) expect(impactOf(r[k - 1]).meanLift).toBeGreaterThanOrEqual(impactOf(r[k]).meanLift)
    for (const w of waterfalls()) expect(w.end).toBeCloseTo(w.start + w.steps.reduce((t, s) => t + s.lift, 0), 6)
  })
})
