/**
 * The AI brain's Analysis function (U306, J412): it predicts before each engagement, then checks its own work.
 *
 * The loop, per engagement with a person:
 *   1. predict  — from ONLY what the brain knows: its population prior and this person's own past outcomes
 *                 (the estimates below). Never the person's hidden traits or the dice that decide reality.
 *   2. observe  — the actual outcome happens elsewhere (in the simulation: the persona's own traits and seeded rolls).
 *   3. score    — prediction vs actual: Brier score, hit, absolute error for mood.
 *   4. update   — the per-person estimate moves toward what happened (a Beta–Bernoulli count for yes/no
 *                 outcomes, a shrunk mean for the mood change). That is the next prediction's starting point.
 *
 * Separation is the point: if the prediction could change the outcome, a matching prediction would prove
 * nothing. Nothing in this file is read by the code that makes outcomes, and nothing here decides what the
 * person is shown; it only measures. Pure, no clock, no randomness; tested in analysis.test.ts.
 *
 * ASSUMPTIONS (labelled, set before any result was seen, not tuned): the population priors in PRIORS and the
 * prior weights (4 pseudo-observations for yes/no, 2 for mood). They are round guesses, not measurements.
 */

/** What the brain predicts at an engagement. `reply-typed` / `reply-chips`: they answer; `checkin`: they rate
 *  the chapter; `suggestion`: they add a change on the change sheet; `play`: they play the chapter on the day offered. */
export type EngagementKind = 'reply-typed' | 'reply-chips' | 'checkin' | 'suggestion' | 'play'
export const ENGAGEMENT_KINDS: EngagementKind[] = ['play', 'reply-typed', 'reply-chips', 'checkin', 'suggestion']

export const KIND_LABEL: Record<EngagementKind, string> = {
  play: 'Plays the chapter',
  'reply-typed': 'Answers a typed question',
  'reply-chips': 'Taps an answer chip',
  checkin: 'Rates the chapter',
  suggestion: 'Adds a suggested change',
}

/** Population priors before the brain knows anything about this person (ASSUMPTION, round guesses). */
export const PRIORS: Record<EngagementKind, number> = { play: 0.75, 'reply-typed': 0.5, 'reply-chips': 0.7, checkin: 0.7, suggestion: 0.4 }
/** Expected mood change after a chapter, 0–10 scale, before any check-in of theirs (ASSUMPTION). */
export const MOOD_PRIOR = 1
export const PRIOR_WEIGHT = 4
export const MOOD_PRIOR_WEIGHT = 2

/** The brain's per-person estimates: counts per kind and the mood changes seen. Nothing else. */
export interface Estimates {
  yes: Record<EngagementKind, number>
  n: Record<EngagementKind, number>
  moodSum: number
  moodN: number
}

export const freshEstimates = (): Estimates => ({
  yes: { play: 0, 'reply-typed': 0, 'reply-chips': 0, checkin: 0, suggestion: 0 },
  n: { play: 0, 'reply-typed': 0, 'reply-chips': 0, checkin: 0, suggestion: 0 },
  moodSum: 0,
  moodN: 0,
})

const r3 = (x: number) => Math.round(x * 1000) / 1000

/** Step 1: P(yes) for this kind. With `learn` false the brain never looks at the person (the static baseline). */
export function predictP(e: Estimates, kind: EngagementKind, learn = true): number {
  if (!learn) return PRIORS[kind]
  return r3((PRIOR_WEIGHT * PRIORS[kind] + e.yes[kind]) / (PRIOR_WEIGHT + e.n[kind]))
}

/** Step 1 for mood: the expected after − before of the next check-in. */
export function predictMood(e: Estimates, learn = true): number {
  if (!learn) return MOOD_PRIOR
  return Math.round(((MOOD_PRIOR_WEIGHT * MOOD_PRIOR + e.moodSum) / (MOOD_PRIOR_WEIGHT + e.moodN)) * 100) / 100
}

/** Step 4: a new estimates object; the old one is never changed. */
export function update(e: Estimates, kind: EngagementKind, actual: boolean, moodDelta?: number | null): Estimates {
  const next: Estimates = { yes: { ...e.yes }, n: { ...e.n }, moodSum: e.moodSum, moodN: e.moodN }
  next.n[kind] += 1
  if (actual) next.yes[kind] += 1
  if (moodDelta != null) { next.moodSum += moodDelta; next.moodN += 1 }
  return next
}

/** One engagement as the brain sees it AFTER it happened. `before` fields are what it knew when predicting. */
export interface Observed {
  person: string
  chapter: number
  day: number
  agent: string
  kind: EngagementKind
  /** The real outcome (from the persona, never from the prediction). */
  actual: boolean
  /** after − before, when the engagement was an answered check-in. */
  moodDelta?: number | null
  /** Free fields the caller carries through to the log (ids, text). Not read here. */
  ref?: Record<string, string | number>
}

export interface Prediction extends Observed {
  p: number
  hit: boolean
  brier: number
  /** Mood: predicted change and absolute error, on answered check-ins only. */
  moodP?: number
  moodErr?: number
}

/**
 * Runs the loop over a person's engagements in time order. The `events` carry the actuals, but the prediction
 * for event i is made from the estimates built from events 0…i−1 only (tested: changing a later actual never
 * changes an earlier prediction).
 */
export function predictSequence(events: Observed[], learn = true): Prediction[] {
  let est = freshEstimates()
  const out: Prediction[] = []
  for (const ev of events) {
    const p = predictP(est, ev.kind, learn)
    const moodP = ev.moodDelta != null ? predictMood(est, learn) : undefined
    const y = ev.actual ? 1 : 0
    out.push({
      ...ev,
      p,
      hit: (p >= 0.5) === ev.actual,
      brier: r3((p - y) ** 2),
      ...(moodP !== undefined ? { moodP, moodErr: Math.round(Math.abs(moodP - (ev.moodDelta as number)) * 100) / 100 } : {}),
    })
    est = update(est, ev.kind, ev.actual, ev.moodDelta)
  }
  return out
}

/* ------------------------------------------------------------------ metrics */

export interface Score { n: number; brier: number; hit: number; moodN: number; moodMae: number | null; meanP: number; rate: number }

/** Brier (lower is better; 0.25 is a coin at 50%), hit rate, mood MAE, mean prediction vs actual rate. */
export function score(ps: Prediction[]): Score {
  const n = ps.length
  const moods = ps.filter((x) => x.moodErr !== undefined)
  const sum = (f: (x: Prediction) => number, xs = ps) => xs.reduce((s, x) => s + f(x), 0)
  return {
    n,
    brier: n ? r3(sum((x) => x.brier) / n) : 0,
    hit: n ? r3(sum((x) => (x.hit ? 1 : 0)) / n) : 0,
    moodN: moods.length,
    moodMae: moods.length ? Math.round((sum((x) => x.moodErr as number, moods) / moods.length) * 100) / 100 : null,
    meanP: n ? r3(sum((x) => x.p) / n) : 0,
    rate: n ? r3(sum((x) => (x.actual ? 1 : 0)) / n) : 0,
  }
}

/** Score per group (kind, agent, person, …), in first-seen order. */
export function scoreBy(ps: Prediction[], key: (x: Prediction) => string): { key: string; s: Score }[] {
  const m = new Map<string, Prediction[]>()
  for (const x of ps) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k)!.push(x) }
  return [...m].map(([k, xs]) => ({ key: k, s: score(xs) }))
}

/** Calibration: predictions in equal-width bins of P, each with its mean prediction and the actual share. */
export function calibration(ps: Prediction[], bins = 5): { lo: number; hi: number; n: number; meanP: number; rate: number }[] {
  return Array.from({ length: bins }, (_, i) => {
    const lo = i / bins, hi = (i + 1) / bins
    const xs = ps.filter((x) => x.p >= lo && (i === bins - 1 ? x.p <= hi : x.p < hi))
    const s = score(xs)
    return { lo: r3(lo), hi: r3(hi), n: xs.length, meanP: s.meanP, rate: s.rate }
  })
}

/** Does it learn? Brier per chapter band (1–5, 6–10, …), for comparing the loop with the static baseline. */
export function overChapters(ps: Prediction[], band = 5): { from: number; to: number; s: Score }[] {
  const max = ps.reduce((m, x) => Math.max(m, x.chapter), 0)
  const out: { from: number; to: number; s: Score }[] = []
  for (let from = 1; from <= max; from += band) {
    const xs = ps.filter((x) => x.chapter >= from && x.chapter < from + band)
    if (xs.length) out.push({ from, to: from + band - 1, s: score(xs) })
  }
  return out
}
