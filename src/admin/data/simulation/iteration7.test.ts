import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ITERATIONS, type SimData } from './simulation'
import { iterationVerdict, judge31, pairsOf } from './verdict'
import { OPTIMISM } from './personLearner3'

// J439: Iteration 7th, attempt 1 (learner L-v3: keep what works), pre-registered in
// docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.{md,json} and pushed before it ran.
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8'))
const d = read('seriesB-iteration7a1.json') as SimData
type Run7 = NonNullable<SimData['iteration']> & { discovery: { verdict: string; improved: boolean }; confirmation: { seeds: string[]; rows: { seed: string; asIs: never; assumed: never }[]; verdict: string; improved: boolean }; good: { good: boolean }; learner: { id: string; optimism: number } }
const run = d.iteration as Run7
const power = read('seriesB-power7a1.json')
const pre = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.json'), 'utf8'))

describe('Iteration 7th, attempt 1 (J439)', () => {
  it('is an entry (J440: the 8th’s attempt 1 is newest), judged against 5th attempt 2 by rule v3.1 in the pre-registered reality (A-resp)', () => {
    expect(ITERATIONS.slice(0, 2).map((x) => x.id)).toEqual(['series-b-iteration-8a1', 'series-b-iteration-7a1'])
    expect(run.n).toBe(7)
    expect(run.baseline).toBe('series-b-iteration-5b')
    expect(run.rule).toEqual({ version: 3, careGuard: 'rate', attempt: 1 })
    expect(run.defaultReality).toBe(pre.reality.judged)
    expect(run.learner).toMatchObject({ id: 'L-v3', optimism: pre.treatment.learner.OPTIMISM })
    expect(OPTIMISM).toBe(pre.treatment.learner.OPTIMISM)
  })

  it('discovery and confirmation are each judged by rule v3.1 on their own fresh seeds; good means Better on both', () => {
    const real = run.defaultReality!
    const jd = judge31(pairsOf(run, real))
    expect(iterationVerdict(run).judgement.verdict).toBe(jd.verdict)
    expect(run.discovery.verdict).toBe(jd.verdict)
    const jc = judge31(run.confirmation.rows.map((r) => (r as unknown as Record<string, { first: never; second: never }>)[real]))
    expect(run.confirmation.verdict).toBe(jc.verdict)
    expect(run.good.good).toBe(jd.improved && jc.improved)
    // Today's result, written out: Better on both sets.
    expect([jd.verdict, jc.verdict, run.good.good]).toEqual(['better', 'better', true])
  })

  it('seeds: N from its own power check, fresh, disjoint; as our rules are nothing moves (the null check)', () => {
    const N = power.adopted
    expect(run.seeds.seeds).toEqual(Array.from({ length: N }, (_, i) => `it7a1d-${String(i + 1).padStart(3, '0')}`))
    expect(run.confirmation.seeds).toEqual(Array.from({ length: N }, (_, i) => `it7a1c-${String(i + 1).padStart(3, '0')}`))
    expect(power.seedsTotal).toBe(200)
    for (const r of [...run.seeds.rows, ...run.confirmation.rows] as { asIs: { first: Record<string, number>; second: Record<string, number> } }[]) {
      for (const k of ['played', 'care', 'drop', 'flip', 'moodPerPerson', 'endScore']) expect(r.asIs.second[k]).toBe(r.asIs.first[k])
    }
  })
})
