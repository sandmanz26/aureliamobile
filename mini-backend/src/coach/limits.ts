// Rate limits and budget caps, as pure decisions over counters the store keeps.
//
// Budget exhaustion never blocks a person from talking: the turn degrades to the
// deterministic virtual brain (the product's coach today) and an alert fires.
// Media is different: a media job over its cap stops (`over_budget`), because a
// half-made chapter costs money and helps nobody.

import type { ModelTier } from '../contracts/common.js'

export interface Limits {
  /** Chat turns per person per minute (API-CONTRACT §3.4: 20 messages/min). */
  turnsPerMinute: number
  /** Chat turns per person per day. */
  turnsPerDay: number
  /** AI spend per person per local day, USD. */
  userDailyAiUsd: number
  /** Total spend cap for the whole test or pilot, USD (AI + media). */
  globalCapUsd: number
  /** Alert thresholds as shares of the global cap. */
  alertAt: readonly number[]
  /** Model calls per turn, tool rounds and the final reply together (find, set, practices, offer, reply = 5). */
  maxToolRounds: number
  /** Hard timeout per model call, ms. */
  stepTimeoutMs: number
  maxOutputTokens: number
  /** Tokens (input + output) per person per UTC day: a hard cap beside the USD cap (llm/budget.ts). */
  userDailyTokens: number
  /** Tokens for the whole deployment per UTC day. */
  globalDailyTokens: number
  /** Tool calls the model may make in one step and in one turn (llm/boundary.ts TOOL_CAPS). */
  maxToolCallsPerStep: number
  maxToolCallsPerTurn: number
  /** The whole AI part of a turn must finish inside this, whatever each step's own timeout. */
  turnDeadlineMs: number
}

/** Defaults for the one-person, 30-chapter test (COSTS.md). */
export const TEST_LIMITS: Limits = {
  turnsPerMinute: 20,
  turnsPerDay: 200,
  userDailyAiUsd: 1,
  globalCapUsd: 170,
  alertAt: [0.5, 0.8, 1],
  maxToolRounds: 6,
  stepTimeoutMs: 20_000,
  maxOutputTokens: 400,
  userDailyTokens: 300_000,
  globalDailyTokens: 1_000_000,
  maxToolCallsPerStep: 4,
  maxToolCallsPerTurn: 8,
  turnDeadlineMs: 45_000,
}

/** Defaults for a 30-person pilot (COSTS.md; the business owner sets the cap). */
export const PILOT_LIMITS: Limits = { ...TEST_LIMITS, userDailyAiUsd: 0.5, globalCapUsd: 1500, userDailyTokens: 200_000, globalDailyTokens: 6_000_000 }

export interface RateDecision {
  allowed: boolean
  retryAfterMs: number
}

/** Sliding window: `hits` are earlier timestamps (ms) for this key. */
export function checkRate(hits: readonly number[], now: number, windowMs: number, max: number): RateDecision {
  const inWindow = hits.filter((t) => t > now - windowMs).sort((a, b) => a - b)
  if (inWindow.length < max) return { allowed: true, retryAfterMs: 0 }
  return { allowed: false, retryAfterMs: Math.max(1, inWindow[inWindow.length - max] + windowMs - now) }
}

export type BudgetState = 'ok' | 'warn' | 'critical' | 'exhausted'

/** ok below the first alert, warn from 50 %, critical from 80 %, exhausted at 100 %. */
export function budgetState(spentUsd: number, capUsd: number, alertAt: readonly number[] = TEST_LIMITS.alertAt): BudgetState {
  const share = capUsd > 0 ? spentUsd / capUsd : 1
  const [warn = 0.5, critical = 0.8, full = 1] = alertAt
  if (share >= full) return 'exhausted'
  if (share >= critical) return 'critical'
  if (share >= warn) return 'warn'
  return 'ok'
}

/** The thresholds crossed by adding `addUsd` to `spentUsd` (so each alert fires once). */
export function crossedAlerts(spentUsd: number, addUsd: number, capUsd: number, alertAt: readonly number[]): number[] {
  return alertAt.filter((a) => spentUsd < a * capUsd && spentUsd + addUsd >= a * capUsd)
}

export type AiRoute =
  | { kind: 'ai'; tier: ModelTier }
  | { kind: 'virtual_brain'; reason: 'global_budget' | 'user_budget' | 'ai_disabled' | 'user_tokens' | 'global_tokens' | 'breaker_open' | 'ai_consent_withdrawn' }

/**
 * Which coach answers this turn, before any call is made: the mid tier by
 * default, the small tier when money is running low, the virtual brain when it
 * has run out or the AI is switched off (the `COACH_AI_ENABLED` flag).
 */
export function routeTurn(input: { aiEnabled: boolean; userSpentTodayUsd: number; globalSpentUsd: number; worstCaseUsd: number; limits: Limits }): AiRoute {
  const { limits } = input
  if (!input.aiEnabled) return { kind: 'virtual_brain', reason: 'ai_disabled' }
  const global = budgetState(input.globalSpentUsd + input.worstCaseUsd, limits.globalCapUsd, limits.alertAt)
  if (global === 'exhausted') return { kind: 'virtual_brain', reason: 'global_budget' }
  if (input.userSpentTodayUsd + input.worstCaseUsd > limits.userDailyAiUsd) return { kind: 'virtual_brain', reason: 'user_budget' }
  const userShare = input.userSpentTodayUsd / limits.userDailyAiUsd
  return { kind: 'ai', tier: global === 'critical' || userShare >= 0.8 ? 'small' : 'mid' }
}
