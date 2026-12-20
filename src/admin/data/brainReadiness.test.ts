import { describe, expect, it } from 'vitest'
import { akpBackendReadiness } from './akp3/backendReadiness'
import { DIMENSION_IDS, THINKING_PART_IDS, productionWeight, READINESS_CONFIG, READINESS_HISTORY, akpReadiness, brainFacts, countOpenQuestions, readiness, stageOf } from './brainReadiness'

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
    expect(f.flipsWithPlan).toBe(125)
    expect(f.openQuestions).toBeGreaterThan(20)
    expect(countOpenQuestions('### FILE-1 · a\n### AKP-2 · b\n## 3 · c')).toBe(2)
  })

  it('changes when the data changes', () => {
    const f = brainFacts()
    const knowledge = (x: typeof r) => x.dimensions.find((d) => d.id === 'knowledge')!
    const degraded = readiness({ ...f, akpBackendScore: 60 })
    expect(knowledge(degraded).real).toBeLessThan(knowledge(r).real)
    expect(degraded.thinking).toBeLessThan(r.thinking)
    expect(degraded.real).toBe(r.real)
    const users = readiness({ ...f, realUsers: 100, validatedScalesLive: 1 })
    expect(users.real).toBeGreaterThan(r.real)
    expect(users.built).toBe(r.built)
    const fewerPlans = readiness({ ...f, flipsWithPlan: 60 })
    expect(fewerPlans.built).toBeLessThan(r.built)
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
    expect({ real: last.real, built: last.built, thinking: last.thinking }).toEqual({ real: r.real, built: r.built, thinking: r.thinking })
  })
})

describe('two headline numbers (U235)', () => {
  const r = readiness()
  it('thinking weights sum to 1 and the score is their weighted sum', () => {
    const w = THINKING_PART_IDS.map((id) => READINESS_CONFIG.thinking.weights[id])
    expect(Math.round(w.reduce((a, b) => a + b, 0) * 1000)).toBe(1000)
    expect(r.thinkingParts.map((p) => p.id)).toEqual(THINKING_PART_IDS)
    expect(r.thinking).toBe(Math.round(r.thinkingParts.reduce((t, p) => t + p.weight * p.score, 0)))
    expect(r.thinkingParts.find((p) => p.id === 'akp')!.score).toBe(akpBackendReadiness().score)
  })
  it('thinking is fairly high and production is low today', () => {
    expect(r.thinking).toBeGreaterThanOrEqual(55)
    expect(r.real).toBeLessThan(10)
  })
  it('never double counts: thinking reads no real-world fact, production reads no thinking part', () => {
    const f = brainFacts()
    const live = readiness({ ...f, realUsers: 100, validatedScalesLive: 1, suppliersConnected: 4, sessionsGenerated: 100, backendHoursBuilt: 200, safetyPiecesLive: 5 })
    expect(live.thinking).toBe(r.thinking)
    expect(live.real).toBeGreaterThan(r.real)
    expect(readiness({ ...f, akpBackendScore: 0 }).real).toBe(r.real)
    expect(productionWeight('knowledge')).toBe(0)
    expect(Math.round(DIMENSION_IDS.reduce((t, id) => t + productionWeight(id), 0) * 1000)).toBe(1000)
  })
})

describe('AKP readiness for the backend (U233)', () => {
  const a = akpReadiness()
  const b = akpBackendReadiness()
  const k = readiness().dimensions.find((d) => d.id === 'knowledge')!
  it('is the knowledge-base real score, so nothing is counted twice', () => {
    expect(a.score).toBe(k.real)
    expect(a.score).toBe(b.score)
    expect(a.built).toBe(k.built)
  })
  it('scores ten backend-consumable criteria from the AKP 3.0 records', () => {
    expect(b.criteria.map((c) => c.id)).toEqual(['schema', 'ids', 'naming', 'orphans', 'taxonomy', 'duplicates', 'coverage', 'contract', 'fingerprint', 'chapters'])
    expect(b.score).toBe(Math.round(b.criteria.reduce((t, c) => t + c.score, 0) / 10))
    expect(b.criteria.find((c) => c.id === 'orphans')!.failing).toBe(brainFacts().akpOrphan)
    expect(b.criteria.find((c) => c.id === 'contract')!.score).toBe(100)
    expect(b.criteria.find((c) => c.id === 'orphans')!.score).toBe(100)
  })
  it('review and evidence are never scored, never a blocker or a lever', () => {
    const words = /review|evidence/i
    expect(k.indicators.some((i) => words.test(i.label))).toBe(false)
    expect(b.criteria.some((c) => words.test(c.label))).toBe(false)
    expect(a.levers.some((l) => words.test(l.title))).toBe(false)
    expect(READINESS_CONFIG.blockers.some((x) => x.id === 'review' || words.test(x.title))).toBe(false)
    const f = brainFacts()
    expect(readiness({ ...f, akpReviewed: f.akpCore, akpEvidenceBacked: f.akpTotal }).real).toBe(readiness().real)
  })
  it('levers are engineering steps for the criteria that fail, biggest first', () => {
    expect(a.levers.length).toBe(b.criteria.filter((c) => c.score < 100).length)
    for (let i = 1; i < a.levers.length; i++) expect(a.levers[i - 1].points).toBeGreaterThanOrEqual(a.levers[i].points)
    expect(a.levers.some((l) => /orphans/.test(l.title))).toBe(false)
    expect(a.levers.some((l) => /chapter plans/.test(l.title))).toBe(false)
    expect(a.score).toBe(100)
  })
  it('lists the validation checklist and what AKP covers as information', () => {
    expect(a.validation.map((v) => v.id)).toEqual(['review', 'evidence', 'safety', 'chapters'])
    expect(a.covers.tiers.core + a.covers.tiers.extended + a.covers.tiers.dormant).toBe(a.covers.total)
    expect(a.covers.flips).toBe(125)
    expect(a.covers.fields.length).toBeGreaterThan(5)
  })
})
