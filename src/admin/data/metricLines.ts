/**
 * The three metric lines over time (A31; U146, J206), as the spec asks: compute
 * cost (cost per StateFlip), Causal AI (density and velocity) and therapeutic (the
 * share of the sleep group that flips). "Time" is the spec's three Causal AI
 * stages, from under 1,000 sessions to 100,000+: there is no calendar data yet.
 *
 * Since U162 (J216) cost per StateFlip, chapters and the flip share come from
 * the one StateFlips model (flipModel.ts: the sleep group of stateFlipFormulas
 * at each stage), so stage 1 here equals the StateFlips page, the AI brain and
 * the Cost report exactly. "Flipped" is labelled with its window: the share
 * that flips within 8 weeks, beside the share that flips in the end. Nothing
 * here is measured: the stage figures are the business owner's spec and the
 * people are simulated.
 */
import { DEFAULT_GOAL, PRESETS, STAGES, goal, presetInputs, type GoalInputs, type Stage } from './costModel'
import { sleepFlip, sleepFlippedWithin } from './flipModel'

export const LINE_STAGES: Stage[] = [1, 2, 3]
/** The window of the flip share: the 8-week study (each person counts with their chance if their journey fits). */
export const FLIP_WINDOW_WEEKS = 8

export interface MetricPoint {
  stage: Stage
  sessions: string
  /** Cost per StateFlip for the sleep group, US dollars (flipModel.sleepFlip). */
  costPerFlip: number
  /** Cost per StateFlip as a share of stage 1's, 0–1, so it shares the chart's axis. */
  costIndex: number
  /** Chapters to flip for the middle person of the sleep group. */
  chapters: number
  density: number
  velocity: number
  /** Expected share of the sleep group that flips within FLIP_WINDOW_WEEKS, 0–1. */
  flipped: number
  /** Expected share that flips in the end (the mean chance it works), 0–1. */
  flippedEnd: number
}

const balanced10 = () => presetInputs(PRESETS.find((p) => p.id === 'balanced')!, 10)

export function metricLines(): MetricPoint[] {
  const raw = LINE_STAGES.map((stage) => {
    const f = sleepFlip(stage)
    return { stage, sessions: STAGES[stage].sessions, costPerFlip: f.costPerFlip, chapters: f.chapters, density: STAGES[stage].density, velocity: STAGES[stage].velocity, flipped: sleepFlippedWithin(FLIP_WINDOW_WEEKS, stage), flippedEnd: f.chance }
  })
  return raw.map((p) => ({ ...p, costIndex: p.costPerFlip / raw[0].costPerFlip }))
}

export interface Driver {
  id: string
  label: string
  /** The two settings compared, worst first. */
  from: string
  to: string
  /** Cost per StateFlip at each, US dollars. */
  costFrom: number
  costTo: number
  /** Relative change, −1 to +∞; negative is cheaper. */
  change: number
}

/**
 * Top Causal AI drivers: how far each input moves cost per StateFlip, largest
 * first. A sensitivity on the plan's flat sum (costModel.goal(), one person
 * from 25 to 85): read the relative change, not the dollar level, which the
 * StateFlips model sets (metricLines above).
 */
export function topDrivers(): Driver[] {
  const base: GoalInputs = { ...DEFAULT_GOAL }
  const c = balanced10()
  const cost = (g: Partial<GoalInputs>, ci = c) => goal({ ...base, ...g }, ci).costPerFlip
  const lean = presetInputs(PRESETS.find((p) => p.id === 'lean')!, 10)
  const premium = presetInputs(PRESETS.find((p) => p.id === 'premium')!, 10)
  const rows: Omit<Driver, 'change'>[] = [
    { id: 'stage', label: 'Causal AI stage (cost factor, uplift, success)', from: 'Stage 1', to: 'Stage 3', costFrom: cost({ stage: 1 }), costTo: cost({ stage: 3 }) },
    { id: 'models', label: 'Model tier and reuse', from: 'Premium', to: 'Lean', costFrom: cost({}, premium), costTo: cost({}, lean) },
    { id: 'personal', label: 'Personalisation', from: 'Fully generated', to: 'Personal inserts', costFrom: cost({}, { ...c, personalisation: 'full' }), costTo: cost({}, { ...c, personalisation: 'inserts' }) },
    { id: 'adherence', label: 'Chapters a week (adherence)', from: '1 a week', to: '3 a week', costFrom: cost({ chaptersPerWeek: 1 }), costTo: cost({ chaptersPerWeek: 3 }) },
    { id: 'severity', label: 'Starting severity', from: 'Score 15', to: 'Score 45', costFrom: cost({ baseline: 15 }), costTo: cost({ baseline: 45 }) },
    { id: 'length', label: 'Chapter length', from: '3 minutes', to: '10 minutes', costFrom: cost({}, { ...c, minutes: 3 }), costTo: cost({}, c) },
  ]
  return rows.map((r) => ({ ...r, change: r.costTo / r.costFrom - 1 })).sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
}
