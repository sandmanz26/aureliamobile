/**
 * One model for "chance it works", "chapters to flip" and "cost per StateFlip"
 * (U162, J216; foundation audit P0-1, P0-2). Every page that shows one of
 * these numbers reads it here, and here reads only stateFlipFormulas.ts (the
 * people-by-people model) and stateFlipCosts.ts (the same model over all 125
 * StateFlips). The spec's flat sum (costModel.goal(): 42 chapters, 54%) is no
 * longer a headline anywhere: it is shown beside ours as "the plan's
 * assumption" (`planFlip`).
 *
 * `harmony.test.ts` checks that the Cost report, StateFlips, AI brain, metric
 * lines, therapeutic funnel, report briefs and Number checks all return the
 * values below, for sleep and for the 125-StateFlip average.
 *
 * Pure, deterministic, no React.
 */

import { STAGES, type Stage } from './costModel'
import { sleepCohort } from './stateFlipFormulas'
import { stateFlipCosts } from './stateFlipCosts'

export interface FlipNumbers {
  /** People in the group (risk-flagged left out). */
  people: number
  /** Mean of each person's chance it works, 0–1. */
  chance: number
  /** Median of each person's chapters from their own start to good. */
  chapters: number
  /** Expected chapters played per person who starts (people who stop count what they used). */
  chaptersPlayed: number
  costPerChapter: number
  /** Cost per chapter × chapters played ÷ chance it works. */
  costPerFlip: number
}

/** The sleep StateFlip (SF-PHY-01): the 90-person group of the StateFlips page, at a Causal AI stage. */
export function sleepFlip(stage: Stage = 1): FlipNumbers {
  const c = sleepCohort(stage)
  return { people: c.people.length, chance: c.meanChance, chapters: c.medianChapters, chaptersPlayed: c.chaptersPlayed, costPerChapter: c.costPerChapter, costPerFlip: c.costPerFlip }
}

/**
 * The average over all 125 StateFlips, each weighted by the people in its
 * group (stage 1). `people` counts a person once per group they are in;
 * `chapters` is the people-weighted mean of each group's median.
 */
export function allFlipsAverage(): FlipNumbers {
  const c = stateFlipCosts()
  const n = c.rows.reduce((t, r) => t + r.group, 0)
  const w = (f: (r: (typeof c.rows)[number]) => number) => c.rows.reduce((t, r) => t + r.group * f(r), 0) / n
  return { people: n, chance: w((r) => r.meanChance), chapters: w((r) => r.medianChapters), chaptersPlayed: w((r) => r.chaptersPlayed), costPerChapter: c.costPerChapter, costPerFlip: c.overallCostPerFlip }
}

/** The weeks a flip takes for the middle person: chapters ÷ that group's median chapters a week. */
export function sleepWeeks(stage: Stage = 1): number {
  const c = sleepCohort(stage)
  const ws = c.people.map((p) => p.weeks).sort((a, b) => a - b)
  const m = Math.floor(ws.length / 2)
  return ws.length % 2 ? ws[m] : (ws[m - 1] + ws[m]) / 2
}

/** The expected share of the sleep group that flips within a number of weeks (each person: their chance if their journey fits). */
export function sleepFlippedWithin(weeks: number, stage: Stage = 1): number {
  const c = sleepCohort(stage)
  return c.people.reduce((t, p) => t + (p.weeks <= weeks ? p.chance.chance : 0), 0) / c.people.length
}

/** The business owner's plan (the spec PDF), shown beside ours: never a headline. */
export function planFlip(stage: Stage = 1) {
  const s = STAGES[stage]
  return { chapters: s.specChapters, chance: s.success, costPerFlip: s.specCostPerFlip }
}

/** Where every page links for "how it is calculated". */
export const HOW_CALCULATED = { to: '/admin/stateflips?tab=detail#sf-worked-out', label: 'How it is calculated' } as const
export const COHORT_CHART = { to: '/admin/stateflips?tab=detail#sf-cohort', label: 'The sleep group, chapter by chapter' } as const
