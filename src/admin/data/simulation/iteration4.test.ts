import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { COMPARE_ROWS, changedPeople, seedDiff } from './iterationCompare'
import { IMPROVEMENT_4, NEXT_EXPECT_4, expectedVsActual, nextFor } from './nextIteration'
import { ITERATIONS, iterationById, resolveIterationId, type SimData } from './simulation'
import { judge } from './verdict'

// Iteration 4th (J419 / U312): one change against Iteration 3rd, a far larger AKP pool for the learner; the improvement
// test written before it ran; not improved, so one fix and a second attempt; still not improved, so we stop.
// U313 (J420): one iteration with two attempts. The file is the final attempt; attempt 1 is kept in iteration.attempts.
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

  it('applies the improvement test exactly as written before the run, with the sign test over 20 seeds, in both attempts', () => {
    const at = run.attempts!
    expect(at.map((a) => a.n)).toEqual([1, 2])
    expect(at[1].final).toBe(true)
    expect(at[1].improvement).toEqual(run.improvement)
    for (const a of at) {
      expect(a.improvement.rule).toBe(IMPROVEMENT_4.rule)
      expect(a.improvement.checks.map((c) => c.id)).toEqual(['goal', 'uplift', 'flip', 'care'])
      expect(a.improvement.improved).toBe(a.improvement.checks.every((c) => c.ok))
      // The honest result, not tuned: neither attempt improved, as written or corrected (felt uplift).
      expect(a.improvement.improved).toBe(false)
      expect(a.corrected.improved).toBe(false)
    }
    expect(run.seeds.rows).toHaveLength(20)
    const goal = seedDiff(run, 'assumed', COMPARE_ROWS.find((r) => r.id === 'goal')!)
    expect(run.improvement!.checks[0].ok).toBe(goal.better > goal.worse && goal.median > 0 && goal.p < IMPROVEMENT_4.p)
    expect(judge(run.seeds.rows.map((r) => r.assumed)).verdict).toBe(at[1].corrected.verdict)
  })

  it('checks Iteration 3rd’s expectations for 4th without rewriting them', () => {
    const c = expectedVsActual(run)
    expect(c.map((x) => x.id)).toEqual(NEXT_EXPECT_4.map((x) => x.id))
    expect(c.find((x) => x.id === 'goal')!.verdict).toBe('met')
  })
})

describe('Iteration 4th: the diagnosis and the fix (U312)', () => {
  it('attempt 1 explored far more than the plan’s own leads; the fix shortlists to a size set by the plans', () => {
    const g = run.attempts![0].diagnosis!
    expect(g.fourth.explored).toBeGreaterThan(g.control.explored)
    expect(g.fourth.firstTries).toBeGreaterThan(g.control.firstTries)
    expect(g.fourth.onePick / g.fourth.weights).toBeGreaterThan(0.5)
    expect(run.attempts![0].pool!.distinct).toBeGreaterThan(run.pool!.distinct)
    const p = run.pool!
    expect(p.shortlist).toBe(7)
    expect(Math.max(...p.rows.map((r) => r.size))).toBeLessThanOrEqual(7)
    expect(run.diagnosis!.fourth.explored).toBeLessThan(g.fourth.explored)
  })

  it('the registry has one Iteration 4th; the old rerun id resolves to it; the Next tabs say what ran and that we stopped', () => {
    expect(ITERATIONS.slice(0, 2).map((x) => x.id)).toEqual(['series-b-iteration-4', 'series-b-iteration-3'])
    expect(ITERATIONS.filter((x) => /4th/.test(x.label))).toHaveLength(1)
    expect(resolveIterationId('series-b-iteration-4-rerun')).toBe('series-b-iteration-4')
    expect(iterationById('series-b-iteration-4-rerun')?.label).toBe('Iteration 4th')
    expect(existsSync(resolve(__dirname, 'seriesB-iteration4-rerun.json'))).toBe(false)
    expect(nextFor('series-b-iteration-3').ran).toMatch(/two attempts/)
    expect(nextFor('series-b-iteration-4').plan.map((x) => x.id)).toContain('stop')
    expect(nextFor('series-b-iteration-4-rerun').plan.map((x) => x.id)).toContain('stop')
  })

  it('reruns both attempts to byte-identical output, every seed paired', () => {
    const root = resolve(__dirname, '../../../..')
    const out = execFileSync('node', ['docs/simulation/board/series-b/iteration4/simulate.mjs', '--check'], { cwd: root, encoding: 'utf8', timeout: 400_000 })
    expect(out).toContain('attempt 1: null check: as our rules are, choosing from the wide pool ends exactly like Iteration 3rd')
    expect(out).toContain('attempt 2: null check: as our rules are, choosing from the shortlist ends exactly like Iteration 3rd')
    expect(out).toContain('check: identical to seriesB-iteration4.json')
    expect(out).toContain('check: identical to seriesB-iteration4-variant.json')
  }, 500_000)
})
