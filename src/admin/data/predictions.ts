/**
 * Predictions (U251; asks A51, A1, A5; staging only behind RELEASES.brainPredict).
 * Admin → Overview → Predictions. Report: docs/research/predictions-per-1000.md.
 *
 * One method for the three functions' core metrics, "in the same manner as
 * wellness": a start value, what moves it, a forecast over the roadmap phases
 * as a range, and the chance of reaching each target.
 *
 *   Targets   productGoals.ts only (goal(id).target, the pilot's Gate 1). This
 *             module defines no target of its own (predictions.test.ts).
 *   Start     productGoalsLive.currentValues(): buyer agent v3 × production v3
 *             for the funnel, the StateFlips model for wellness and cost.
 *   Gap       a simulated value is not a real one. Funnel readings come from
 *             synthetic buyers, so each draw multiplies them by a factor from a
 *             triangular range 0.6 / 0.9 / 1.15 (ours: synthetic people tend to
 *             over-state); model values by 0.8 / 1 / 1.2.
 *   Features  every feature on What's next and every build / improve item on
 *             the feature review (four duplicates merged; items already
 *             shipped in the simulation left out, since today's values carry
 *             them). Each moves its goal by its assumed uplift range in points
 *             with a chance of delivering it. That chance comes from the
 *             persona agents: the feature review's persona score where the
 *             feature has one, else the persona simulation's quality gain where
 *             its levers can be re-run, else 50% (unknown).
 *   Phases    a feature reaches people in the phase its horizon or priority
 *             names (Now / Must → closed pilot, Next / Should → soft launch,
 *             Later / Could → scale). The StateFlip chance and its cost follow
 *             the Causal AI stage (stage 2 in scale and monetise; our reading
 *             of "10,000+ sessions").
 *
 *   Design  U262: the start values are read on a design, design v10 (the
 *           current design) by default, production v3 (staging v5) beside
 *           it. On v10 the shipped features are already on screen, so their
 *           start carries them and their uplift is not added again.
 *
 * 2,000 seeded draws with the same random numbers for every feature set, so a
 * difference between sets comes from the features alone, and every output is
 * deterministic. Low / high are the 10th and 90th percentiles.
 */

import { goal, PHASE_IDS, PHASE_NAME, NORTH_STAR, SHIPPED_IDS, type Goal, type MetricId, type PhaseId } from './productGoals'
import { currentValues, qualityWith } from './productGoalsLive'
import { NEXT_FEATURES, type Horizon } from './whatsNext'
import { FEATURES as REVIEWED, RECOMMENDATIONS, featureScore, type Priority } from './featureReview'
import { simulationQualityBefore } from './simulationQuality'
import { CURRENT_DESIGN, LIVE_DESIGN, type ScoreDesign } from './buyerSim'
import { sleepFlip } from './flipModel'

/* ------------------------------------------------------------ Functions and core metrics */

export type FunctionId = 'product' | 'wellness' | 'business'
export const FUNCTION_LABEL: Record<FunctionId, string> = { product: 'Product', wellness: 'Wellness', business: 'Business' }
export const CORE: Record<FunctionId, MetricId[]> = {
  product: ['activation', 'completion', 'd7', 'd30'],
  wellness: ['felt', 'stateflip'],
  business: ['plus', 'cap', 'ellis', 'cost-flip'],
}
export const FUNCTIONS: FunctionId[] = ['product', 'wellness', 'business']
export const CORE_IDS: MetricId[] = FUNCTIONS.flatMap((f) => CORE[f])
export const functionOf = (id: MetricId): FunctionId => FUNCTIONS.find((f) => CORE[f].includes(id))!

/* ------------------------------------------------------------ Constants (ours, labelled) */

export const SEED = 20251
export const DRAWS = 2000
/** Simulated → real factor (low, most likely, high) for buyer-agent readings. */
export const AGENT_GAP: [number, number, number] = [0.6, 0.9, 1.15]
/** Model values (StateFlip chance, cost): ±20%. */
export const MODEL_GAP: [number, number, number] = [0.8, 1, 1.2]
/** Delivery chance when no persona agent has scored the feature. */
export const UNKNOWN_CHANCE = 0.5
/** The Causal AI stage in each phase (our reading of the stage thresholds against the roadmap). */
export const PHASE_STAGE: Record<PhaseId, 1 | 2> = { p0: 1, p1: 1, p2: 1, p3: 2 }
const HORIZON_PHASE: Record<Horizon, PhaseId> = { Now: 'p1', Next: 'p2', Later: 'p3' }
const PRIORITY_PHASE: Record<Priority, PhaseId> = { Must: 'p1', Should: 'p2', Could: 'p3' }

/** Feature-review items that are the same feature as a What's next one (merged, What's next kept). */
const SAME_AS: Record<string, string> = { generate: 'first-chapter', safety: 'safety', recap: 'wrapped', nudge: 'pacing' }
/** What's next features that improve a feature the persona review already scored. */
const REVIEW_LINK: Record<string, string> = { checkin: 'chapter', pacing: 'reminder', proactive: 'sources', wrapped: 'story', nudge: 'reminder' }

/* ------------------------------------------------------------ Random */

export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function triangular(u: number, lo: number, mid: number, hi: number): number {
  if (hi <= lo) return mid
  const f = (mid - lo) / (hi - lo)
  return u < f ? lo + Math.sqrt(u * (hi - lo) * (mid - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - mid))
}

export const quantile = (sorted: number[], q: number) => {
  if (!sorted.length) return NaN
  const i = (sorted.length - 1) * q
  const a = Math.floor(i)
  const b = Math.ceil(i)
  return sorted[a] + (sorted[b] - sorted[a]) * (i - a)
}

/* ------------------------------------------------------------ Candidate features */

export type ChanceSource = 'persona review' | 'persona simulation' | 'unknown'
export interface Candidate {
  id: string
  title: string
  from: ("What's next" | 'Feature review')[]
  metric: MetricId
  /** Assumed uplift in points (shares) on its goal. */
  uplift: [number, number]
  phase: PhaseId
  /** Chance it delivers its uplift, from the persona agents. */
  chance: number
  chanceSource: ChanceSource
  chanceNote: string
  effort: [number, number]
  backend: boolean
  /** True when its goal is one of the core metrics (else it is ranked but cannot move a core target). */
  core: boolean
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const round2 = (x: number) => Math.round(x * 100) / 100

let CANDS: Candidate[] | null = null

export function candidates(): Candidate[] {
  if (CANDS) return CANDS
  const q0 = simulationQualityBefore().score
  const reviewed = (id: string | undefined) => (id ? REVIEWED.find((f) => f.id === id) : undefined)
  const fromReview = (id: string | undefined): Pick<Candidate, 'chance' | 'chanceSource' | 'chanceNote'> | null => {
    const r = reviewed(id)
    if (!r) return null
    const s = featureScore(r)
    return { chance: round2(s / 100), chanceSource: 'persona review', chanceNote: `Six review personas score ${r.name.replace(/[“”]/g, "")} ${s} of 100` }
  }
  const out: Candidate[] = NEXT_FEATURES.map((f) => {
    const merged = Object.entries(SAME_AS).filter(([, to]) => to === f.id).map(([from]) => from)
    let c = fromReview(REVIEW_LINK[f.id])
    if (!c && f.loop.simLevers?.length) {
      const after = qualityWith(f.loop.simLevers)
      c = { chance: round2(clamp(UNKNOWN_CHANCE + (after - q0) / 20, 0.3, 0.85)), chanceSource: 'persona simulation', chanceNote: `1,000 persona agents: simulation quality ${q0} → ${after} with it on` }
    }
    return {
      id: f.id, title: f.title, from: merged.length ? ["What's next", 'Feature review'] : ["What's next"], metric: f.metric, uplift: f.uplift, phase: HORIZON_PHASE[f.horizon],
      ...(c ?? { chance: UNKNOWN_CHANCE, chanceSource: 'unknown' as const, chanceNote: 'No persona agent has scored it yet' }),
      effort: f.effort, backend: f.backend, core: CORE_IDS.includes(f.metric),
    }
  })
  for (const r of RECOMMENDATIONS) {
    if (r.kind === 'remove' || SAME_AS[r.id] || r.status === 'shipped-sim') continue
    const c = fromReview(r.feature ?? REVIEW_LINK[r.id])
    out.push({
      id: r.id, title: r.title, from: ['Feature review'], metric: r.metric, uplift: r.uplift, phase: PRIORITY_PHASE[r.priority],
      ...(c ?? { chance: UNKNOWN_CHANCE, chanceSource: 'unknown' as const, chanceNote: 'No persona agent has scored it yet' }),
      effort: r.effort, backend: r.backend, core: CORE_IDS.includes(r.metric),
    })
  }
  CANDS = out
  return out
}

/* ------------------------------------------------------------ The draws */

interface Draws {
  /** Gap factor per draw and core metric. */
  gap: number[][]
  /** Per draw and candidate: the uplift delivered in points (0 when it does not deliver). */
  lift: number[][]
}

let DRAWN: Draws | null = null

function draws(): Draws {
  if (DRAWN) return DRAWN
  const r = rng(SEED)
  const cs = candidates()
  const gap: number[][] = []
  const lift: number[][] = []
  for (let d = 0; d < DRAWS; d++) {
    gap.push(CORE_IDS.map((id) => {
      const g = currentValues()[id].kind === 'simulated' && id !== 'stateflip' && id !== 'cost-flip' ? AGENT_GAP : MODEL_GAP
      return triangular(r(), g[0], g[1], g[2])
    }))
    lift.push(cs.map((c) => {
      const delivers = r() < c.chance
      const size = c.uplift[0] + r() * (c.uplift[1] - c.uplift[0])
      return delivers ? size : 0
    }))
  }
  DRAWN = { gap, lift }
  return DRAWN
}

/** The start value of a core metric at a Causal AI stage (wellness and cost follow the stage). */
const STARTS = new Map<string, number>()
function startAt(id: MetricId, stage: 1 | 2, design: ScoreDesign = CURRENT_DESIGN): number {
  const key = `${id}:${stage}:${design}`
  let v = STARTS.get(key)
  if (v === undefined) {
    v = id === 'stateflip' ? sleepFlip(stage).chance : id === 'cost-flip' ? sleepFlip(stage).costPerFlip : currentValues(design)[id].value ?? 0
    STARTS.set(key, v)
  }
  return v
}

const GOALS_BY_ID = CORE_IDS.map((id) => goal(id))
const meets = (g: Goal, v: number) => (g.better === 'up' ? v >= g.target : v <= g.target)

/** Value of every core metric in one draw, with a set of shipped candidates. */
/** On design v10 the shipped features are in the start value already (U262): their uplift is not added twice. */
const inStart = (c: Candidate, design: ScoreDesign) => (design === 10 || design === 11) && (SHIPPED_IDS as readonly string[]).includes(c.id)

function valuesIn(d: number, shipped: boolean[], stage: 1 | 2, design: ScoreDesign): number[] {
  const D = draws()
  const cs = candidates()
  return CORE_IDS.map((id, m) => {
    const g = GOALS_BY_ID[m]
    let v = startAt(id, stage, design) * D.gap[d][m]
    for (let i = 0; i < cs.length; i++) if (shipped[i] && cs[i].metric === id && !inStart(cs[i], design)) v += (g.unit === 'share' ? D.lift[d][i] / 100 : D.lift[d][i]) * (g.better === 'up' ? 1 : -1)
    return g.unit === 'share' ? clamp(v, 0, 1) : Math.max(0, v)
  })
}

export interface Band { low: number; mid: number; high: number; chance: number }

export interface SetResult {
  /** Per core metric. */
  metrics: Record<MetricId, Band>
  /** Per function: mean chance across its metrics. */
  functions: Record<FunctionId, number>
  /** Mean chance across the ten core targets. */
  mean: number
  /** Chance that every core target is met in the same draw. */
  all: number
  /** Expected number of core targets met. */
  expectedMet: number
  northStar: Band
}

function summarise(vals: number[][]): SetResult {
  const metrics = {} as Record<MetricId, Band>
  const metCount = vals.map(() => 0)
  CORE_IDS.forEach((id, m) => {
    const g = goal(id)
    const xs = vals.map((v) => v[m])
    let hit = 0
    xs.forEach((x, d) => { if (meets(g, x)) { hit++; metCount[d]++ } })
    const s = [...xs].sort((a, b) => a - b)
    metrics[id] = { low: quantile(s, 0.1), mid: quantile(s, 0.5), high: quantile(s, 0.9), chance: hit / xs.length }
  })
  const functions = Object.fromEntries(FUNCTIONS.map((f) => [f, CORE[f].reduce((t, id) => t + metrics[id].chance, 0) / CORE[f].length])) as Record<FunctionId, number>
  const iD7 = CORE_IDS.indexOf('d7')
  const iFelt = CORE_IDS.indexOf('felt')
  const ns = vals.map((v) => 1000 * v[iD7] * v[iFelt])
  const nsSorted = [...ns].sort((a, b) => a - b)
  return {
    metrics,
    functions,
    mean: CORE_IDS.reduce((t, id) => t + metrics[id].chance, 0) / CORE_IDS.length,
    all: metCount.filter((n) => n === CORE_IDS.length).length / vals.length,
    expectedMet: metCount.reduce((a, b) => a + b, 0) / vals.length,
    northStar: { low: quantile(nsSorted, 0.1), mid: quantile(nsSorted, 0.5), high: quantile(nsSorted, 0.9), chance: ns.filter((x) => x >= NORTH_STAR.target).length / ns.length },
  }
}

/** The chance to reach the targets if exactly these candidates ship (the pilot's stage). */
export function evaluateSet(ids: string[], stage: 1 | 2 = 1, design: ScoreDesign = CURRENT_DESIGN): SetResult {
  const key = `${design}:${stage}:${[...ids].sort().join(',')}`
  const hit = SETS.get(key)
  if (hit) return hit
  const cs = candidates()
  const shipped = cs.map((c) => ids.includes(c.id))
  const vals: number[][] = []
  for (let d = 0; d < DRAWS; d++) vals.push(valuesIn(d, shipped, stage, design))
  const out = summarise(vals)
  SETS.set(key, out)
  return out
}
const SETS = new Map<string, SetResult>()

/* ------------------------------------------------------------ Forecast over the phases */

export interface PhaseForecast { phase: PhaseId; name: string; stage: 1 | 2; shipped: number; result: SetResult }

const FORECAST = new Map<ScoreDesign, PhaseForecast[]>()

/** Every planned candidate shipping in its phase; values at each phase's exit, from a design's start (v10 by default). */
export function phaseForecast(design: ScoreDesign = CURRENT_DESIGN): PhaseForecast[] {
  const hit = FORECAST.get(design)
  if (hit) return hit
  const cs = candidates()
  const out = PHASE_IDS.map((p) => {
    const by = PHASE_IDS.indexOf(p)
    const ids = p === 'p0' ? [] : cs.filter((c) => PHASE_IDS.indexOf(c.phase) <= by).map((c) => c.id)
    return { phase: p, name: PHASE_NAME[p], stage: PHASE_STAGE[p], shipped: ids.length, result: evaluateSet(ids, PHASE_STAGE[p], design) }
  })
  FORECAST.set(design, out)
  return out
}

/* ------------------------------------------------------------ Drivers */

export interface Driver { id: string; label: string; kind: 'start' | 'gap' | 'feature' | 'stage'; /** Expected effect in the metric's own unit (points for shares). */ effect: number; note: string }

/** What moves a core metric between today and the end of the roadmap, largest first. */
export function drivers(id: MetricId, design: ScoreDesign = CURRENT_DESIGN): Driver[] {
  const g = goal(id)
  const share = g.unit === 'share'
  const k = share ? 100 : 1
  const start = startAt(id, 1, design)
  const gapRange = currentValues()[id].kind === 'simulated' && id !== 'stateflip' && id !== 'cost-flip' ? AGENT_GAP : MODEL_GAP
  const gapMean = (gapRange[0] + gapRange[1] + gapRange[2]) / 3
  const out: Driver[] = [
    { id: 'gap', label: gapRange === AGENT_GAP ? 'Simulated → real gap (buyer agents)' : 'Model uncertainty', kind: 'gap', effect: start * (gapMean - 1) * k, note: `Each draw multiplies today’s value by ${gapRange[0]}–${gapRange[2]} (most likely ${gapRange[1]})` },
  ]
  if (id === 'stateflip' || id === 'cost-flip') {
    const s2 = startAt(id, 2, design)
    out.push({ id: 'stage', label: 'Causal AI stage 2 (10,000+ sessions)', kind: 'stage', effect: (s2 - start) * k, note: 'The StateFlips model at stage 2: more uplift a chapter, lower cost' })
  }
  for (const c of candidates().filter((c) => c.metric === id && !inStart(c, design))) {
    const mid = (c.uplift[0] + c.uplift[1]) / 2
    out.push({ id: c.id, label: c.title, kind: 'feature', effect: mid * c.chance * (g.better === 'up' ? 1 : -1), note: `${c.uplift[0]}–${c.uplift[1]} points × ${Math.round(c.chance * 100)}% chance it delivers (${c.chanceSource})` })
  }
  return out.sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
}

/* ------------------------------------------------------------ Feature ranking (A5) */

export interface Ranked {
  candidate: Candidate
  /** Points of mean chance across the core targets it adds when everything else on the plan ships (leave one out). */
  gain: number
  /** Points of mean chance it adds on its own, over nothing shipping. */
  alone: number
  /** Its own goal's chance with the whole plan, and without it. */
  own: { with: number; without: number } | null
  /** Share of its goal's gap to target its expected lift closes (0–1). */
  gapClosed: number | null
}

const RANKED = new Map<ScoreDesign, Ranked[]>()

export function rankFeatures(design: ScoreDesign = CURRENT_DESIGN): Ranked[] {
  const hit = RANKED.get(design)
  if (hit) return hit
  const cs = candidates()
  const allIds = cs.map((c) => c.id)
  const all = evaluateSet(allIds, 1, design)
  const none = evaluateSet([], 1, design)
  const out = cs.map((c) => {
    const without = evaluateSet(allIds.filter((x) => x !== c.id), 1, design)
    const alone = evaluateSet([c.id], 1, design)
    let gapClosed: number | null = null
    if (c.core && !inStart(c, design)) {
      const g = goal(c.metric)
      const start = startAt(c.metric, 1, design)
      const gap = Math.abs(g.target - start)
      const effect = ((c.uplift[0] + c.uplift[1]) / 2) * c.chance / (g.unit === 'share' ? 100 : 1)
      gapClosed = gap > 0 ? clamp(effect / gap, 0, 1) : 1
    }
    return { candidate: c, gain: all.mean - without.mean, alone: alone.mean - none.mean, own: c.core ? { with: all.metrics[c.metric].chance, without: without.metrics[c.metric].chance } : null, gapClosed }
  }).sort((a, b) => b.gain - a.gain || (b.gapClosed ?? -1) - (a.gapClosed ?? -1) || a.candidate.id.localeCompare(b.candidate.id))
  RANKED.set(design, out)
  return out
}

/** Preset feature sets for the selector. */
export function presets(design: ScoreDesign = CURRENT_DESIGN): { id: string; label: string; ids: string[] }[] {
  const r = rankFeatures(design)
  const cs = candidates()
  return [
    { id: 'none', label: 'Nothing new', ids: [] },
    { id: 'top3', label: 'Top 3', ids: r.slice(0, 3).map((x) => x.candidate.id) },
    { id: 'pilot', label: 'Closed-pilot plan', ids: cs.filter((c) => c.phase === 'p1').map((c) => c.id) },
    { id: 'all', label: 'Everything', ids: cs.map((c) => c.id) },
  ]
}

export const targetText = (id: MetricId) => {
  const g = goal(id)
  return g.unit === 'share' ? `${Math.round(g.target * 1000) / 10}%` : g.unit === 'usd' ? `$${g.target.toFixed(2)}` : `${g.target}`
}

/* ------------------------------------------------------------ Shipped (sim), U260 */

export interface ShippedForecast {
  ids: string[]
  before: SetResult
  after: SetResult
  /** Per core goal: chance before → after. */
  goals: { id: MetricId; label: string; before: number; after: number }[]
}

let SHIPPED_F: ShippedForecast | null = null

/**
 * The chance per core goal with nothing new shipped, live on production (v5)
 * → on the current design (v10), U262, at the pilot's stage. On v10 the seven
 * are on screen, so their effect is in v10's start values (not added again).
 * A forecast, not a measurement.
 */
export function shippedForecast(): ShippedForecast {
  if (SHIPPED_F) return SHIPPED_F
  const ids = candidates().filter((c) => (SHIPPED_IDS as readonly string[]).includes(c.id)).map((c) => c.id)
  const before = evaluateSet([], 1, LIVE_DESIGN)
  const after = evaluateSet([], 1, CURRENT_DESIGN)
  SHIPPED_F = { ids, before, after, goals: CORE_IDS.map((id) => ({ id, label: goal(id).label, before: before.metrics[id].chance, after: after.metrics[id].chance })) }
  return SHIPPED_F
}
