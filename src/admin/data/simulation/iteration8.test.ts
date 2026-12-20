import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ITERATIONS, type SimData } from './simulation'
import { iterationVerdict, judge31, pairsOf } from './verdict'
import { OPTIMISM } from './personLearner3'

// J440: Iteration 8th, attempt 1 (a population prior: the coach starts each person from what 30 earlier people with the
// same needs taught it), pre-registered in docs/simulation/board/series-b/prereg/J440-iteration8-attempt1.{md,json} and
// pushed before it ran, after step 0 and the assumption A-cohort.
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8'))
const d = read('seriesB-iteration8a1.json') as SimData
type Pair = { first: never; second: never }
type Run8 = NonNullable<SimData['iteration']> & {
  discovery: { verdict: string; improved: boolean }
  confirmation: { seeds: string[]; rows: { seed: string; asIs: never; assumed: never }[]; verdict: string; improved: boolean }
  good: { good: boolean }
  learner: { id: string; optimism: number }
  prior: { cohorts: number; earlierPeople: number }
  sensitivity: { assumption: string; judged: boolean; verdict: string; rows: ({ seed: string } & Pair)[] }
}
const run = d.iteration as Run8
const power = read('seriesB-power8a1.json')
const pre = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J440-iteration8-attempt1.json'), 'utf8'))

describe('Iteration 8th, attempt 1 (J440)', () => {
  it('is the newest entry, judged against the 7th’s attempt 1 by rule v3.1 under A-resp (O84)', () => {
    expect(ITERATIONS[0].id).toBe('series-b-iteration-8a1')
    expect(run.n).toBe(8)
    expect(run.baseline).toBe('series-b-iteration-7a1')
    expect(run.rule).toEqual({ version: 3, careGuard: 'rate', attempt: 1 })
    expect(run.defaultReality).toBe('assumed')
    expect(pre.reality.judged).toBe('assumed')
    expect(run.learner).toMatchObject({ id: 'L-v3', optimism: OPTIMISM })
    expect(run.prior).toMatchObject({ cohorts: pre.treatment.cohorts, earlierPeople: pre.treatment.earlierPeople })
  })

  it('discovery and confirmation are each judged by rule v3.1 on their own fresh seeds; good means Better on both', () => {
    const real = run.defaultReality!
    const jd = judge31(pairsOf(run, real))
    expect(iterationVerdict(run).judgement.verdict).toBe(jd.verdict)
    expect(run.discovery.verdict).toBe(jd.verdict)
    const jc = judge31(run.confirmation.rows.map((r) => (r as unknown as Record<string, Pair>)[real]))
    expect(run.confirmation.verdict).toBe(jc.verdict)
    expect(run.good.good).toBe(jd.improved && jc.improved)
    // Today's result, written out: Better on both sets.
    expect([jd.verdict, jc.verdict, run.good.good]).toEqual(['better', 'better', true])
  })

  it('the assumption at zero is reported on the discovery seeds and never judged', () => {
    const z = run.sensitivity
    expect([z.assumption, z.judged]).toEqual(['A-cohort', false])
    expect(z.rows.map((r) => r.seed)).toEqual(run.seeds.seeds)
    expect(judge31(z.rows).verdict).toBe(z.verdict)
    expect(z.verdict).toBe('not-better')
  })

  it('seeds: N from its own power check (the exact A/A null), fresh, disjoint; as our rules are nothing moves', () => {
    const N = power.adopted
    expect(power.nullMethod).toMatch(/^exact/)
    expect(power.table[N].t.better).toBeGreaterThanOrEqual(0.8)
    expect(power.table[N].null.better).toBeLessThanOrEqual(0.05)
    expect(run.seeds.seeds).toEqual(Array.from({ length: N }, (_, i) => `it8a1d-${String(i + 1).padStart(3, '0')}`))
    expect(run.confirmation.seeds).toEqual(Array.from({ length: N }, (_, i) => `it8a1c-${String(i + 1).padStart(3, '0')}`))
    for (const r of [...run.seeds.rows, ...run.confirmation.rows] as { asIs: { first: Record<string, number>; second: Record<string, number> } }[]) {
      for (const k of ['played', 'care', 'drop', 'flip', 'moodPerPerson', 'endScore']) expect(r.asIs.second[k]).toBe(r.asIs.first[k])
    }
  })
})
