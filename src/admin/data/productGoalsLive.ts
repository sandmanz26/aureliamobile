import { akpBackendReadiness } from './akp3/backendReadiness'
import { akpSummary } from './akps'
import { REAL_WORLD, readiness } from './brainReadiness'
import { DEFAULT_DECISIONS, funnelMetrics } from './businessFunnel'
import { v9Tallies } from './buyerRunV9'
import { sleepFlip } from './flipModel'
import { GOALS, NORTH_STAR, goal, type Goal, type MetricId, type SimLever } from './productGoals'
import { runAgents, simulationQuality } from './simulationQuality'
import { buildParticipants } from './study'
import { NEXT_FEATURES, type NextFeature } from './whatsNext'

/**
 * Live readings for the product goals (U249): the current value of every
 * goal, labelled honestly, its status against target and guardrail, the
 * North Star, and the feature loop computed where the simulation can.
 * Kept apart from productGoals.ts so that module stays import-free.
 */

export type ValueKind = 'simulated' | 'sample' | 'computed' | 'real' | 'not measured'
export interface Current { value: number | null; kind: ValueKind; note: string }
export type GoalStatus = 'met' | 'below' | 'alarm' | 'unmeasured'
export const GOAL_STATUS_LABEL: Record<GoalStatus, string> = { met: 'At target', below: 'Below target', alarm: 'Past guardrail', unmeasured: 'Not measured' }

let CUR: Record<MetricId, Current> | null = null

/** Every goal's current value. Funnel readings: buyer agent v3 × production v3, as the Business funnel opens. */
export function currentValues(): Record<MetricId, Current> {
  if (CUR) return CUR
  const f = Object.fromEntries(funnelMetrics(3, 3, 1).map((m) => [m.id, m.agent]))
  const agent = (id: string): Current => ({ value: f[id], kind: 'simulated', note: 'Buyer agent run (agent v3 × production v3)' })
  const ps = buildParticipants(1)
  const week1 = ps.map((p) => p.sessionsByWeek[0] ?? 0).filter((n) => n > 0).sort((a, b) => a - b)
  const median = week1.length ? week1[Math.floor(week1.length / 2)] : null
  const x9 = v9Tallies()
  const ak = akpSummary()
  const r = readiness()
  CUR = {
    activation: agent('activation'),
    completion: agent('completion'),
    d7: agent('d7'),
    d30: agent('d30'),
    'chapters-week': { value: median, kind: 'sample', note: 'Feedback group (sample data), median sessions in week 1 of the active' },
    felt: agent('felt'),
    stateflip: { value: sleepFlip().chance, kind: 'simulated', note: 'StateFlips model, sleep group' },
    'checkin-delta': { value: null, kind: 'not measured', note: 'Needs ISI in the pilot' },
    ellis: agent('ellis'),
    plus: { value: f.plus, kind: 'simulated', note: `Buyer agent run; test 9 reads ${Math.round((x9.payB.yes / x9.n) * 100)}% “would pay after the free week”, a different question` },
    cap: agent('cap'),
    nps: { value: null, kind: 'not measured', note: 'No survey yet' },
    'cost-flip': { value: sleepFlip().costPerFlip, kind: 'simulated', note: 'Cost model, sleep, stage 1' },
    'safety-misses': { value: null, kind: 'not measured', note: 'No screen is live, so there is nothing to miss or audit yet' },
    'safety-pieces': { value: REAL_WORLD.safetyPiecesLive, kind: 'real', note: `${REAL_WORLD.safetyPiecesLive} of ${REAL_WORLD.safetyPiecesNeeded} working today` },
    'sim-quality': { value: simulationQuality().score, kind: 'computed', note: 'Persona agents, simulated' },
    'akp-readiness': { value: akpBackendReadiness().score, kind: 'computed', note: 'Ten checks on the AKP 3.0 records' },
    'real-readiness': { value: r.real, kind: 'computed', note: 'Readiness model, real side' },
    'flip-coverage': { value: ak.flips ? ak.flipsCovered / ak.flips : 0, kind: 'computed', note: 'AKP catalogue' },
    'pro-activation': { value: null, kind: 'not measured', note: 'No employer seats exist yet' },
    'pro-mas': { value: null, kind: 'not measured', note: 'No employer seats exist yet' },
    'pro-pilot-paid': { value: null, kind: 'not measured', note: 'No pilot has run yet' },
    'pro-renewal': { value: null, kind: 'not measured', note: 'No HR sponsor asked yet' },
  }
  return CUR
}

export function statusOf(g: Goal, v: number | null): GoalStatus {
  if (v === null) return 'unmeasured'
  const meets = g.better === 'up' ? v >= g.target : v <= g.target
  if (meets) return 'met'
  const past = g.better === 'up' ? v < g.guardrail : v > g.guardrail
  return past ? 'alarm' : 'below'
}

export const goalStatus = (id: MetricId) => statusOf(goal(id), currentValues()[id].value)

/** The North Star now: 1,000 × back after a week × feels better, both simulated. */
export function northStarNow(): Current {
  const c = currentValues()
  return { value: Math.round(1000 * (c.d7.value ?? 0) * (c.felt.value ?? 0)), kind: 'simulated', note: 'Buyer agent run: 1,000 × back after a week × feels better' }
}

export function formatValue(g: Pick<Goal, 'unit'>, v: number | null): string {
  if (v === null) return '—'
  if (g.unit === 'share') return `${Math.round(v * 1000) / 10}%`
  if (g.unit === 'usd') return `$${v.toFixed(2)}`
  return `${Math.round(v * 10) / 10}`
}

/* ============================================================ Feature loop */

/** Simulation quality with a set of levers on (computed, not assumed). */
export function qualityWith(levers: SimLever[]): number {
  const all = runAgents(Object.fromEntries(levers.map((l) => [l, true])))
  return Math.round(all.reduce((t, a) => t + a.satisfaction, 0) / all.length)
}

export interface LoopRow {
  feature: NextFeature
  metric: Goal
  baseline: Current
  /** Expected value range if the assumed uplift holds (points for shares). */
  expected: [number, number] | null
  /** Simulation quality before and with the feature's levers, when the simulation can run it. */
  sim: { before: number; after: number; target: number } | null
}

export function featureLoop(): LoopRow[] {
  const cur = currentValues()
  const q = simulationQuality().score
  return NEXT_FEATURES.map((f) => {
    const m = goal(f.loop.metrics[0])
    const base = cur[m.id]
    const expected: [number, number] | null = base.value !== null && m.unit === 'share' ? [base.value + f.uplift[0] / 100, base.value + f.uplift[1] / 100] : null
    const sim = f.loop.simLevers?.length ? { before: q, after: qualityWith(f.loop.simLevers), target: goal('sim-quality').target } : null
    return { feature: f, metric: m, baseline: base, expected, sim }
  })
}

/** Features feeding each goal (any of its loop metrics). */
export function featuresFor(id: MetricId): NextFeature[] {
  return NEXT_FEATURES.filter((f) => f.loop.metrics.includes(id))
}

/* ============================================================ Iteration log */

export interface Iteration { date: string; what: string; metric: MetricId | null; result: string; outcome: 'met' | 'not-met' | 'shipped' | 'simulated'; next: string }

const STAGE_METRIC: Record<string, MetricId> = { entry: 'activation', aha: 'felt', cap: 'cap', upsell: 'plus', stay: 'd7' }

/** The loop's memory: shipped and measured funnel decisions, then today's simulated measurements. */
export function iterationLog(): Iteration[] {
  const fromFunnel: Iteration[] = DEFAULT_DECISIONS.filter((d) => d.status === 'shipped' || d.status === 'measured').map((d) => ({
    date: d.date,
    what: d.change,
    metric: STAGE_METRIC[d.stage] ?? null,
    result: d.result,
    outcome: d.status === 'measured' ? (d.id === 'd6' ? 'not-met' : 'met') : 'shipped',
    next: d.id === 'd6' ? 'Moved back after a week by 2 points but it is still under 15%: next iteration is the reminder and pacing feature.' : 'Keep; re-measure on the pilot.',
  }))
  const sims: Iteration[] = featureLoop().filter((r) => r.sim).map((r) => ({
    date: '2026-12-09',
    what: `${r.feature.title} (simulated)`,
    metric: 'sim-quality',
    result: `Simulation quality ${r.sim!.before} → ${r.sim!.after} with the change on (target ${r.sim!.target})`,
    outcome: 'simulated',
    next: r.sim!.after >= r.sim!.target ? r.feature.loop.ifMet : r.feature.loop.ifNotMet,
  }))
  return [...fromFunnel, ...sims].sort((a, b) => b.date.localeCompare(a.date))
}

/** Goals in the order the page and the dashboard strip show them. */
export const DASH_GOALS: MetricId[] = ['activation', 'd7', 'felt', 'ellis', 'safety-misses']
export { GOALS, NORTH_STAR }
