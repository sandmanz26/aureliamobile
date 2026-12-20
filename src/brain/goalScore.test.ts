import { describe, expect, it } from 'vitest'
import type { Prediction } from './analysis'
import { goalLine, goalSummary, momentScore, MOOD_CAP, SCORE_WEIGHTS } from './goalScore'

const base: Prediction = { person: 'x', chapter: 1, day: 1, agent: 'Front coach', kind: 'play', actual: true, p: 0.75, hit: true, brier: 0.063 }

describe('goal score (U307)', () => {
  it('is green when the step toward the goal happens and red when it does not, scaled by the forecast', () => {
    expect(momentScore(base).points).toBe(0.75) // 3 × (1 − 0.75)
    expect(momentScore({ ...base, actual: false }).points).toBe(-2.25) // 3 × (0 − 0.75)
    expect(momentScore({ ...base, kind: 'suggestion', p: 0.4 }).points).toBe(0.3)
  })

  it('a moment exactly as forecast scores 0; a surprise moves it', () => {
    expect(momentScore({ ...base, p: 1 }).points).toBe(0)
    expect(momentScore({ ...base, p: 0 }).points).toBe(SCORE_WEIGHTS.play)
  })

  it('adds the mood change against the forecast mood change, capped', () => {
    const c = { ...base, kind: 'checkin' as const, p: 0.7, moodDelta: 3, moodP: 1, moodErr: 2 }
    expect(momentScore(c).parts).toEqual({ engagement: 0.3, mood: 2 })
    expect(momentScore({ ...c, moodDelta: -9 }).parts.mood).toBe(-MOOD_CAP)
    expect(momentScore(c).why).toBe('Mood +3 vs +1 forecast')
    expect(momentScore(base).why).toBe('Played · forecast 75%')
  })

  it('the line is the running sum, and the summary counts ups and downs', () => {
    const xs = [base, { ...base, actual: false }, { ...base, p: 1 }]
    expect(goalLine(xs)).toEqual([0.75, -1.5, -1.5])
    expect(goalSummary(xs)).toEqual({ score: -1.5, up: 1, down: 1, n: 3 })
  })
})
