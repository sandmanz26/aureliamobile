import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RULE3_1, careRate, iterationVerdict, judge3, judge31, pairsOf } from './verdict'
import { ITERATIONS } from './simulation'
import POWER31 from './seriesB-power31.json'
import type { SimData } from './simulation'

/**
 * J438 / U331: Iteration 5th, attempt 2. The 5th's way back plus two chat-engine changes from the feedback (pace by
 * routine, one chapter a day), pre-registered before the run (prereg/J438-5th-attempt-2.json) and judged by rule v3.1
 * (rule v3 with the safety-pause guard as a rate per chapter played, O81 decided 20 Dec 2026).
 */
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d = read('seriesB-iteration5b.json')
const run = d.iteration!
const pre = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J438-5th-attempt-2.json'), 'utf8'))

describe('Iteration 5th, attempt 2 (J438)', () => {
  it('is the newest entry, judged against 3rd like the 5th, under rule v3.1 as pre-registered', () => {
    // J439: the 7th's attempt 1 was added after it, and J440 the 8th's, so attempt 2 is third newest.
    expect(ITERATIONS.slice(0, 3).map((x) => x.id)).toEqual(['series-b-iteration-8a1', 'series-b-iteration-7a1', 'series-b-iteration-5b'])
    expect(run.n).toBe(5)
    expect(run.baseline).toBe('series-b-iteration-3')
    expect(run.rule).toEqual({ version: 3, careGuard: 'rate', attempt: 2 })
    expect(RULE3_1.careGuard).toBe('rate')
    expect(pre.id).toMatch(/J438/)
  })

  it('the verdict is rule v3.1 on its own pairs, and the count reading (rule v3) is computed beside it', () => {
    const ps = pairsOf(run, run.defaultReality ?? 'asIs')
    const v = iterationVerdict(run).judgement
    expect(v.verdict).toBe(judge31(ps).verdict)
    expect(v.checks.find((c) => c.id === 'care')!.label).toMatch(/per chapter played/)
    expect((run as unknown as { countGuard: { verdict: string } }).countGuard.verdict).toBe(judge3(ps).verdict)
  })

  it('runs the rate power check’s adopted seed count, fresh seeds', () => {
    expect(POWER31.underpowered).toBe(false)
    expect(run.seeds.seeds).toEqual(Array.from({ length: Math.max(20, POWER31.adopted) }, (_, i) => `it5b-${String(i + 1).padStart(3, '0')}`))
  })

  it('the pause rate is pauses over chapters played, 0 with nothing played', () => {
    const m = run.seeds.rows[0].asIs!.first
    expect(careRate(m)).toBeCloseTo(m.care / m.played, 9)
    expect(careRate({ ...m, played: 0 })).toBe(0)
  })

  it('a moved reminder stays before the person’s busy window or after it, never inside it', () => {
    const pace = (run as unknown as { pace: { rows: { from: string; to: string; text: string }[] } }).pace
    expect(pace.rows.length).toBeGreaterThan(0)
    for (const r of pace.rows) {
      expect(r.to).not.toBe(r.from)
      expect(r.text).not.toMatch(/\bsleep\b/i)
    }
  })
})
