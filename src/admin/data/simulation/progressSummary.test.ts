import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ATTEMPT_UNDERPOWERED, OPEN_DECISIONS, PREREGISTERED, SUMMARY, changedLine, findings, glance, iterationN, stepKey, needsDigest, needsSource, nextDigest, seriesRows,
  type PostHocLine, type SummaryFile,
} from './progressSummary'
import { ITERATIONS, type SimData } from './simulation'
import { POST_HOC_V3, iterationVerdict, judge3, judge31, markOf, pairsOf, ruleVersionFor, tally, CHECK_GET, GROUPS } from './verdict'
import { TREND, fmtDelta, TREND_METRICS } from './trend'
import { featureNeeds, levelOf, onTop, toBuild } from './featureNeeds'
import { uiNeeds } from './uiNeeds'
import { nextFor } from './nextIteration'

/**
 * Simulation Board → Progress summary (J437): every row, finding and number in the sheet is derived from the data, and
 * this test recomputes it from the raw files (the runs, the power and learner checks, the journal's open items and the
 * pre-registration folder), never from the sheet's own module. Regenerate the post-hoc snapshot:
 * SUMMARY_WRITE=1 npx vitest run progressSummary
 */

const dir = __dirname
const read = (k: string) => JSON.parse(readFileSync(resolve(dir, `seriesB-iteration${k}.json`), 'utf8')) as SimData
const ns = ITERATIONS.map((x) => iterationN(x.id)).sort((a, b) => a - b)
// J438: runs keyed by the step key ('5' for the 5th, '5b' for its attempt 2), oldest first.
const keys = [...ITERATIONS].reverse().map((x) => stepKey(x.id))
const runs = new Map(keys.map((k) => [k, read(k)]))
const byN = (k: number) => runs.get(String(k))!

const built: SummaryFile = {
  postHoc: POST_HOC_V3.map((k): PostHocLine => {
    const j = judge3(pairsOf(byN(k).iteration!, byN(k).iteration!.defaultReality ?? 'asIs'))
    return { id: `series-b-iteration-${k}`, n: k, rule: 3, verdict: j.verdict, checks: j.checks.map((c) => ({ id: c.id, better: c.t.better, worse: c.t.worse, n: c.t.n, p: c.t.p })) }
  }),
  // J438: rule v3.1 (the rate guard) read after the fact on the same two, labelled, never the verdict.
  postHoc31: POST_HOC_V3.map((k): PostHocLine => {
    const j = judge31(pairsOf(byN(k).iteration!, byN(k).iteration!.defaultReality ?? 'asIs'))
    return { id: `series-b-iteration-${k}`, n: k, rule: 3, amendment: '3.1', verdict: j.verdict, checks: j.checks.map((c) => ({ id: c.id, better: c.t.better, worse: c.t.worse, n: c.t.n, p: c.t.p })) }
  }),
}
if (process.env.SUMMARY_WRITE) writeFileSync(resolve(dir, 'seriesB-summary.json'), `${JSON.stringify(built, null, 2)}\n`)

/** Every fact a finding may cite, recomputed here from the raw files. */
function facts(): Record<string, number> {
  const f: Record<string, number> = {}
  const steps = keys.filter((k) => runs.get(k)!.iteration && !ITERATIONS.find((x) => stepKey(x.id) === k)!.changes.baseline)
  f.steps = steps.length
  const played = GROUPS.flatMap((g) => g.metrics).find((m) => m.id === 'played')!
  const mood = GROUPS.flatMap((g) => g.metrics).find((m) => m.id === 'mood')!
  let moodUp = 0, better = 0
  for (const k of ns) f[`iteration.${k}`] = k
  f['attempt.2'] = 2
  f['attempt.1'] = 1
  for (const k of steps) {
    const run = runs.get(k)!.iteration!
    const pairs = pairsOf(run, run.defaultReality ?? 'asIs')
    const v = iterationVerdict(run)
    if (markOf(tally(pairs, mood.get, true)) === 'up') moodUp++
    if (v.judgement.verdict === 'better') better++
    const t = tally(pairs, played.get, true)
    const d = pairs.reduce((a, p) => a + (CHECK_GET.played(p.second)! - CHECK_GET.played(p.first)!), 0) / pairs.length
    f[`step.${k}.played.better`] = t.better
    f[`step.${k}.played.n`] = t.n
    f[`step.${k}.played.delta`] = Number(Math.abs(d).toFixed(2))
    if (v.postHocV3) f[`posthoc.${k}.better`] = v.postHocV3.verdict === 'better' ? 1 : 0
  }
  f['steps.moodUp'] = moodUp
  f['steps.better'] = better
  f['rule.2'] = 2
  f['rule.3'] = 3
  f['rule.3.1'] = 3.1
  const p31 = JSON.parse(readFileSync(resolve(dir, 'seriesB-power31.json'), 'utf8'))
  for (const [s, arms] of Object.entries(p31.corrected as Record<string, Record<string, { improved: number }>>)) for (const [a, r] of Object.entries(arms)) f[`power31.${s}.${a}.improved%`] = Math.round(r.improved * 100)
  const p3 = JSON.parse(readFileSync(resolve(dir, 'seriesB-power3.json'), 'utf8'))
  for (const [s, arms] of Object.entries(p3.corrected as Record<string, Record<string, { improved: number }>>)) {
    f[`power3.seeds.${s}`] = Number(s)
    for (const [a, r] of Object.entries(arms)) f[`power3.${s}.${a}.improved%`] = Math.round(r.improved * 100)
  }
  const lr = JSON.parse(readFileSync(resolve(dir, 'seriesB-learner.json'), 'utf8'))
  f['learner.seeds'] = lr.seedsTotal
  for (const g of lr.golds as number[]) f[`learner.gold.${g}`] = g
  for (const [key, row] of Object.entries(lr.table as Record<string, Record<string, number>>)) for (const [field, x] of Object.entries(row)) f[`learner.${key}.${field}%`] = Math.round(x * 100)
  return f
}

describe('Simulation Board progress summary (J437)', () => {
  it('the post-hoc snapshot is exactly what the runs give, and only for 5th and 6th', () => {
    expect(SUMMARY).toEqual(built)
    expect(SUMMARY.postHoc.map((x) => x.n)).toEqual([5, 6])
    expect(SUMMARY.postHoc.map((x) => x.verdict)).toEqual(['better', 'not-better'])
    expect(SUMMARY.postHoc31!.map((x) => x.n)).toEqual([5, 6])
  })

  it('one row per iteration in the registry, oldest first, every trend step included with its own verdict', () => {
    const rows = seriesRows()
    expect(rows.map((r) => r.id)).toEqual([...ITERATIONS].reverse().map((x) => x.id))
    for (const s of TREND.steps) {
      const r = rows.find((x) => x.id === s.id)!
      expect(r.verdict).toBe(s.verdict)
      expect(r.verdict).toBe(iterationVerdict(runs.get(stepKey(s.id))!.iteration!).judgement.verdict)
      expect(r.rule).toBe(s.rule ? 3 : ruleVersionFor(s.n))
      expect(r.mood).toEqual(s.points.mood)
      expect(r.played).toEqual(s.points.played)
      expect(r.against).toBe(`${iterationN(s.baseline)}${['', 'st', 'nd', 'rd'][iterationN(s.baseline)] ?? 'th'}`)
    }
    expect(rows.filter((r) => r.baseline).map((r) => r.n)).toEqual([1])
    expect(rows.filter((r) => !r.baseline).length).toBe(TREND.steps.length)
    // The post-hoc line rides only where pre-registered, and never replaces the verdict.
    expect(rows.filter((r) => r.postHoc).map((r) => r.n)).toEqual(POST_HOC_V3)
    expect(rows.find((r) => r.id === 'series-b-iteration-5')!.verdict).toBe('not-better')
    expect(rows.find((r) => r.id === 'series-b-iteration-5')!.postHoc!.verdict).toBe('better')
    // J438: the 5th's attempt 2, judged by rule v3.1, is its own row.
    const a2 = rows.find((r) => r.id === 'series-b-iteration-5b')!
    expect([a2.short, a2.rule, a2.amendment, a2.verdict]).toEqual(['5th, attempt 2', 3, '3.1', 'better'])
    // Underpowered: 6th's own power check (and not 5th's); J439: the 7th's attempt 1 by its own (its A/A bar), read from its file.
    expect(rows.filter((r) => r.underpowered).map((r) => r.id)).toEqual(['series-b-iteration-6', 'series-b-iteration-7a1'])
    expect(JSON.parse(readFileSync(resolve(dir, 'seriesB-power7a1.json'), 'utf8')).underpowered).toBe(ATTEMPT_UNDERPOWERED['series-b-iteration-7a1'])
    const a7 = rows.find((r) => r.id === 'series-b-iteration-7a1')!
    expect([a7.short, a7.rule, a7.amendment, a7.verdict, a7.attempt]).toEqual(['7th, attempt 1', 3, '3.1', 'better', 1])
    // J440: the 8th's attempt 1, its own power check met both bars (not underpowered), judged under A-resp (O84).
    expect(JSON.parse(readFileSync(resolve(dir, 'seriesB-power8a1.json'), 'utf8')).underpowered).toBe(ATTEMPT_UNDERPOWERED['series-b-iteration-8a1'])
    const a8 = rows.find((r) => r.id === 'series-b-iteration-8a1')!
    expect([a8.short, a8.rule, a8.amendment, a8.verdict, a8.attempt, a8.aResp, a8.underpowered]).toEqual(['8th, attempt 1', 3, '3.1', 'better', 1, true, false])
    expect(rows.filter((r) => r.aResp).map((r) => r.id)).toEqual(TREND.steps.filter((x) => x.reality === 'assumed').map((x) => x.id))
  })

  it('each row says what it changed in one line, from the registry', () => {
    for (const it of ITERATIONS) {
      const l = changedLine(it)
      expect(l.length).toBeGreaterThan(10)
      expect(l.length).toBeLessThanOrEqual(110)
      expect(it.model?.startsWith(l.replace(/\.$/, ''))).toBe(true)
      expect(l).not.toMatch(/[—–]/)
    }
    expect(changedLine(ITERATIONS.find((x) => x.id === 'series-b-iteration-5')!)).toBe('One change: a way back after missed days.')
  })

  it('at a glance: iterations, steps Better, the next iteration and its rule', () => {
    const g = glance()
    expect(g).toEqual({ iterations: ITERATIONS.length, steps: TREND.steps.length, better: TREND.steps.filter((s) => s.verdict === 'better').length, next: Math.max(...ns) + 1, nextRule: ruleVersionFor(Math.max(...ns) + 1) })
  })

  it('every number in every finding is a cited fact, and every cited fact matches the raw files', () => {
    const f = facts()
    const fs = findings()
    expect(fs.length).toBeGreaterThanOrEqual(3)
    expect(fs.length).toBeLessThanOrEqual(5)
    for (const x of fs) {
      for (const c of x.cites) expect([x.id, c.key, f[c.key]]).toEqual([x.id, c.key, c.value])
      const nums = (x.text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
      for (const n of nums) expect([x.id, n, x.cites.some((c) => c.value === n)]).toEqual([x.id, n, true])
      expect(x.text).not.toMatch(/[—–]/)
    }
    // Today's reading, written out so a change in the data is seen here first.
    const t = Object.fromEntries(fs.map((x) => [x.id, x.text]))
    const d5 = (id: string) => fmtDelta(TREND_METRICS[2], TREND.steps.find((s) => s.id === id)!.points.played.delta)
    expect(t.retention).toBe(`5th raised chapters played: more in ${f['step.5.played.better']} of 20 seeds, ${d5('series-b-iteration-5')} chapters a run; 5th, attempt 2 raised chapters played: more in ${f['step.5b.played.better']} of 20 seeds, ${d5('series-b-iteration-5b')} chapters a run.`)
    // J439: the 7th (under A-resp, as pre-registered) is the first step to lift mood; J440 the 8th the second.
    expect(t.mood).toBe('2 of 8 steps lifted mood per person.')
    expect(t.verdict).toBe('Better under its own rule: 3 of 8 steps. Post hoc, rule v3 would call 5th Better, for information only.')
    expect(t.guard).toMatch(/82% at 20 seeds and 92% at 60; counted, it passed in 73% and 8%/)
    expect(t.practices).toMatch(/26% of later picks against 13% by chance \(100 seeds\)/)
  })

  it('the needs are the newest run’s, the cards the Next tab puts on top', () => {
    const src = needsSource()!
    expect(src.id).toBe(ITERATIONS[0].id)
    const d = runs.get(stepKey(src.id))!
    const n = needsDigest(d, src.id)
    const f = toBuild(featureNeeds(d).needs)
    const u = uiNeeds(d).needs
    expect(n.features.map((x) => x.id)).toEqual(f.slice(0, Math.min(5, onTop(f.map((x) => levelOf(x.priority))))).map((x) => x.id))
    expect(n.ui.map((x) => x.id)).toEqual(u.slice(0, Math.min(5, onTop(u.map((x) => x.level)))).map((x) => x.id))
    expect([n.featuresAll, n.uiAll]).toEqual([f.length, u.length])
    expect(n.features.length).toBeGreaterThan(0)
  })

  it('every open decision is still open in the journal’s Open items', () => {
    const j = readFileSync(resolve(dir, '../../../../docs/WORK-JOURNAL.md'), 'utf8')
    for (const o of OPEN_DECISIONS) {
      const row = j.split('\n').find((l) => l.startsWith(`| ${o.id} |`))
      expect([o.id, !!row]).toEqual([o.id, true])
      expect(row).not.toMatch(/^\| O\d+ \| \*\*(Done|Decided|Closed)/)
      expect(o.title).not.toMatch(/[—–]/)
      expect(o.why).not.toMatch(/[—–]/)
    }
  })

  it('next: the iteration after the newest, its rule, and whether it is pre-registered (checked against the folder)', () => {
    const files = readdirSync(resolve(dir, '../../../../docs/simulation/board/series-b/prereg'))
    // The AI-coach track (J477, J478: `-ai.md`) is not a step of the scripted board series; it has its own pages.
    const found = files.filter((x) => !x.endsWith('-ai.md')).map((x) => x.match(/^J\d+-iteration(\d+).*\.md$/)).filter(Boolean).map((m) => ({ n: Number(m![1]), file: m![0] }))
    expect(found.sort((a, b) => a.n - b.n)).toEqual(PREREGISTERED)
    const nx = nextDigest()
    expect(nx.n).toBe(Math.max(...ns) + 1)
    expect(nx.rule).toBe(3)
    expect(nx.status).toBe(PREREGISTERED.some((p) => p.n === nx.n) ? 'pre-registered' : 'not-planned')
    expect(nx.plan.map((p) => p.id)).toEqual(nextFor(ITERATIONS[0].id).plan.map((p) => p.id))
  })
})
