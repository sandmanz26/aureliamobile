// Learning loop, stage 2: a Thompson-sampling bandit over the SAFE, ALLOWED list.
//
// The bandit never sees the whole catalogue. It receives the list the brain
// already allows for this person today (need family, minus contraindications,
// at most 12; nothing during a low-mood pause or after today's chapter), and it
// may only reorder that list. Safety rules are applied before it and are never
// learned: the low-mood pause, one chapter a day, contraindications, the crisis
// route, the claims filter.
//
// Priors come from the brain's evidence grade, so stronger evidence leads early
// (the coach rule "prefer stronger evidence early in a plan"); real check-ins
// then move each practice's Beta posterior. Deterministic for a given seed: the
// random stream is a seeded PRNG, never Math.random.

export type Evidence = 'strong' | 'moderate' | 'emerging'

export interface Posterior {
  alpha: number
  beta: number
}

/** Evidence → Beta prior. An assumption, written down before any real data (LEARNING-LOOP.md). */
export const PRIORS: Record<Evidence, Posterior> = {
  strong: { alpha: 3, beta: 2 },
  moderate: { alpha: 2, beta: 2 },
  emerging: { alpha: 1, beta: 1 },
}

/** Update a prior with stage-1 counts (ties are left out). */
export const posteriorOf = (prior: Posterior, successes: number, failures: number): Posterior => ({
  alpha: prior.alpha + Math.max(0, successes),
  beta: prior.beta + Math.max(0, failures),
})

/** mulberry32: a small, fast, seeded PRNG. Same seed, same stream. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A stable 32-bit seed from strings (person, day, stage), so a pick is reproducible. */
export function seedOf(...parts: string[]): number {
  let h = 2166136261
  for (const ch of parts.join('|')) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function normal(rand: () => number): number {
  const u = Math.max(rand(), 1e-12)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Gamma(k, 1) by Marsaglia–Tsang; k < 1 via the boost k+1. */
function gamma(k: number, rand: () => number): number {
  if (k < 1) return gamma(k + 1, rand) * Math.pow(Math.max(rand(), 1e-12), 1 / k)
  const d = k - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x: number
    let v: number
    do {
      x = normal(rand)
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v
    const u = rand()
    if (u < 1 - 0.0331 * x * x * x * x) return d * v
    if (Math.log(Math.max(u, 1e-12)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}

export function sampleBeta(p: Posterior, rand: () => number): number {
  const x = gamma(p.alpha, rand)
  const y = gamma(p.beta, rand)
  return x / (x + y)
}

export interface Arm {
  id: string
  evidence: Evidence
}

/**
 * Rank the allowed list by one Thompson draw per arm. Arms not in `allowed` can
 * never appear, whatever the posteriors say. Ties break by the brain's order.
 */
export function thompsonRank<T extends Arm>(allowed: readonly T[], posteriors: ReadonlyMap<string, Posterior>, rand: () => number): T[] {
  const draws = allowed.map((arm, i) => ({ arm, i, draw: sampleBeta(posteriors.get(arm.id) ?? PRIORS[arm.evidence], rand) }))
  return draws.sort((a, b) => b.draw - a.draw || a.i - b.i).map((d) => d.arm)
}

/** Expected success rate, for the admin view (no randomness). */
export const meanOf = (p: Posterior) => p.alpha / (p.alpha + p.beta)
