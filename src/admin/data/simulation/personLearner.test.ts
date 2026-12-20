import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DROP, MIN_RUN, PersonLearner, SIGMA, TAU_PERSON, TAU_SHARED } from './personLearner'
import type { Chapter } from './simulation'
import learner from './seriesB-learner.json'

// J430: learner L-v2, specified in docs/simulation/board/series-b/prereg/J430.json before any run.
const prereg = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J430.json'), 'utf8'))
const ch = (n: number, lead: string, before: number | null, after: number | null, layer = 'mood', ok = true) => ({
  n, play: { ok, attempts: [] }, akps: [{ id: lead, name: lead, src: 'lead' }], brain: { layer },
  log: before === null ? [] : [{ ui: 'rating', checkin: { before, after }, reply: { rule: 'x' } }],
}) as unknown as Chapter
const half = (): [number, number] => [0.5, 0.25] // z = 0 (cos(π/2) = 0)

describe('learner L-v2 (J430)', () => {
  it('uses the pre-registered constants', () => {
    expect({ SIGMA, TAU_SHARED, TAU_PERSON, MIN_RUN, DROP }).toEqual({ SIGMA: prereg.learner.SIGMA, TAU_SHARED: prereg.learner.TAU_SHARED, TAU_PERSON: prereg.learner.TAU_PERSON, MIN_RUN: prereg.learner.MIN_RUN, DROP: prereg.learner.DROP })
  })

  it('is symmetric and centred: an untried practice sits at 0, a practice at the person’s average stays at 0', () => {
    const L = new PersonLearner()
    expect(L.estimate('a', 'x').mean).toBe(0)
    const hist: Chapter[] = []
    for (let i = 1; i <= 6; i++) { hist.push(ch(i, i % 2 ? 'x' : 'y', 4, 6)); L.learn('a', hist) }
    // Every change is +2: after the first (against the prior of 1) the residuals are 0, so nothing drifts below.
    expect(Math.abs(L.estimate('a', 'y').mean)).toBeLessThan(0.05)
    expect(L.estimate('a', 'x').mean).toBeGreaterThan(0)
    expect(L.estimate('a', 'z').mean).toBe(0)
  })

  it('learns per person and shares across people; reads only the recorded check-in of a played chapter', () => {
    const L = new PersonLearner()
    const a: Chapter[] = []
    for (let i = 1; i <= 4; i++) { a.push(ch(i, 'good', 5, i === 1 ? 6 : 8)); L.learn('a', a) }
    expect(L.estimate('a', 'good').mean).toBeGreaterThan(L.estimate('b', 'good').mean)
    expect(L.estimate('b', 'good').mean).toBeGreaterThan(0)
    const before = JSON.stringify(L.estimate('a', 'good'))
    a.push(ch(5, 'good', 5, 9, 'mood', false)); L.learn('a', a)
    a.push(ch(6, 'good', null, null)); L.learn('a', a)
    expect(JSON.stringify(L.estimate('a', 'good'))).toBe(before)
  })

  it('keeps a lead for MIN_RUN chapters of a stage unless it was followed by a clear drop', () => {
    const L = new PersonLearner()
    const h = [ch(1, 'x', 5, 6)]
    L.learn('a', h)
    const c = [{ id: 'x', name: 'x' }, { id: 'y', name: 'y' }]
    expect(L.choose('a', 'mood', h, c, half).stayed).toBe(true)
    h.push(ch(2, 'x', 5, 6)); L.learn('a', h)
    expect(L.choose('a', 'mood', h, c, half).stayed).toBe(false)
    const L2 = new PersonLearner(), h2 = [ch(1, 'x', 8, 4)]
    L2.learn('a', h2)
    expect(L2.choose('a', 'mood', h2, c, half).stayed).toBe(false)
    expect(L2.choose('a', 'habit', h2, c, half).stayed).toBe(false)
  })

  it('the proof test ran as pre-registered and is reported honestly: no novelty bias, but no better at finding a planted practice', () => {
    expect(learner.seedsTotal).toBe(100)
    expect(learner.pass.a.ok).toBe(true)
    expect(learner.pass.b.ok).toBe(false)
    expect(learner.pass.ok).toBe(false)
    const t = learner.table as Record<string, { below: number; firstTries: number; switchRate: number }>
    expect(t['v1|wide|0'].below).toBeGreaterThan(0.7)
    expect(t['v2|wide|0'].below).toBeLessThan(0.6)
    expect(t['v2|wide|0'].switchRate).toBeLessThan(t['v1|wide|0'].switchRate)
  })
})
