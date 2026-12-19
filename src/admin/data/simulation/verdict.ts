import { median, signTest } from './learning'
import type { CompareMeasures, IterationRun, Reality } from './iterationCompare'

/**
 * Simulation Board: is this iteration better than the previous one? One pure function the board, the generators, the
 * audit and the power check all use, so the verdict at the top of Results is the rule that was tested on planted data
 * (docs/simulation/board/series-b/power/power.mjs).
 *
 * Rule version 2 (J430), pre-registered in docs/simulation/board/series-b/prereg/J430.json before any run with it. It
 * replaces version 1 (Iteration 4th's IMPROVEMENT_4 with J420's felt-uplift correction) after the adversarial review:
 * goal score is surprise against the brain's own adaptive forecast, not an outcome; a felt sum rises with chapters
 * played; StateFlips and safety pauses are one event counted twice; four checks had no multiplicity control.
 *
 * Paired by seed, new − previous, one reality, two-sided exact sign test (ties dropped), ALPHA:
 *   primary      mood per person: each person's mean felt change per counted check-in, then the mean over people
 *   secondaries  end outcome (StateFlip 2, stopped 1, safety pause 0, summed) and chapters played: guards, Holm at ALPHA
 *   better       primary better (more seeds better, median Δ > 0, p < ALPHA) and no secondary worse
 *   worse        primary worse (the mirror), or a secondary worse (more seeds worse, Holm-adjusted p < ALPHA), unless the
 *                primary is better: then mixed
 *   same         every seed's Δ is 0 on the primary and both secondaries; not better: anything else
 * Goal score, uplift sums, StateFlips, pauses, stops, Brier, picks and cost are diagnostics: shown, never judged.
 */

export type CheckId = 'mood' | 'end' | 'played'
export type Verdict = 'better' | 'worse' | 'mixed' | 'same' | 'not-better'
export type Mark = 'up' | 'down' | 'flat' | 'same'

export const RULE = {
  version: 2,
  p: 0.05,
  primary: 'mood' as CheckId,
  secondaries: ['end', 'played'] as CheckId[],
  written: 'Rule version 2, pre-registered 19 Dec 2026 in docs/simulation/board/series-b/prereg/J430.json before any run with it (J430)',
  text: 'Better = paired by seed, new − previous: mood per person (each person’s mean felt change per check-in, averaged over people) better in more seeds than worse, median above 0, sign test p < 0.05; and no guard worse. Guards: the end outcome (StateFlip 2, stopped 1, safety pause 0) and chapters played, each worse only with more seeds worse and a Holm-adjusted p < 0.05. Worse = mood clearly worse, or a guard worse. Goal score and the rest are shown, never judged.',
  short: 'Mood per person decides; end outcome and chapters played guard (Holm); goal score is a diagnostic.',
}

/** Felt uplift where the run records what the person felt, else recorded uplift (the same thing before Iteration 3rd). */
export const upliftOf = (m: CompareMeasures) => m.feltUplift ?? m.uplift
/** The end outcome on one ordinal scale (StateFlip 2, stopped 1, pause 0), summed; from the counts when not stored. */
export const endScoreOf = (m: CompareMeasures) => m.endScore ?? 2 * m.flip + m.drop

export interface Pair { first: CompareMeasures; second: CompareMeasures }
export interface Tally { better: number; worse: number; same: number; n: number; median: number; p: number }

const r3 = (x: number) => Math.round(x * 1000) / 1000
/** Per seed second − first, counted in the measure's good direction. */
export function tally(pairs: Pair[], get: (m: CompareMeasures) => number | null | undefined, up = true): Tally {
  const ds = pairs.map((x) => { const a = get(x.second), b = get(x.first); return typeof a === 'number' && typeof b === 'number' ? r3(a - b) : null }).filter((d): d is number => d !== null)
  const better = ds.filter((d) => (up ? d > 0 : d < 0)).length
  const worse = ds.filter((d) => (up ? d < 0 : d > 0)).length
  return { better, worse, same: ds.length - better - worse, n: ds.length, median: median(ds), p: signTest(better, worse) }
}

/** Holm's step-down adjustment of a family of p-values (same order as given), capped at 1. */
export function holm(ps: number[]): number[] {
  const m = ps.length
  const order = ps.map((p, i) => ({ p, i })).sort((a, b) => a.p - b.p || a.i - b.i)
  const adj = new Array<number>(m)
  let run = 0
  order.forEach((x, k) => { run = Math.max(run, Math.min(1, (m - k) * x.p)); adj[x.i] = r3(run) })
  return adj
}

/** A chip's mark: a clear move is more seeds one way with the sign test under P (counts such as StateFlips often have
 *  a median of 0, so the chip does not ask for the median; the rule's checks do). No multiplicity control on chips. */
export function markOf(t: Tally, p = RULE.p): Mark {
  if (t.better === 0 && t.worse === 0) return 'same'
  if (t.p < p && t.better > t.worse) return 'up'
  if (t.p < p && t.worse > t.better) return 'down'
  return 'flat'
}

export interface Check { id: CheckId; label: string; ok: boolean; worse: boolean; guard: boolean; t: Tally; /** Holm-adjusted p (guards). */ pAdj?: number }
export interface Judgement { checks: Check[]; improved: boolean; verdict: Verdict; n: number }

const DIR: Record<CheckId, boolean> = { mood: true, end: true, played: true }
export const CHECK_GET: Record<CheckId, (m: CompareMeasures) => number | null | undefined> = { mood: (m) => m.moodPerPerson, end: endScoreOf, played: (m) => m.played }
const LABEL: Record<CheckId, string> = { mood: 'Mood per person up', end: 'End outcome not worse', played: 'Chapters played not fewer' }

/** The rule over paired seeds (version 2). */
export function judge(pairs: Pair[], p = RULE.p): Judgement {
  const tm = tally(pairs, CHECK_GET.mood, DIR.mood)
  const primaryBetter = tm.better > tm.worse && tm.median > 0 && tm.p < p
  const primaryWorse = tm.worse > tm.better && tm.median < 0 && tm.p < p
  const ts = RULE.secondaries.map((id) => tally(pairs, CHECK_GET[id], DIR[id]))
  const adj = holm(ts.map((t) => t.p))
  const sec: Check[] = RULE.secondaries.map((id, i) => {
    const t = ts[i]
    const worse = t.worse > t.better && adj[i] < p
    return { id, label: LABEL[id], ok: !worse, worse, guard: true, t, pAdj: adj[i] }
  })
  const checks: Check[] = [{ id: 'mood', label: LABEL.mood, ok: primaryBetter, worse: primaryWorse, guard: false, t: tm }, ...sec]
  const anySecWorse = sec.some((c) => c.worse)
  const improved = primaryBetter && !anySecWorse
  const moved = checks.some((c) => c.t.better + c.t.worse > 0)
  const verdict: Verdict = improved ? 'better' : primaryBetter && anySecWorse ? 'mixed' : primaryWorse || anySecWorse ? 'worse' : !moved ? 'same' : 'not-better'
  return { checks, improved, verdict, n: pairs.length }
}

/* ------------------------------------------------------------ the board's header */

export const VERDICT_TEXT: Record<Verdict, string> = {
  better: 'Better',
  worse: 'Worse',
  mixed: 'Mixed',
  same: 'Same',
  'not-better': 'Not better',
}
export const VERDICT_SUB: Record<Verdict, string> = {
  better: 'passes every check of the rule',
  worse: 'clearly worse on at least one check',
  mixed: 'better on one check, worse on another',
  same: 'nothing could move: every seed ends the same',
  'not-better': 'no clear difference: within the luck of the seeds',
}

/** J430: every cost on the board is a floor until a chat turn has a price. */
export const COST_SCOPE = 'chapter builds only (chat not priced)'

export interface GroupMetric { id: string; label: string; short: string; get: (m: CompareMeasures) => number | null | undefined; up: boolean }
export interface Group { id: 'people' | 'ai' | 'cost'; label: string; metrics: GroupMetric[] }
/** The groups of the header's chips. */
export const GROUPS: Group[] = [
  { id: 'people', label: 'People', metrics: [
    { id: 'mood', label: 'Mood per person (primary)', short: 'mood per person', get: (m) => m.moodPerPerson, up: true },
    { id: 'end', label: 'End outcome (StateFlip 2, stopped 1, pause 0)', short: 'end outcome', get: endScoreOf, up: true },
    { id: 'played', label: 'Chapters played', short: 'played', get: (m) => m.played, up: true },
    { id: 'flip', label: 'Reached the goal', short: 'goal reached', get: (m) => m.flip, up: true },
    { id: 'care', label: 'Safety pauses', short: 'safety pauses', get: (m) => m.care, up: false },
    { id: 'drop', label: 'Stopped', short: 'stopped', get: (m) => m.drop, up: false },
    { id: 'uplift', label: 'Felt mood uplift, summed (diagnostic)', short: 'mood summed', get: upliftOf, up: true },
  ] },
  { id: 'ai', label: 'AI', metrics: [
    { id: 'goal', label: 'Goal score (diagnostic)', short: 'goal score', get: (m) => m.goal, up: true },
    { id: 'brier', label: 'Prediction error (Brier)', short: 'predictions', get: (m) => m.brier, up: false },
    // Picks above random, not the raw share: a bigger pool makes "picked the best" rarer by itself.
    { id: 'topShare', label: 'Picked the best AKP, above random', short: 'picks above random', get: (m) => (m.topShare === undefined || m.randomTopShare === undefined ? null : m.topShare - m.randomTopShare), up: true },
  ] },
  { id: 'cost', label: 'Cost', metrics: [
    { id: 'perChapter', label: `AI cost per chapter played, ${COST_SCOPE}`, short: 'cost a chapter', get: (m) => (m.played ? m.usd / m.played : null), up: false },
    { id: 'usd', label: `AI cost, all, ${COST_SCOPE}`, short: 'cost, all', get: (m) => m.usd, up: false },
  ] },
]

export interface MetricMark { id: string; label: string; short: string; mark: Mark; t: Tally }
export interface GroupMark { id: Group['id']; label: string; mark: Mark; headline: MetricMark; metrics: MetricMark[] }

export function groupMarks(pairs: Pair[]): GroupMark[] {
  return GROUPS.map((g) => {
    const metrics = g.metrics.map((m) => { const t = tally(pairs, m.get, m.up); return { id: m.id, label: m.label, short: m.short, mark: markOf(t), t } }).filter((m) => m.t.n > 0)
    const ups = metrics.filter((m) => m.mark === 'up').length, downs = metrics.filter((m) => m.mark === 'down').length
    const mark: Mark = ups && !downs ? 'up' : downs && !ups ? 'down' : metrics.every((m) => m.mark === 'same') ? 'same' : 'flat'
    // The chip quotes the measure behind its mark: the first that moved the way the group did, else the first.
    const headline = (mark === 'up' || mark === 'down' ? metrics.find((m) => m.mark === mark) : undefined) ?? metrics[0]
    return { id: g.id, label: g.label, mark, headline, metrics }
  })
}

export interface IterationVerdict {
  reality: Reality
  judgement: Judgement
  groups: GroupMark[]
  /** The other reality's verdict, when the run has two. */
  other?: { reality: Reality; verdict: Verdict; improved: boolean }
}

export const pairsOf = (run: IterationRun, reality: Reality): Pair[] => run.seeds.rows.map((r) => r[reality])

/** The verdict of an iteration against the previous one, in its default reality (and the other one beside it). */
export function iterationVerdict(run: IterationRun): IterationVerdict {
  const reality: Reality = run.defaultReality ?? 'asIs'
  const pairs = pairsOf(run, reality)
  const judgement = judge(pairs)
  const otherR: Reality = reality === 'asIs' ? 'assumed' : 'asIs'
  const op = pairsOf(run, otherR).filter((x) => x && x.first && x.second)
  const oj = op.length ? judge(op) : null
  return { reality, judgement, groups: groupMarks(pairs), ...(oj ? { other: { reality: otherR, verdict: oj.verdict, improved: oj.improved } } : {}) }
}
