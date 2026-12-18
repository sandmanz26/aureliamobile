import { median, signTest } from './learning'
import type { CompareMeasures, IterationRun, Reality } from './iterationCompare'

/**
 * Simulation Board (U313, J420): is this iteration better than the previous one? One pure function the board, the
 * generators and the power check all use, so the verdict at the top of Results is the same rule that was tested on
 * planted data (docs/simulation/board/series-b/power/power.mjs).
 *
 * The rule (Iteration 4th's IMPROVEMENT_4, written before 4th ran, with one measurement correction pre-registered in
 * docs/requests/J420-…md before any re-run): paired by seed, new − previous, in one reality:
 *   (1) goal score better in more seeds than worse, median Δ > 0, two-sided sign test p < P
 *   (2) mood uplift the same, read as FELT uplift where the run has it (from Iteration 3rd the brain may record a face or
 *       a word as a band, so recorded uplift changes its unit when the check-in changes)
 *   (3) StateFlips not worse: median Δ ≥ 0
 *   (4) safety pauses not up: median Δ ≤ 0
 * All four = improved. A check the power check found blind to a large planted effect is a guard instead ("not worse"),
 * listed in RULE.guards (decided on planted data only).
 */

export type CheckId = 'goal' | 'uplift' | 'flip' | 'care'
export type Verdict = 'better' | 'worse' | 'mixed' | 'same' | 'not-better'
export type Mark = 'up' | 'down' | 'flat' | 'same'

export const RULE = {
  p: 0.1,
  /** Checks moved from "must be better" to "not worse" by the power check (none unless power.json says so). */
  guards: [] as CheckId[],
  written: 'Iteration 4th’s improvement test (written 18 Dec 2026 before 4th ran); felt uplift for check (2) pre-registered in J420 before any re-run',
  text: 'Improved = paired by seed, new − previous: goal score and felt mood uplift each better in more seeds than worse, median above 0, sign test p < 0.1; StateFlips not fewer (median); safety pauses not more (median). All four, or not improved.',
}

/** Felt uplift where the run records what the person felt, else recorded uplift (the same thing before Iteration 3rd). */
export const upliftOf = (m: CompareMeasures) => m.feltUplift ?? m.uplift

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

/** A chip's mark: a clear move is more seeds one way with the sign test under P (counts such as StateFlips often have
 *  a median of 0, so the chip does not ask for the median; the rule's checks do). */
export function markOf(t: Tally, p = RULE.p): Mark {
  if (t.better === 0 && t.worse === 0) return 'same'
  if (t.p < p && t.better > t.worse) return 'up'
  if (t.p < p && t.worse > t.better) return 'down'
  return 'flat'
}

export interface Check { id: CheckId; label: string; ok: boolean; worse: boolean; guard: boolean; t: Tally }
export interface Judgement { checks: Check[]; improved: boolean; verdict: Verdict; n: number }

const DIR: Record<CheckId, boolean> = { goal: true, uplift: true, flip: true, care: false }
const GET: Record<CheckId, (m: CompareMeasures) => number> = { goal: (m) => m.goal, uplift: upliftOf, flip: (m) => m.flip, care: (m) => m.care }
const LABEL: Record<CheckId, string> = { goal: 'Goal score up', uplift: 'Felt mood uplift up', flip: 'StateFlips not fewer', care: 'Safety pauses not more' }

/** The rule over paired seeds. `guards` overrides RULE.guards (the power check judges each check both ways). */
export function judge(pairs: Pair[], guards: CheckId[] = RULE.guards, p = RULE.p): Judgement {
  const checks: Check[] = (['goal', 'uplift', 'flip', 'care'] as CheckId[]).map((id) => {
    const t = tally(pairs, GET[id], DIR[id])
    // In the good direction: for care "better" = fewer pauses, so the medians below are of (second − first).
    const md = DIR[id] ? t.median : -t.median
    const guard = id === 'flip' || id === 'care' || guards.includes(id)
    const ok = guard ? md >= 0 : t.better > t.worse && md > 0 && t.p < p
    // "Worse" needs the same evidence as "better" (the power check, J420: a guard on the median alone fires on luck in
    // about 3 of 10 A/A comparisons at 20 seeds). A guard still fails the improved rule on its median.
    const worse = guard ? t.worse > t.better && t.p < p : t.worse > t.better && md < 0 && t.p < p
    return { id, label: guard && (id === 'goal' || id === 'uplift') ? LABEL[id].replace(' up', ' not worse') : LABEL[id], ok, worse, guard, t }
  })
  const improved = checks.every((c) => c.ok)
  const anyWorse = checks.some((c) => c.worse)
  const anyBetter = checks.some((c) => !c.guard && c.ok)
  const moved = checks.some((c) => c.t.better + c.t.worse > 0)
  const verdict: Verdict = improved ? 'better' : anyWorse ? (anyBetter ? 'mixed' : 'worse') : !moved ? 'same' : 'not-better'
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

export interface GroupMetric { id: string; label: string; short: string; get: (m: CompareMeasures) => number | null | undefined; up: boolean }
export interface Group { id: 'people' | 'ai' | 'cost'; label: string; metrics: GroupMetric[] }
/** The groups of the header's chips. */
export const GROUPS: Group[] = [
  { id: 'people', label: 'People', metrics: [
    { id: 'uplift', label: 'Felt mood uplift', short: 'mood', get: upliftOf, up: true },
    { id: 'flip', label: 'Reached the goal', short: 'goal reached', get: (m) => m.flip, up: true },
    { id: 'care', label: 'Safety pauses', short: 'safety pauses', get: (m) => m.care, up: false },
    { id: 'drop', label: 'Stopped', short: 'stopped', get: (m) => m.drop, up: false },
    { id: 'played', label: 'Chapters played', short: 'played', get: (m) => m.played, up: true },
  ] },
  { id: 'ai', label: 'AI', metrics: [
    { id: 'goal', label: 'Goal score', short: 'goal score', get: (m) => m.goal, up: true },
    { id: 'brier', label: 'Prediction error (Brier)', short: 'predictions', get: (m) => m.brier, up: false },
    // Picks above random, not the raw share: a bigger pool makes "picked the best" rarer by itself.
    { id: 'topShare', label: 'Picked the best AKP, above random', short: 'picks above random', get: (m) => (m.topShare === undefined || m.randomTopShare === undefined ? null : m.topShare - m.randomTopShare), up: true },
  ] },
  { id: 'cost', label: 'Cost', metrics: [
    { id: 'perChapter', label: 'AI cost per chapter played', short: 'cost a chapter', get: (m) => (m.played ? m.usd / m.played : null), up: false },
    { id: 'usd', label: 'AI cost, all', short: 'cost, all', get: (m) => m.usd, up: false },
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
