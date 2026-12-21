import { GROUPS, COST_SCOPE, RULE, RULE3, judge3, judgeFor, markOf, pairsOf, tally, type Mark, type Verdict } from './verdict'
import type { IterationRun, Reality } from './iterationCompare'
import { ownerBlock, type OwnerBlock } from './ownerMetrics'
import TREND_FILE from './seriesB-trend.json'

/**
 * Simulation Board header trend (J433): is the series moving the right way, iteration by iteration? The product owner:
 * "the header should show how it is moving, in a good direction or not; use a graph to make it easy".
 *
 * Each point is one step (2nd vs 1st … 6th vs 5th) read from that iteration's own committed run, exactly as the verdict
 * reads it: its default reality, paired by seed, new − previous. Levels are NOT chained across iterations: each run has
 * its own seeds (2nd and 3rd iter1 + 19, then fresh it4r-, it5-, it6-) and some changed the reality (3rd added life
 * events; 4th is judged under A-resp), so the new arm of one run and the control of the next differ by seed luck alone
 * (chapters played: 5th's new arm 125.75 on it5 seeds, 6th's control, the same product, 118.5 on it6 seeds). A line
 * through levels would draw that as a drop. The colour of a point is the chip's mark (markOf: more seeds one way and a
 * sign test p < 0.05), the word under it is the rule's verdict (judge), never the raw sign.
 *
 * The header reads the small snapshot `seriesB-trend.json` so it does not load five 0.9 MB runs; trend.test.ts rebuilds
 * it from the runs with `trendStep` and fails on any difference. Regenerate: TREND_WRITE=1 npx vitest run trend.
 */

export type TrendMetricId = 'mood' | 'end' | 'played' | 'flip' | 'drop' | 'perChapter'

export interface TrendMetric { id: TrendMetricId; label: string; short: string; up: boolean; role: 'primary' | 'guard' | 'diagnostic'; digits: number; unit?: '$'; /** What a clear move the good way reads as. */ gain: string }

const metricOf = (id: string) => GROUPS.flatMap((g) => g.metrics).find((m) => m.id === id)!

/** The measures the header draws: the rule's primary, its two guards, then goal reached, stopped and cost. */
export const TREND_METRICS: TrendMetric[] = [
  { id: 'mood', label: 'Mood per person', short: 'mood', up: true, role: 'primary', digits: 3, gain: 'mood up' },
  { id: 'end', label: 'End outcome', short: 'end outcome', up: true, role: 'guard', digits: 2, gain: 'end outcome up' },
  { id: 'played', label: 'Chapters played', short: 'played', up: true, role: 'guard', digits: 2, gain: 'more played' },
  { id: 'flip', label: 'Reached the goal', short: 'goal reached', up: true, role: 'diagnostic', digits: 2, gain: 'more reached the goal' },
  { id: 'drop', label: 'Stopped', short: 'stopped', up: false, role: 'diagnostic', digits: 2, gain: 'fewer stopped' },
  { id: 'perChapter', label: 'Cost a chapter', short: 'cost a chapter', up: false, role: 'diagnostic', digits: 3, unit: '$', gain: 'cheaper a chapter' },
]

export const TREND_TIP: Record<TrendMetricId, string> = {
  mood: `The rule’s primary: each person’s mean felt change per check-in, averaged over people. ${RULE.short} ${RULE3.short}`,
  end: 'Guard of the rule (can make a step Worse, never Better): StateFlip 2, stopped 1, safety pause 0, summed over the 10 people.',
  played: 'Chapters played, all 10 people together. Rule v2 (2nd to 6th): a guard (can make a step Worse, never Better). From 7th (rule v3): retention, a co-primary beside mood.',
  flip: 'People of 10 who reached their StateFlip. Shown, not judged.',
  drop: 'People of 10 who stopped (missed too many days in a row). Fewer is better. Shown, not judged.',
  perChapter: `AI cost per chapter played, ${COST_SCOPE}. Lower is better. Shown, not judged.`,
}

export interface TrendPoint { prev: number; now: number; delta: number; better: number; worse: number; same: number; n: number; p: number; mark: Mark }
export interface TrendStep {
  /** The iteration this step judges (its run's file). */
  id: string
  n: number
  /** The iteration it is compared with (5th: 3rd, since 4th was not adopted). */
  baseline: string
  reality: Reality
  seeds: number
  verdict: Verdict
  points: Record<TrendMetricId, TrendPoint>
  /** J438: the rule an attempt named ('v3.1' for 5th, attempt 2), and the attempt. */
  rule?: 'v3' | 'v3.1'
  attempt?: number
  /** J441: the business owner's metrics (the Cost report's four, from this run's own seeds; ownerMetrics.ts). */
  owner: OwnerBlock
}
export interface TrendFile { baseline: string; steps: TrendStep[] }

const round = (x: number, d = 4) => { const f = 10 ** d; return Math.round(x * f) / f }
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const num = (x: number | null | undefined): x is number => typeof x === 'number' && Number.isFinite(x)

/** One step from an iteration's committed run: the verdict's reality and pairs, the chips' tally and mark. */
export function trendStep(id: string, n: number, run: IterationRun): TrendStep {
  const reality: Reality = run.defaultReality ?? 'asIs'
  const pairs = pairsOf(run, reality)
  const points = {} as Record<TrendMetricId, TrendPoint>
  for (const m of TREND_METRICS) {
    const get = metricOf(m.id).get
    const both = pairs.map((x) => [get(x.first), get(x.second)] as const).filter((x): x is readonly [number, number] => num(x[0]) && num(x[1]))
    const t = tally(pairs, get, m.up)
    points[m.id] = {
      prev: round(mean(both.map((x) => x[0]))),
      now: round(mean(both.map((x) => x[1]))),
      delta: round(mean(both.map((x) => x[1] - x[0]))),
      better: t.better, worse: t.worse, same: t.same, n: t.n, p: t.p, mark: markOf(t),
    }
  }
  // J434: each step is judged by its own pre-registered rule (2nd to 6th: v2; from 7th: v3). J438: an attempt that names
  // its rule (5th, attempt 2: rule v3.1, the rate guard) is judged by it.
  const verdict = run.rule ? judge3(pairs, RULE3.p, run.rule.careGuard).verdict : judgeFor(n, pairs).verdict
  return { id, n, baseline: run.baseline, reality, seeds: run.seeds.rows.length, verdict, points, owner: ownerBlock(run), ...(run.rule ? { rule: run.rule.careGuard === 'rate' ? 'v3.1' : 'v3', attempt: run.rule.attempt } : {}) }
}

/** The header's data (snapshot of `trendStep` over 2nd … 6th, oldest first; tested against the runs). */
export const TREND = TREND_FILE as TrendFile

export const stepOf = (id: string) => TREND.steps.find((s) => s.id === id)

/** A value as the header writes it. */
export function fmtValue(m: TrendMetric, x: number): string {
  const s = Math.abs(x).toFixed(m.digits)
  return `${x < 0 ? '−' : ''}${m.unit ?? ''}${s}`
}
export function fmtDelta(m: TrendMetric, x: number): string {
  if (round(x, m.digits) === 0) return `±${m.unit ?? ''}${(0).toFixed(m.digits)}`
  return `${x > 0 ? '+' : '−'}${m.unit ?? ''}${Math.abs(x).toFixed(m.digits)}`
}

/** A sentence a screen reader gets for one point. */
export function pointText(m: TrendMetric, s: TrendStep, base: string, iter: string): string {
  const x = s.points[m.id]
  return `${iter} vs ${base}: ${m.label.toLowerCase()} ${fmtValue(m, x.prev)} to ${fmtValue(m, x.now)}, change ${fmtDelta(m, x.delta)}; better in ${x.better}, worse in ${x.worse}, same in ${x.same} of ${x.n} seeds; p ${x.p}.`
}

/* ------------------------------------------------------------ J447: the kept product path, for any number of steps */

/**
 * The kept product path (J447): the iterations the product actually went through, oldest first. Walk back from the
 * latest step judged Better along each step's baseline (what the next step was built on) to the first; a step whose
 * verdict is Same (nothing moved, e.g. 2nd) is folded into the one before, so the path reads 1st → 3rd → 5th·2 → 7th →
 * 8th today. Steps off the path were dropped (not adopted). Works for any N; tested on a 30-step fixture.
 */
export function keptPath(t: TrendFile = TREND): string[] {
  const by = new Map(t.steps.map((s) => [s.id, s]))
  const head = [...t.steps].reverse().find((s) => s.verdict === 'better')
  const chain: string[] = []
  for (let id: string | undefined = head?.id; id && id !== t.baseline; id = by.get(id)?.baseline) chain.unshift(id)
  return [t.baseline, ...chain.filter((id) => by.get(id)?.verdict !== 'same')]
}

/** Every step on the chain, folded ones included (their change still counts in the running sum). */
function chainOf(t: TrendFile): string[] {
  const by = new Map(t.steps.map((s) => [s.id, s]))
  const head = [...t.steps].reverse().find((s) => s.verdict === 'better')
  const chain: string[] = []
  for (let id: string | undefined = head?.id; id && id !== t.baseline; id = by.get(id)?.baseline) chain.unshift(id)
  return chain
}

export interface KeptPoint { id: string; sum: number }
/**
 * The running sum of the paired changes along the kept path, per measure: 0 at the 1st, then + each kept step's mean
 * paired change (new − previous on that step's own seeds). Not a level: levels are not comparable across runs (each has
 * its own seeds and some changed the reality), but each paired change is, so their sum is the path's estimated total
 * move since the 1st. Folded Same steps add their (zero) change.
 */
export function keptSums(m: TrendMetricId, t: TrendFile = TREND): KeptPoint[] {
  const by = new Map(t.steps.map((s) => [s.id, s]))
  const shown = new Set(keptPath(t))
  const out: KeptPoint[] = [{ id: t.baseline, sum: 0 }]
  let sum = 0
  for (const id of chainOf(t)) {
    sum = round(sum + by.get(id)!.points[m].delta)
    if (shown.has(id)) out.push({ id, sum })
  }
  return out
}
