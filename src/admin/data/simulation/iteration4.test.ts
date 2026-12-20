import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { COMPARE_ROWS, changedPeople, seedDiff } from './iterationCompare'
import { IMPROVEMENT_4, NEXT_EXPECT_4, expectedVsActual, nextFor } from './nextIteration'
import { ITERATIONS, iterationById, resolveIterationId, type SimData } from './simulation'
import { POWER } from './power'
import { judge } from './verdict'

// Iteration 4th (J419 / U312): one change against Iteration 3rd, a far larger AKP pool for the learner; the improvement
// test written before it ran; not improved, so one fix and a second attempt; still not improved, so we stop.
// U313 (J420): one iteration with two attempts. J430: a third, final attempt re-runs the original question once, as
// pre-registered (docs/simulation/board/series-b/prereg/J430.json): learner L-v2 in both arms, rule version 2, fresh seeds.
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d3 = read('seriesB-iteration3.json')
const d4 = read('seriesB-iteration4.json')
const run = d4.iteration!

describe('Iteration 4th (U312, one iteration since U313)', () => {
  it('as our rules are, choosing the lead from a wider pool moves no play and no end (null check)', () => {
    expect(changedPeople(run, 'asIs')).toEqual([])
    const strip = (x: SimData) => JSON.stringify(x.personas.map((p) => ({ end: p.end, plays: p.chapters.map((c) => c.play.ok) })))
    expect(strip(d4)).toBe(strip(d3))
    for (const row of COMPARE_ROWS.filter((r) => ['flip', 'care', 'drop', 'played', 'goal', 'uplift', 'usd'].includes(r.id))) expect(seedDiff(run, 'asIs', row).values.every((v) => v === 0)).toBe(true)
  })

  it('leads from the catalogue beyond the plan, every lead from its pool, and opens on A-resp', () => {
    expect(run.defaultReality).toBe('assumed')
    expect(run.assumption.id).toBe('A-resp')
    expect(run.asIs.second.distinct!).toBeGreaterThan(run.asIs.first.distinct!)
    for (const p of d4.personas) for (const c of p.chapters) if (c.choice?.pool) expect(c.choice.pool).toContain(c.choice.pick)
    expect(run.pool!.distinct).toBeGreaterThan(24)
  })

  it('keeps attempts 1 and 2 exactly as written before they ran, re-judged by rule version 2', () => {
    const at = run.attempts!
    expect(at.map((a) => a.n)).toEqual([1, 2, 3])
    for (const a of at.slice(0, 2)) {
      expect(a.final).toBeUndefined()
      expect(a.learner).toBe('L-v1')
      expect(a.improvement.rule).toBe(IMPROVEMENT_4.rule)
      expect(a.improvement.checks.map((c) => c.id)).toEqual(['goal', 'uplift', 'flip', 'care'])
      expect(a.improvement.improved).toBe(a.improvement.checks.every((c) => c.ok))
      // The honest results, not tuned: neither attempt improved; rule version 1 read both as Worse.
      expect(a.improvement.improved).toBe(false)
      expect(a.corrected.verdict).toBe('worse')
    }
    // Rule version 2 on the same 20 seeds: attempt 1 Not better, attempt 2 still Worse (its end outcome, Holm p 0.026).
    expect(at.map((a) => a.rule2!.verdict)).toEqual(['not-better', 'worse', 'not-better'])
    expect(at[1].construct).toMatch(/slightly larger pool/)
  })

  it('the re-run: one pre-registered attempt, fresh seeds as many as the power check adopted, judged by rule version 2', () => {
    const last = run.attempts!.at(-1)!
    expect(last.final).toBe(true)
    expect(last.learner).toBe('L-v2')
    expect(last.improvement).toEqual(run.improvement)
    expect(run.seeds.rows).toHaveLength(POWER.adopted)
    expect(run.seeds.rows.every((r) => /^it4r-\d{3}$/.test(r.seed))).toBe(true)
    const j = judge(run.seeds.rows.map((r) => r.assumed))
    expect(j.verdict).toBe(last.corrected.verdict)
    expect(j.checks.map((c) => c.id)).toEqual(['mood', 'end', 'played'])
    // The honest result, whatever it is: Not better (mood per person better in 7 seeds, worse in 13).
    expect(j.verdict).toBe('not-better')
    expect(run.improvement!.improved).toBe(false)
    expect(judge(run.seeds.rows.map((r) => r.asIs)).verdict).toBe('same')
    expect(run.learner?.id).toBe('L-v2')
    expect(run.needsAcross?.seeds).toBe(POWER.adopted)
  })

  it('checks Iteration 3rd’s expectations for 4th without rewriting them', () => {
    const c = expectedVsActual(run)
    expect(c.map((x) => x.id)).toEqual(NEXT_EXPECT_4.map((x) => x.id))
    expect(c.find((x) => x.id === 'goal')!.verdict).toBe('met')
  })
})

describe('Iteration 4th: the diagnosis and the fix (U312)', () => {
  it('attempt 1 explored far more than the plan’s own leads; the fix shortlisted to 7; the re-run’s learner explores less', () => {
    const g = run.attempts![0].diagnosis!
    expect(g.fourth.explored).toBeGreaterThan(g.control.explored)
    expect(g.fourth.firstTries).toBeGreaterThan(g.control.firstTries)
    expect(g.fourth.onePick / g.fourth.weights).toBeGreaterThan(0.5)
    expect(run.attempts![0].pool!.distinct).toBe(152)
    // The re-run uses attempt 1's wide pool again (the original question), not the shortlist.
    expect(run.pool!.distinct).toBe(152)
    expect(run.pool!.shortlist).toBeUndefined()
    const d = run.diagnosis!
    expect(d.fourth.firstTries).toBeLessThan(g.fourth.firstTries)
    expect(d.fourth.switchRate!).toBeLessThan(0.6)
    expect(d.fourth.below!).toBeGreaterThan(0.4)
    expect(d.fourth.below!).toBeLessThan(0.6)
  })

  it('the registry has one Iteration 4th; the old rerun id resolves to it; the Next tabs say what ran and that we stopped', () => {
    // J431: 5th (and later) sit above it, newest first.
    expect(ITERATIONS.map((x) => x.id).filter((id) => /-(3|4)$/.test(id))).toEqual(['series-b-iteration-4', 'series-b-iteration-3'])
    expect(ITERATIONS.filter((x) => /4th/.test(x.label))).toHaveLength(1)
    expect(resolveIterationId('series-b-iteration-4-rerun')).toBe('series-b-iteration-4')
    expect(iterationById('series-b-iteration-4-rerun')?.label).toBe('Iteration 4th')
    expect(existsSync(resolve(__dirname, 'seriesB-iteration4-rerun.json'))).toBe(false)
    expect(nextFor('series-b-iteration-3').ran).toMatch(/two attempts/)
    expect(nextFor('series-b-iteration-4').plan.map((x) => x.id)).toContain('stop')
    expect(nextFor('series-b-iteration-4-rerun').plan.map((x) => x.id)).toContain('stop')
  })

  it('reruns every attempt to byte-identical output, every seed paired, the arms identical but for their candidates', () => {
    const root = resolve(__dirname, '../../../..')
    const out = execFileSync('node', ['docs/simulation/board/series-b/iteration4/simulate.mjs', '--check'], { cwd: root, encoding: 'utf8', timeout: 400_000 })
    expect(out).toContain('attempt 1: null check: as our rules are, choosing from the wide pool ends exactly like Iteration 3rd')
    expect(out).toContain('attempt 2: null check: as our rules are, choosing from the shortlist ends exactly like Iteration 3rd')
    expect(out).toContain('re-run: identical selection: both arms are the same L-v2 arm; only the candidates differ (checked)')
    expect(out).toContain('re-run: null check: as our rules are, choosing from the wide pool with L-v2 ends exactly like Iteration 3rd')
    expect(out).toContain('check: identical to seriesB-iteration4.json')
    expect(out).toContain('check: identical to seriesB-iteration4-variant.json')
  }, 500_000)
})
