/**
 * StateFlip depth (U217, J304; asks A3, A52, A31). Views and derived numbers
 * over the one model, for every StateFlip. Nothing here changes a live
 * output: it reads `trajectory` (stateFlipFormulas), the chapter time model
 * (chapters.ts: minutes 3/4/6/8, listens, pace), the cost model's media prices
 * and the group numbers of stateFlips.ts, and recombines them.
 * `stateFlipDepth.live.test.ts` pins the live outputs; `stateFlipDepth.test.ts`
 * pins that the views add up to them.
 *
 *   A3  `trajectoryView`: score over chapters from any start to the target,
 *       with X / Y / Z, cost and days, for any StateFlip, at any minutes a
 *       day, days a week, price tier and Causal AI stage.
 *   A52 `chapterEconomics`: each chapter's cost (its own minutes × the media
 *       prices; re-listens make no new content), its predicted uplift, uplift
 *       per dollar, the cumulative curves and the marginal cost per point by
 *       phase; `versionCompare`: today's schedule vs the repetitions proposal
 *       (read from admin/next/chapters, never applied).
 *   A31 `metricLinesOverTime`: the three metric lines of metricLines.ts
 *       (compute cost, Causal AI density and velocity, therapeutic) re-indexed
 *       by chapter or by calendar week.
 *
 * Only sleep has a per-chapter AKP plan. Every other StateFlip gets the
 * model's path for its middle person, priced and timed with the same per-phase
 * rules, and says so (`basis`). Pure, deterministic, no React.
 */

import { chapterCost, MEDIA, PRESETS, presetInputs, STAGES, total, type Media, type MediaCost, type Stage } from './costModel'
import { chaptersFor, CURATED_FLIP_IDS, DEFAULT_MINUTES_PER_DAY, PLANNED_FLIP_IDS, SLEEP_FLIP_ID, startForChapters, timeOfPath, type FlipTime } from './chapters'
import { sleepFlip, sleepFlippedWithin } from './flipModel'
import { FLIP_WINDOW_WEEKS } from './metricLines'
import { productionBrief } from './mediaFrameworks'
import { chapterReaching, sleepCohort, trajectory } from './stateFlipFormulas'
import { BAD_SCORE, GOOD_SCORE, MILESTONES, type Layer, type MilestoneId } from './stateFlipSleep'
import { flipNumbers, stateFlipById, type StateFlip } from './stateFlips'
import { compareModels } from '../next/chapters/chapterModel'

export const PHASES: Layer[] = ['mood', 'habit', 'skill']
export const PHASE_NAME: Record<Layer, string> = { mood: 'Mood', habit: 'Habit', skill: 'Skill' }

/* ----------------------------------------------------------- Price tiers */

export type Tier = 'lean' | 'balanced' | 'premium'
export const TIERS: { id: Tier; name: string }[] = PRESETS.map((p) => ({ id: p.id as Tier, name: p.name }))
export const DEFAULT_TIER: Tier = 'balanced'

/** One chapter of `minutes` at a price tier and Causal AI stage, by media. At Balanced it equals chapters.mediaCostAt (tested). */
export function tierCostAt(minutes: number, tier: Tier = DEFAULT_TIER, stage: Stage = 1): MediaCost {
  const c = chapterCost(presetInputs(PRESETS.find((p) => p.id === tier)!, minutes))
  const out = {} as MediaCost
  for (const m of MEDIA) out[m] = c[m] * STAGES[stage].costFactor
  return out
}

/* ------------------------------------------------------- Where it starts */

export type StartBasis = 'plan' | 'middle'

export interface FlipBasis {
  flip: StateFlip
  /** Sleep, and since U260 stress, anxiety and low mood, have an AKP plan per chapter (flipPlans.ts). */
  hasChapterPlan: boolean
  /** The start the view opens on. */
  defaultStart: number
  startBasis: StartBasis
  /** People in the group the chance and chapters played come from. */
  group: number
  /** Mean chance it works of the group (the model). */
  chance: number
  /** Expected chapters played per starter (the model). */
  chaptersPlayed: number
  /** Chapters to good for the middle person (the model). */
  medianChapters: number
  /** The model's cost per StateFlip at 10-minute chapters (stateFlips.flipNumbers, unchanged). */
  modelCostPerFlip: number
  /** One plain sentence on what this view rests on. */
  basis: string
}

export function flipBasis(flipId: string): FlipBasis | null {
  const flip = stateFlipById(flipId)
  if (!flip) return null
  const n = flipNumbers(flip)
  const sleep = flipId === SLEEP_FLIP_ID
  const defaultStart = sleep ? BAD_SCORE : startForChapters(n.medianChapters)
  return {
    flip,
    hasChapterPlan: PLANNED_FLIP_IDS.includes(flipId),
    defaultStart,
    startBasis: sleep ? 'plan' : 'middle',
    group: n.group,
    chance: n.meanChance,
    chaptersPlayed: n.chaptersPlayed,
    medianChapters: n.medianChapters,
    modelCostPerFlip: n.costPerFlip,
    basis: sleep
      ? `The full plan: ${BAD_SCORE} → ${GOOD_SCORE}, every chapter with its AKPs.`
      : CURATED_FLIP_IDS.includes(flipId)
        ? `A curated chapter plan names every chapter’s AKPs (Admin → Chapters); the cost and time view here is the model’s path for the middle person of its group (start ${defaultStart}, ${n.medianChapters} chapters).`
        : PLANNED_FLIP_IDS.includes(flipId)
          ? `A model-composed draft chapter plan names every chapter’s AKPs (awaiting wellness review); the cost and time view here is the model’s path for the middle person of its group (start ${defaultStart}, ${n.medianChapters} chapters).`
          : `No AKP plan per chapter yet. The model’s path for the middle person of its group (start ${defaultStart}, ${n.medianChapters} chapters), with the same minutes, listens and prices per phase as sleep.`,
  }
}

/* ------------------------------------------------- A3: the trajectory */

export interface TrajectoryInput {
  flipId: string
  start?: number
  minutesPerDay?: number
  daysPerWeek?: number
  tier?: Tier
  stage?: Stage
}

export interface TrajectoryPoint {
  chapter: number
  score: number
  /** Calendar week in which this chapter's last listen falls (0 = the start). */
  week: number
  /** Listening day of this chapter's last listen (0 = the start). */
  day: number
  /** AI cost spent so far, one person, US dollars. */
  spent: number
}

export interface TrajectoryView {
  flipId: string
  basis: FlipBasis
  start: number
  target: number
  minutesPerDay: number
  daysPerWeek: number
  tier: Tier
  stage: Stage
  /** False only when the start is already at or above the target. */
  reachesTarget: boolean
  /** Said plainly when there is nothing to chart. */
  reason: string | null
  points: TrajectoryPoint[]
  /** Chapters to reach each step (0 if the start is already past it). */
  reach: Record<MilestoneId, number>
  chapters: number
  /** Σ chapter costs: one person, all the way to the target. */
  journeyCost: number
  meanCostPerChapter: number
  /** The model's formula: this path's cost per chapter × the group's chapters played ÷ its chance. */
  costPerFlip: number
  listeningMinutes: number
  listens: number
  aiMinutes: number
  /** Listening days the schedule needs (chapters.ts pace rule). */
  days: number
  /** Calendar weeks at `daysPerWeek` listening days a week (whole weeks, rounded up). */
  weeks: number
  time: FlipTime
}

/** Listening day → calendar week, at `daysPerWeek` listening days a week. */
export const weekOfDay = (day: number, daysPerWeek: number) => (day <= 0 ? 0 : Math.ceil(day / Math.max(1, Math.min(7, daysPerWeek))))

/**
 * Each chapter's listening day: the day of its last listen, kept in order
 * (a chapter is never counted done before the one before it). The last
 * chapter's day equals the schedule's days (tested).
 */
export function chapterDays(t: FlipTime): number[] {
  const last = new Map<number, number>()
  for (const d of t.schedule) for (const s of d.sittings) last.set(s.chapter, Math.max(last.get(s.chapter) ?? 0, d.day))
  const out: number[] = []
  let prev = 0
  for (const r of t.rows) {
    prev = Math.max(prev, last.get(r.chapter) ?? prev)
    out.push(prev)
  }
  return out
}

export function trajectoryView(input: TrajectoryInput): TrajectoryView | null {
  const basis = flipBasis(input.flipId)
  if (!basis) return null
  const stage = input.stage ?? 1
  const tier = input.tier ?? DEFAULT_TIER
  const minutesPerDay = input.minutesPerDay ?? DEFAULT_MINUTES_PER_DAY
  const daysPerWeek = input.daysPerWeek ?? 7
  const start = Math.max(0, Math.min(100, input.start ?? basis.defaultStart))
  const target = GOOD_SCORE
  const path = trajectory(start, { stage, target })
  const time = timeOfPath(path, minutesPerDay)
  const days = chapterDays(time)
  const costs = time.rows.map((r) => total(tierCostAt(r.minutes, tier, stage)))
  const points: TrajectoryPoint[] = [{ chapter: 0, score: start, week: 0, day: 0, spent: 0 }]
  let spent = 0
  time.rows.forEach((r, i) => {
    spent += costs[i]
    points.push({ chapter: r.chapter, score: r.scoreAfter, day: days[i], week: weekOfDay(days[i], daysPerWeek), spent })
  })
  const chapters = time.rows.length
  const reachesTarget = chapters > 0 && path[path.length - 1] >= target
  const reason = start >= target ? `The start (${start}) is already at or above good (${target}): no chapters are needed.` : reachesTarget ? null : `The model does not reach ${target} from ${start} within its limit.`
  const reach = Object.fromEntries(MILESTONES.map((m) => [m.id, start >= m.threshold ? 0 : chapterReaching(path, m.threshold)])) as Record<MilestoneId, number>
  const journeyCost = spent
  const mean = chapters ? journeyCost / chapters : 0
  // The group's chapters played and chance come from the model at stage 1; at a later stage the sleep group is recomputed at that stage.
  const g = basis.flip.id === SLEEP_FLIP_ID ? sleepFlip(stage) : null
  const played = g ? g.chaptersPlayed : basis.chaptersPlayed
  const chance = g ? g.chance : basis.chance
  return {
    flipId: basis.flip.id, basis, start, target, minutesPerDay, daysPerWeek, tier, stage, reachesTarget, reason, points, reach, chapters,
    journeyCost, meanCostPerChapter: mean, costPerFlip: chance ? (mean * played) / chance : NaN,
    listeningMinutes: time.totalMinutes, listens: time.listens, aiMinutes: time.aiMinutes, days: time.days, weeks: weekOfDay(time.days, daysPerWeek), time,
  }
}

/* ---------------------------------------------- A52: cost per chapter */

export interface ChapterEconRow {
  chapter: number
  phase: Layer
  minutes: number
  listens: number
  /** AI cost of this chapter, made once (US dollars). */
  cost: number
  byMedia: MediaCost
  /** Cost per listen: the chapter's cost spread over its listens. */
  costPerListen: number
  /** Predicted incremental uplift, score points. */
  uplift: number
  /** Points per dollar. */
  upliftPerUsd: number
  cumCost: number
  cumScore: number
}

export interface PhaseEcon {
  phase: Layer
  chapters: number
  cost: number
  uplift: number
  /** Marginal cost per point in this phase: Σ cost ÷ Σ uplift. */
  costPerPoint: number
  listens: number
}

export type EconSource = 'plan' | 'model-path'

export interface ChapterEconomics {
  flipId: string
  source: EconSource
  start: number
  rows: ChapterEconRow[]
  byPhase: PhaseEcon[]
  journeyCost: number
  totalLift: number
  costPerPoint: number
}

/**
 * Every chapter's cost and predicted uplift. Sleep reads its plan
 * (chaptersFor + the media framework's Production Brief, whose cost is the
 * chapter's); any other StateFlip reads the model path of its middle person.
 */
export function chapterEconomics(flipId: string, opts: { tier?: Tier; stage?: Stage; start?: number } = {}): ChapterEconomics | null {
  const basis = flipBasis(flipId)
  if (!basis) return null
  const tier = opts.tier ?? DEFAULT_TIER
  const stage = opts.stage ?? 1
  const usePlan = flipId === SLEEP_FLIP_ID && basis.hasChapterPlan && tier === DEFAULT_TIER && stage === 1 && (opts.start === undefined || opts.start === BAD_SCORE)
  type Raw = { chapter: number; phase: Layer; minutes: number; listens: number; byMedia: MediaCost; before: number; after: number }
  let raws: Raw[]
  let start: number
  if (usePlan) {
    const time = timeOfPath([BAD_SCORE, ...chaptersFor(SLEEP_FLIP_ID).map((c) => c.scoreAfter)])
    raws = chaptersFor(SLEEP_FLIP_ID).map((c, i) => ({ chapter: c.number, phase: c.causalLayer, minutes: c.minutes, listens: time.rows[i].listens, byMedia: productionBrief(c).cost.byMedia, before: c.scoreBefore, after: c.scoreAfter }))
    start = BAD_SCORE
  } else {
    start = Math.max(0, Math.min(100, opts.start ?? basis.defaultStart))
    const time = timeOfPath(trajectory(start, { stage }))
    raws = time.rows.map((r) => ({ chapter: r.chapter, phase: r.layer, minutes: r.minutes, listens: r.listens, byMedia: tierCostAt(r.minutes, tier, stage), before: r.scoreBefore, after: r.scoreAfter }))
  }
  let cumCost = 0
  const rows: ChapterEconRow[] = raws.map((r) => {
    const cost = total(r.byMedia)
    cumCost += cost
    const uplift = r.after - r.before
    return { chapter: r.chapter, phase: r.phase, minutes: r.minutes, listens: r.listens, cost, byMedia: r.byMedia, costPerListen: cost / r.listens, uplift, upliftPerUsd: cost ? uplift / cost : 0, cumCost, cumScore: r.after }
  })
  const byPhase = PHASES.map((phase) => {
    const rs = rows.filter((r) => r.phase === phase)
    const cost = rs.reduce((t, r) => t + r.cost, 0)
    const uplift = rs.reduce((t, r) => t + r.uplift, 0)
    return { phase, chapters: rs.length, cost, uplift, costPerPoint: uplift ? cost / uplift : NaN, listens: rs.reduce((t, r) => t + r.listens, 0) }
  })
  const journeyCost = cumCost
  const totalLift = rows.length ? rows[rows.length - 1].cumScore - start : 0
  return { flipId, source: usePlan ? 'plan' : 'model-path', start, rows, byPhase, journeyCost, totalLift, costPerPoint: totalLift ? journeyCost / totalLift : NaN }
}

/* ------------------------------------- A52: version, like for like */

export interface VersionSide {
  label: string
  chapters: number
  aiCost: number
  lift: number
  listens: number
  listeningMinutes: number
  days: number
  restDays: number
  weeks: number
  costPerPoint: number
  /** Score points a calendar week, on average. */
  pointsPerWeek: number
  /** AI cost a calendar week, on average. */
  costPerWeek: number
}

/**
 * Today's chapter schedule vs the repetitions proposal (admin/next/chapters,
 * not applied): the same chapters, minutes, listens and uplift, laid out on
 * different days. Weeks are calendar weeks of 7 days, because the proposal's
 * rest day is itself a day of the week.
 */
export function versionCompare(flipId: string, minutesPerDay: number = DEFAULT_MINUTES_PER_DAY): { today: VersionSide; proposal: VersionSide } | null {
  const econ = chapterEconomics(flipId)
  const basis = flipBasis(flipId)
  if (!econ || !basis) return null
  const path = [econ.start, ...econ.rows.map((r) => r.cumScore)]
  const t = timeOfPath(path, minutesPerDay)
  const c = compareModels(t)
  const side = (s: typeof c.today): VersionSide => {
    const weeks = weekOfDay(s.days, 7)
    return {
      label: s.label, chapters: s.chapters, aiCost: econ.journeyCost, lift: econ.totalLift, listens: s.listens, listeningMinutes: s.listeningMinutes, days: s.days, restDays: s.restDays, weeks,
      costPerPoint: econ.costPerPoint, pointsPerWeek: weeks ? econ.totalLift / weeks : 0, costPerWeek: weeks ? econ.journeyCost / weeks : 0,
    }
  }
  return { today: side(c.today), proposal: side(c.proposal) }
}

/* ---------------------------------- A31: the metric lines over time */

export type TimeAxis = 'chapters' | 'weeks'

export interface MetricTimePoint {
  /** Chapter or calendar week. */
  at: number
  /** Compute cost: AI cost spent per person who starts, so far (US dollars). */
  spent: number
  /** … as a share of the whole journey's, 0–1, so it shares the chart's axis. */
  spentShare: number
  /** Cost per StateFlip so far: spent ÷ flipped (Infinity before the first flip). */
  costPerFlipSoFar: number
  density: number
  velocity: number
  /** Expected share of the sleep group flipped by then, 0–1. */
  flipped: number
}

export interface MetricLinesTime {
  axis: TimeAxis
  stage: Stage
  minutesPerDay: number
  daysPerWeek: number
  points: MetricTimePoint[]
  /** The group's expected flip share by the end (= its mean chance). */
  flippedEnd: number
  /** Per starter, the whole journey (= cost per chapter × chapters played). */
  spentEnd: number
  /** The existing metric line's value: within FLIP_WINDOW_WEEKS at each person's own pace (flipModel.sleepFlippedWithin). */
  window: number
}

/**
 * The sleep group of the metric lines (flipModel.sleepFlip at a stage),
 * followed through time. Chapters: the cohort's own rows. Weeks: each person's
 * chapter k is placed in the calendar week of its last listen, from the chapter
 * time model at `minutesPerDay` and `daysPerWeek`. Definitions are the metric
 * lines' own: cost at the model's per-chapter price, density and velocity the
 * stage's (they change with sessions across all users, not within one
 * journey), flipped = the share of the group that flips, each person counted
 * with their chance once their journey is done.
 */
export function metricLinesOverTime(opts: { axis?: TimeAxis; stage?: Stage; minutesPerDay?: number; daysPerWeek?: number } = {}): MetricLinesTime {
  const axis = opts.axis ?? 'weeks'
  const stage = opts.stage ?? 1
  const minutesPerDay = opts.minutesPerDay ?? DEFAULT_MINUTES_PER_DAY
  const daysPerWeek = opts.daysPerWeek ?? 7
  const c = sleepCohort(stage)
  const n = c.people.length
  const s = STAGES[stage]
  // For each person: when each chapter happens (chapter index or week) and the chance of still playing it.
  const people = c.people.map((p) => {
    const q = 1 - p.hazard
    const path = p.responderPath.slice(0, p.chapters + 1)
    const when = axis === 'chapters' ? path.slice(1).map((_, i) => i + 1) : chapterDays(timeOfPath(path, minutesPerDay)).map((d) => weekOfDay(d, daysPerWeek))
    return { p, q, when, done: when.length ? when[when.length - 1] : 0 }
  })
  const end = Math.max(1, ...people.map((x) => x.done))
  const points: MetricTimePoint[] = []
  for (let at = 0; at <= end; at++) {
    let spent = 0
    let flipped = 0
    for (const x of people) {
      for (let k = 1; k <= x.when.length; k++) if (x.when[k - 1] <= at) spent += x.q ** k * c.costPerChapter
      if (x.when.length && x.done <= at) flipped += x.p.chance.chance
    }
    spent /= n
    flipped /= n
    points.push({ at, spent, spentShare: 0, costPerFlipSoFar: flipped ? spent / flipped : Infinity, density: s.density, velocity: s.velocity, flipped })
  }
  const spentEnd = c.costPerChapter * c.chaptersPlayed
  for (const pt of points) pt.spentShare = spentEnd ? pt.spent / spentEnd : 0
  return { axis, stage, minutesPerDay, daysPerWeek, points, flippedEnd: c.meanChance, spentEnd, window: sleepFlippedWithin(FLIP_WINDOW_WEEKS, stage) }
}

export { FLIP_WINDOW_WEEKS, BAD_SCORE, GOOD_SCORE, MILESTONES }
export type { Media }
