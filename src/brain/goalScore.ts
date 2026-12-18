/**
 * The goal score (U307, J413): every moment between the AI agents and a person, scored against what the brain
 * forecast for it, toward the person's StateFlip.
 *
 *   points = weight(kind) × (outcome − forecast)                        outcome 1 = the step toward the goal happened
 *          + MOOD_WEIGHT × clamp(mood change − forecast mood change)    only on an answered check-in
 *
 * Green (+) when the moment went better for the goal than the brain expected, red (−) when worse, 0 when it went
 * exactly as forecast. The running sum is the goal score: above 0 the person is ahead of the brain's forecast.
 * A moment that happens as expected earns little; a surprise in either direction moves the line.
 *
 * It reads only a Prediction (what the brain forecast and what then happened). The outcome comes from the person,
 * never from the forecast, so the score cannot make itself look good. Nothing reads it back into a decision.
 *
 * ASSUMPTIONS (labelled on the board, set before looking at any result, not tuned): the weights. Playing the chapter
 * counts most (it is the step that moves a StateFlip), answers and ratings count 1, adding a change 0.5, and each mood
 * point above or below the forecast counts 1, capped at 3. Pure; tested in goalScore.test.ts.
 */
import type { EngagementKind, Prediction } from './analysis'

export const SCORE_WEIGHTS: Record<EngagementKind, number> = { play: 3, 'reply-typed': 1, 'reply-chips': 1, checkin: 1, suggestion: 0.5 }
export const MOOD_WEIGHT = 1
export const MOOD_CAP = 3

const r2 = (x: number) => Math.round(x * 100) / 100
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const pct = (x: number) => `${Math.round(x * 100)}%`
const signed = (x: number) => `${x >= 0 ? '+' : ''}${x}`

const DID: Record<EngagementKind, [string, string]> = {
  play: ['Played', 'Not played'],
  'reply-typed': ['Answered', 'No reply'],
  'reply-chips': ['Tapped', 'No tap'],
  checkin: ['Rated', 'No rating'],
  suggestion: ['Added a change', 'No change'],
}

export interface MomentScore {
  /** Points for this moment, two decimals. */
  points: number
  /** The engagement part and the mood part, for the ⓘ. */
  parts: { engagement: number; mood: number }
  /** One short line: what happened against the forecast. */
  why: string
  /** The full sum, for the ⓘ. */
  detail: string
}

export function momentScore(x: Prediction): MomentScore {
  const w = SCORE_WEIGHTS[x.kind]
  const engagement = r2(w * ((x.actual ? 1 : 0) - x.p))
  const hasMood = x.moodDelta != null && x.moodP !== undefined
  const moodGap = hasMood ? clamp((x.moodDelta as number) - (x.moodP as number), -MOOD_CAP, MOOD_CAP) : 0
  const mood = r2(MOOD_WEIGHT * moodGap)
  const points = r2(engagement + mood)
  const did = DID[x.kind][x.actual ? 0 : 1]
  const why = hasMood ? `Mood ${signed(x.moodDelta as number)} vs ${signed(x.moodP as number)} forecast` : `${did} · forecast ${pct(x.p)}`
  const detail = `${w} × (${x.actual ? 1 : 0} − ${x.p}) = ${signed(engagement)}${hasMood ? `; mood ${MOOD_WEIGHT} × (${x.moodDelta} − ${x.moodP}) = ${signed(mood)}` : ''}; total ${signed(points)}.`
  return { points, parts: { engagement, mood }, why, detail }
}

/** The running goal score after each moment (the line on the chart). */
export function goalLine(xs: Prediction[]): number[] {
  let s = 0
  return xs.map((x) => (s = r2(s + momentScore(x).points)))
}

/** Summary of a run of moments: final score, how many went up and down. */
export function goalSummary(xs: Prediction[]): { score: number; up: number; down: number; n: number } {
  const pts = xs.map((x) => momentScore(x).points)
  return { score: r2(pts.reduce((a, b) => a + b, 0)), up: pts.filter((p) => p > 0).length, down: pts.filter((p) => p < 0).length, n: pts.length }
}
