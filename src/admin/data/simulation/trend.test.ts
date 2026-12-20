import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TREND, TREND_METRICS, fmtDelta, trendStep, type TrendFile, type TrendMetricId } from './trend'
import { GROUPS, iterationVerdict, pairsOf, tally, markOf } from './verdict'
import { ITERATIONS, type SimData } from './simulation'

const read = (k: number | string) => JSON.parse(readFileSync(resolve(__dirname, `seriesB-iteration${k}.json`), 'utf8')) as SimData
// J438: 5th, attempt 2 ('5b') (n 5, judged by rule v3.1). J439: the 7th's attempt 1 ('7a1'). J440: the 8th's attempt 1
// ('8a1') is the newest step.
const runs = ([2, 3, 4, 5, 6, '5b', '7a1', '8a1'] as const).map((k) => ({ k, id: `series-b-iteration-${k}`, run: read(k).iteration! }))
const built: TrendFile = { baseline: 'series-b-iteration-1', steps: runs.map((r) => trendStep(r.id, r.run.n, r.run)) }
if (process.env.TREND_WRITE) writeFileSync(resolve(__dirname, 'seriesB-trend.json'), `${JSON.stringify(built, null, 2)}\n`)

describe('Simulation Board header trend (J433)', () => {
  it('the committed snapshot is exactly what the runs give', () => {
    expect(TREND).toEqual(built)
  })

  it('covers every iteration after the baseline, oldest first, each against its own baseline', () => {
    expect(TREND.steps.map((s) => s.id)).toEqual([...ITERATIONS].reverse().filter((x) => !x.changes.baseline).map((x) => x.id))
    for (const s of TREND.steps) {
      const it = ITERATIONS.find((x) => x.id === s.id)!
      expect(it.changes.baseline).toBeFalsy()
      if (!it.changes.baseline) expect(s.baseline).toBe(it.changes.against)
      // J439: the 7th runs on 100 discovery seeds (its own power check), J440 the 8th on 30, earlier steps on 20.
      expect(s.seeds).toBe(s.id === 'series-b-iteration-7a1' ? 100 : s.id === 'series-b-iteration-8a1' ? 30 : 20)
    }
    expect(TREND.steps.find((s) => s.id === 'series-b-iteration-5')!.baseline).toBe('series-b-iteration-3')
  })

  it('the verdict row is the board’s verdict, in the same reality', () => {
    for (const r of runs) {
      const s = TREND.steps.find((x) => x.id === r.id)!
      const v = iterationVerdict(r.run)
      expect(s.verdict).toBe(v.judgement.verdict)
      expect(s.reality).toBe(v.reality)
    }
    expect(TREND.steps.map((s) => s.verdict)).toEqual(['same', 'not-better', 'not-better', 'not-better', 'not-better', 'better', 'better', 'better'])
    expect(TREND.steps.at(-1)!.rule).toBe('v3.1')
    // J439: the 7th is judged under A-resp, as pre-registered; J440: the 8th too (O84).
    expect(TREND.steps.at(-1)!.reality).toBe('assumed')
  })

  it('every point agrees with the board: the rule’s check tallies and the chips’ marks', () => {
    for (const r of runs) {
      const s = TREND.steps.find((x) => x.id === r.id)!
      const v = iterationVerdict(r.run)
      for (const c of v.judgement.checks) {
        const p = s.points[c.id as TrendMetricId]
        // J438: rule v3's pause guard is not a header line (the header draws mood, end, played and three diagnostics).
        if (c.id === 'care') continue
        expect([p.better, p.worse, p.same, p.n, p.p]).toEqual([c.t.better, c.t.worse, c.t.same, c.t.n, c.t.p])
      }
      const chipMetrics = v.groups.flatMap((g) => g.metrics)
      for (const m of TREND_METRICS) {
        const chip = chipMetrics.find((x) => x.id === m.id)!
        expect(s.points[m.id].mark).toBe(chip.mark)
        expect(s.points[m.id].better).toBe(chip.t.better)
      }
    }
  })

  it('means are over the 20 paired seeds, and the change is new − previous', () => {
    const pairs = pairsOf(runs[3].run, 'asIs')
    const played = (x: 'first' | 'second') => pairs.reduce((a, p) => a + p[x].played, 0) / pairs.length
    const s5 = TREND.steps.find((x) => x.id === 'series-b-iteration-5')!.points.played
    expect(s5.prev).toBeCloseTo(played('first'), 4)
    expect(s5.now).toBeCloseTo(played('second'), 4)
    expect(s5.delta).toBeCloseTo(s5.now - s5.prev, 4)
    // 5th: chapters played clearly up, mood per person not, so the verdict stays Not better.
    expect(s5.mark).toBe('up')
    expect(TREND.steps.find((x) => x.id === 'series-b-iteration-5')!.points.mood.mark).not.toBe('up')
    expect(TREND.steps.find((x) => x.id === 'series-b-iteration-5')!.verdict).toBe('not-better')
    // the chip's own mark for played, recomputed independently
    const g = GROUPS.flatMap((x) => x.metrics).find((x) => x.id === 'played')!
    expect(markOf(tally(pairs, g.get, true))).toBe('up')
  })

  it('writes a change with a sign and a flat one as ±0', () => {
    const mood = TREND_METRICS[0]
    expect(fmtDelta(mood, 0)).toBe('±0.000')
    expect(fmtDelta(mood, -0.0154)).toBe('−0.015')
    expect(fmtDelta(TREND_METRICS[5], 0.0123)).toBe('+$0.012')
  })
})
