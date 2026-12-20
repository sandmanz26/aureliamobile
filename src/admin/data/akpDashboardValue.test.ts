import { flipProfile } from './badStates'
import { describe, expect, it } from 'vitest'
import { akp3ByLegacy } from './akp3/akp3'
import { akpBackendReadiness } from './akp3/backendReadiness'
import { baseAkpById } from './akps'
import { akpUnitEconomics, akpWatchlist, identityAkpCoverage, pilotGateTracker, THREE_LAYER_OUTCOME_SPEC } from './akpDashboardValue'
import { REAL_WORLD } from './brainReadiness'
import { CURATED_FLIP_IDS, PLANNED_FLIP_IDS, SLEEP_FLIP_ID } from './chapters'
import { allPlanCatalog, buildPlan, flipChapterPlan, planOrigin, planTemplateFor, UNFIT } from './flipPlans'
import { goal, type MetricId } from './productGoals'
import { CONDITIONS, isContraindicated } from './safetyScreen'
import { stateFlips } from './stateFlips'

describe('125 / 125 StateFlip chapter plans', () => {
  const flips = stateFlips()

  it('every one of the 125 StateFlips has a deterministic, valid plan (42 chapters at speed 1; U296: calibrated StateFlips at their own speed) (7 curated + 118 model-composed)', () => {
    expect(flips).toHaveLength(125)
    expect(PLANNED_FLIP_IDS).toHaveLength(125)
    expect(CURATED_FLIP_IDS).toHaveLength(7)

    const catalog = allPlanCatalog()
    expect(catalog).toHaveLength(125)
    expect(catalog.filter((x) => x.origin === 'curated')).toHaveLength(7)
    expect(catalog.filter((x) => x.origin === 'model-composed')).toHaveLength(118)

    const sleepLen = flipChapterPlan(SLEEP_FLIP_ID).length
    for (const f of flips) {
      const plan = flipChapterPlan(f.id)
      expect(plan.length, f.id).toBe(flipProfile(f.id).speed === 1 ? sleepLen : flipProfile(f.id).targetChapters)
      expect(planOrigin(f.id)).toBe(CURATED_FLIP_IDS.includes(f.id) ? 'curated' : 'model-composed')
      for (const ch of plan) {
        expect(ch.drivers.map((d) => d.role), `${f.id} ch${ch.chapter}`).toEqual(['Leads', 'Supports', 'Voice', 'Music', 'Image'])
        for (const d of ch.drivers) {
          expect(baseAkpById(d.id), `${f.id} ${d.id}`).toBeDefined()
          expect(akp3ByLegacy(d.id)?.tier, `${f.id} ${d.id}`).not.toBe('dormant')
          expect(UNFIT[f.id]?.[d.id], `${f.id} ${d.id}`).toBeUndefined()
        }
      }
    }
  })

  it('model-composed plans obey contraindication filtering under every safety condition', () => {
    const sampleComposed = flips.filter((f) => !CURATED_FLIP_IDS.includes(f.id)).slice(0, 15)
    for (const f of sampleComposed) {
      const tpl = planTemplateFor(f.id)!
      expect(tpl.origin).toBe('model-composed')
      expect(tpl.firstPick.reasons[0]).toMatch(/model-composed draft/i)
      for (const cond of CONDITIONS.map((c) => c.id)) {
        const plan = buildPlan(tpl, (id) => Boolean(isContraindicated(id, [cond])))
        for (const ch of plan) {
          expect(ch.drivers.some((d) => d.role === 'Leads'), `${f.id} ${cond} ch${ch.chapter}`).toBe(true)
          for (const d of ch.drivers) {
            expect(isContraindicated(d.id, [cond]), `${f.id} ${cond} ${d.id}`).toBeUndefined()
          }
        }
      }
    }
  })

  it('raises AKP backend readiness to 100 / 100 with zero remaining levers', () => {
    const b = akpBackendReadiness()
    expect(b.score).toBe(100)
    expect(b.criteria.find((c) => c.id === 'chapters')!.score).toBe(100)
    expect(b.levers).toHaveLength(0)
  })
})

describe('AKP strategic intelligence module (akpDashboardValue.ts)', () => {
  it('akpWatchlist surfaces 7 curated vs 118 model-composed plans ordered by persona demand and tightest draft-won champions', () => {
    const w = akpWatchlist()
    expect(w.plans.total).toBe(125)
    expect(w.plans.curated).toBe(7)
    expect(w.plans.modelComposed).toBe(118)
    expect(w.plans.topReviewQueue).toHaveLength(10)
    for (let i = 1; i < w.plans.topReviewQueue.length; i++) {
      expect(w.plans.topReviewQueue[i - 1].demandAgents).toBeGreaterThanOrEqual(w.plans.topReviewQueue[i].demandAgents)
    }
    expect(w.champions.totalSlots).toBe(500)
    expect(w.champions.evidenceBackedWon + w.champions.practiceBasedWon + w.champions.draftWon).toBe(500)
    expect(w.champions.tightestDraftSlots.length).toBeGreaterThan(0)
    expect(w.champions.tightestDraftSlots.length).toBeLessThanOrEqual(10)
    for (let i = 1; i < w.champions.tightestDraftSlots.length; i++) {
      expect(w.champions.tightestDraftSlots[i - 1].headToHead).toBeLessThanOrEqual(w.champions.tightestDraftSlots[i].headToHead)
    }
    for (const s of w.champions.tightestDraftSlots) {
      expect(s.evidence).toBe('draft')
    }
  })

  it('akpUnitEconomics reconciles uplift shares, Fast-preset costs and modelled caching savings', () => {
    const e = akpUnitEconomics()
    expect(e.slots).toHaveLength(4)
    expect(e.slots.reduce((t, s) => t + s.upliftShare, 0)).toBeCloseTo(1, 6)
    expect(e.slots.reduce((t, s) => t + s.fastCostShare, 0)).toBeCloseTo(1, 6)
    expect(e.slots.reduce((t, s) => t + s.balancedCostShare, 0)).toBeCloseTo(1, 6)
    expect(e.fastEffectiveCostUsd).toBeGreaterThan(0)
    expect(e.scenarios.length).toBeGreaterThanOrEqual(2)
    for (const sc of e.scenarios) {
      expect(sc.label).toBe('Modelled')
      expect(sc.afterCostUsd).toBeLessThan(sc.beforeCostUsd)
      expect(sc.savingsPerSessionUsd).toBeCloseTo(sc.beforeCostUsd - sc.afterCostUsd, 6)
      expect(sc.savingsPer1000SessionsUsd).toBeCloseTo(sc.savingsPerSessionUsd * 1000, 4)
      expect(sc.upliftPreservedPct).toBe(1)
    }
  })

  it('identityAkpCoverage audits all 12 Wellness Identity dimensions with prioritized wiring order', () => {
    const id = identityAkpCoverage()
    expect(id.total).toBe(12)
    expect(id.active + id.modelledOnly + id.unwired).toBe(12)
    expect(id.active).toBe(4)
    expect(id.dimensions).toHaveLength(12)
    expect(id.nextWireOrder).toHaveLength(id.modelledOnly + id.unwired)
    expect(id.nextWireOrder[0].key).toBe('risks')
    for (let i = 1; i < id.nextWireOrder.length; i++) {
      expect(id.nextWireOrder[i - 1].wirePriority!).toBeLessThan(id.nextWireOrder[i].wirePriority!)
    }
  })

  it('pilotGateTracker reads canonical targets from productGoals, keeps live pilot honest at 0, and includes the 3-layer outcome spec', () => {
    const p = pilotGateTracker()
    expect(p.pilotUsersLive).toBe(REAL_WORLD.realUsers)
    expect(p.pilotUsersLive).toBe(0)
    expect(p.telemetryLive).toBe(false)
    expect(p.totalGates).toBe(6)
    expect(p.gates).toHaveLength(6)
    for (const g of p.gates) {
      expect(g.target).toBe(goal(g.id as MetricId).target)
      expect(g.pilotLiveValue).toBeNull()
      expect(g.pilotStatus).toMatch(/0 \/ 60/)
    }
    expect(p.outcomeLayers).toEqual(THREE_LAYER_OUTCOME_SPEC)
    expect(p.outcomeLayers.map((l) => l.layer)).toEqual([1, 2, 3])
  })
})
