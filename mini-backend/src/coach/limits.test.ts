import { describe, expect, it } from 'vitest'
import { costUsd, worstCaseStepUsd } from '../ai/pricing.js'
import { budgetState, checkRate, crossedAlerts, routeTurn, TEST_LIMITS } from './limits.js'

describe('rate limits', () => {
  it('allows up to the limit in the window and says when to retry', () => {
    const now = 1_000_000
    const hits = Array.from({ length: 20 }, (_, i) => now - 30_000 + i)
    expect(checkRate(hits.slice(0, 19), now, 60_000, 20).allowed).toBe(true)
    const denied = checkRate(hits, now, 60_000, 20)
    expect(denied.allowed).toBe(false)
    expect(denied.retryAfterMs).toBe(30_000)
    expect(checkRate(hits, now + 31_000, 60_000, 20).allowed).toBe(true)
  })
})

describe('budget caps', () => {
  it('moves through ok, warn, critical, exhausted at 50, 80 and 100 %', () => {
    expect(['ok', 'warn', 'critical', 'exhausted']).toEqual([0, 85, 136, 170].map((s) => budgetState(s, 170)))
  })

  it('fires each alert once, when it is crossed', () => {
    expect(crossedAlerts(80, 10, 170, [0.5, 0.8, 1])).toEqual([0.5])
    expect(crossedAlerts(90, 10, 170, [0.5, 0.8, 1])).toEqual([])
  })

  it('routes to the mid tier, then the small tier, then the virtual brain', () => {
    const base = { aiEnabled: true, userSpentTodayUsd: 0, globalSpentUsd: 0, worstCaseUsd: 0.02, limits: TEST_LIMITS }
    expect(routeTurn(base)).toEqual({ kind: 'ai', tier: 'mid' })
    expect(routeTurn({ ...base, userSpentTodayUsd: 0.85 })).toEqual({ kind: 'ai', tier: 'small' })
    expect(routeTurn({ ...base, globalSpentUsd: 140 })).toEqual({ kind: 'ai', tier: 'small' })
    expect(routeTurn({ ...base, userSpentTodayUsd: 0.99 })).toEqual({ kind: 'virtual_brain', reason: 'user_budget' })
    expect(routeTurn({ ...base, globalSpentUsd: 170 })).toEqual({ kind: 'virtual_brain', reason: 'global_budget' })
    expect(routeTurn({ ...base, aiEnabled: false })).toEqual({ kind: 'virtual_brain', reason: 'ai_disabled' })
  })
})

describe('pricing (COSTS.md)', () => {
  it('prices the measured 9b reply (1,900 in, 30 out) per tier', () => {
    const u = { inputTokens: 1900, outputTokens: 30 }
    expect(costUsd('small', u)).toBeCloseTo(0.000205, 6)
    expect(costUsd('mid', u)).toBeCloseTo(0.0041, 6)
    expect(costUsd('top', u)).toBeCloseTo(0.0082, 6)
  })

  it('bills cached input lower and bounds the worst case', () => {
    expect(costUsd('mid', { inputTokens: 1900, outputTokens: 30, cachedInputTokens: 1500 })).toBeLessThan(costUsd('mid', { inputTokens: 1900, outputTokens: 30 }))
    expect(worstCaseStepUsd('mid', 2500, 400)).toBeCloseTo(0.009, 6)
  })
})
