import { describe, expect, it } from 'vitest'
import { CURRENT_DESIGN } from './buyerSim'
import { READINESS_HISTORY, brainFacts, readiness } from './brainReadiness'
import { CLUSTER_MATCH_THRESHOLD, CRITERIA, CRITERION_IDS, clusterMeaningMatches, runAgents, simulationQuality } from './simulationQuality'

const whole = (n: number) => Number.isInteger(n) && n >= 0 && n <= 100

describe('simulation quality (U239)', () => {
  const q = simulationQuality()

  it('criteria weights sum to 1, one per criterion, each with a rule', () => {
    expect(CRITERIA.map((c) => c.id)).toEqual(CRITERION_IDS)
    expect(Math.round(CRITERIA.reduce((t, c) => t + c.weight, 0) * 1000)).toBe(1000)
    for (const c of CRITERIA) expect(c.rule.length).toBeGreaterThan(40)
  })

  it('scores every persona v5 agent with whole numbers, satisfaction the weighted sum', () => {
    const all = runAgents({ design: CURRENT_DESIGN })
    expect(all).toHaveLength(1000)
    expect(q.agents).toBe(1000)
    for (const a of all) {
      expect(whole(a.satisfaction)).toBe(true)
      for (const id of CRITERION_IDS) expect(whole(a.scores[id])).toBe(true)
      expect(Math.abs(a.satisfaction - CRITERIA.reduce((t, c) => t + c.weight * a.scores[c.id], 0))).toBeLessThanOrEqual(0.5)
    }
    expect(whole(q.score)).toBe(true)
    expect(q.score).toBe(Math.round(all.reduce((t, a) => t + a.satisfaction, 0) / all.length))
  })

  it('per persona type rows add up to every agent, best first; the weakest are the lowest', () => {
    expect(q.types.reduce((t, x) => t + x.agents, 0)).toBe(1000)
    for (let i = 1; i < q.types.length; i++) expect(q.types[i - 1].satisfaction).toBeGreaterThanOrEqual(q.types[i].satisfaction)
    expect(q.weakest).toHaveLength(3)
    const floor = Math.min(...q.types.filter((t) => t.agents >= 10).map((t) => t.satisfaction))
    expect(q.weakest[0].satisfaction).toBe(floor)
  })

  it('every lever is a rerun that does not lower the score, ordered by gain', () => {
    expect(q.levers.length).toBe(4)
    for (const l of q.levers) expect(l.gain).toBe(l.score - q.score)
    expect(q.levers.every((l) => l.gain >= 0)).toBe(true)
    for (let i = 1; i < q.levers.length; i++) expect(q.levers[i - 1].gain).toBeGreaterThanOrEqual(q.levers[i].gain)
  })

  it('matches fallback clusters to a StateFlip by meaning only above the threshold (U240)', () => {
    expect(q.matching.keyword + q.matching.similarity + q.matching.brief + q.matching.clarified + q.matching.fallback).toBe(1000)
    // U260: with the brief matcher shipped, the 307 fallbacks are matched from the person's own sentence or one clarifying question.
    expect(simulationQuality([]).matching).toEqual({ keyword: 662, similarity: 31, brief: 0, clarified: 0, fallback: 307 })
    expect(q.matching).toEqual({ keyword: 662, similarity: 31, brief: 278, clarified: 29, fallback: 0 })
    const m = clusterMeaningMatches()
    expect(m.get('Stress-Free Work Environment Seekers')!.title).toBe('Tension at work → calm')
    for (const a of runAgents().filter((x) => x.how === 'similarity')) expect(a.scores.fit).toBeGreaterThanOrEqual(75)
    expect(CLUSTER_MATCH_THRESHOLD).toBeGreaterThan(0)
  })

  it('is deterministic', () => {
    expect(JSON.stringify(runAgents().slice(0, 50))).toBe(JSON.stringify(runAgents().slice(0, 50)))
  })

  it('never double counts with the two readiness numbers', () => {
    const r = readiness()
    expect(r.thinkingParts.some((p) => /satisf|quality/i.test(p.name))).toBe(false)
    // A perfect simulation would not move either readiness number: they read no part of it.
    const f = brainFacts()
    expect(readiness({ ...f }).thinking).toBe(r.thinking)
    expect(readiness({ ...f }).real).toBe(r.real)
    expect(Object.keys(f).some((k) => /satisf|quality/i.test(k))).toBe(false)
  })

  it('the last history entry records it', () => {
    expect(READINESS_HISTORY.at(-1)!.quality).toBe(q.score)
  })
})
