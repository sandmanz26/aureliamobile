import { describe, expect, it } from 'vitest'
import { DIMENSION_IDS, READINESS_CONFIG, READINESS_HISTORY, akpReadiness, brainFacts, countOpenQuestions, readiness, stageOf } from './brainReadiness'

const whole = (n: number) => Number.isInteger(n) && n >= 0 && n <= 100

describe('brain readiness (U226)', () => {
  const r = readiness()

  it('weights sum to 1, one per dimension', () => {
    const w = DIMENSION_IDS.map((id) => READINESS_CONFIG.weights[id])
    expect(w.every((x) => x > 0)).toBe(true)
    expect(Math.round(w.reduce((a, b) => a + b, 0) * 1000)).toBe(1000)
    expect(r.dimensions).toHaveLength(10)
  })

  it('every score is a whole number from 0 to 100', () => {
    expect(whole(r.real) && whole(r.built)).toBe(true)
    for (const d of r.dimensions) {
      expect(whole(d.real) && whole(d.built)).toBe(true)
      for (const i of d.indicators) expect(whole(i.score)).toBe(true)
    }
    for (const b of r.blockers) expect(Number.isInteger(b.impact) && b.impact >= 0).toBe(true)
  })

  it('every judgement has a score and a one-line rationale, and is labelled', () => {
    for (const id of DIMENSION_IDS) {
      for (const j of Object.values(READINESS_CONFIG.judgements[id])) {
        expect(whole(j.score)).toBe(true)
        expect(j.why.length).toBeGreaterThan(20)
        expect(j.why).not.toContain('\n')
      }
    }
    const judged = r.dimensions.flatMap((d) => d.indicators).filter((i) => i.kind === 'judgement')
    expect(judged.length).toBe(DIMENSION_IDS.reduce((n, id) => n + Object.keys(READINESS_CONFIG.judgements[id]).length, 0))
  })

  it('reads the facts from the modules', () => {
    const f = brainFacts()
    expect(f.akpCore + f.akpExtended + f.akpDormant).toBe(f.akpTotal)
    expect(f.flips).toBe(125)
    expect(f.flipsWithPlan).toBe(1)
    expect(f.openQuestions).toBeGreaterThan(20)
    expect(countOpenQuestions('### FILE-1 · a\n### AKP-2 · b\n## 3 · c')).toBe(2)
  })

  it('changes when the data changes', () => {
    const f = brainFacts()
    const knowledge = (x: typeof r) => x.dimensions.find((d) => d.id === 'knowledge')!
    const reviewed = readiness({ ...f, akpReviewed: f.akpCore })
    expect(knowledge(reviewed).real).toBeGreaterThan(knowledge(r).real)
    expect(reviewed.real).toBeGreaterThan(r.real)
    const users = readiness({ ...f, realUsers: 100, validatedScalesLive: 1 })
    expect(users.real).toBeGreaterThan(r.real)
    expect(users.built).toBe(r.built)
    const fewerPlans = readiness({ ...f, flipsWithPlan: 60 })
    expect(fewerPlans.built).toBeGreaterThan(r.built)
  })

  it('built is ahead of real today, and the stage follows', () => {
    expect(r.built).toBeGreaterThan(r.real)
    expect(r.stage.id).toBe(stageOf(r.built, r.real))
    expect(stageOf(10, 0)).toBe('concept')
    expect(stageOf(80, 50)).toBe('pilot')
    expect(stageOf(90, 80)).toBe('market')
  })

  it('blockers are ordered by impact, each computed from its facts', () => {
    expect(r.blockers.length).toBeGreaterThanOrEqual(3)
    for (let i = 1; i < r.blockers.length; i++) expect(r.blockers[i - 1].impact).toBeGreaterThanOrEqual(r.blockers[i].impact)
    expect(r.blockers.every((b) => b.impact > 0)).toBe(true)
  })

  it('is deterministic', () => {
    expect(JSON.stringify(readiness())).toBe(JSON.stringify(r))
  })

  it('the last history entry matches the model (update it with the config)', () => {
    const last = READINESS_HISTORY.at(-1)!
    expect(last.version).toBe(READINESS_CONFIG.version)
    expect(last.date).toBe(READINESS_CONFIG.lastReviewed)
    expect({ real: last.real, built: last.built }).toEqual({ real: r.real, built: r.built })
  })
})

describe('AKP readiness (U231)', () => {
  const a = akpReadiness()
  const k = readiness().dimensions.find((d) => d.id === 'knowledge')!
  it('shares its score with the knowledge-base dimension, so nothing is counted twice', () => {
    expect({ real: a.real, built: a.built }).toEqual({ real: k.real, built: k.built })
    expect(a.tiers.core + a.tiers.extended + a.tiers.dormant).toBe(a.total)
    expect(a.evidence.backed + a.evidence.practice + a.evidence.draft).toBe(a.total)
  })
  it('reads AKP 3.0: nothing reviewed, 125 StateFlips, only sleep planned', () => {
    expect(a.reviewedShare).toBe(0)
    expect(a.kit.of).toBe(125)
    expect(a.plans.ready).toBe(1)
    expect(a.raise.every((x) => Number.isInteger(x.points) && x.points >= 0)).toBe(true)
  })
})
