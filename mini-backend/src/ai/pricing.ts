// List prices per model tier, in US dollars per million tokens (COSTS.md).
// Tiers, never model names: the contract and the code stay vendor-neutral.
// Re-check against the chosen provider's price page before phase 2.

import type { ModelTier } from '../contracts/common.js'
import type { AiUsage } from './client.js'

export const TIER_PRICES: Record<ModelTier, { inPerM: number; outPerM: number }> = {
  small: { inPerM: 0.1, outPerM: 0.5 },
  mid: { inPerM: 2, outPerM: 10 },
  top: { inPerM: 4, outPerM: 20 },
}

/** Cached input is billed at a tenth of the input price (an assumption; set per provider). */
export const CACHED_INPUT_FACTOR = 0.1

export function costUsd(tier: ModelTier, usage: AiUsage): number {
  const p = TIER_PRICES[tier]
  const cached = Math.min(usage.cachedInputTokens ?? 0, usage.inputTokens)
  const fresh = usage.inputTokens - cached
  const usd = (fresh * p.inPerM + cached * p.inPerM * CACHED_INPUT_FACTOR + usage.outputTokens * p.outPerM) / 1_000_000
  return Math.round(usd * 1e6) / 1e6
}

/** The most one step could cost: the input estimate plus every allowed output token. */
export const worstCaseStepUsd = (tier: ModelTier, inputTokens: number, maxOutputTokens: number) =>
  costUsd(tier, { inputTokens, outputTokens: maxOutputTokens })
