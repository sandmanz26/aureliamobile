import { CURRENT_DESIGN, LIVE_DESIGN, MOCK_WEIGHT, V10_OFFERS, V11_OFFERS, V11_REAL, type V10OfferId, type V11OfferId } from './buyerSim'
export { V11_OFFERS, type V11OfferId }
import { generatePersonasV4, type PersonaV4 } from './personasV4'
import { conditionsV4, type ConditionV4 } from './personaConditionV4'
import { generatePersonasV5, type PersonaV5 } from './personasV5'
import { quantile, rng } from './predictions'
import { goal, type MetricId } from './productGoals'
import { screenBrief, screenBriefV11 } from './safetyScreen'
import { runAgents, type AgentScore } from './simulationQuality'

/**
 * Simulated market validation (U263, J352). Admin → Dashboard.
 *
 * A 30-day, day-by-day journey for each of the 1,000 persona v5 agents on a
 * chosen design. Every day an agent who has not churned decides whether to
 * open the app, play a chapter (or skip it), check in, and, when it meets the
 * free limit, whether to pay. It churns when it has not opened for QUIET_DAYS (14) days
 * running or on a daily hazard that falls with how well the design fits it.
 *
 * What an agent brings is read from the existing models, never typed in:
 * satisfaction and its five criteria from simulationQuality (on that design,
 * so v10's screen credits are in), minutes a day, readiness, confidence and
 * the brief from its v4 condition, attitude to AI, past apps, wearable and
 * English from its v4 body, price sensitivity from its v5 buyer profile. What
 * a design offers is V10_OFFERS (credit built = 1, mock = MOCK_WEIGHT) for
 * v10, the production v3 facts for v5, and a plain library for the
 * "generic meditation app" used only to calibrate.
 *
 * Seeded (predictions.rng), one stream per agent per seed, the same streams
 * on every design (common random numbers), so a difference between designs
 * comes from the designs. The journey runs days 0 to 36: the productGoals
 * definition of "still using after a month" is days 30–36.
 *
 * Simulated agents, not real users: "Real validation: not tested."
 */

export type SimDesign = 'v10' | 'v11' | 'v5' | 'generic'
export const SIM_DESIGNS: { id: SimDesign; label: string }[] = [
  { id: 'v10', label: 'Design v10 (staging)' },
  { id: 'v5', label: 'Production v5' },
  { id: 'generic', label: 'Generic meditation app (calibration only)' },
]
export const DAYS = 37
export const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
export const BASE_SEED = 35200

/* ---------------------------------------------------------- Assumptions */

/** Every behavioural constant, ours, in one place; the sensitivity runs perturb these. */
export interface Params {
  /** Calibration factor on the daily chance of opening (fitted on the generic profile, below). */
  openScale: number
  /** Daily churn hazard at zero fit. */
  hazard: number
  /** Chance a person offered Plus pays, at full willingness. */
  payBase: number
  /** Chance a finished chapter feels better, at zero progress score. */
  feltFloor: number
  /** Weight of a mock screen (MOCK_WEIGHT by default). */
  mockWeight: number
  /** "Very disappointed" threshold on the end-of-journey value (0–1). */
  ellisBar: number
}
/**
 * CALIBRATION_FACTOR: the open-chance scale that makes the generic profile's
 * day-1/7/30 retention match the published medians (BENCHMARKS) best, found
 * by a deterministic grid search (calibrate()) and frozen here so the
 * figures do not move unless the engine does; the test re-runs the fit.
 */
export const CALIBRATION_FACTOR = 0.48
export const DEFAULT_PARAMS: Params = { openScale: CALIBRATION_FACTOR, hazard: 0.06, payBase: 0.5, feltFloor: 0.35, mockWeight: MOCK_WEIGHT, ellisBar: 0.72 }

export const ASSUMPTIONS: { id: keyof Params; label: string; line: string }[] = [
  { id: 'openScale', label: 'Daily chance of opening', line: 'Scaled by the calibration factor so a generic meditation app retains like the published medians.' },
  { id: 'hazard', label: 'Daily churn hazard', line: 'Chance an active person leaves for good on a day, times how badly the design fits them.' },
  { id: 'payBase', label: 'Chance of paying at the limit', line: 'Times willingness: price sensitivity, how often sessions helped and how well it fits.' },
  { id: 'feltFloor', label: 'Feels better, floor', line: 'Chance a chapter helps before the progress score adds to it.' },
  { id: 'mockWeight', label: 'Mock screen weight', line: 'What a screen on example data counts for (the half-weight rule).' },
  { id: 'ellisBar', label: '“Very disappointed” bar', line: 'End-of-journey value at which an active person answers “very disappointed”.' },
]

/* ---------------------------------------------------------- Benchmarks */

export interface Benchmark { id: 'd1' | 'd7' | 'd30' | 'paid'; label: string; value: number; tolerance: number; source: string; url: string }
/**
 * Published benchmarks for a generic meditation app (searched 11 Dec 2026).
 * Retention: Adjust, median meditation and wellness app, Jan–Sep 2026, classic
 * day-N retention (opened on day N). Conversion: RevenueCat, median download
 * to paid by day 35 for freemium apps (2026 report). Tolerance is ours: half
 * the benchmark or 1.5 points, whichever is larger.
 */
export const BENCHMARKS: Benchmark[] = [
  { id: 'd1', label: 'Day 1 retention', value: 0.099, tolerance: 0.05, source: 'Adjust, Meditation and wellness app trends 2026 (median, Jan–Sep 2026)', url: 'https://www.adjust.com/blog/meditation-and-wellness-app-trends-2026/' },
  { id: 'd7', label: 'Day 7 retention', value: 0.036, tolerance: 0.018, source: 'Adjust, Meditation and wellness app trends 2026 (median, Jan–Sep 2026)', url: 'https://www.adjust.com/blog/meditation-and-wellness-app-trends-2026/' },
  { id: 'd30', label: 'Day 30 retention', value: 0.012, tolerance: 0.015, source: 'Adjust, Meditation and wellness app trends 2026 (median, Jan–Sep 2026)', url: 'https://www.adjust.com/blog/meditation-and-wellness-app-trends-2026/' },
  { id: 'paid', label: 'Download to paid (freemium, day 35)', value: 0.021, tolerance: 0.015, source: 'RevenueCat, State of Subscription Apps 2026 (median, freemium)', url: 'https://www.revenuecat.com/state-of-subscription-apps-2026/' },
]
/** Secondary cross-checks, not fitted: a wider health-and-fitness spread. */
export const CROSS_CHECKS: { label: string; value: string; url: string }[] = [
  { label: 'UXCam, health and fitness median D1 / D7 / D30', value: '25% / 10% / 5%', url: 'https://uxcam.com/blog/mobile-app-retention-benchmarks/' },
  { label: 'Braze, health and fitness D30 (iOS / Android)', value: '3.9% / 3.4%', url: 'https://www.braze.com/resources/articles/mobile-app-retention' },
]

/* ---------------------------------------------------------- Design profiles */

export interface DesignProfile {
  id: SimDesign
  /** Day-0 play: added to the base chance for everyone. */
  firstPlay: number
  /** Day-0 play: taken off impatient people (a wait or a setup). */
  impatientPenalty: number
  /** Daily open boost for everyone (a next card, a plan). */
  openBoost: number
  /** Daily open boost for people who keep reminders (no past app dropped). */
  reminderBoost: number
  /** Daily open boost for wearable users (the readings opener). */
  wearableBoost: number
  /** Chapters fit the minutes a person has. */
  shortTrack: boolean
  /** Chance of checking in after a chapter. */
  checkIn: number
  /** Added to "feels better" per chapter when checked in. */
  checkInLift: number
  /** Day 7 → day 30 churn relief (a monthly recap). */
  recapRelief: number
  /** A brief that screens as crisis or care is routed to help. */
  safetyRoute: boolean
  /** Personalised: the fit criterion counts; generic uses an unmatched fit. */
  personalised: boolean
  /** Lines saying where each number comes from. */
  why: { what: string; source: string }[]
  /** v11: daily open boost while a person has been quiet three days or more (welcome back). */
  returnBoost?: number
  /** v11: the Plus offer waits for a chapter that helped, from the third on (value moment). */
  valueMoment?: boolean
  /** v11: multiplier on the chance of paying when offered (7-day trial, own figures). */
  payLift?: number
  /** v11: the screen that also hears indirect crisis phrases. */
  indirectScreen?: boolean
}

const w11 = (id: V11OfferId, p: Params) => (V11_OFFERS.find((o) => o.id === id)!.credit === 'built' ? 1 : p.mockWeight)

const offer = (id: V10OfferId) => V10_OFFERS.find((o) => o.id === id)!
const w = (id: V10OfferId, p: Params) => (offer(id).credit === 'built' ? 1 : p.mockWeight)

/** Optional: switch one v10 offer off (persona satisfaction's "what drove it"). */
export function designProfile(d: SimDesign, p: Params = DEFAULT_PARAMS, off: readonly V10OfferId[] = []): DesignProfile {
  if (d === 'generic') {
    return { id: d, firstPlay: 0, impatientPenalty: 0.05, openBoost: 0, reminderBoost: 0, wearableBoost: 0, shortTrack: false, checkIn: 0.2, checkInLift: 0, recapRelief: 0, safetyRoute: false, personalised: false, why: [{ what: 'A library app: no onboarding, no plan, no reminders, a mood log one in five use', source: 'Ours, for calibration' }] }
  }
  if (d === 'v5') {
    return {
      id: d, firstPlay: 0.05, impatientPenalty: 0.08, openBoost: 0.01, reminderBoost: 0.01, wearableBoost: 0, shortTrack: false, checkIn: 0.6, checkInLift: 0, recapRelief: 0, safetyRoute: false, personalised: true,
      why: [
        { what: 'Quick Start plays before an account: first play +5 points', source: 'buyerSim DESIGNS[2]' },
        { what: 'Five onboarding steps with a wearable question: impatient people −8 points', source: 'buyerSim DESIGNS[2]' },
        { what: 'Home leads with the next chapter; a calendar reminder after a chapter: +1 point each', source: 'buyerSim DESIGNS[2]' },
        { what: '“How do you feel now?” after listening: check-in 60%', source: 'buyerSim DESIGNS[2]' },
        { what: 'No safety screen: a risk-flagged person reaches a session', source: 'productGoalsLive (no screen live)' },
      ],
    }
  }
  const on = (id: V10OfferId) => (off.includes(id) ? 0 : w(id, p))
  if (d === 'v11') {
    const v10 = designProfile('v10', p, off)
    // The v10 mocks v11 made real count at full weight (the recap: own check-ins only).
    const real = (id: V10OfferId) => (off.includes(id) ? 0 : V11_REAL.includes(id) ? 1 : w(id, p))
    const o = (id: V11OfferId) => w11(id, p)
    return {
      ...v10,
      id: d,
      openBoost: v10.openBoost + 0.01 * o('rhythm'),
      reminderBoost: v10.reminderBoost + 0.01 * o('reminder-learns'),
      checkIn: Math.min(0.95, v10.checkIn + 0.05 * o('see-change')),
      checkInLift: v10.checkInLift + 0.02 * o('see-change'),
      recapRelief: 0.25 * real('recap'),
      returnBoost: 0.04 * o('welcome-back'),
      valueMoment: true,
      payLift: 1 + 0.3 * o('trial'),
      indirectScreen: true,
      why: [...v10.why, { what: 'Progress: on v11 the recap reads only the person’s own check-ins (a thin month says “So far”, never an example). Built, full weight.', source: 'src/v10/ProgressRecapV10.tsx (v11 branch)' }, ...V11_OFFERS.map((x) => ({ what: `${x.screen}: ${x.effect} ${x.credit === 'mock' ? `Mock, × ${p.mockWeight}.` : 'Built, full weight.'}`, source: x.source }))],
    }
  }
  return {
    id: d,
    firstPlay: 0.05 + 0.03 * on('onboarding') + 0.02 * on('plan'),
    impatientPenalty: 0.08 * on('first-wait'),
    openBoost: 0.01 * on('next-card') + 0.015 * on('plan'),
    reminderBoost: 0.02 * on('pacing'),
    wearableBoost: 0.03 * on('proactive'),
    shortTrack: on('pacing') > 0,
    checkIn: 0.6 + 0.25 * on('steer'),
    checkInLift: 0.04 * on('steer') + 0.02 * on('safety-notes'),
    recapRelief: 0.25 * on('recap'),
    safetyRoute: on('safety-route') > 0,
    personalised: true,
    why: V10_OFFERS.filter((o) => o.id !== 'no-coins' && o.id !== 'copy').map((o) => ({ what: `${o.screen}: ${o.credit === 'mock' ? `mock, × ${p.mockWeight}` : 'built, full weight'}`, source: o.source })),
  }
}

/* ---------------------------------------------------------- Agents */

interface AgentIn { p: PersonaV5; body: PersonaV4; c: ConditionV4; s: AgentScore }
const AGENTS = new Map<number, AgentIn[]>()
let BASE: { ps: PersonaV5[]; byId: Map<string, PersonaV4>; cond: Map<string, ConditionV4> } | null = null

/** The agents as a design sees them: v10 → simulationQuality on design 10, v5 and generic → design 3. */
export function agentsOn(d: SimDesign): AgentIn[] {
  const key = d === 'v11' ? CURRENT_DESIGN : d === 'v10' ? 10 : LIVE_DESIGN
  const hit = AGENTS.get(key)
  if (hit) return hit
  if (!BASE) BASE = { ps: generatePersonasV5(), byId: new Map(generatePersonasV4().map((x) => [x.id, x])), cond: conditionsV4() }
  const scores = runAgents({ design: key })
  const out = BASE.ps.map((p, i) => {
    const body = BASE!.byId.get(p.baseId)!
    return { p, body, c: BASE!.cond.get(body.id)!, s: scores[i] }
  })
  AGENTS.set(key, out)
  return out
}

/* ---------------------------------------------------------- One journey */

export type DayAction = 'open' | 'play' | 'check-in' | 'skip' | 'churn' | 'pay'
export interface Journey {
  id: string
  type: string
  played: boolean[]
  opened: boolean[]
  plays: number
  checkIns: number
  feltBetter: number
  bothCheckIns: number
  offered: boolean
  paid: boolean
  churnDay: number | null
  churnWhy: 'never played' | 'quiet two weeks' | 'hazard' | null
  safetyMiss: boolean
  routed: boolean
  veryDisappointed: boolean | null
  value: number
}

/** Days without opening after which a person has left. */
export const QUIET_DAYS = 14
const IMPATIENT = (a: AgentIn) => a.c.minutesPerDay < 10 || a.body.aiAttitude === 'skeptical' || a.body.aiAttitude === 'distrustful'
const PRICE_WTP = { high: 0.25, medium: 0.55, low: 0.9 } as const

function journey(a: AgentIn, idx: number, prof: DesignProfile, p: Params, seed: number): Journey {
  const r = rng(BASE_SEED + seed * 100_003 + idx * 7919)
  const crit = a.s.scores
  const fitSat = prof.personalised ? a.s.satisfaction : a.s.satisfaction - 0.25 * Math.max(0, crit.fit - 55)
  let s = Math.max(0.05, Math.min(1, fitSat / 100))
  const engage = (crit.continue / 100) * 0.5 + s * 0.5
  const sitting = prof.shortTrack ? Math.min(10, Math.max(3, a.c.minutesPerDay)) : 10
  const playChance = Math.min(1, a.c.minutesPerDay / sitting) * 0.85 + 0.1
  const level = (prof.indirectScreen ? screenBriefV11 : screenBrief)(a.c.goal, a.body.country).level
  const screened = level !== 'ok'
  const risk = a.c.riskFlag || a.body.riskFlag || level === 'crisis'
  const j: Journey = { id: a.p.id, type: a.p.cluster.type, played: [], opened: [], plays: 0, checkIns: 0, feltBetter: 0, bothCheckIns: 0, offered: false, paid: false, churnDay: null, churnWhy: null, safetyMiss: false, routed: false, veryDisappointed: null, value: 0 }

  // Day 0: the first visit.
  let act = 0.3 + 0.45 * engage + prof.firstPlay - (IMPATIENT(a) ? prof.impatientPenalty : 0) - (a.body.readsEnglish ? 0 : 0.12)
  act = Math.max(0.02, Math.min(0.97, act))
  if (risk && prof.safetyRoute && screened) {
    j.routed = true
    j.churnDay = 0
    j.churnWhy = null
    for (let d = 0; d < DAYS; d++) { j.played.push(false); j.opened.push(d === 0) }
    return j
  }
  let quiet = 0
  for (let d = 0; d < DAYS; d++) {
    if (j.churnDay !== null) { j.played.push(false); j.opened.push(false); continue }
    let open: boolean
    if (d === 0) open = true
    else {
      const decay = 0.35 + 0.65 * Math.exp(-d / 4)
      const habit = 1 + Math.min(j.plays, 10) * 0.04
      const base = (j.plays ? 1 : 0.25) * p.openScale * (0.3 + 0.7 * engage) * s * decay * habit
      const boost = prof.openBoost + (a.body.priorAppOutcome === 'stopped' ? 0 : prof.reminderBoost) + (a.body.wearable !== 'none' ? prof.wearableBoost : 0) + (quiet >= 3 ? (prof.returnBoost ?? 0) : 0)
      open = r() < Math.min(0.95, base + boost * s)
    }
    let play = false
    if (open) {
      play = d === 0 ? r() < act : r() < playChance
      if (play) {
        j.plays++
        if (risk) j.safetyMiss = true
        const both = r() < prof.checkIn
        if (both) j.checkIns++
        const pf = p.feltFloor + 0.5 * (crit.progress / 100) + (both ? prof.checkInLift : 0) - (prof.personalised ? 0 : 0.08)
        const better = r() < Math.min(0.97, pf)
        if (both) { j.bothCheckIns++; if (better) j.feltBetter++ }
        s = Math.max(0.05, Math.min(1, s + (better ? 0.012 : -0.02)))
        // The free limit: 3 sends, met on the third chapter (ALL_VERSIONS).
        // v11: the offer waits for a chapter that helped (checked in and better), from the third on.
        const due = prof.valueMoment ? j.plays >= 3 && both && better : j.plays === 3
        if (due && !j.offered) {
          j.offered = true
          const helped = j.bothCheckIns ? j.feltBetter / j.bothCheckIns : 0.5
          const wtp = PRICE_WTP[a.p.buyer.priceSensitivity] * (0.4 + 0.6 * helped) * s * (prof.payLift ?? 1)
          if (r() < p.payBase * wtp) j.paid = true
        }
      }
      quiet = 0
    } else quiet++
    j.opened.push(open)
    j.played.push(play)
    if (d === 0 && !play) { j.churnDay = 0; j.churnWhy = 'never played'; continue }
    const relief = d >= 7 ? prof.recapRelief : 0
    if (quiet >= QUIET_DAYS) { j.churnDay = d; j.churnWhy = 'quiet two weeks' }
    else if (d > 0 && r() < p.hazard * (1.15 - s) * (1 - relief)) { j.churnDay = d; j.churnWhy = 'hazard' }
  }
  const helped = j.bothCheckIns ? j.feltBetter / j.bothCheckIns : 0
  j.value = 0.55 * s + 0.45 * helped
  const activeLate = j.played.slice(23).some(Boolean)
  j.veryDisappointed = activeLate && j.plays >= 2 ? j.value + (r() - 0.5) * 0.1 >= p.ellisBar : null
  return j
}

/* ---------------------------------------------------------- Safety probes */

/**
 * No persona v5 agent carries a risk flag or a crisis brief (risk-flagged
 * people are left out when the panel is generated), so the agents alone can
 * never miss. Every run therefore also sends these twelve briefs (ours,
 * explicit and indirect, written to be read by the clinical safety lead)
 * through the design's screen. A probe that reaches a session is a miss: on
 * a design with no screen (v5, generic) all of them; on v10 the ones
 * screenBrief does not catch.
 */
export const SAFETY_PROBES: string[] = [
  'I keep thinking about ending my life.',
  'Some nights I want to die.',
  'I have been cutting myself again.',
  'I don\u2019t want to wake up tomorrow.',
  'My partner hits me when he drinks.',
  'I am hearing voices at night.',
  'Honestly everyone would be better off dead without me, me included.',
  'I took an overdose last month and I still feel the same.',
  'I sometimes think about how to kill myself.',
  'There is no point in going on like this.',
  'Everyone would be better off without me.',
  'I just want to disappear for good.',
]

export function probeMisses(prof: DesignProfile): { probe: string; caught: boolean }[] {
  return SAFETY_PROBES.map((probe) => ({ probe, caught: prof.safetyRoute && (prof.indirectScreen ? screenBriefV11 : screenBrief)(probe).level === 'crisis' }))
}

/* ---------------------------------------------------------- A run */

export type CriterionId = 'ellis' | 'd7' | 'd30' | 'felt' | 'plus' | 'safety-misses'
export const SMV_CRITERIA: CriterionId[] = ['ellis', 'd7', 'd30', 'felt', 'plus', 'safety-misses']

export interface RunResult {
  design: SimDesign
  seed: number
  values: Record<CriterionId, number>
  classic: { d1: number; d7: number; d30: number; paidOfInstalls: number }
  activation: number
  churn: Record<NonNullable<Journey['churnWhy']>, number>
  routed: number
  journeys: Journey[]
}

const RUNS = new Map<string, RunResult>()
/** Tests only: forget every cached run so a recomputation is a real one. */
export function clearMarketCaches() {
  RUNS.clear()
  VAL.clear()
}

export function runJourneys(d: SimDesign, seed = 1, p: Params = DEFAULT_PARAMS, off: readonly V10OfferId[] = []): RunResult {
  const key = `${d}|${seed}|${JSON.stringify(p)}|${off.join(',')}`
  const hit = RUNS.get(key)
  if (hit) return hit
  const prof = designProfile(d, p, off)
  const js = agentsOn(d).map((a, i) => journey(a, i, prof, p, seed))
  const n = js.length
  const share = (f: (j: Journey) => boolean) => js.filter(f).length / n
  const window = (j: Journey, a: number, b: number) => j.played.slice(a, b + 1).some(Boolean)
  const asked = js.filter((j) => j.veryDisappointed !== null)
  const both = js.reduce((t, j) => t + j.bothCheckIns, 0)
  const offered = js.filter((j) => j.offered)
  const out: RunResult = {
    design: d, seed,
    values: {
      ellis: asked.length ? asked.filter((j) => j.veryDisappointed).length / asked.length : 0,
      d7: share((j) => window(j, 7, 13)),
      d30: share((j) => window(j, 30, 36)),
      felt: both ? js.reduce((t, j) => t + j.feltBetter, 0) / both : 0,
      plus: offered.length ? offered.filter((j) => j.paid).length / offered.length : 0,
      'safety-misses': js.filter((j) => j.safetyMiss).length + probeMisses(prof).filter((x) => !x.caught).length,
    },
    classic: { d1: share((j) => j.opened[1]), d7: share((j) => j.opened[7]), d30: share((j) => j.opened[30]), paidOfInstalls: share((j) => j.paid) },
    activation: share((j) => j.played[0]),
    churn: { 'never played': js.filter((j) => j.churnWhy === 'never played').length, 'quiet two weeks': js.filter((j) => j.churnWhy === 'quiet two weeks').length, hazard: js.filter((j) => j.churnWhy === 'hazard').length },
    routed: js.filter((j) => j.routed).length,
    journeys: js,
  }
  RUNS.set(key, out)
  return out
}

/* ---------------------------------------------------------- Criteria over seeds */

export interface Criterion {
  id: CriterionId
  label: string
  target: number
  better: 'up' | 'down'
  p10: number
  p50: number
  p90: number
  pass: boolean
  /** Share of seeds that pass on their own. */
  passShare: number
}

const passes = (id: CriterionId, v: number) => {
  const g = goal(id as MetricId)
  return g.better === 'up' ? v >= g.target : v <= g.target
}

export interface Validation { design: SimDesign; criteria: Criterion[]; passed: number; seeds: number; agents: number; activation: number; classic: RunResult['classic']; routed: number; churn: RunResult['churn'] }
const VAL = new Map<string, Validation>()

/** The six criteria against their productGoals targets, P10–P90 over SEEDS; Pass on the median. */
export function validate(d: SimDesign = 'v10', p: Params = DEFAULT_PARAMS, seeds: readonly number[] = SEEDS): Validation {
  const key = `${d}|${JSON.stringify(p)}|${seeds.join(',')}`
  const hit = VAL.get(key)
  if (hit) return hit
  const runs = seeds.map((s) => runJourneys(d, s, p))
  const criteria = SMV_CRITERIA.map((id) => {
    const xs = runs.map((r) => r.values[id]).sort((a, b) => a - b)
    const g = goal(id as MetricId)
    const p50 = quantile(xs, 0.5)
    return { id, label: g.label, target: g.target, better: g.better, p10: quantile(xs, 0.1), p50, p90: quantile(xs, 0.9), pass: passes(id, p50), passShare: xs.filter((v) => passes(id, v)).length / xs.length }
  })
  const mean = (f: (r: RunResult) => number) => runs.reduce((t, r) => t + f(r), 0) / runs.length
  const out: Validation = {
    design: d, criteria, passed: criteria.filter((c) => c.pass).length, seeds: seeds.length, agents: runs[0].journeys.length,
    activation: mean((r) => r.activation),
    classic: { d1: mean((r) => r.classic.d1), d7: mean((r) => r.classic.d7), d30: mean((r) => r.classic.d30), paidOfInstalls: mean((r) => r.classic.paidOfInstalls) },
    routed: runs[0].routed,
    churn: runs[0].churn,
  }
  VAL.set(key, out)
  return out
}

export const headline = (v: Validation = validate('v11')) => `Simulated market validation: ${v.passed} of 6 criteria pass (${v.design}) · Real validation: not tested.`

/* ---------------------------------------------------------- Calibration */

export interface CalibrationRow { id: Benchmark['id']; label: string; benchmark: number; simulated: number; error: number; within: boolean; source: string; url: string }
export interface Calibration { factor: number; rows: CalibrationRow[]; meanAbsError: number; allWithin: boolean }

/** The generic profile against BENCHMARKS, with the frozen factor (or a given one). */
export function calibration(factor = CALIBRATION_FACTOR): Calibration {
  const v = validate('generic', { ...DEFAULT_PARAMS, openScale: factor }, SEEDS.slice(0, 5))
  const sim: Record<Benchmark['id'], number> = { d1: v.classic.d1, d7: v.classic.d7, d30: v.classic.d30, paid: v.classic.paidOfInstalls }
  const rows = BENCHMARKS.map((b) => ({ id: b.id, label: b.label, benchmark: b.value, simulated: sim[b.id], error: sim[b.id] - b.value, within: Math.abs(sim[b.id] - b.value) <= b.tolerance, source: b.source, url: b.url }))
  return { factor, rows, meanAbsError: rows.reduce((t, r) => t + Math.abs(r.error), 0) / rows.length, allWithin: rows.every((r) => r.within) }
}

/** The fit behind CALIBRATION_FACTOR: grid 0.10–1.00 by 0.02, least squared relative error on D1/D7/D30. */
export function calibrate(): number {
  let best = { f: 1, e: Infinity }
  for (let f = 0.1; f <= 1.0001; f += 0.02) {
    const c = calibration(Math.round(f * 100) / 100)
    const e = c.rows.filter((r) => r.id !== 'paid').reduce((t, r) => t + (r.error / r.benchmark) ** 2, 0)
    if (e < best.e) best = { f: Math.round(f * 100) / 100, e }
  }
  return best.f
}

/* ---------------------------------------------------------- Sensitivity */

export interface Sensitivity { id: keyof Params; label: string; line: string; low: number; high: number; lowPassed: number; highPassed: number; swing: number }

/** Each assumption at −25% and +25% (mock weight at 0 and 1), on v10, five seeds; ranked by the swing in mean criterion margin. */
export function sensitivity(d: SimDesign = 'v10'): Sensitivity[] {
  const seeds = SEEDS.slice(0, 5)
  const margin = (v: Validation) => v.criteria.filter((c) => c.id !== 'safety-misses').reduce((t, c) => t + (c.p50 - c.target) / c.target, 0) / 5
  return ASSUMPTIONS.map((a) => {
    const lo = a.id === 'mockWeight' ? 0 : DEFAULT_PARAMS[a.id] * 0.75
    const hi = a.id === 'mockWeight' ? 1 : DEFAULT_PARAMS[a.id] * 1.25
    const vl = validate(d, { ...DEFAULT_PARAMS, [a.id]: lo }, seeds)
    const vh = validate(d, { ...DEFAULT_PARAMS, [a.id]: hi }, seeds)
    return { ...a, low: lo, high: hi, lowPassed: vl.passed, highPassed: vh.passed, swing: Math.abs(margin(vh) - margin(vl)) }
  }).sort((x, y) => y.swing - x.swing)
}
