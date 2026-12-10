import { akpBackendReadiness } from './akp3/backendReadiness'
import { akpSummary } from './akps'
import { REAL_WORLD, readiness, readinessBefore } from './brainReadiness'
import { DEFAULT_DECISIONS, funnelMetrics } from './businessFunnel'
import { v9Tallies } from './buyerRunV9'
import { sleepFlip } from './flipModel'
import { GOALS, NORTH_STAR, SHIPPED, SHIPPED_IDS, goal, type ApprovedFeatureId, type Goal, type MetricId, type SimLever } from './productGoals'
import { firstChapterTiming, FIRST_CHAPTER_BUDGET_SECONDS } from './firstChapter'
import { PLANNED_FLIP_IDS } from './chapters'
import { runAgents, simulationQuality, simulationQualityBefore } from './simulationQuality'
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

/** Simulation quality with a set of levers on (computed, not assumed), over a shipped set (default: nothing shipped, the "before"). */
export function qualityWith(levers: SimLever[], shipped: readonly ApprovedFeatureId[] = []): number {
  const all = runAgents({ ...Object.fromEntries(levers.map((l) => [l, true])), shipped })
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
  const q = simulationQualityBefore().score
  return NEXT_FEATURES.map((f) => {
    const m = goal(f.loop.metrics[0])
    const base = cur[m.id]
    const expected: [number, number] | null = base.value !== null && m.unit === 'share' ? [base.value + f.uplift[0] / 100, base.value + f.uplift[1] / 100] : null
    const sim = f.loop.simLevers?.length ? { before: q, after: qualityWith(f.loop.simLevers), target: goal('sim-quality').target } : null
    return { feature: f, metric: m, baseline: base, expected, sim }
  })
}

/* ============================================================ Shipped (sim): before → after */

export interface ShippedResult {
  id: ApprovedFeatureId
  title: string
  date: string
  metric: MetricId
  /** What was measured, before → after (null when the simulation cannot measure it). */
  measure: string
  before: number | null
  after: number | null
  verdict: 'met' | 'not-met'
  /** Why, in one or two sentences. */
  reason: string
}

let SHIPPED_RES: ShippedResult[] | null = null

/**
 * Every shipped feature against its own "done when" (U260). Met only when the
 * number it claimed actually reached its bar in what can be computed today;
 * otherwise Not met with the reason. Nothing here is typed in.
 */
export function shippedResults(): ShippedResult[] {
  if (SHIPPED_RES) return SHIPPED_RES
  const q0 = simulationQualityBefore()
  const alone = (id: ApprovedFeatureId) => simulationQuality([id])
  const target = goal('sim-quality').target
  const t = firstChapterTiming()
  const title = (id: string) => NEXT_FEATURES.find((f) => f.id === id)!.title
  const date = (id: string) => SHIPPED.find((x) => x.id === id)!.date
  const notMeasured = (id: ApprovedFeatureId, metric: MetricId, why: string): ShippedResult => ({ id, title: title(id), date: date(id), metric, measure: `${goal(metric).label}: not measurable in the simulation`, before: null, after: null, verdict: 'not-met', reason: why })
  const crit = (q: typeof q0, id: string) => q.criteria.find((c) => c.id === id)!.mean
  const m = alone('match')
  const s = alone('safety')
  const p = alone('pacing')
  SHIPPED_RES = [
    {
      id: 'match', title: title('match'), date: date('match'), metric: 'sim-quality', measure: 'Simulation quality, this feature alone', before: q0.score, after: m.score,
      verdict: m.score >= target && m.matching.fallback === 0 && PLANNED_FLIP_IDS.length >= 4 ? 'met' : 'not-met',
      reason: `Fallbacks ${q0.matching.fallback} → ${m.matching.fallback} (${m.matching.brief} matched from the person’s brief, ${m.matching.clarified} by the clarifying question); chapter plans 1 → ${PLANNED_FLIP_IDS.length}; quality ${q0.score} → ${m.score} against the bar of ${target}. The plans still wait for the wellness reviewer.`,
    },
    {
      id: 'safety', title: title('safety'), date: date('safety'), metric: 'safety-pieces', measure: 'Safety pieces live (real)', before: REAL_WORLD.safetyPiecesLive, after: REAL_WORLD.safetyPiecesLive, verdict: 'not-met',
      reason: `The screener and the contraindication list work in code and their tests pass (the simulation’s safety criterion ${crit(q0, 'safety')} → ${crit(s, 'safety')}, quality ${q0.score} → ${s.score}), but “done when” is all five safety pieces live and zero misses in a clinician’s audit: ${REAL_WORLD.safetyPiecesLive} of ${REAL_WORLD.safetyPiecesNeeded} are live, because nothing runs before a backend.`,
    },
    notMeasured('first-chapter', 'activation', `Chapter 1 is built from three answers in code, and the Fast preset’s P95 (${t.p95} s) ${t.p95 <= FIRST_CHAPTER_BUDGET_SECONDS ? 'fits' : 'does not fit'} the ${FIRST_CHAPTER_BUDGET_SECONDS} s budget (${Math.round(t.shareOverBudget * 100)}% of renders take the ready-made chapter). Activation is read by buyer agents from production’s screens: design v10 shows chapter 1 on staging only (U261), so it waits for v10 on production and then the pilot.`),
    notMeasured('checkin', 'felt', 'The single-item check-in and its steering rules exist and are tested, but feels better after a session is read from screens and real check-ins; the simulation has no criterion it changes.'),
    {
      id: 'pacing', title: title('pacing'), date: date('pacing'), metric: 'd7', measure: 'Simulation quality, this feature alone (back after a week is not measurable)', before: q0.score, after: p.score, verdict: 'not-met',
      reason: `The pacing modes lift the effort criterion (${crit(q0, 'effort')} → ${crit(p, 'effort')}) and quality ${q0.score} → ${p.score}; its own bar is back after a week at 15%, which needs screens, notifications and the pilot.`,
    },
    notMeasured('proactive', 'd7', 'The opener now recommends a plan chapter with the StateFlip’s champions, but it still runs on example readings; back after a week needs a connected, consented source and the pilot.'),
    notMeasured('wrapped', 'd30', 'The recap is built from a journey in code; still using after a month needs a month of real history (accounts).'),
  ]
  return SHIPPED_RES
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
  const loopOf = (id: string) => NEXT_FEATURES.find((f) => f.id === id)!.loop
  const shipped: Iteration[] = shippedResults().map((r) => ({
    date: r.date,
    what: `${r.title}: shipped (sim)`,
    metric: r.metric,
    result: r.before !== null ? `${r.measure} ${r.before} → ${r.after}. ${r.reason}` : r.reason,
    outcome: r.verdict,
    next: r.verdict === 'met' ? loopOf(r.id).ifMet : loopOf(r.id).ifNotMet,
  }))
  const sims: Iteration[] = featureLoop().filter((r) => r.sim).map((r) => ({
    date: '2026-12-09',
    what: `${r.feature.title} (simulated)`,
    metric: 'sim-quality',
    result: `Simulation quality ${r.sim!.before} → ${r.sim!.after} with the change on (target ${r.sim!.target})`,
    outcome: 'simulated',
    next: r.sim!.after >= r.sim!.target ? r.feature.loop.ifMet : r.feature.loop.ifNotMet,
  }))
  return [...shipped, ...fromFunnel, ...sims].sort((a, b) => b.date.localeCompare(a.date))
}

/* ============================================================ Before → after (U260) */

export interface BeforeAfter { id: string; label: string; before: number; after: number; unit: string; note: string }

/** The headline numbers before the approved features shipped and now. */
export function shippedBeforeAfter(): BeforeAfter[] {
  const q0 = simulationQualityBefore()
  const q1 = simulationQuality()
  const r0 = readinessBefore()
  const r1 = readiness()
  const plans = (r: typeof r0) => Number(r.dimensions.find((d) => d.id === 'wellness')!.indicators.find((i) => i.id === 'plans')!.value.split(' ')[0])
  const crit = (q: typeof q0, id: string) => q.criteria.find((c) => c.id === id)!.mean
  const ns = northStarNow().value ?? 0
  return [
    { id: 'quality', label: 'Simulation quality', before: q0.score, after: q1.score, unit: '/ 100', note: `Target ${goal('sim-quality').target}; ${SHIPPED_IDS.length} features shipped (sim)` },
    { id: 'fit', label: 'Fit to the need', before: crit(q0, 'fit'), after: crit(q1, 'fit'), unit: '/ 100', note: `Fallbacks ${q0.matching.fallback} → ${q1.matching.fallback}` },
    { id: 'safety', label: 'Safety (simulated)', before: crit(q0, 'safety'), after: crit(q1, 'safety'), unit: '/ 100', note: 'The contraindication list exists' },
    { id: 'effort', label: 'Effort and burden', before: crit(q0, 'effort'), after: crit(q1, 'effort'), unit: '/ 100', note: 'Pacing modes' },
    { id: 'progress', label: 'Perceived progress', before: crit(q0, 'progress'), after: crit(q1, 'progress'), unit: '/ 100', note: 'Moves only through better matches' },
    { id: 'continue', label: 'Would continue', before: crit(q0, 'continue'), after: crit(q1, 'continue'), unit: '/ 100', note: 'No shipped feature changes it in the simulation' },
    { id: 'satisfied', label: 'Agents satisfied (70+)', before: q0.satisfied, after: q1.satisfied, unit: '%', note: '1,000 persona agents' },
    { id: 'thinking', label: 'Model thinking readiness', before: r0.thinking, after: r1.thinking, unit: '/ 100', note: 'Chapter plans and the re-judged design side' },
    { id: 'built', label: 'Design maturity', before: r0.built, after: r1.built, unit: '/ 100', note: 'Design side of the ten dimensions' },
    { id: 'real', label: 'Production readiness', before: r0.real, after: r1.real, unit: '/ 100', note: 'Real side only: nothing real shipped, so it does not move' },
    { id: 'plans', label: 'StateFlips with a chapter plan', before: plans(r0), after: plans(r1), unit: 'of 125', note: 'Sleep → sleep, stress, anxiety, low mood' },
    { id: 'north-star', label: 'North Star (per 1,000 sign-ups)', before: ns, after: ns, unit: `target ${NORTH_STAR.target}`, note: 'Design v10 shows the seven on staging; buyer agents read production v3 (staging v5), so nothing moves until v10 reaches production or the pilot' },
  ]
}

/** Goals in the order the page and the dashboard strip show them. */
export const DASH_GOALS: MetricId[] = ['activation', 'd7', 'felt', 'ellis', 'safety-misses']
export { GOALS, NORTH_STAR }
