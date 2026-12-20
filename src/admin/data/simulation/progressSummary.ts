import { ITERATIONS, type IterationEntry, type SimData } from './simulation'
import { ordinal } from './iterationCompare'
import { POST_HOC_V3, ruleVersionFor, type CheckId, type Tally, type Verdict } from './verdict'
import POWER31_FILE from './seriesB-power31.json'
import { TREND, TREND_METRICS, fmtDelta, type TrendMetric, type TrendPoint } from './trend'
import { MECHANISM_POWER } from './mechanismPower'
import { LEARNER, POWER3 } from './power'
import { nextFor, type PlanItem } from './nextIteration'
import { featureNeeds, levelOf, onTop, toBuild, type NeedStatus, type PriorityLevel } from './featureNeeds'
import { uiNeeds } from './uiNeeds'
import SUMMARY_FILE from './seriesB-summary.json'
import { money, ownerBlock, reportCost, type OwnerArm, type OwnerBlock, type OwnerMetricId } from './ownerMetrics'

const POWER31_UNDER = (POWER31_FILE as { underpowered: boolean }).underpowered

/**
 * Simulation Board → Progress summary (J437 / U330). The product owner: "add one button in the header to see a progress
 * summary". One sheet that answers "where are we in the iteration series, and what has it taught us?".
 *
 * Everything here is derived, never typed in: the series rows from the registry (ITERATIONS) and the header trend
 * (TREND, itself rebuilt from the runs by trend.test.ts), the post-hoc rule v3 lines from a small snapshot
 * (seriesB-summary.json, rebuilt from the runs by progressSummary.test.ts), the engine's needs from the newest run, the
 * next step from the Next tab's plan. A 7th iteration appears once its run is in ITERATIONS and the trend.
 *
 * The findings are sentences built from the data; each lists the facts it cites (`cites`), and the test recomputes every
 * cited fact from the raw files and checks that every number in the sentence is one of them, so the words cannot drift
 * from the numbers.
 */

/* ------------------------------------------------------------ the series, one row per iteration */

export const iterationN = (id: string) => Number(id.match(/(\d+)(?:b|a\d+)?$/)?.[1] ?? 1)
/** J438: the attempt an id names ('series-b-iteration-5b' is the 5th's attempt 2; J439: '7a1' the 7th's attempt 1), else 1. */
export const attemptOf = (id: string) => (/\d+b$/.test(id) ? 2 : Number(id.match(/\d+a(\d+)$/)?.[1] ?? 1))
/** The key a step's facts are cited by: '5' for the 5th, '5b' for its attempt 2, '7a1' for the 7th's attempt 1. */
export const stepKey = (id: string) => id.match(/(\d+(?:b|a\d+)?)$/)?.[1] ?? '1'
/** J439: the 7th on runs attempts that carry their own power check (seriesB-power7a<k>.json, J440 8a<k>; tested equal to this). */
export const ATTEMPT_UNDERPOWERED: Record<string, boolean> = { 'series-b-iteration-7a1': true, 'series-b-iteration-8a1': false }

export interface PostHocCheck { id: CheckId; better: number; worse: number; n: number; p: number }
export interface PostHocLine { id: string; n: number; rule: 3; verdict: Verdict; checks: PostHocCheck[]; /** J438: '3.1' for the rate guard. */ amendment?: '3.1' }
export interface SummaryFile { postHoc: PostHocLine[]; /** J438: the same lines under rule v3.1 (the rate guard). */ postHoc31?: PostHocLine[] }
/** The snapshot of the post-hoc rule v3 lines (5th and 6th only, pre-registered); tested against the runs. */
export const SUMMARY = SUMMARY_FILE as SummaryFile

export interface SeriesRow {
  id: string
  n: number
  /** "5th" */
  short: string
  /** What it changed, one line (the registry's own first sentence). */
  changed: string
  /** The run's date. */
  ran: string
  baseline: boolean
  /** The iteration it is judged against ("3rd"). */
  against?: string
  verdict?: Verdict
  /** The rule it was judged by (its own pre-registration's). */
  rule?: 2 | 3
  mood?: TrendPoint
  played?: TrendPoint
  /** Rule v3 read after the fact: shown for information, never as the verdict. */
  postHoc?: PostHocLine
  /** J438: rule v3.1 (the rate guard) read after the fact, for information. */
  postHoc31?: PostHocLine
  /** J438: the attempt (2 for the 5th's attempt 2) and the amendment its rule carries. */
  attempt?: number
  amendment?: '3.1'
  /** Its own mechanism's power check said underpowered. */
  underpowered: boolean
  /** J440 (O84): its verdict reads A-resp (each person responds differently to each practice), an assumption. */
  aResp?: boolean
}

/** The registry's model line up to its first full stop: "One change: a way back after missed days." */
export function changedLine(it: IterationEntry): string {
  const m = (it.model ?? it.label).trim()
  const i = m.search(/\.(\s|$)/)
  return i < 0 ? m : m.slice(0, i + 1)
}

export function seriesRows(its: IterationEntry[] = ITERATIONS): SeriesRow[] {
  return [...its].reverse().map((it) => {
    const n = iterationN(it.id)
    const s = TREND.steps.find((x) => x.id === it.id)
    const ph = SUMMARY.postHoc.find((x) => x.id === it.id)
    const ph31 = SUMMARY.postHoc31?.find((x) => x.id === it.id)
    const att = attemptOf(it.id)
    return {
      id: it.id,
      n,
      short: att > 1 || /a\d+$/.test(it.id) ? `${ordinal(n)}, attempt ${att}` : ordinal(n),
      changed: changedLine(it),
      ran: it.ran.split(' · ')[0],
      baseline: !!it.changes.baseline,
      ...(s ? { against: ordinal(iterationN(s.baseline)), verdict: s.verdict, rule: s.rule ? 3 : ruleVersionFor(n), mood: s.points.mood, played: s.points.played } : {}),
      ...(s?.rule === 'v3.1' ? { amendment: '3.1' as const } : {}),
      ...(s?.reality === 'assumed' ? { aResp: true } : {}),
      ...(att > 1 || /a\d+$/.test(it.id) ? { attempt: att } : {}),
      ...(ph ? { postHoc: ph } : {}),
      ...(ph31 ? { postHoc31: ph31 } : {}),
      // J438: an attempt 2 has its own power check (rule v3.1, seriesB-power31.json), not its first attempt's.
      underpowered: it.id in ATTEMPT_UNDERPOWERED ? ATTEMPT_UNDERPOWERED[it.id] : att > 1 ? POWER31_UNDER : !!MECHANISM_POWER.find((m) => m.it === n)?.file.underpowered,
    }
  })
}
/** The compact label for a narrow column or badge: "5th·2" for the 5th's attempt 2. */
export const stepShort = (id: string) => `${ordinal(iterationN(id))}${attemptOf(id) > 1 ? `·${attemptOf(id)}` : ''}`

export const MOOD: TrendMetric = TREND_METRICS.find((m) => m.id === 'mood')!
export const PLAYED: TrendMetric = TREND_METRICS.find((m) => m.id === 'played')!
/** The largest change of a measure over the series, so the small bars share one scale. */
export const maxDelta = (rows: SeriesRow[], k: 'mood' | 'played') => Math.max(...rows.map((r) => Math.abs(r[k]?.delta ?? 0)), 1e-9)

/* ------------------------------------------------------------ at a glance */

export interface Glance { iterations: number; steps: number; better: number; next: number; nextRule: 2 | 3 }
export function glance(rows: SeriesRow[] = seriesRows()): Glance {
  const steps = rows.filter((r) => !r.baseline)
  const next = Math.max(...rows.map((r) => r.n)) + 1 // an attempt shares its iteration's number
  return { iterations: rows.length, steps: steps.length, better: steps.filter((r) => r.verdict === 'better').length, next, nextRule: ruleVersionFor(next) }
}

/* ------------------------------------------------------------ what we learned */

export type FindingIcon = 'retention' | 'mood' | 'verdict' | 'guard' | 'practices'
/** A fact a finding cites: `key` names it, so the test can recompute it from the raw files. */
export interface Cite { key: string; value: number }
export interface Finding { id: string; icon: FindingIcon; text: string; tip: string; cites: Cite[] }

const pct = (x: number) => Math.round(x * 100)
/** J438: rule v3.1's power reading (the rate guard). */
const POWER31 = POWER31_FILE as { corrected: Record<string, Record<string, { improved: number }>>; adopted: number; underpowered: boolean }
const absDelta = (m: TrendMetric, x: number) => Number(fmtDelta(m, x).replace(/[^\d.]/g, ''))

/**
 * Cite keys (recomputed by the test from the runs and the power and learner files):
 *   iteration.N                 an iteration that exists (an ordinal in the text)
 *   steps                       steps judged (every iteration after the baseline)
 *   steps.moodUp                steps whose mood per person moved clearly up (the chip's mark)
 *   steps.better                steps whose verdict is Better
 *   step.N.played.better|n|delta  a step's chapters played: seeds better, seeds, |mean change| as shown
 *   rule.N                      a verdict rule version
 *   posthoc.N.better            1 when the post-hoc rule v3 line of iteration N says Better
 *   power3.S.ARM.improved%      rule v3's power check: % of resamples called Better at S seeds
 *   power3.seeds.S              a seed count of rule v3's power check
 *   learner.KEY.FIELD%          the learner test's table, as a %
 *   learner.gold.G              a gold size of the learner test
 *   learner.seeds               seeds of the learner test
 */
export function findings(rows: SeriesRow[] = seriesRows()): Finding[] {
  const out: Finding[] = []
  const steps = rows.filter((r) => !r.baseline)
  const stepCite: Cite = { key: 'steps', value: steps.length }

  // 1 · Retention: the steps that moved chapters played clearly up.
  const ret = steps.filter((r) => r.played?.mark === 'up')
  if (ret.length) {
    const parts = ret.map((r) => `${r.short} raised chapters played: more in ${r.played!.better} of ${r.played!.n} seeds, ${fmtDelta(PLAYED, r.played!.delta)} chapters a run`)
    const k = (r: SeriesRow) => stepKey(r.id)
    out.push({
      id: 'retention', icon: 'retention',
      text: `${parts.join('; ')}.`,
      tip: 'Chapters played by all 10 people, paired by seed (new − previous). A clear move is more seeds one way with a sign test p < 0.05.',
      cites: ret.flatMap((r) => [{ key: `iteration.${r.n}`, value: r.n }, ...(r.attempt ? [{ key: `attempt.${r.attempt}`, value: r.attempt }] : []), { key: `step.${k(r)}.played.better`, value: r.played!.better }, { key: `step.${k(r)}.played.n`, value: r.played!.n }, { key: `step.${k(r)}.played.delta`, value: absDelta(PLAYED, r.played!.delta) }]),
    })
  }

  // 2 · Mood: how many steps moved mood per person clearly up.
  const moodUp = steps.filter((r) => r.mood?.mark === 'up').length
  out.push({
    id: 'mood', icon: 'mood',
    text: moodUp === 0 ? `No step has lifted mood per person yet: 0 of ${steps.length}.` : `${moodUp} of ${steps.length} steps lifted mood per person.`,
    tip: 'Mood per person: each person’s mean felt change per check-in, averaged over people; the rule’s primary until 6th and a co-primary from 7th. As our rules are nothing a product does moves it; under A-resp (each person reacts to each practice; the primary reading from the 8th, O84) the 7th (a learner that keeps what works) and the 8th (a population prior: start from what worked for earlier people with the same needs) moved it, each again on fresh confirmation seeds.',
    cites: [stepCite, { key: 'steps.moodUp', value: moodUp }],
  })

  // 3 · Verdicts: Better under their own rule, and the post-hoc rule v3 reading (for information only).
  const better = steps.filter((r) => r.verdict === 'better').length
  const phBetter = rows.filter((r) => r.postHoc?.verdict === 'better')
  out.push({
    id: 'verdict', icon: 'verdict',
    text: `Better under its own rule: ${better} of ${steps.length} steps.${phBetter.length ? ` Post hoc, rule v3 would call ${phBetter.map((r) => r.short).join(' and ')} Better, for information only.` : ''}`,
    tip: 'Each step is judged by the rule pre-registered before it ran: rule v2 for 2nd to 6th (mood decides); the 5th’s attempt 2 and every later iteration by rule v3.1 (mood and retention, safety pauses as a rate). A rule written after a result was seen can never change that result.',
    cites: [stepCite, { key: 'steps.better', value: better }, ...(phBetter.length ? [{ key: 'rule.3', value: 3 }] : []), ...phBetter.flatMap((r) => [{ key: `iteration.${r.n}`, value: r.n }, { key: `posthoc.${r.n}.better`, value: 1 }])],
  })

  // 4 · The safety-pause guard (O81, decided 20 Dec 2026: a rate per chapter played, rule v3.1).
  const c20 = POWER3.corrected['20']?.['ret0.1'], c60 = POWER3.corrected['60']?.['ret0.1']
  const q20 = POWER31.corrected['20']?.['ret0.1'], q60 = POWER31.corrected['60']?.['ret0.1']
  if (c20 && c60 && q20 && q60) {
    out.push({
      id: 'guard', icon: 'guard',
      text: `With safety pauses read as a rate (rule v3.1), a 5th-like retention gain passes in ${pct(q20.improved)}% at 20 seeds and ${pct(q60.improved)}% at 60; counted, it passed in ${pct(c20.improved)}% and ${pct(c60.improved)}%.`,
      tip: 'Rule v3’s power check on 400 fresh seeds, read twice: people who keep playing meet the referral rule more often, so a count of safety pauses rose with retention and its guard read that as harm. The rate (O81, decided 20 Dec 2026; the clinical lead to confirm) still guards that each chapter is not riskier; the null and the harm arms are unchanged.',
      cites: [{ key: 'rule.3.1', value: 3.1 }, { key: 'iteration.5', value: 5 }, { key: 'power31.20.ret0.1.improved%', value: pct(q20.improved) }, { key: 'power3.seeds.20', value: 20 }, { key: 'power31.60.ret0.1.improved%', value: pct(q60.improved) }, { key: 'power3.seeds.60', value: 60 }, { key: 'power3.20.ret0.1.improved%', value: pct(c20.improved) }, { key: 'power3.60.ret0.1.improved%', value: pct(c60.improved) }],
    })
  }

  // 5 · Choosing practices is limited by what the learner knows, not by the size of the list.
  const g = LEARNER.table['v2|short|1']
  const four = rows.find((r) => r.n === 4)
  if (g && four?.verdict && four.verdict !== 'better' && !LEARNER.pass.ok) {
    out.push({
      id: 'practices', icon: 'practices',
      text: `Picking practices is short of information: a practice planted 1 point better was chosen in ${pct(g.goldShare2)}% of later picks against ${pct(g.chance2)}% by chance (${LEARNER.seedsTotal} seeds), and far more to choose from (4th) was not better.`,
      tip: 'The learner test (J430): a practice planted 1 point better than the rest, learner L-v2 on the shortlist, second half of each run. It did not reach the pre-registered bar; real check-ins are the missing information.',
      cites: [{ key: 'learner.gold.1', value: 1 }, { key: 'learner.v2|short|1.goldShare2%', value: pct(g.goldShare2) }, { key: 'learner.v2|short|1.chance2%', value: pct(g.chance2) }, { key: 'learner.seeds', value: LEARNER.seedsTotal }, { key: 'iteration.4', value: 4 }],
    })
  }
  return out
}

/* ------------------------------------------------------------ what the chat engine still needs, UI notes held */

export interface NeedItem { id: string; name: string; status: NeedStatus; priority: number; level: PriorityLevel }
export interface UiItem { id: string; what: string; where: string; priority: number; level: PriorityLevel }
export interface NeedsDigest { from: string; features: NeedItem[]; featuresAll: number; ui: UiItem[]; uiAll: number }

/** At most this many of each list in the sheet; the Next tab has them all. */
export const NEEDS_SHOWN = 5

/** The newest iteration's needs, the cards the Next tab puts on top (`onTop`), capped at NEEDS_SHOWN. */
export function needsDigest(d: SimData, from: string): NeedsDigest {
  const f = toBuild(featureNeeds(d).needs)
  const u = uiNeeds(d).needs
  const fTop = Math.min(NEEDS_SHOWN, onTop(f.map((n) => levelOf(n.priority))))
  const uTop = Math.min(NEEDS_SHOWN, onTop(u.map((n) => n.level)))
  return {
    from,
    features: f.slice(0, fTop).map((n) => ({ id: n.id, name: n.name, status: n.status, priority: n.priority, level: levelOf(n.priority) })),
    featuresAll: f.length,
    ui: u.slice(0, uTop).map((n) => ({ id: n.id, what: n.what, where: n.where, priority: n.priority, level: n.level })),
    uiAll: u.length,
  }
}

/** The iteration whose needs the sheet reads: the newest one that measures them. */
export const needsSource = (its: IterationEntry[] = ITERATIONS) => its.find((x) => x.modules.includes('featureNeeds'))

/* ------------------------------------------------------------ open decisions */

/**
 * The open decisions that affect the series, by their ids in docs/WORK-JOURNAL.md's Open items table (the test fails
 * when one is no longer open there, so this list is reviewed when a decision is made).
 */
export interface OpenDecision { id: string; title: string; why: string; owner: string }
export const OPEN_DECISIONS: OpenDecision[] = [
  // O81 (safety pauses: a count or a rate) was decided 20 Dec 2026 (J438): a rate per chapter played, rule v3.1.
  { id: 'O79', title: 'Clinical review before real check-ins', why: 'The safety words, Get help now, the stop rules and the face and word check-in question are reviewed before the pilot goes live.', owner: 'Clinical lead' },
  { id: 'O82', title: 'Retention in the pilot', why: 'Choose the window (for example chapters played in the first 21 days) and whether a chapter offered and missed, and a safety pause, are logged, so real data reads like the board.', owner: 'Product owner' },
  // O84 (which reality a mood step is judged in) was decided 20 Dec 2026 (J440): A-resp first, our rules as the null check.
  { id: 'O78', title: 'Pilot recruiting and go-live', why: 'Who is invited, the batch size and the start date. Real check-ins answer what the simulator cannot.', owner: 'Product owner + business owner' },
]

/* ------------------------------------------------------------ next */

/** Iterations with a pre-registration of their own in docs/simulation/board/series-b/prereg/ (tested against the folder). */
export const PREREGISTERED: { n: number; file: string }[] = [
  { n: 4, file: 'J430-iteration4-rerun.md' },
  { n: 5, file: 'J431-iteration5.md' },
  { n: 6, file: 'J432-iteration6.md' },
  { n: 7, file: 'J439-iteration7-attempt1.md' },
  { n: 8, file: 'J440-iteration8-attempt1.md' },
]

export type NextStatus = 'ran' | 'pre-registered' | 'not-planned'
export interface NextDigest { n: number; short: string; status: NextStatus; rule: 2 | 3; ruleUnderpowered: boolean; adopted: number; plan: Pick<PlanItem, 'id' | 'kind' | 'title' | 'short' | 'when'>[]; tip: string }

export function nextDigest(its: IterationEntry[] = ITERATIONS): NextDigest {
  const latest = its[0]
  // J438: an attempt (5th, attempt 2) shares its iteration's number, so the next is after the highest number.
  const n = Math.max(...its.map((x) => iterationN(x.id))) + 1
  const spec = nextFor(latest.id)
  const rule = ruleVersionFor(n)
  const status: NextStatus = spec.ran ? 'ran' : PREREGISTERED.some((p) => p.n === n) ? 'pre-registered' : 'not-planned'
  return {
    n, short: ordinal(n), status, rule,
    ruleUnderpowered: rule === 3 && POWER31.underpowered,
    adopted: POWER31.adopted,
    plan: spec.plan.map(({ id, kind, title, short, when }) => ({ id, kind, title, short, when })),
    tip: spec.planTip,
  }
}

export const NEXT_STATUS_TEXT: Record<NextStatus, string> = { ran: 'Ran', 'pre-registered': 'Pre-registered', 'not-planned': 'Not planned yet' }
/** The post-hoc reading is only ever for these iterations (verdict.ts, pre-registered in J434). */
export const POST_HOC_ITERATIONS = POST_HOC_V3

/* ------------------------------------------------------------ the business owner's metrics (J441) */

/**
 * One row per iteration with the Cost report's four, from its own run (the trend snapshot's `owner`, rebuilt from the runs
 * by trend.test.ts). The baseline (1st) is the control arm of the first step against it, on that step's seeds. The small
 * bars are each step's paired change (new − previous, J433: never a line through levels). Cost is reported, never judged.
 */
export interface OwnerRow {
  id: string
  short: string
  /** "5th·2": for a narrow column. */
  tag: string
  baseline: boolean
  seeds: number
  arm: OwnerArm
  /** The iteration it is compared with, and the paired change (absent for the baseline). */
  against?: string
  paired?: Record<OwnerMetricId, Tally>
}

export function ownerRows(rows: SeriesRow[] = seriesRows()): OwnerRow[] {
  return rows.flatMap((r): OwnerRow[] => {
    const s = TREND.steps.find((x) => x.id === r.id)
    if (s) return [{ id: r.id, short: r.short, tag: stepShort(r.id), baseline: false, seeds: s.owner.seeds, arm: s.owner.now, against: stepShort(s.baseline), paired: s.owner.paired }]
    const next = TREND.steps.find((x) => x.baseline === r.id)
    return next ? [{ id: r.id, short: r.short, tag: stepShort(r.id), baseline: true, seeds: next.owner.seeds, arm: next.owner.prev }] : []
  })
}

/** The largest paired median of a measure over the steps, so the small bars share one scale. */
export const ownerMaxDelta = (rows: OwnerRow[], k: OwnerMetricId) => Math.max(...rows.map((r) => Math.abs(r.paired?.[k].median ?? 0)), 1e-9)

const usd2 = (x: number) => Number(x.toFixed(2))
/**
 * The block's one sentence, built from the rows (cite keys, recomputed by ownerMetrics.test.ts from the runs):
 *   owner.rows                     iterations with a row
 *   owner.perChapter.min|max       cost per chapter played, lowest and highest row, $ as shown
 *   owner.perFlip.min|max          cost per person who reached their StateFlip, $ as shown
 *   owner.profitPositive           rows whose profit per person helped is ≥ 0
 *   report.perFlip                 the Cost report's cost to help one person today, $ as shown
 *   report.price                   the report's price per person helped, $ as shown
 */
export function ownerFinding(rows: OwnerRow[] = ownerRows()): Finding | null {
  const flips = rows.map((r) => r.arm.perFlip).filter((x): x is number => x !== null)
  if (!rows.length || !flips.length) return null
  const ch = rows.map((r) => r.arm.perChapter)
  const rc = reportCost()
  const pos = rows.filter((r) => (r.arm.profit ?? -1) >= 0).length
  const c = { chMin: usd2(Math.min(...ch)), chMax: usd2(Math.max(...ch)), fMin: usd2(Math.min(...flips)), fMax: usd2(Math.max(...flips)) }
  return {
    id: 'owner', icon: 'practices',
    text: `Over ${rows.length} iterations a chapter cost ${money(c.chMin)} to ${money(c.chMax)} and helping one person ${money(c.fMin)} to ${money(c.fMax)}, against the Cost report’s ${money(rc.perFlip.today)}; at ${money(rc.price)} per person helped, ${pos} of ${rows.length} make money before a chat turn is priced.`,
    tip: 'The same supplier prices as the Cost report, at each chapter’s own 3 to 8 minutes (the report prices 10). The ten reach their StateFlip in fewer chapters per person helped than the report’s sleep group. Chat turns are priced in neither. A floor, not a forecast.',
    cites: [{ key: 'owner.rows', value: rows.length }, { key: 'owner.perChapter.min', value: c.chMin }, { key: 'owner.perChapter.max', value: c.chMax }, { key: 'owner.perFlip.min', value: c.fMin }, { key: 'owner.perFlip.max', value: c.fMax }, { key: 'report.perFlip', value: usd2(rc.perFlip.today) }, { key: 'report.price', value: usd2(rc.price) }, { key: 'owner.profitPositive', value: pos }, { key: 'owner.rows', value: rows.length }],
  }
}

/** The arm and comparison an iteration shows: its own run, else (the baseline) the control of the first step against it. */
export function ownerOf(d: SimData, it: Pick<IterationEntry, 'id'>): { block: OwnerBlock | null; arm: OwnerArm | null; seeds: number; against: string | null } {
  if (d.iteration) {
    const block = ownerBlock(d.iteration)
    return { block, arm: block.now, seeds: block.seeds, against: stepShort(d.iteration.baseline) }
  }
  const next = TREND.steps.find((s) => s.baseline === it.id)
  return { block: null, arm: next?.owner.prev ?? null, seeds: next?.owner.seeds ?? 0, against: null }
}
