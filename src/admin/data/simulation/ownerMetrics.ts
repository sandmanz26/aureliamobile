import { COST_TILE_BADGE, breakEvenStage, costFunction } from '../costFunction'
import { STAGES, type Stage } from '../costModel'
import type { SourceLabel } from '../reportSources'
import type { CompareMeasures, IterationRun, Reality } from './iterationCompare'
import { median } from './learning'
import { personaCosts } from './sessionScore'
import type { Persona, SimData } from './simulation'
import { tally, type Tally } from './verdict'

/**
 * The business owner's simulation metrics (J441 / U336; A169): "Lastly a real time ticker.. of AI compute cost increasing
 * over Chapters. This should be enough." Read by the lead as head of product: the four figures of Admin → Reports → Cost
 * (cost to make one chapter, cost to help one person, profit per person helped, when we start making money) plus the cost
 * ticker are the complete set every Simulation Board iteration reports, from its own run.
 *
 * Everything here reuses the Cost report's own functions (`costFunction`, `breakEvenStage`, the stage discounts and the
 * tile badges); nothing is retyped. A run's cost is the board's (sessionScore.ts: the same supplier prices at each
 * chapter's own minutes, chapter builds only, chat not priced), so it is a floor. Cost is reported, never judged.
 *
 * Pure. `ownerBlock(run)` reads only the iteration's own run (its seed rows in the verdict's reality and the people of
 * the seed shown), so a 9th or 10th gets it for free; the Progress summary reads it through the trend snapshot.
 */

/* ------------------------------------------------------------ the Cost report, as it reads today */

export interface ReportCost {
  /** One 10-minute chapter, stage 1. */
  chapter: number
  /** Cost to help one person, today (stage 1) and once the AI has learned (stage 3). */
  perFlip: { today: number; learned: number }
  /** Chapters to the goal for the middle person, today and learned, and the plan's assumption. */
  chapters: { today: number; learned: number; planToday: number; planLearned: number }
  /** The plan's cost per person helped (stage 1). */
  planPerFlip: number
  profit: { today: number; learned: number }
  /** What each person helped pays (the report's price assumption). */
  price: number
  /** First learning stage that makes money, and how many sessions it takes. */
  breakEven: Stage | null
  breakEvenSessions: string | null
  /** What the report's cost per person helped rests on: chapters played per person who starts ÷ chance it works. */
  playedPerFlip: number
  played: number
  chance: number
}

let cached: ReportCost | null = null
/** The Cost report's figures (memoised: the StateFlips model behind them is the same on every call). */
export function reportCost(): ReportCost {
  if (cached) return cached
  const s1 = costFunction(1)
  const s3 = costFunction(3)
  const be = breakEvenStage()
  cached = {
    chapter: s1.chapter,
    perFlip: { today: s1.costPerFlip, learned: s3.costPerFlip },
    chapters: { today: s1.chapters, learned: s3.chapters, planToday: s1.plan.chapters, planLearned: s3.plan.chapters },
    planPerFlip: s1.plan.costPerFlip,
    profit: { today: s1.profitPerFlip, learned: s3.profitPerFlip },
    price: s1.revenue / s1.flip,
    breakEven: be,
    breakEvenSessions: be ? STAGES[be].sessions.replace(/ sessions$/, '') : null,
    playedPerFlip: s1.chaptersPlayed / s1.flip,
    played: s1.chaptersPlayed,
    chance: s1.flip,
  }
  return cached
}

/** How the Cost report labels each of the four (the same badge kinds; the words are the report's tile words). */
export const OWNER_BADGE: Record<keyof typeof COST_TILE_BADGE, SourceLabel> = COST_TILE_BADGE
export const BADGE_WORD: Partial<Record<SourceLabel, string>> = { estimate: 'Estimate', prediction: 'Simulated', scenario: 'Assumption' }

/* ------------------------------------------------------------ one arm of a run, over its seeds */

export interface OwnerArm {
  /** AI cost per chapter played (Σ cost ÷ Σ chapters played over the seeds). */
  perChapter: number
  /** AI cost per person who reached their StateFlip (Σ cost ÷ Σ StateFlips); null when nobody did. */
  perFlip: number | null
  /** The same chapters priced as the report prices them: each chapter played as one 10-minute chapter. */
  perFlipAt10: number | null
  /** Chapters played per person helped (Σ played ÷ Σ StateFlips): what the cost per StateFlip rests on. */
  playedPerFlip: number | null
  /** The report's price − cost per person helped (fees not modelled, as in the report). */
  profit: number | null
  /** The report's stage rule on the run's cost: the first learning stage whose cost discount makes the profit ≥ 0. */
  stage: Stage | null
  /** People of 10 who reached their StateFlip, a seed on average; chapters played a seed on average; cost a seed. */
  flips: number
  played: number
  usd: number
  /** Chapters to the StateFlip for the middle person of those who reached it, in the seed shown (null: nobody). */
  middle: number | null
  /** How many reached it in the seed shown. */
  reached: number
}

export type OwnerMetricId = 'perChapter' | 'perFlip' | 'profit' | 'playedPerFlip'
export interface OwnerBlock {
  reality: Reality
  seeds: number
  now: OwnerArm
  prev: OwnerArm
  /** Paired over seeds, new − previous: seeds lower / higher / the same, median, sign test. Reported, never judged. */
  paired: Record<OwnerMetricId, Tally>
}

const r4 = (x: number) => Math.round(x * 1e4) / 1e4
const r4n = (x: number | null) => (x === null ? null : r4(x))

/** The report's stage rule applied to a cost per person helped: the first stage whose cost discount leaves a profit. */
export function stageFor(perFlip: number | null): Stage | null {
  if (perFlip === null) return null
  const price = reportCost().price
  return ([1, 2, 3] as Stage[]).find((s) => price - perFlip * STAGES[s].costFactor >= 0) ?? null
}

export function ownerArm(ms: CompareMeasures[], shown: { outcome: string; ch: number }[]): OwnerArm {
  const usd = ms.reduce((t, m) => t + m.usd, 0)
  const played = ms.reduce((t, m) => t + m.played, 0)
  const flips = ms.reduce((t, m) => t + m.flip, 0)
  const perFlip = flips ? usd / flips : null
  const flipCh = shown.filter((x) => x.outcome === 'flip').map((x) => x.ch)
  const rc = reportCost()
  return {
    perChapter: r4(played ? usd / played : 0),
    perFlip: r4n(perFlip),
    perFlipAt10: r4n(flips ? (rc.chapter * played) / flips : null),
    playedPerFlip: r4n(flips ? played / flips : null),
    profit: r4n(perFlip === null ? null : rc.price - perFlip),
    stage: stageFor(perFlip),
    flips: r4(flips / ms.length),
    played: r4(played / ms.length),
    usd: r4(usd / ms.length),
    middle: flipCh.length ? median(flipCh) : null,
    reached: flipCh.length,
  }
}

/** Per seed, for the paired tallies. */
export const OWNER_GET: Record<OwnerMetricId, (m: CompareMeasures) => number | null> = {
  perChapter: (m) => (m.played ? m.usd / m.played : null),
  perFlip: (m) => (m.flip ? m.usd / m.flip : null),
  profit: (m) => (m.flip ? reportCost().price - m.usd / m.flip : null),
  playedPerFlip: (m) => (m.flip ? m.played / m.flip : null),
}
/** Which way is "up" for the tally's better/worse counts (cheaper, more profit, fewer chapters). Not a judgement. */
const OWNER_UP: Record<OwnerMetricId, boolean> = { perChapter: false, perFlip: false, profit: true, playedPerFlip: false }

/** The four plus their comparison with the iteration before, from an iteration's own run. */
export function ownerBlock(run: IterationRun): OwnerBlock {
  const reality: Reality = run.defaultReality ?? 'asIs'
  const pairs = run.seeds.rows.map((r) => r[reality]).filter((x) => x && x.first && x.second)
  const people = run[reality].people
  const paired = {} as Record<OwnerMetricId, Tally>
  for (const id of Object.keys(OWNER_GET) as OwnerMetricId[]) paired[id] = tally(pairs, OWNER_GET[id], OWNER_UP[id])
  return {
    reality,
    seeds: pairs.length,
    now: ownerArm(pairs.map((x) => x.second), people.map((p) => p.second)),
    prev: ownerArm(pairs.map((x) => x.first), people.map((p) => p.first)),
    paired,
  }
}

/* ------------------------------------------------------------ reconciliation with the Cost report */

export interface Bridge {
  /** The run as the board prices it, then each chapter played at the report's 10-minute price, then the report. */
  steps: { id: 'run' | 'at10' | 'report'; label: string; value: number }[]
  /** What moves between the steps. */
  why: { chapterPrice: { run: number; report: number }; playedPerFlip: { run: number; report: number } }
}

/**
 * Why the run's cost per person helped differs from the report's $26.46 (J441). Both are cost per chapter × chapters
 * played ÷ people helped; neither prices a chat turn; both count everyone who started, stopped or not. Two things differ:
 * the price of a chapter (the run's chapters are 3 to 8 minutes, the report's 10) and how many chapters are played per
 * person helped (the report's sleep group plays its mean chapters ÷ its mean chance; the run's ten reach their goal
 * sooner and more often). The report's "middle person" chapters are a median shown beside it, not what it prices.
 */
export function bridge(a: OwnerArm): Bridge | null {
  if (a.perFlip === null || a.perFlipAt10 === null || a.playedPerFlip === null) return null
  const rc = reportCost()
  return {
    steps: [
      { id: 'run', label: 'This run', value: a.perFlip },
      { id: 'at10', label: 'Its chapters at the report’s 10-minute price', value: a.perFlipAt10 },
      { id: 'report', label: 'The report’s chapters per person helped', value: rc.perFlip.today },
    ],
    why: { chapterPrice: { run: a.perChapter, report: rc.chapter }, playedPerFlip: { run: a.playedPerFlip, report: rc.playedPerFlip } },
  }
}

/* ------------------------------------------------------------ the real-time ticker */

export interface TickerPoint {
  /** Chapter number. */
  ch: number
  /** This person's AI cost up to and including the chapter (null after their last chapter). */
  person: number | null
  /** All ten people's AI cost up to and including chapter `ch` of each. */
  all: number
  /** People who had reached their StateFlip by this chapter, and all ten's cost per StateFlip so far. */
  flips: number
  perFlip: number | null
}
export interface Ticker { points: TickerPoint[]; max: number; chapterCost: Map<number, number> }

/** The cost ticker's data: cumulative AI cost by chapter, for one person and for all ten, with StateFlips so far. */
export function costTicker(d: SimData, p: Persona): Ticker {
  const all = d.personas.map((x) => ({ x, cs: personaCosts(x) }))
  const last = Math.max(...d.personas.map((x) => x.chapters.at(-1)?.n ?? 0))
  const mine = personaCosts(p)
  const myLast = mine.at(-1)?.ch ?? 0
  const points: TickerPoint[] = []
  for (let ch = 1; ch <= last; ch++) {
    const sum = all.reduce((t, { cs }) => t + cs.filter((c) => c.ch <= ch).reduce((s, c) => s + c.usd, 0), 0)
    const flips = d.personas.filter((x) => x.end.outcome === 'flip' && x.end.ch <= ch).length
    points.push({ ch, person: ch <= myLast ? mine.filter((c) => c.ch <= ch).reduce((s, c) => s + c.usd, 0) : null, all: sum, flips, perFlip: flips ? sum / flips : null })
  }
  return { points, max: points.at(-1)?.all ?? 0, chapterCost: new Map(mine.map((c) => [c.ch, c.usd])) }
}

/** Display: dollars with a real minus, as the report writes them. */
export const money = (x: number | null) => (x === null || !Number.isFinite(x) ? '–' : `${x < 0 ? '−' : ''}$${Math.abs(x).toFixed(2)}`)
