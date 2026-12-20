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

export type CheckId = 'mood' | 'end' | 'played' | 'care'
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

export interface Check {
  id: CheckId; label: string; ok: boolean; worse: boolean; guard: boolean; t: Tally
  /** Holm-adjusted p (guards; v3: co-primaries too). */ pAdj?: number
  /** v3: a co-primary (mood or retention). */ coPrimary?: boolean
  /** v3, co-primaries: held = not worse (the condition on the other co-primary; stricter than the claim). */ held?: boolean
}
export interface Judgement { checks: Check[]; improved: boolean; verdict: Verdict; n: number; /** The rule version that judged (2 when absent). */ version?: 2 | 3; /** J438: '3.1' when the safety-pause guard read a rate. */ amendment?: '3.1' }

const DIR: Record<CheckId, boolean> = { mood: true, end: true, played: true, care: false }
export const CHECK_GET: Record<CheckId, (m: CompareMeasures) => number | null | undefined> = { mood: (m) => m.moodPerPerson, end: endScoreOf, played: (m) => m.played, care: (m) => m.care }
const LABEL: Record<CheckId, string> = { mood: 'Mood per person up', end: 'End outcome not worse', played: 'Chapters played not fewer', care: 'Safety pauses not more' }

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

/* ------------------------------------------------------------ rule version 3 (J434), from Iteration 7th */

/**
 * Rule version 3 (J434), pre-registered in docs/simulation/board/series-b/prereg/J434-rule-v3.json before any use. The
 * product owner, asked what a retention change like 5th is judged on from the next iteration: "Mood dan retensi" (mood
 * and retention). It applies from Iteration 7th; 1st to 6th keep their own pre-registration's verdict (rule v2).
 *
 * Paired by seed, new − previous, one reality, two-sided exact sign test (ties dropped), ALPHA:
 *   co-primaries  mood per person (as v2) and retention = chapters played per person; Holm across the two
 *   clearly better / worse   more seeds one way, median Δ the same way, Holm-adjusted p < ALPHA
 *   held (not worse)   mood: not (more seeds worse and UNADJUSTED p < ALPHA) and median Δ ≥ −MOOD_MARGIN;
 *                      retention: not (more seeds worse and unadjusted p < ALPHA)
 *   guards        end outcome (as v2) and safety pauses (must not rise), Holm across the two
 *   better        a co-primary clearly better, the other held, no guard worse
 *   mixed         a co-primary clearly better, but the other not held or a guard worse
 *   worse         no co-primary clearly better, and a co-primary clearly worse or a guard worse
 *   same          every seed's Δ is 0 on both co-primaries and both guards; not better: anything else
 */
export const RULE3 = {
  version: 3 as const,
  p: 0.05,
  from: 7,
  coPrimaries: ['mood', 'played'] as CheckId[],
  guards: ['end', 'care'] as CheckId[],
  moodMargin: 0.05,
  written: 'Rule version 3, pre-registered 20 Dec 2026 in docs/simulation/board/series-b/prereg/J434-rule-v3.json before any use (J434); applies from Iteration 7th',
  text: 'Better = paired by seed, new − previous: mood per person or retention (chapters played per person) clearly better (more seeds better than worse, median above 0, sign test p < 0.05 after Holm across the two), the other held, and no guard worse. Held: mood not worse in more seeds with p < 0.05 (no Holm discount) and its median change not below −0.05; retention not worse in more seeds with p < 0.05. Guards: the end outcome (StateFlip 2, stopped 1, safety pause 0) and safety pauses (must not rise), Holm. Mixed = one better but the other not held or a guard worse. Worse = neither better and one clearly worse or a guard worse. Goal score and cost are shown, never judged.',
  short: 'From 7th: mood and retention (chapters played per person) are co-primaries under Holm; one better and the other held, guards end outcome and safety pauses; goal score and cost are diagnostics.',
  change: 'Until 6th (rule v2) mood per person decided and chapters played only guarded. From 7th (rule v3, the product owner: “Mood dan retensi”) retention counts too: a step is Better when mood or retention is clearly better and the other is held. 1st to 6th keep their verdicts.',
}
const LABEL3: Record<CheckId, string> = { mood: 'Mood per person', played: 'Retention: chapters played per person', end: 'End outcome not worse', care: 'Safety pauses not more' }

/**
 * J438: rule version 3, amended (open item O81, decided 20 Dec 2026). The safety-pause guard reads a RATE: safety pauses ÷
 * chapters played, per arm and seed (the count stays on the page beside it). Decided by the lead, as head of product, to
 * whom the product owner delegated it ("the best, and in line with the business owner's goal"): a count penalises a
 * retention gain (more chapters played → more pauses even when no chapter is riskier), which blocks the business owner's
 * goal of more people coming back; a rate still guards that each chapter is not riskier. To be confirmed by the clinical
 * lead (a note under O79, not a blocker). Everything else in rule v3 is unchanged. Pre-registered in
 * docs/simulation/board/series-b/prereg/J438-5th-attempt-2.json before any use; power-checked in power/power3.mjs.
 */
export type CareGuard = 'count' | 'rate'
export const RULE3_1 = {
  ...RULE3,
  version: 3 as const,
  amendment: '3.1',
  careGuard: 'rate' as CareGuard,
  decided: '20 Dec 2026, open item O81: the lead as head of product (delegated by the product owner); clinical lead to confirm under O79',
  written: 'Rule version 3.1 (rule v3 with the safety-pause guard as a rate per chapter played), pre-registered 20 Dec 2026 in docs/simulation/board/series-b/prereg/J438-5th-attempt-2.json before any use (J438)',
  text: 'Rule version 3 with one amendment: the safety-pause guard reads safety pauses per chapter played (pauses ÷ chapters played, per arm and seed; the count is shown beside it). Better = mood per person or retention (chapters played per person) clearly better (Holm across the two), the other held, and neither the end outcome nor the pause rate worse (Holm). Goal score and cost are shown, never judged.',
  short: 'Rule v3.1: mood and retention co-primaries (Holm); guards end outcome and safety pauses per chapter played (rate); cost reported, never judged.',
}
/** The pause rate of one arm and seed (pauses ÷ chapters played; 0 when nothing was played). */
export const careRate = (m: CompareMeasures) => (m.played ? m.care / m.played : 0)

/** The rule an iteration is judged by: its own pre-registration's (1st to 6th: version 2; from 7th: version 3). */
export const ruleVersionFor = (n: number): 2 | 3 => (n >= RULE3.from ? 3 : 2)

/** Rule version 3 over paired seeds. */
export function judge3(pairs: Pair[], p = RULE3.p, careGuard: CareGuard = 'count'): Judgement {
  const tc = RULE3.coPrimaries.map((id) => tally(pairs, CHECK_GET[id], DIR[id]))
  const adjC = holm(tc.map((t) => t.p))
  const co: Check[] = RULE3.coPrimaries.map((id, i) => {
    const t = tc[i]
    const better = t.better > t.worse && t.median > 0 && adjC[i] < p
    const worse = t.worse > t.better && t.median < 0 && adjC[i] < p
    const dropped = t.worse > t.better && t.p < p
    const held = !dropped && !(id === 'mood' && t.median < -RULE3.moodMargin)
    return { id, label: LABEL3[id], ok: better, worse, guard: false, coPrimary: true, held, t, pAdj: adjC[i] }
  })
  const tg = RULE3.guards.map((id) => tally(pairs, id === 'care' && careGuard === 'rate' ? careRate : CHECK_GET[id], DIR[id]))
  const adjG = holm(tg.map((t) => t.p))
  const guards: Check[] = RULE3.guards.map((id, i) => {
    const t = tg[i]
    const worse = t.worse > t.better && adjG[i] < p
    return { id, label: id === 'care' && careGuard === 'rate' ? 'Safety pauses per chapter played not more' : LABEL3[id], ok: !worse, worse, guard: true, t, pAdj: adjG[i] }
  })
  const anyGuardWorse = guards.some((c) => c.worse)
  const improved = !anyGuardWorse && co.some((c, i) => c.ok && co[1 - i].held)
  const anyBetter = co.some((c) => c.ok)
  const checks = [...co, ...guards]
  const moved = checks.some((c) => c.t.better + c.t.worse > 0)
  const verdict: Verdict = improved ? 'better' : anyBetter ? 'mixed' : co.some((c) => c.worse) || anyGuardWorse ? 'worse' : !moved ? 'same' : 'not-better'
  return { checks, improved, verdict, n: pairs.length, version: 3, ...(careGuard === 'rate' ? { amendment: '3.1' } : {}) }
}
/** J438: rule v3.1 (the rate guard). */
export const judge31 = (pairs: Pair[], p = RULE3.p) => judge3(pairs, p, 'rate')

/** The verdict of iteration `n` over paired seeds, by the rule it was pre-registered under. */
export const judgeFor = (n: number, pairs: Pair[]): Judgement => (ruleVersionFor(n) === 3 ? judge3(pairs) : judge(pairs))
/** The text of the rule iteration `n` is judged by. */
export const ruleOf = (n: number) => (ruleVersionFor(n) === 3 ? RULE3 : RULE)

/* ------------------------------------------------------------ the board's header */

export const VERDICT_TEXT: Record<Verdict, string> = {
  better: 'Better',
  worse: 'Worse',
  mixed: 'Mixed',
  same: 'Same',
  'not-better': 'Not better',
}
/** Rule v3's Mixed is wider than v2's (the other co-primary not held counts), so its line says so. */
export const VERDICT_SUB3: Partial<Record<Verdict, string>> = { mixed: 'better on one, but the other not held or a guard worse' }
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
  /** J434, Iterations 5th and 6th only: what rule version 3 would have said (post hoc, for information, not the verdict). */
  postHocV3?: Judgement
  /** J438: the same with rule v3.1 (the rate guard), post hoc, labelled, never the verdict. */
  postHocV31?: Judgement
}

/** J434: the iterations whose post-hoc rule-v3 line the board may show (pre-registered: 5th and 6th only). */
export const POST_HOC_V3 = [5, 6]

export const pairsOf = (run: IterationRun, reality: Reality): Pair[] => run.seeds.rows.map((r) => r[reality])

/** The verdict of an iteration against the previous one, in its default reality (and the other one beside it). */
export function iterationVerdict(run: IterationRun): IterationVerdict {
  const reality: Reality = run.defaultReality ?? 'asIs'
  const pairs = pairsOf(run, reality)
  const judge = (ps: Pair[]) => (run.rule ? judge3(ps, RULE3.p, run.rule.careGuard) : judgeFor(run.n, ps))
  const judgement = judge(pairs)
  const otherR: Reality = reality === 'asIs' ? 'assumed' : 'asIs'
  const op = pairsOf(run, otherR).filter((x) => x && x.first && x.second)
  const oj = op.length ? judge(op) : null
  const ph = !run.rule && POST_HOC_V3.includes(run.n) ? judge3(pairs) : null
  // J438: rule v3.1 (the rate guard) re-checked post hoc on 5th and 6th, labelled, never replacing a verdict.
  const ph31 = !run.rule && POST_HOC_V3.includes(run.n) ? judge31(pairs) : null
  return { reality, judgement, groups: groupMarks(pairs), ...(oj ? { other: { reality: otherR, verdict: oj.verdict, improved: oj.improved } } : {}), ...(ph ? { postHocV3: ph } : {}), ...(ph31 ? { postHocV31: ph31 } : {}) }
}
