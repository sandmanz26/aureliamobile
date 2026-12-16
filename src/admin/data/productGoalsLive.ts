import { akpBackendReadiness } from './akp3/backendReadiness'
import { akpSummary } from './akps'
import { REAL_WORLD, readinessBefore, readinessOn } from './brainReadiness'
import { CURRENT_DESIGN, LIVE_DESIGN, report, scoreDesignLabel, type ScoreDesign } from './buyerSim'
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

const CUR = new Map<ScoreDesign, Record<MetricId, Current>>()

/**
 * Every goal's current value on a design (U262): design v10, the current
 * design, by default; `LIVE_DESIGN` (3) is production v3 = staging v5.
 * Funnel readings: buyer agent v3 × that design.
 */
export function currentValues(design: ScoreDesign = CURRENT_DESIGN): Record<MetricId, Current> {
  const hit = CUR.get(design)
  if (hit) return hit
  const f = Object.fromEntries(funnelMetrics(3, design, 1).map((m) => [m.id, m.agent]))
  const where = design >= 10 ? `design v${design} on staging` : 'production v3 (staging v5)'
  const agent = (id: string): Current => ({ value: f[id], kind: 'simulated', note: `Buyer agent run (agent v3 × ${where})` })
  const ps = buildParticipants(1)
  const week1 = ps.map((p) => p.sessionsByWeek[0] ?? 0).filter((n) => n > 0).sort((a, b) => a - b)
  const median = week1.length ? week1[Math.floor(week1.length / 2)] : null
  const x9 = v9Tallies()
  const ak = akpSummary()
  const r = readinessOn(design)
  const cur: Record<MetricId, Current> = {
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
    'sim-quality': { value: simulationQuality(undefined, design).score, kind: 'computed', note: 'Persona agents, simulated' },
    'akp-readiness': { value: akpBackendReadiness().score, kind: 'computed', note: 'Ten checks on the AKP 3.0 records' },
    'real-readiness': { value: r.real, kind: 'computed', note: 'Readiness model, real side' },
    'flip-coverage': { value: ak.flips ? ak.flipsCovered / ak.flips : 0, kind: 'computed', note: 'AKP catalogue' },
    'pro-activation': { value: null, kind: 'not measured', note: 'No employer seats exist yet' },
    'pro-mas': { value: null, kind: 'not measured', note: 'No employer seats exist yet' },
    'pro-pilot-paid': { value: null, kind: 'not measured', note: 'No pilot has run yet' },
    'pro-renewal': { value: null, kind: 'not measured', note: 'No HR sponsor asked yet' },
  }
  CUR.set(design, cur)
  return cur
}

export function statusOf(g: Goal, v: number | null): GoalStatus {
  if (v === null) return 'unmeasured'
  const meets = g.better === 'up' ? v >= g.target : v <= g.target
  if (meets) return 'met'
  const past = g.better === 'up' ? v < g.guardrail : v > g.guardrail
  return past ? 'alarm' : 'below'
}

export const goalStatus = (id: MetricId, design: ScoreDesign = CURRENT_DESIGN) => statusOf(goal(id), currentValues(design)[id].value)

/** The North Star now on a design (v10 by default): 1,000 × back after a week × feels better, both simulated. */
export function northStarNow(design: ScoreDesign = CURRENT_DESIGN): Current {
  const c = currentValues(design)
  return { value: Math.round(1000 * (c.d7.value ?? 0) * (c.felt.value ?? 0)), kind: 'simulated', note: `Buyer agent run on ${scoreDesignLabel(design).toLowerCase()}: 1,000 × back after a week × feels better` }
}

/** Share of the agent v3 panel who say yes to paying after a week, on a design. */
export const paysYesShare = (design: ScoreDesign = CURRENT_DESIGN) => {
  const r = report(3, design)
  return r.paysYes / r.walks.length
}

export interface DesignRow { id: MetricId | 'north-star' | 'pays'; label: string; live: number; current: number; /** Design v15 (guided journeys), simulated beside the current design. */ v15: number; unit: 'share' | 'count' | 'score'; target: number | null }

/** Every buyer-agent number side by side (U262): live on production (v5) and the current design (v10). */
export function designComparison(): DesignRow[] {
  const v5 = currentValues(LIVE_DESIGN)
  const v10 = currentValues(CURRENT_DESIGN)
  const v15 = currentValues(15)
  const ids: MetricId[] = ['activation', 'completion', 'd7', 'd30', 'felt', 'ellis', 'plus', 'cap', 'sim-quality']
  return [
    { id: 'north-star', label: NORTH_STAR.label, live: northStarNow(LIVE_DESIGN).value ?? 0, current: northStarNow(CURRENT_DESIGN).value ?? 0, v15: northStarNow(15).value ?? 0, unit: 'count', target: NORTH_STAR.target },
    ...ids.map((id) => ({ id, label: goal(id).label, live: v5[id].value ?? 0, current: v10[id].value ?? 0, v15: v15[id].value ?? 0, unit: (goal(id).unit === 'share' ? 'share' : 'score') as DesignRow['unit'], target: goal(id).target })),
    { id: 'pays', label: 'Says yes to paying after a week', live: paysYesShare(LIVE_DESIGN), current: paysYesShare(CURRENT_DESIGN), v15: paysYesShare(15), unit: 'share', target: null },
  ]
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
  /** What was measured, live on production (v5) → the current design (v10); null when the simulation cannot measure it. */
  measure: string
  before: number | null
  after: number | null
  verdict: 'met' | 'not-met'
  /** Why, in one or two sentences. */
  reason: string
}

let SHIPPED_RES: ShippedResult[] | null = null

const pc = (v: number | null) => (v === null ? '—' : `${Math.round(v * 1000) / 10}%`)

/**
 * Every shipped feature against its own "done when", judged on the current
 * design (U262: design v10, where the features are on screen; U260 judged the
 * modules alone). Before → after is live on production (v5) → v10. Met only
 * when the number it claimed reaches its bar in what can be computed today;
 * a bar that names the pilot or a real person stays Not met. Nothing typed in.
 */
export function shippedResults(): ShippedResult[] {
  if (SHIPPED_RES) return SHIPPED_RES
  const q5 = simulationQuality(undefined, LIVE_DESIGN)
  const q10 = simulationQuality(undefined, CURRENT_DESIGN)
  const target = goal('sim-quality').target
  const t = firstChapterTiming()
  const v5 = currentValues(LIVE_DESIGN)
  const v10 = currentValues(CURRENT_DESIGN)
  const title = (id: string) => NEXT_FEATURES.find((f) => f.id === id)!.title
  const date = (id: string) => SHIPPED.find((x) => x.id === id)!.date
  const crit = (q: typeof q5, id: string) => q.criteria.find((c) => c.id === id)!.mean
  const share = (id: ApprovedFeatureId, metric: MetricId, bar: number, extra: string, pilot: boolean): ShippedResult => {
    const before = v5[metric].value
    const after = v10[metric].value
    const reached = after !== null && after >= bar
    return {
      id, title: title(id), date: date(id), metric, measure: `${goal(metric).label} (simulated, v5 → v10)`, before, after,
      verdict: reached && !pilot ? 'met' : 'not-met',
      reason: `${goal(metric).label} ${pc(before)} on production (v5) → ${pc(after)} on design v10, against the bar of ${pc(bar)}${reached ? (pilot ? ', reached in the simulation but the bar is set for the pilot' : '') : ''}. ${extra}`,
    }
  }
  const d7Delta = (v10.d7.value ?? 0) - (v5.d7.value ?? 0)
  SHIPPED_RES = [
    {
      id: 'match', title: title('match'), date: date('match'), metric: 'sim-quality', measure: 'Simulation quality (v5 → v10)', before: q5.score, after: q10.score,
      verdict: q10.score >= target && q10.matching.fallback === 0 && PLANNED_FLIP_IDS.length >= 4 ? 'met' : 'not-met',
      reason: `On design v10 fallbacks are ${q10.matching.fallback} (${q10.matching.brief} matched from the person’s brief, ${q10.matching.clarified} by the clarifying question), chapter plans exist for ${PLANNED_FLIP_IDS.length} StateFlips and Create shows the plan in plain words; quality ${q5.score} → ${q10.score} against the bar of ${target}. The plans still wait for the wellness reviewer.`,
    },
    {
      id: 'safety', title: title('safety'), date: date('safety'), metric: 'safety-pieces', measure: 'Safety pieces live (real)', before: REAL_WORLD.safetyPiecesLive, after: REAL_WORLD.safetyPiecesLive, verdict: 'not-met',
      reason: `Design v10 shows the route to care, Get help now and the session safety notes (the simulation’s safety criterion ${crit(q5, 'safety')} → ${crit(q10, 'safety')}), but “done when” is all five safety pieces live and zero misses in a clinician’s audit: ${REAL_WORLD.safetyPiecesLive} of ${REAL_WORLD.safetyPiecesNeeded} are live, because nothing runs before a backend, and the helplines and rules are not reviewed.`,
    },
    share('first-chapter', 'activation', goal('activation').target, `v10 does not move it: Quick Start already plays before an account on v5. The three questions are built (completion ${pc(v5.completion.value)} → ${pc(v10.completion.value)}: nobody leaves for too many questions), but the wait is a draw from the Fast preset’s timing (P95 ${t.p95} s against ${FIRST_CHAPTER_BUDGET_SECONDS} s) and nothing is generated, so it counts at half weight; “done when” is set for the pilot.`, true),
    share('checkin', 'felt', 0.6, 'The player shows the replan sentence after every check-in (built); the ISI half of the bar needs the pilot.', true),
    share('pacing', 'd7', 0.15, 'The short track and one calendar reminder are built; three chapters a week needs real people.', false),
    {
      id: 'proactive', title: title('proactive'), date: date('proactive'), metric: 'd7', measure: 'Back after a week (simulated, v5 → v10)', before: v5.d7.value, after: v10.d7.value, verdict: 'not-met',
      reason: `Back after a week ${pc(v5.d7.value)} → ${pc(v10.d7.value)} (${(d7Delta * 100).toFixed(1)} points, every v10 feature together). The opener’s own share is small: it runs on example readings, so it counts at half weight, and its bar is a rise against people without a connected source, which needs a real source and the pilot.`,
    },
    share('wrapped', 'd30', 0.05, 'The recap is on Progress, but it shows an example month until there are three own check-ins, so it counts at half weight; NPS is not measured.', false),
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
    result: r.reason,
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
  const ba = shippedBeforeAfter()
  const at = (id: string) => ba.find((x) => x.id === id)!
  const ns = at('north-star')
  const scored: Iteration[] = [
    {
      date: '2026-12-11',
      what: 'Scores computed on design v10 (the current design) instead of production v3 (staging v5)',
      metric: 'd7',
      result: `North Star ${ns.before} → ${ns.after} (target ${NORTH_STAR.target}); back after a week ${at('d7').before}% → ${at('d7').after}%; feels better ${at('felt').before}% → ${at('felt').after}%; simulation quality ${at('quality').before} → ${at('quality').after}. Mock screens count at half weight.`,
      outcome: 'simulated',
      next: 'Take v10 to production on request and run the pilot: these are synthetic buyers walking staging screens.',
    },
  ]
  return [...scored, ...shipped, ...fromFunnel, ...sims].sort((a, b) => b.date.localeCompare(a.date))
}

/* ============================================================ Before → after (U260) */

export interface BeforeAfter { id: string; label: string; before: number; after: number; unit: string; note: string }

/**
 * The headline numbers live on production (v5) → on the current design (v10),
 * U262. Simulation quality and readiness on v5 count the modules alone (U260's
 * "after"); v10 adds what its screens do. Production readiness reads only real
 * things, so it does not move.
 */
export function shippedBeforeAfter(): BeforeAfter[] {
  const q0 = simulationQuality(undefined, LIVE_DESIGN)
  const q1 = simulationQuality(undefined, CURRENT_DESIGN)
  const r0 = readinessOn(LIVE_DESIGN)
  const r1 = readinessOn(CURRENT_DESIGN)
  const crit = (q: typeof q0, id: string) => q.criteria.find((c) => c.id === id)!.mean
  const v5 = currentValues(LIVE_DESIGN)
  const v10 = currentValues(CURRENT_DESIGN)
  const p = (v: number | null) => Math.round((v ?? 0) * 1000) / 10
  const funnel = (id: MetricId, note: string): BeforeAfter => ({ id, label: goal(id).label, before: p(v5[id].value), after: p(v10[id].value), unit: `% · target ${Math.round(goal(id).target * 1000) / 10}%`, note })
  return [
    { id: 'north-star', label: 'North Star (per 1,000 sign-ups)', before: northStarNow(LIVE_DESIGN).value ?? 0, after: northStarNow(CURRENT_DESIGN).value ?? 0, unit: `target ${NORTH_STAR.target}`, note: 'Buyer agents (agent v3) on each design: 1,000 × back after a week × feels better' },
    funnel('activation', 'Quick Start already plays before an account on v5'),
    funnel('completion', 'Three questions instead of six; short track'),
    funnel('d7', 'Plan, steering check-in, one reminder, Next for you; proactive chat at half weight'),
    funnel('d30', 'The monthly recap at half weight (example month)'),
    funnel('felt', 'The steering check-in; safety notes at half weight'),
    funnel('ellis', 'Follows back after a week and feels better'),
    funnel('plus', 'No price or Upgrade change in v10'),
    funnel('cap', 'More people finish their first session'),
    { id: 'pays', label: 'Says yes to paying after a week', before: p(paysYesShare(LIVE_DESIGN)), after: p(paysYesShare(CURRENT_DESIGN)), unit: '%', note: 'Agent v3 panel, asked directly' },
    { id: 'quality', label: 'Simulation quality', before: q0.score, after: q1.score, unit: '/ 100', note: `Target ${goal('sim-quality').target}; v10’s screens on top of the ${SHIPPED_IDS.length} modules` },
    { id: 'fit', label: 'Fit to the need', before: crit(q0, 'fit'), after: crit(q1, 'fit'), unit: '/ 100', note: `Fallbacks ${q0.matching.fallback} → ${q1.matching.fallback}` },
    { id: 'safety', label: 'Safety (simulated)', before: crit(q0, 'safety'), after: crit(q1, 'safety'), unit: '/ 100', note: 'Get help now on screen' },
    { id: 'effort', label: 'Effort and burden', before: crit(q0, 'effort'), after: crit(q1, 'effort'), unit: '/ 100', note: 'Three questions to chapter 1, at half weight' },
    { id: 'progress', label: 'Perceived progress', before: crit(q0, 'progress'), after: crit(q1, 'progress'), unit: '/ 100', note: 'Steering check-in; the recap at half weight' },
    { id: 'continue', label: 'Would continue', before: crit(q0, 'continue'), after: crit(q1, 'continue'), unit: '/ 100', note: 'One reminder; proactive chat at half weight' },
    { id: 'satisfied', label: 'Agents satisfied (70+)', before: q0.satisfied, after: q1.satisfied, unit: '%', note: '1,000 persona agents' },
    { id: 'thinking', label: 'Model thinking readiness', before: r0.thinking, after: r1.thinking, unit: '/ 100', note: 'Design judgements re-made for what v10 shows' },
    { id: 'built', label: 'Design maturity', before: r0.built, after: r1.built, unit: '/ 100', note: 'Design side of the ten dimensions' },
    { id: 'real', label: 'Production readiness', before: r0.real, after: r1.real, unit: '/ 100', note: 'Real side only: v10 is a staging design, so it does not move' },
  ]
}

/** U260's before → after: nothing shipped → the modules shipped, on production's design (v5). Kept for the record. */
export function modulesBeforeAfter(): { quality: [number, number]; thinking: [number, number]; built: [number, number]; real: [number, number]; plans: [number, number] } {
  const q0 = simulationQualityBefore()
  const q1 = simulationQuality(undefined, LIVE_DESIGN)
  const r0 = readinessBefore()
  const r1 = readinessOn(LIVE_DESIGN)
  const plans = (r: typeof r0) => Number(r.dimensions.find((d) => d.id === 'wellness')!.indicators.find((i) => i.id === 'plans')!.value.split(' ')[0])
  return { quality: [q0.score, q1.score], thinking: [r0.thinking, r1.thinking], built: [r0.built, r1.built], real: [r0.real, r1.real], plans: [plans(r0), plans(r1)] }
}

/** Goals in the order the page and the dashboard strip show them. */
export const DASH_GOALS: MetricId[] = ['activation', 'd7', 'felt', 'ellis', 'safety-misses']
export { GOALS, NORTH_STAR }
