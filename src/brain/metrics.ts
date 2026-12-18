/**
 * The AI brain's metric registry (U307, J413): the wellness metrics and the product MVP metrics in one place, so the
 * Simulation Board's Results, the brain's Analysis and the goal score read the same definitions.
 *
 * Targets are never set here. A product metric takes its target from Admin → Product goals (`productGoals.ts`
 * GOALS, the one canonical set); a metric with no agreed target says so (`target: null`) instead of inventing one.
 * Each entry also says, in `sim`, which simulated number stands for it on the Simulation Board: that mapping is ours
 * and is the part to challenge. Pure, no React; tested in metrics.test.ts.
 */
import { GOALS, type MetricId } from '../admin/data/productGoals'

export type MetricGroup = 'wellness' | 'product' | 'cost' | 'brain'
export type MetricUnit = 'share' | 'count' | 'usd' | 'points' | 'brier'

export interface BrainMetric {
  id: string
  name: string
  group: MetricGroup
  /** What it means, one plain sentence. */
  definition: string
  /** How it is computed. */
  formula: string
  unit: MetricUnit
  better: 'up' | 'down'
  /** The target, or null when nobody has agreed one. */
  target: number | null
  /** Where the target comes from. */
  targetFrom: string
  /** Where a real value will come from. */
  source: string
  /** Which simulated number stands for it on the Simulation Board (our mapping), or why it cannot be simulated. */
  sim: string
  /** The product goal it reads its target from, if any. */
  goal?: MetricId
}

const goal = (id: MetricId) => GOALS.find((g) => g.id === id)!
const fromGoal = (id: MetricId, group: MetricGroup, sim: string, name?: string): BrainMetric => {
  const g = goal(id)
  return {
    id,
    name: name ?? g.label,
    group,
    definition: g.definition,
    formula: g.formula,
    unit: g.unit === 'score' ? 'points' : g.unit,
    better: g.better,
    target: g.target,
    targetFrom: 'Admin → Product goals (closed pilot target)',
    source: g.source,
    sim,
    goal: id,
  }
}

export const METRICS: BrainMetric[] = [
  /* wellness: does the person get better */
  fromGoal('felt', 'wellness', 'Check-ins where the mood after the chapter is higher than before (0–10 chips).'),
  fromGoal('stateflip', 'wellness', 'People who played every chapter of their plan and reached the StateFlip.'),
  {
    id: 'mood-change', name: 'Mood change per chapter', group: 'wellness',
    definition: 'How much a chapter lifts the person’s mood, on the check-in they give.',
    formula: 'Mean of (after − before) over answered check-ins.', unit: 'points', better: 'up', target: null,
    targetFrom: 'No target agreed', source: 'The check-in after each chapter.', sim: 'The same, from the simulated check-ins.',
  },
  {
    id: 'goal-score', name: 'Goal score', group: 'wellness',
    definition: 'Running total of how each moment went against what the brain forecast for it, toward the StateFlip. Above 0 = ahead of forecast.',
    formula: 'Sum of moment points (src/brain/goalScore.ts): weight × (what happened − forecast), plus mood change vs forecast.',
    unit: 'points', better: 'up', target: null, targetFrom: 'No target: a direction, read against 0',
    source: 'Every engagement and check-in, once real.', sim: 'Computed on every simulated moment.',
  },
  /* product MVP: do they start and come back */
  fromGoal('activation', 'product', 'Played chapter 1 on the first day it was offered.'),
  fromGoal('d7', 'product', 'Played a chapter on day 8 or later.'),
  fromGoal('d30', 'product', 'Played a chapter on day 31 or later.'),
  fromGoal('chapters-week', 'product', 'Median chapters played per active week.'),
  /* cost: what the AI costs us */
  {
    id: 'cost-chapter', name: 'AI cost per chapter', group: 'cost',
    definition: 'What it costs to make one chapter: script, voice, music and image (Balanced preset, stage 1).',
    formula: 'chapters.ts mediaCostAt(minutes): the cost model priced at the chapter’s own length. $0.47 at 10 minutes.',
    unit: 'usd', better: 'down', target: null, targetFrom: 'No target; an estimate from the cost model',
    source: 'Supplier bills per chapter, once real.', sim: 'Each simulated chapter priced at its own minutes; a swap rebuild costs one more build.',
  },
  fromGoal('cost-flip', 'cost', 'Total simulated AI cost of all ten people ÷ StateFlips reached.'),
  /* brain: does the brain know what will happen */
  {
    id: 'right-calls', name: 'Right calls', group: 'brain',
    definition: 'How often the brain’s yes/no forecast for a moment matched what the person did.',
    formula: 'Share of predictions where (forecast ≥ 50%) equals the outcome.', unit: 'share', better: 'up', target: null,
    targetFrom: 'No target; read against the static guess', source: 'Every engagement, once real.', sim: 'Every simulated moment.',
  },
  {
    id: 'brier', name: 'Forecast error (Brier)', group: 'brain',
    definition: 'How far the brain’s forecasts were from what happened. 0 is perfect, 0.25 a coin at 50%.',
    formula: 'Mean of (forecast − outcome)².', unit: 'brier', better: 'down', target: null,
    targetFrom: 'No target; must beat the static guess', source: 'Every engagement, once real.', sim: 'Every simulated moment.',
  },
]

export const METRIC_GROUP_LABEL: Record<MetricGroup, string> = { wellness: 'Wellness', product: 'Product MVP', cost: 'AI cost', brain: 'Brain' }
export const metric = (id: string) => METRICS.find((m) => m.id === id)

/** A value in the metric's unit, for display. */
export function fmtMetric(m: BrainMetric, v: number | null): string {
  if (v === null) return '–'
  if (m.unit === 'share') return `${Math.round(v * 100)}%`
  if (m.unit === 'usd') return `$${v.toFixed(2)}`
  if (m.unit === 'brier') return v.toFixed(3)
  return `${Math.round(v * 10) / 10}`
}

/** Met, missed, or no target. Lower-is-better metrics are met at or under the target. */
export function status(m: BrainMetric, v: number | null): 'met' | 'missed' | 'none' {
  if (m.target === null || v === null) return 'none'
  return (m.better === 'up' ? v >= m.target : v <= m.target) ? 'met' : 'missed'
}
