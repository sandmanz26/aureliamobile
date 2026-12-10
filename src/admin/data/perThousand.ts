/**
 * The "per 1,000" lens (U251; ask A59, staging only behind RELEASES.brainPredict).
 * Like CPM in advertising: every key operation read per 1,000 sessions, per
 * 1,000 won StateFlips and per 1,000 sign-ups, so "does therapeutic output per
 * dollar rise as Causal AI and the AKP base grow?" has one answer.
 *
 * One model, nothing new invented:
 *   session         one chapter played (the StateFlips model counts chapters
 *                   played per starter, drop-outs included)
 *   StateFlip won   a starter who reaches the good state (its chance)
 *   cost            chapters played × the cost per chapter at the stage
 *                   (Cost report, Balanced, 10 minutes); so cost per StateFlip
 *                   is the same figure the Cost report and the AI brain show
 *   value           $19.99 per StateFlip won (the spec's pay-per-flip anchor)
 *   sign-up → start activation now (buyer agent v3, productGoalsLive): the
 *                   share of sign-ups who hear a first chapter
 * Rows: our StateFlips model (sleep group) at Causal AI stages 1–3, and the
 * business owner's plan ($4.98 → $2.04 → $0.58 per StateFlip, 42 / 32 / 22
 * chapters, 54 / 74.5 / 89%) beside it. The stages stand for both growths the
 * plan ties together: more sessions learned (Causal AI) and a denser AKP base
 * (density 0.22 → 0.61 → 0.91).
 */

import { STAGES, revenue, type Stage } from './costModel'
import { planFlip, sleepFlip } from './flipModel'
import { currentValues } from './productGoalsLive'

export const VALUE_PER_FLIP = revenue('flip', 0, 1)
export const STAGE_IDS: Stage[] = [1, 2, 3]

export interface Per1000 {
  id: string
  label: string
  source: 'model' | 'plan'
  stage: Stage
  /** Per starter. */
  chaptersPlayed: number
  chance: number
  costPerFlip: number
  costPerSession: number
  per1000Sessions: { cost: number; flips: number; value: number }
  per1000Flips: { cost: number; sessions: number; value: number }
  per1000Signups: { starters: number; sessions: number; cost: number; flips: number; value: number }
  /** StateFlips won per $1,000 of AI cost: therapeutic output per dollar. */
  flipsPerUsd1000: number
  /** Value returned per $1 of AI cost. */
  valuePerUsd: number
}

function lens(id: string, label: string, source: 'model' | 'plan', stage: Stage, chaptersPlayed: number, chance: number, costPerFlip: number, activation: number): Per1000 {
  const costPerStarter = costPerFlip * chance
  const costPerSession = costPerStarter / chaptersPlayed
  const flipsPerSession = chance / chaptersPlayed
  const starters = 1000 * activation
  return {
    id, label, source, stage, chaptersPlayed, chance, costPerFlip, costPerSession,
    per1000Sessions: { cost: 1000 * costPerSession, flips: 1000 * flipsPerSession, value: 1000 * flipsPerSession * VALUE_PER_FLIP },
    per1000Flips: { cost: 1000 * costPerFlip, sessions: (1000 * chaptersPlayed) / chance, value: 1000 * VALUE_PER_FLIP },
    per1000Signups: { starters, sessions: starters * chaptersPlayed, cost: starters * costPerStarter, flips: starters * chance, value: starters * chance * VALUE_PER_FLIP },
    flipsPerUsd1000: 1000 / costPerFlip,
    valuePerUsd: VALUE_PER_FLIP / costPerFlip,
  }
}

export interface PerThousandView {
  activation: number
  model: Per1000[]
  plan: Per1000[]
  /** Output per dollar, stage 3 ÷ stage 1. */
  modelGain: number
  planGain: number
}

let VIEW: PerThousandView | null = null

export function perThousandView(): PerThousandView {
  if (VIEW) return VIEW
  const activation = currentValues().activation.value ?? 0
  const model = STAGE_IDS.map((s) => {
    const f = sleepFlip(s)
    return lens(`model-${s}`, `Our model, ${STAGES[s].name}`, 'model', s, f.chaptersPlayed, f.chance, f.costPerFlip, activation)
  })
  const plan = STAGE_IDS.map((s) => {
    const p = planFlip(s)
    // The plan states chapters per StateFlip won, so sessions per won StateFlip = its chapters.
    return lens(`plan-${s}`, `Plan, ${STAGES[s].name}`, 'plan', s, p.chapters * p.chance, p.chance, p.costPerFlip, activation)
  })
  VIEW = { activation, model, plan, modelGain: model[2].flipsPerUsd1000 / model[0].flipsPerUsd1000, planGain: plan[2].flipsPerUsd1000 / plan[0].flipsPerUsd1000 }
  return VIEW
}
