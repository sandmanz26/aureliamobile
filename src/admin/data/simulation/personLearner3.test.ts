import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PersonLearner } from './personLearner'
import { OPTIMISM, PersonLearnerV3 } from './personLearner3'
import type { Chapter } from './simulation'

// J439: learner L-v3, Iteration 7th, attempt 1's change, pre-registered before any run.
const prereg = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.json'), 'utf8'))
const ch = (n: number, lead: string, before: number, after: number, layer = 'mood') => ({
  n, play: { ok: true, attempts: [] }, akps: [{ id: lead, name: lead, src: 'lead' }], brain: { layer },
  log: [{ ui: 'rating', checkin: { before, after }, reply: { rule: 'x' } }],
}) as unknown as Chapter
const c2 = [{ id: 'x', name: 'x' }, { id: 'y', name: 'y' }]
const u = (id: string): [number, number] => (id === 'x' ? [0.5, 0.25] : [0.9, 0.1])

describe('learner L-v3 (J439, Iteration 7th attempt 1)', () => {
  it('uses the pre-registered optimism', () => {
    expect(OPTIMISM).toBe(prereg.treatment.learner.OPTIMISM)
  })

  it('learns exactly as L-v2 (the same estimate); only the choice differs', () => {
    const a = new PersonLearner(), b = new PersonLearnerV3()
    const h: Chapter[] = []
    for (let i = 1; i <= 5; i++) { h.push(ch(i, i % 2 ? 'x' : 'y', 4, i % 2 ? 7 : 5)); a.learn('p', h); b.learn('p', h) }
    expect(b.estimate('p', 'x')).toEqual(a.estimate('p', 'x'))
    expect(b.estimate('q', 'y')).toEqual(a.estimate('q', 'y'))
  })

  it('keeps a practice that did better and has no stay rule', () => {
    const L = new PersonLearnerV3()
    const h = [ch(1, 'y', 5, 4)]
    L.learn('p', h)
    // y went below the person's average: x (untried) has the better estimate and is chosen at once (L-v2 would keep y).
    expect(L.choose('p', 'mood', h, c2, u).pick).toBe('x')
    expect(L.choose('p', 'mood', h, c2, u).stayed).toBe(false)
    h.push(ch(2, 'x', 4, 7)); L.learn('p', h)
    expect(L.choose('p', 'mood', h, c2, u).pick).toBe('x')
  })

  it('breaks a tie with the caller’s uniforms, deterministically', () => {
    const L = new PersonLearnerV3()
    const p1 = L.choose('p', 'mood', [], c2, u).pick
    expect(L.choose('p', 'mood', [], c2, u).pick).toBe(p1)
    expect(L.choose('p', 'mood', [], [...c2].reverse(), u).pick).toBe(p1)
  })
})
