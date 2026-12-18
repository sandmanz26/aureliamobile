/**
 * Learned weights for AKPs and agents (U308, J414; the business owner: "minus heavy, plus light").
 *
 * Every AKP and every agent carries a weight between 0 and 1, learned from the ± goal-score points
 * (goalScore.ts) of the moments it took part in. 0.5 = no evidence either way; above 0.5 = the moments
 * it took part in went better than the brain forecast, below = worse.
 *
 * The update is a standard Beta–Bernoulli posterior with weighted evidence:
 *
 *   weight ~ Beta(a, b), starting at Beta(PRIOR_A, PRIOR_B)               (mean 0.5)
 *   a += POS_WEIGHT × max(points, 0) / POINTS_PER_OBS                       plus is light
 *   b += NEG_WEIGHT × max(−points, 0) / POINTS_PER_OBS                      minus is heavy (× 2)
 *   weight = a / (a + b),  uncertainty = the posterior's standard deviation
 *
 * So a −1 moment pulls the weight down as much as a +2 moment pushes it up. Choosing among candidates uses
 * Thompson sampling: draw one plausible weight per candidate from its posterior and take the highest. A
 * well-known candidate is drawn close to its mean; an unknown one is drawn widely, so it is still tried now
 * and then (the "little exploration"). The draw uses a normal approximation to the Beta (mean ± sd × z),
 * with z from two seeded uniform numbers (Box–Muller), so a run is reproducible.
 *
 * ASSUMPTIONS (labelled on the board, set before looking at any result, not tuned): NEG_WEIGHT 2,
 * POS_WEIGHT 1, POINTS_PER_OBS 2 (two goal-score points count as one observation), prior Beta(2, 2).
 *
 * Pure, no clock, no randomness of its own (the caller passes the uniform numbers); tested in akpWeights.test.ts.
 */

export const NEG_WEIGHT = 2
export const POS_WEIGHT = 1
export const POINTS_PER_OBS = 2
export const PRIOR_A = 2
export const PRIOR_B = 2

export type WeightKind = 'akp' | 'agent'

export interface Weight {
  id: string
  name: string
  kind: WeightKind
  a: number
  b: number
  /** Updates (moments or chapters) it was scored on. */
  n: number
  /** Sum of the raw goal-score points it took part in (before the asymmetry). */
  points: number
  /** The weight after each update, oldest first (for the trend and the charts). */
  history: number[]
}

const r4 = (x: number) => Math.round(x * 10000) / 10000

export const freshWeight = (id: string, name: string, kind: WeightKind): Weight => ({ id, name, kind, a: PRIOR_A, b: PRIOR_B, n: 0, points: 0, history: [] })

/** How much evidence a moment's points add: plus light, minus heavy. */
export function evidence(points: number): { pos: number; neg: number } {
  return { pos: r4((POS_WEIGHT * Math.max(points, 0)) / POINTS_PER_OBS), neg: r4((NEG_WEIGHT * Math.max(-points, 0)) / POINTS_PER_OBS) }
}

export const mean = (w: Pick<Weight, 'a' | 'b'>) => r4(w.a / (w.a + w.b))
export const sd = (w: Pick<Weight, 'a' | 'b'>) => r4(Math.sqrt((w.a * w.b) / ((w.a + w.b) ** 2 * (w.a + w.b + 1))))

/** A new weight with one update applied; the old one is never changed. */
export function updateWeight(w: Weight, points: number): Weight {
  const e = evidence(points)
  const a = r4(w.a + e.pos)
  const b = r4(w.b + e.neg)
  return { ...w, a, b, n: w.n + 1, points: r4(w.points + points), history: [...w.history, mean({ a, b })] }
}

/** Change of the weight over its last `k` updates (0 with fewer than two). */
export function trend(w: Weight, k = 5): number {
  if (w.history.length < 2) return 0
  const h = w.history
  const from = h.length > k ? h[h.length - 1 - k] : mean({ a: PRIOR_A, b: PRIOR_B })
  return r4(h[h.length - 1] - from)
}

/** A 90% band around the weight (normal approximation, clamped to 0–1). */
export function band(w: Pick<Weight, 'a' | 'b'>): [number, number] {
  const m = mean(w), s = sd(w)
  return [r4(Math.max(0, m - 1.645 * s)), r4(Math.min(1, m + 1.645 * s))]
}

/** Ranked: highest weight first; on a tie, more evidence first, then by name. */
export function rank(ws: Weight[]): Weight[] {
  return [...ws].sort((x, y) => mean(y) - mean(x) || y.n - x.n || x.name.localeCompare(y.name))
}

/** A standard normal number from two uniform numbers in [0, 1) (Box–Muller). */
export function normalFrom(u1: number, u2: number): number {
  const u = Math.min(Math.max(u1, 1e-3), 1 - 1e-3)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * u2)
}

export interface Draw { id: string; name: string; weight: number; sd: number; draw: number }

/**
 * Thompson sampling: one draw per candidate from its posterior (mean + sd × z), the highest draw wins.
 * `uniforms(id)` gives the two uniform numbers for that candidate (seeded by the caller).
 */
export function thompson(cands: Weight[], uniforms: (id: string) => [number, number]): { pick: Weight; draws: Draw[] } {
  if (!cands.length) throw new Error('thompson: no candidates')
  const draws = cands.map((w) => {
    const [u1, u2] = uniforms(w.id)
    return { id: w.id, name: w.name, weight: mean(w), sd: sd(w), draw: r4(mean(w) + sd(w) * normalFrom(u1, u2)) }
  })
  let best = 0
  for (let i = 1; i < draws.length; i++) if (draws[i].draw > draws[best].draw) best = i
  return { pick: cands[best], draws }
}

/** A table of weights that learns: get-or-create, update by id. */
export class WeightBook {
  private m = new Map<string, Weight>()
  readonly kind: WeightKind
  constructor(kind: WeightKind) { this.kind = kind }
  get(id: string, name = id): Weight {
    let w = this.m.get(id)
    if (!w) { w = freshWeight(id, name, this.kind); this.m.set(id, w) }
    return w
  }
  update(id: string, name: string, points: number): Weight {
    const w = updateWeight(this.get(id, name), points)
    this.m.set(id, w)
    return w
  }
  has(id: string) { return this.m.has(id) }
  all(): Weight[] { return [...this.m.values()] }
  ranked(): Weight[] { return rank(this.all()) }
}
