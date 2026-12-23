import { describe, expect, it } from 'vitest'
import { allowedPractices, freshState } from '../brain/tools.js'
import { catalogue } from '../testing/fixtures.js'
import { meanOf, PRIORS, posteriorOf, sampleBeta, seededRandom, seedOf, thompsonRank } from './bandit.js'
import { rankerFor, runLearningJob, STAGE_GATES } from './job.js'
import { practiceStats, type CheckInFact } from './stats.js'

const cat = catalogue()
const flip = cat.stateflips.filter((f) => f.family === 'sleep').sort((a, b) => a.id.localeCompare(b.id))[0]
const allowed = allowedPractices(cat, { ...freshState(), need: 'sleep', plan: { stateflipId: flip.id, since: '2026-12-01' } })

const fact = (userId: string, practiceId: string, before: number, after: number): CheckInFact => ({ userId, family: 'sleep', practiceId, before, after, day: '2026-12-20' })

describe('stage 1: practice stats', () => {
  it('counts successes, failures, ties, the mean change and distinct people, in a stable order', () => {
    const [a, b] = allowed
    const stats = practiceStats([fact('u1', b.id, 4, 6), fact('u1', a.id, 4, 6), fact('u2', a.id, 6, 4), fact('u3', a.id, 5, 5)])
    expect(stats.map((s) => s.practiceId)).toEqual([a.id, b.id].sort())
    const sa = stats.find((s) => s.practiceId === a.id)
    expect(sa).toMatchObject({ n: 3, successes: 1, failures: 1, ties: 1, meanDelta: 0, people: 3 })
  })
})

describe('stage 2: Thompson sampling on the allowed list', () => {
  it('is deterministic for a seed', () => {
    const r1 = seededRandom(seedOf('usr_1', '2026-12-23'))
    const r2 = seededRandom(seedOf('usr_1', '2026-12-23'))
    expect(Array.from({ length: 5 }, () => r1())).toEqual(Array.from({ length: 5 }, () => r2()))
    expect(seedOf('a')).not.toBe(seedOf('b'))
  })

  it('samples Beta draws with the right mean', () => {
    const rand = seededRandom(42)
    const p = { alpha: 8, beta: 2 }
    const draws = Array.from({ length: 4000 }, () => sampleBeta(p, rand))
    const mean = draws.reduce((x, y) => x + y, 0) / draws.length
    expect(mean).toBeGreaterThan(0.77)
    expect(mean).toBeLessThan(0.83)
    expect(draws.every((d) => d > 0 && d < 1)).toBe(true)
  })

  it('only ever returns arms from the allowed list, whatever the posteriors say', () => {
    const posteriors = new Map([['WS-NOT-ALLOWED', { alpha: 1000, beta: 1 }]])
    const ranked = thompsonRank(allowed, posteriors, seededRandom(1))
    expect(ranked.map((p) => p.id).sort()).toEqual(allowed.map((p) => p.id).sort())
  })

  it('learns: a practice that keeps helping leads most of the time', () => {
    const target = allowed[allowed.length - 1]
    const posteriors = new Map([[target.id, posteriorOf(PRIORS[target.evidence], 40, 2)]])
    let leads = 0
    for (let day = 0; day < 200; day++) if (thompsonRank(allowed, posteriors, seededRandom(seedOf('u', String(day))))[0].id === target.id) leads++
    expect(leads).toBeGreaterThan(150)
  })

  it('starts from evidence priors: strong before emerging on average', () => {
    expect(meanOf(PRIORS.strong)).toBeGreaterThan(meanOf(PRIORS.moderate))
    expect(meanOf(PRIORS.moderate)).toBeGreaterThan(meanOf(PRIORS.emerging) - 1e-9)
  })
})

describe('the learning job', () => {
  const facts = (people: number, perPerson: number) =>
    Array.from({ length: people }, (_, p) => Array.from({ length: perPerson }, (_, i) => fact(`u${p}`, allowed[i % allowed.length].id, 4, i % 3 === 0 ? 4 : 6))).flat()

  it('writes a new, reproducible version and stays shadow-only below the stage gate', () => {
    const v1 = runLearningJob({ facts: facts(3, 10), catalogue: cat, parentId: null, id: 'mv_1', now: '2026-12-23T02:00:00Z' })
    const again = runLearningJob({ facts: facts(3, 10), catalogue: cat, parentId: null, id: 'mv_1', now: '2026-12-23T02:00:00Z' })
    expect(again).toEqual(v1)
    expect(v1).toMatchObject({ stage: 1, status: 'shadow', parentId: null })
    expect(v1.inputs.brainVersion).toBe(cat.brain)
    // A shadow version never changes what a person is offered.
    expect(rankerFor(v1, 'sleep', ['u0', 'd1'])(allowed)).toEqual(allowed)
  })

  it('becomes a candidate only past the gate, and keeps its parent for rollback', () => {
    const v2 = runLearningJob({ facts: facts(STAGE_GATES.banditPeople, 10), catalogue: cat, parentId: 'mv_1', id: 'mv_2', now: '2026-12-24T02:00:00Z' })
    expect(v2).toMatchObject({ stage: 2, status: 'candidate', parentId: 'mv_1' })
    const ranked = rankerFor(v2, 'sleep', ['u0', 'd1'])(allowed)
    expect(ranked.map((p) => p.id).sort()).toEqual(allowed.map((p) => p.id).sort())
  })

  it('ignores check-ins for practices that are not in the catalogue', () => {
    const v = runLearningJob({ facts: [fact('u1', 'WS-GONE', 1, 9)], catalogue: cat, parentId: null, id: 'mv_x', now: '2026-12-23T02:00:00Z' })
    expect(v.stats).toEqual([])
  })
})
