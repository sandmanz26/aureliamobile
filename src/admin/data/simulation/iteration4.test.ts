import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { COMPARE_ROWS, changedPeople, seedDiff } from './iterationCompare'
import { IMPROVEMENT_4, NEXT_EXPECT_4, expectedVsActual, nextFor } from './nextIteration'
import { ITERATIONS, type SimData } from './simulation'

// Iteration 4th (J419 / U312): one change against Iteration 3rd, a far larger AKP pool for the learner; the improvement
// test written before it ran; not improved, so one fix and a rerun (kept beside it); still not improved, so we stop.
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d3 = read('seriesB-iteration3.json')
const d4 = read('seriesB-iteration4.json')
const d4r = read('seriesB-iteration4-rerun.json')

describe.each([['Iteration 4th', d4], ['Iteration 4th (rerun)', d4r]])('%s (U312)', (_name, d) => {
  const run = d.iteration!
  it('as our rules are, choosing the lead from a wider pool moves no play and no end (null check)', () => {
    expect(changedPeople(run, 'asIs')).toEqual([])
    const strip = (x: SimData) => JSON.stringify(x.personas.map((p) => ({ end: p.end, plays: p.chapters.map((c) => c.play.ok) })))
    expect(strip(d)).toBe(strip(d3))
    for (const row of COMPARE_ROWS.filter((r) => ['flip', 'care', 'drop', 'played', 'goal', 'uplift', 'usd'].includes(r.id))) expect(seedDiff(run, 'asIs', row).values.every((v) => v === 0)).toBe(true)
  })

  it('leads from the catalogue beyond the plan, every lead from its pool, and opens on A-resp', () => {
    expect(run.defaultReality).toBe('assumed')
    expect(run.assumption.id).toBe('A-resp')
    expect(run.asIs.second.distinct!).toBeGreaterThan(run.asIs.first.distinct!)
    for (const p of d.personas) for (const c of p.chapters) if (c.choice?.pool) expect(c.choice.pool).toContain(c.choice.pick)
    expect(run.pool!.distinct).toBeGreaterThan(24)
  })

  it('applies the improvement test exactly as written before the run, with the sign test over 20 seeds', () => {
    const t = run.improvement!
    expect(t.rule).toBe(IMPROVEMENT_4.rule)
    expect(t.checks.map((c) => c.id)).toEqual(['goal', 'uplift', 'flip', 'care'])
    expect(t.improved).toBe(t.checks.every((c) => c.ok))
    expect(run.seeds.rows).toHaveLength(20)
    const goal = seedDiff(run, 'assumed', COMPARE_ROWS.find((r) => r.id === 'goal')!)
    expect(t.checks[0].ok).toBe(goal.better > goal.worse && goal.median > 0 && goal.p < IMPROVEMENT_4.p)
    // The honest result, not tuned: neither run improved.
    expect(t.improved).toBe(false)
  })

  it('checks Iteration 3rd’s expectations for 4th without rewriting them', () => {
    const c = expectedVsActual(run)
    expect(c.map((x) => x.id)).toEqual(NEXT_EXPECT_4.map((x) => x.id))
    expect(c.find((x) => x.id === 'goal')!.verdict).toBe('met')
  })
})

describe('Iteration 4th: the diagnosis and the fix (U312)', () => {
  it('the first run explored far more than the plan’s own leads; the fix shortlists to a size set by the plans', () => {
    const g = d4.iteration!.diagnosis!
    expect(g.fourth.explored).toBeGreaterThan(g.control.explored)
    expect(g.fourth.firstTries).toBeGreaterThan(g.control.firstTries)
    expect(g.fourth.onePick / g.fourth.weights).toBeGreaterThan(0.5)
    const p = d4r.iteration!.pool!
    expect(p.shortlist).toBe(7)
    expect(Math.max(...p.rows.map((r) => r.size))).toBeLessThanOrEqual(7)
    expect(d4r.iteration!.diagnosis!.fourth.explored).toBeLessThan(g.fourth.explored)
  })

  it('the registry keeps both runs, newest first, each with Changes; the Next tabs say what ran and that we stopped', () => {
    expect(ITERATIONS.slice(0, 3).map((x) => x.id)).toEqual(['series-b-iteration-4-rerun', 'series-b-iteration-4', 'series-b-iteration-3'])
    for (const it of ITERATIONS.slice(0, 2)) { if (it.changes.baseline) throw new Error('no changes'); expect(it.changes.against).toBe('series-b-iteration-3') }
    expect(nextFor('series-b-iteration-3').ran).toMatch(/Iteration 4th \(rerun\)/)
    expect(nextFor('series-b-iteration-4-rerun').plan.map((x) => x.id)).toContain('stop')
  })

  it('reruns both to byte-identical output', () => {
    const root = resolve(__dirname, '../../../..')
    for (const args of [[], ['--fix']]) {
      const out = execFileSync('node', ['docs/simulation/board/series-b/iteration4/simulate.mjs', '--check', ...args], { cwd: root, encoding: 'utf8', timeout: 240_000 })
      expect(out).toContain('null check: as our rules are, choosing from the wide pool ends exactly like Iteration 3rd')
      expect(out).toMatch(/check: identical to seriesB-iteration4(-rerun)?\.json/)
      expect(out).toMatch(/check: identical to seriesB-iteration4(-rerun)?-variant\.json/)
    }
  }, 500_000)
})
