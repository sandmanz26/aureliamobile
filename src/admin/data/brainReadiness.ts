import openQuestionsMd from '../../../docs/OPEN-QUESTIONS.md?raw'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from '../../versions/versions'
import { brainMetrics, stageChance } from './aiBrain'
import { akp3Summary } from './akp3/akp3'
import { FINDINGS } from './akp3/redTeam'
import { healthChecks } from './akpExplorer'
import { hubSummary } from './apiHub'
import { v2Tallies } from './buyerAgentV2'
import { ELEMENT_VERSIONS } from './elementVersions'
import { frameworkSummary } from './mediaFrameworks'
import { OWNER_ASKS } from './ownerAsks'
import { summaryV5 } from './personasV5'
import { flipBasis } from './stateFlipDepth'
import { stateFlips } from './stateFlips'

/**
 * How ready is the Aurelia AI brain for the real market? (U226, J315)
 *
 * A maintainable model, read by Admin → AI brain → Dashboard. Three parts:
 *
 * 1. `brainFacts()` reads the live data modules (AKP 3.0, the health monitor,
 *    StateFlips, media frameworks, API Hub, personas v5, the buyer agent, the
 *    business owner's asks, the design versions) plus `REAL_WORLD`, the few
 *    facts no module holds yet (real users, connected suppliers, backend hours).
 * 2. `READINESS_CONFIG` is the one editable place for our judgement: the
 *    weights, one judgement score with a rationale per dimension and side, the
 *    stage thresholds and the gate's blockers. It carries `version` and
 *    `lastReviewed`.
 * 3. `readiness(facts, config)` is pure: every indicator is a 0–100 score,
 *    a dimension's score is the mean of its indicators (a judgement counts as
 *    one indicator), and the overall score is the weighted sum.
 *
 * Two scores, kept apart on purpose:
 * - **Built** (design maturity): exists as a design, a model or a simulation.
 * - **Real** (real-market readiness): works with real people or real data.
 *
 * Updating it when the AI brain changes: change the data (the facts follow),
 * revisit each judgement, bump `version` and `lastReviewed`, and append the
 * new scores to `READINESS_HISTORY`. `brainReadiness.test.ts` fails until the
 * last history entry matches what the model computes.
 */

/* ================================================================= Facts */

/** Facts about the world that no data module holds yet. Change them when they change. */
export const REAL_WORLD = {
  /** People who have used Aurelia for real (signed up, played, checked in). */
  realUsers: 0,
  /** User interviews held (three, before v5: U053, J049). */
  interviews: 3,
  /** Supplier APIs actually called (API Hub: "No supplier API is called yet"). */
  suppliersConnected: 0,
  /** Sessions generated for a real person. */
  sessionsGenerated: 0,
  /** Validated scales (e.g. ISI) collected in the app. */
  validatedScalesLive: 0,
  /** Backend hours built, of the plan's estimate. */
  backendHoursBuilt: 0,
  backendHoursPlanned: 200,
  /** Safety pieces that work: crisis detection, an escalation route, consent that is stored, a DPIA, admin sign-in. */
  safetyPiecesLive: 0,
  safetyPiecesNeeded: 5,
  /** People who paid, or signed a letter of intent. */
  realBuyers: 0,
  /** Feedback events that reached the model (AI Judge, tournament). */
  learningEvents: 0,
} as const

export interface BrainFacts {
  akpTotal: number
  akpCore: number
  akpExtended: number
  akpDormant: number
  akpReviewed: number
  akpEvidenceBacked: number
  akpPracticeBased: number
  akpOrphan: number
  healthChecks: number
  healthChecksGood: number
  healthChecksCritical: number
  redTeamCritical: number
  flips: number
  flipsKitReady: number
  flipsWithPlan: number
  frameworkSteps: number
  frameworkStepsReady: number
  frameworkStepsPartial: number
  suppliers: number
  supplierTasks: number
  supplierTasksWithDefault: number
  personas: number
  personaClusters: number
  personaClustersCovered: number
  personasKeywordMatched: number
  mvpTargets: number
  mvpTargetsReachedInModel: number
  simulatedBuyers: number
  stagingVersions: number
  productionVersions: number
  asks: number
  asksDone: number
  asksStaging: number
  asksOpen: number
  asksWaiting: number
  openQuestions: number
  lastAdminUpdate: string
  realUsers: number
  interviews: number
  suppliersConnected: number
  sessionsGenerated: number
  validatedScalesLive: number
  backendHoursBuilt: number
  backendHoursPlanned: number
  safetyPiecesLive: number
  safetyPiecesNeeded: number
  realBuyers: number
  learningEvents: number
}

/** "### FILE-1 · …" headings in docs/OPEN-QUESTIONS.md. */
export const countOpenQuestions = (md: string) => (md.match(/^### [A-Z]+-\d+ ·/gm) ?? []).length

let FACTS: BrainFacts | undefined

/** Every fact the model reads, from the live modules. Cached: the modules are static per build. */
export function brainFacts(): BrainFacts {
  if (FACTS) return FACTS
  const s = akp3Summary()
  const checks = healthChecks()
  const flips = stateFlips()
  const fw = frameworkSummary()
  const hub = hubSummary()
  const p = summaryV5()
  const metrics = brainMetrics()
  const ask = (...st: string[]) => OWNER_ASKS.filter((a) => st.includes(a.status)).length
  FACTS = {
    akpTotal: s.total,
    akpCore: s.byTier.core,
    akpExtended: s.byTier.extended,
    akpDormant: s.byTier.dormant,
    akpReviewed: s.byReview.reviewed + s.byReview.approved,
    akpEvidenceBacked: s.byEvidence['evidence-backed'],
    akpPracticeBased: s.byEvidence['practice-based'],
    akpOrphan: s.byReason.orphan,
    healthChecks: checks.length,
    healthChecksGood: checks.filter((c) => c.level === 'good').length,
    healthChecksCritical: checks.filter((c) => c.level === 'critical').length,
    redTeamCritical: FINDINGS.filter((f) => f.severity === 'critical').length,
    flips: flips.length,
    flipsKitReady: s.kitReady,
    flipsWithPlan: flips.filter((f) => flipBasis(f.id)?.hasChapterPlan).length,
    frameworkSteps: fw.steps,
    frameworkStepsReady: fw.exists,
    frameworkStepsPartial: fw.partial,
    suppliers: hub.suppliers,
    supplierTasks: hub.tasks,
    supplierTasksWithDefault: hub.inUse,
    personas: p.people,
    personaClusters: p.clusters,
    personaClustersCovered: p.covered,
    personasKeywordMatched: p.people - p.fallback,
    mvpTargets: metrics.length,
    mvpTargetsReachedInModel: metrics.filter((m) => stageChance(m) >= 1).length,
    simulatedBuyers: v2Tallies().n,
    stagingVersions: UI_VERSIONS.length,
    productionVersions: PRODUCTION_VERSIONS.length,
    asks: OWNER_ASKS.length,
    asksDone: ask('done'),
    asksStaging: ask('live', 'partial'),
    asksOpen: ask('open', 'planned', 'parked'),
    asksWaiting: ask('waiting', 'received'),
    openQuestions: countOpenQuestions(openQuestionsMd),
    lastAdminUpdate: ELEMENT_VERSIONS.flatMap((e) => e.history.map((h) => h.date)).sort().at(-1) ?? '',
    ...REAL_WORLD,
  }
  return FACTS
}

/* ================================================================ Config */

export type DimensionId = 'knowledge' | 'wellness' | 'content' | 'personal' | 'measure' | 'learning' | 'safety' | 'backend' | 'product' | 'business'
export const DIMENSION_IDS: DimensionId[] = ['knowledge', 'wellness', 'content', 'personal', 'measure', 'learning', 'safety', 'backend', 'product', 'business']

export type Side = 'built' | 'real'
export interface Judgement { score: number; why: string }

export type StageId = 'concept' | 'prototype' | 'pilot' | 'market'
export const STAGES: { id: StageId; label: string; line: string }[] = [
  { id: 'concept', label: 'Concept', line: 'Ideas and structure, little designed.' },
  { id: 'prototype', label: 'Prototype', line: 'Designed and simulated; nobody real has used it.' },
  { id: 'pilot', label: 'Pilot-ready', line: 'A small group of real people can use it safely and be measured.' },
  { id: 'market', label: 'Market-ready', line: 'Proven with real users, safe, and paid for.' },
]

export interface Blocker {
  id: string
  title: string
  line: string
  dimension: DimensionId
  /** The facts as they would be once this is done. The impact is computed from them. */
  done: Partial<BrainFacts>
}

export interface ReadinessConfig {
  version: string
  lastReviewed: string
  weights: Record<DimensionId, number>
  judgements: Record<DimensionId, Partial<Record<Side, Judgement>>>
  /** Built score needed to leave Concept; real scores needed for Pilot-ready and Market-ready. */
  stageAt: { prototypeBuilt: number; pilotReal: number; marketReal: number }
  blockers: Blocker[]
}

/**
 * The one place to edit. Weights sum to 1. Judgement scores are 0–100 whole
 * numbers with a one-line reason; change them with the reason.
 */
export const READINESS_CONFIG: ReadinessConfig = {
  version: 'v1',
  lastReviewed: '2026-12-08',
  weights: {
    knowledge: 0.14,
    wellness: 0.14,
    content: 0.12,
    personal: 0.08,
    measure: 0.12,
    learning: 0.06,
    safety: 0.12,
    backend: 0.12,
    product: 0.05,
    business: 0.05,
  },
  judgements: {
    knowledge: {
      built: { score: 60, why: 'AKP 3.0 is the final structure after the red team, but 61% of the AKPs were drafted by us.' },
    },
    wellness: {
      built: { score: 50, why: 'Sleep is designed end to end; the other 124 StateFlips run on the model’s average path.' },
      real: { score: 10, why: 'The sleep plan leans on published sleep techniques, but no outcome has been measured on anyone.' },
    },
    content: {
      built: { score: 45, why: 'A production brief exists for every chapter and the cost is priced; no supplier has produced a session.' },
    },
    personal: {
      built: { score: 60, why: 'Onboarding questions place a person in a cluster in the model; the clusters and states are partly ours.' },
      real: { score: 5, why: 'The onboarding screens exist in the app, but no placement is stored or checked against a real person.' },
    },
    measure: {
      built: { score: 30, why: 'Four check-in questions and the ISI are chosen; there is no analytics or storage design in code.' },
    },
    learning: {
      built: { score: 30, why: 'The AI Judge and the model tournament are simulations with assumed quality scores.' },
      real: { score: 0, why: 'No feedback from a person reaches the model.' },
    },
    safety: {
      built: { score: 25, why: '“Need help now?” is in the MVP set and the claims rules are written; crisis handling is not designed in detail.' },
    },
    backend: {
      built: { score: 15, why: 'The data shapes and endpoints are specified for a backend engineer; nothing runs.' },
    },
    product: {
      built: { score: 75, why: 'Eight design versions, three offered on production, and a simplified v8; every screen runs on sample data.' },
      real: { score: 15, why: 'The app is online behind a password and three interviews shaped v5; nobody uses it for their sleep.' },
    },
    business: {
      built: { score: 50, why: 'Pricing, channels and B2B2C are reasoned and simulated with synthetic buyers.' },
      real: { score: 5, why: 'No real offer has been shown to a buyer; competitor prices are the only real anchor.' },
    },
  },
  stageAt: { prototypeBuilt: 40, pilotReal: 40, marketReal: 75 },
  blockers: [
    {
      id: 'backend',
      title: 'Build the backend MVP',
      line: 'Accounts, storage, generation jobs and payments, so a person is remembered tomorrow.',
      dimension: 'backend',
      done: { backendHoursBuilt: 200 },
    },
    {
      id: 'pilot',
      title: 'Run a 100-person sleep pilot',
      line: 'Real people play chapters, check in and fill the ISI before and after.',
      dimension: 'measure',
      done: { realUsers: 100, validatedScalesLive: 1, learningEvents: 1000 },
    },
    {
      id: 'review',
      title: 'Review the core AKPs',
      line: 'A wellness expert checks the 1,549 core AKPs and their claims; evidence named where it exists.',
      dimension: 'knowledge',
      done: { akpReviewed: 1549, akpEvidenceBacked: 400 },
    },
    {
      id: 'suppliers',
      title: 'Connect suppliers and generate sessions',
      line: 'The four planned defaults called for real, one generated session per pilot person.',
      dimension: 'content',
      done: { suppliersConnected: 4, sessionsGenerated: 100 },
    },
    {
      id: 'safety',
      title: 'Put the safety floor in place',
      line: 'Crisis detection, an escalation route, stored consent, a DPIA and admin sign-in.',
      dimension: 'safety',
      done: { safetyPiecesLive: 5 },
    },
  ],
}

/** One entry per review of the model. Append, never rewrite; the dashboard draws the trend from it. */
export const READINESS_HISTORY: { version: string; date: string; real: number; built: number; note: string }[] = [
  { version: 'v1', date: '2026-12-08', real: 4, built: 49, note: 'First readiness model: ten dimensions, built and real scored apart.' },
]

/* ================================================================= Model */

export interface Indicator {
  id: string
  label: string
  side: Side
  /** The figure as shown, e.g. "0 of 1,549". */
  value: string
  /** How the 0–100 score is computed. */
  how: string
  score: number
  kind: 'computed' | 'judgement'
}

export interface DimensionResult {
  id: DimensionId
  name: string
  weight: number
  built: number
  real: number
  status: string
  indicators: Indicator[]
  raise: string
}

const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)))
const share = (n: number, d: number) => (d > 0 ? clamp((n / d) * 100) : 0)
const fmt = (n: number) => n.toLocaleString('en-US')
const of = (n: number, d: number) => `${fmt(n)} of ${fmt(d)}`
const mean = (xs: number[]) => (xs.length ? clamp(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)

type Raw = Omit<Indicator, 'kind'>
const c = (id: string, side: Side, label: string, value: string, score: number, how: string): Raw => ({ id, side, label, value, score: clamp(score), how })

interface DimensionDef {
  name: string
  status: (f: BrainFacts) => string
  raise: string
  indicators: (f: BrainFacts) => Raw[]
}

const DEFS: Record<DimensionId, DimensionDef> = {
  knowledge: {
    name: 'Knowledge base',
    status: (f) => `${fmt(f.akpCore)} core AKPs, ${fmt(f.akpReviewed)} reviewed`,
    raise: 'A wellness expert reviews the core and names the evidence where it exists.',
    indicators: (f) => [
      c('kit', 'built', 'StateFlips the core can fill', of(f.flipsKitReady, f.flips), share(f.flipsKitReady, f.flips), 'StateFlips that find a script, voice, music and image AKP in the core ÷ all StateFlips.'),
      c('health', 'built', 'Health checks passing', of(f.healthChecksGood, f.healthChecks), share(f.healthChecksGood, f.healthChecks), 'Checks with no failing AKP ÷ all checks in the AKP health monitor.'),
      c('live', 'built', 'AKPs not dormant', of(f.akpCore + f.akpExtended, f.akpTotal), share(f.akpCore + f.akpExtended, f.akpTotal), '(Core + extended) ÷ all AKPs.'),
      c('reviewed', 'real', 'Core AKPs reviewed', of(f.akpReviewed, f.akpCore), share(f.akpReviewed, f.akpCore), 'Reviewed or approved AKPs ÷ core AKPs.'),
      c('evidence', 'real', 'AKPs that cite evidence', of(f.akpEvidenceBacked, f.akpTotal), share(f.akpEvidenceBacked, Math.round(f.akpTotal / 4)), 'Evidence-backed AKPs ÷ a quarter of all AKPs (our bar: one in four cites a published source).'),
      c('practice', 'real', 'AKPs from established practice', of(f.akpPracticeBased, f.akpTotal), share(f.akpPracticeBased, f.akpTotal), 'Practice-based AKPs ÷ all AKPs.'),
    ],
  },
  wellness: {
    name: 'Wellness model',
    status: (f) => `${fmt(f.flips)} StateFlips, ${fmt(f.flipsWithPlan)} with a chapter plan`,
    raise: 'Give the next StateFlips their own chapter plans, then measure sleep on real people.',
    indicators: (f) => [
      c('defined', 'built', 'StateFlips defined', fmt(f.flips), share(f.flips, 125), 'StateFlips with a bad state, a good state and milestones ÷ the 125 planned.'),
      c('plans', 'built', 'StateFlips with a chapter plan', of(f.flipsWithPlan, f.flips), share(f.flipsWithPlan, f.flips), 'StateFlips whose every chapter names its AKPs ÷ all StateFlips. Only sleep has one.'),
      c('outcome', 'real', 'Outcomes measured on people', fmt(f.realUsers), share(f.realUsers, 100), 'People with a before and after measure ÷ 100 (a first pilot).'),
    ],
  },
  content: {
    name: 'Content production',
    status: (f) => `${fmt(f.suppliers)} suppliers priced, ${fmt(f.suppliersConnected)} connected`,
    raise: 'Connect the four planned suppliers and generate a first real session.',
    indicators: (f) => [
      c('steps', 'built', 'Media steps ready', `${fmt(f.frameworkStepsReady)} ready, ${fmt(f.frameworkStepsPartial)} partial, of ${fmt(f.frameworkSteps)}`, share(f.frameworkStepsReady + f.frameworkStepsPartial / 2, f.frameworkSteps), '(Ready + half of partial) ÷ all steps in the voice, music, image and video frameworks.'),
      c('defaults', 'built', 'AI jobs with a planned supplier', of(f.supplierTasksWithDefault, f.supplierTasks), share(f.supplierTasksWithDefault, f.supplierTasks), 'Tasks with a planned default in the API Hub ÷ all tasks.'),
      c('connected', 'real', 'Suppliers connected', of(f.suppliersConnected, f.supplierTasksWithDefault), share(f.suppliersConnected, f.supplierTasksWithDefault), 'Suppliers called for real ÷ planned defaults.'),
      c('generated', 'real', 'Sessions generated for a person', fmt(f.sessionsGenerated), share(f.sessionsGenerated, 100), 'Sessions generated for a real person ÷ 100.'),
    ],
  },
  personal: {
    name: 'Personalisation',
    status: (f) => `${fmt(f.personas)} personas in ${fmt(f.personaClusters)} clusters`,
    raise: 'Store real onboarding answers and check the placement against what people say.',
    indicators: (f) => [
      c('covered', 'built', 'Clusters with personas', of(f.personaClustersCovered, f.personaClusters), share(f.personaClustersCovered, f.personaClusters), 'The business owner’s clusters with at least one persona ÷ all clusters.'),
      c('matched', 'built', 'Personas matched to a StateFlip by meaning', of(f.personasKeywordMatched, f.personas), share(f.personasKeywordMatched, f.personas), 'Personas whose main StateFlip comes from their own words, not the fallback ÷ all personas.'),
      c('placed', 'real', 'Real people placed', fmt(f.realUsers), share(f.realUsers, 100), 'People placed by their own onboarding answers ÷ 100.'),
    ],
  },
  measure: {
    name: 'Measurement',
    status: (f) => `${fmt(f.mvpTargets)} MVP targets set, ${fmt(f.realUsers)} real users`,
    raise: 'Store check-ins and the ISI for pilot users; read the targets from them.',
    indicators: (f) => [
      c('targets', 'built', 'MVP targets with a definition', of(f.mvpTargets, 12), share(f.mvpTargets, 12), 'MVP targets with a formula and a threshold ÷ the 12 in the AI brain.'),
      c('scale', 'real', 'Validated scales collected', fmt(f.validatedScalesLive), share(f.validatedScalesLive, 1), 'Validated scales stored in the app ÷ 1 (the ISI).'),
      c('users', 'real', 'Real users measured', fmt(f.realUsers), share(f.realUsers, 100), 'People with check-ins stored ÷ 100.'),
    ],
  },
  learning: {
    name: 'Learning loop',
    status: () => 'AI Judge and tournament modelled only',
    raise: 'Feed pilot check-ins into a first learned AI Judge, chapter by chapter.',
    indicators: (f) => [c('events', 'real', 'Feedback events learned from', fmt(f.learningEvents), share(f.learningEvents, 1000), 'Check-ins or ratings that updated the model ÷ 1,000.')],
  },
  safety: {
    name: 'Safety and compliance',
    status: (f) => `${fmt(f.safetyPiecesLive)} of ${fmt(f.safetyPiecesNeeded)} safety pieces live`,
    raise: 'Crisis detection, an escalation route, stored consent, a DPIA and admin sign-in.',
    indicators: (f) => [
      c('redteam', 'built', 'Critical red-team findings answered', `${fmt(f.redTeamCritical)} critical`, f.redTeamCritical > 0 ? 50 : 100, 'Each AKP red-team critical has a fix in 3.0’s structure; the fix (review, evidence) is not done: 50 while any critical is open.'),
      c('pieces', 'real', 'Safety pieces working', of(f.safetyPiecesLive, f.safetyPiecesNeeded), share(f.safetyPiecesLive, f.safetyPiecesNeeded), 'Crisis detection, escalation, stored consent, DPIA, admin sign-in: working ÷ 5.'),
    ],
  },
  backend: {
    name: 'Backend and infrastructure',
    status: (f) => `${fmt(f.backendHoursBuilt)} of about ${fmt(f.backendHoursPlanned)} hours built`,
    raise: 'Build accounts, storage, generation jobs and payments.',
    indicators: (f) => [c('hours', 'real', 'Backend built', `${fmt(f.backendHoursBuilt)} of ${fmt(f.backendHoursPlanned)} h`, share(f.backendHoursBuilt, f.backendHoursPlanned), 'Hours built ÷ the plan’s estimate. Counts on both sides: a backend is real or it is not.')],
  },
  product: {
    name: 'Product and app',
    status: (f) => `${fmt(f.productionVersions)} versions on production, ${fmt(f.stagingVersions)} on staging`,
    raise: 'Put the app in front of pilot users and run the next interviews.',
    indicators: (f) => [
      c('versions', 'built', 'Design versions on staging', fmt(f.stagingVersions), share(f.stagingVersions, 8), 'Design versions ÷ 8 (v8, the simplified design, is the target).'),
      c('interviews', 'real', 'User interviews', fmt(f.interviews), share(f.interviews, 20), 'Interviews held ÷ 20.'),
    ],
  },
  business: {
    name: 'Business readiness',
    status: (f) => `${fmt(f.simulatedBuyers)} simulated buyers, ${fmt(f.realBuyers)} real`,
    raise: 'Show a real price to pilot users and sign one B2B2C partner.',
    indicators: (f) => [
      c('targets', 'built', 'MVP targets reached in the model', of(f.mvpTargetsReachedInModel, f.mvpTargets), share(f.mvpTargetsReachedInModel, f.mvpTargets), 'Targets whose simulated value meets the target ÷ all targets.'),
      c('buyers', 'real', 'Real buyers', fmt(f.realBuyers), share(f.realBuyers, 50), 'People or partners who paid or signed ÷ 50.'),
    ],
  },
}

/** The backend counts on both sides: a design of it is not a backend. */
const BOTH_SIDES = new Set<DimensionId>(['backend'])

export interface Readiness {
  version: string
  lastReviewed: string
  real: number
  built: number
  stage: (typeof STAGES)[number]
  next: (typeof STAGES)[number] | null
  dimensions: DimensionResult[]
  blockers: (Blocker & { impact: number; dimensionName: string })[]
}

function score(f: BrainFacts, cfg: ReadinessConfig) {
  const dimensions: DimensionResult[] = DIMENSION_IDS.map((id) => {
    const def = DEFS[id]
    const indicators: Indicator[] = def.indicators(f).map((r) => ({ ...r, kind: 'computed' as const }))
    if (BOTH_SIDES.has(id)) for (const i of [...indicators]) if (i.side === 'real') indicators.push({ ...i, id: `${i.id}-b`, side: 'built' })
    for (const side of ['built', 'real'] as Side[]) {
      const j = cfg.judgements[id][side]
      if (j) indicators.push({ id: `judgement-${side}`, label: side === 'built' ? 'Our judgement of the design' : 'Our judgement of real use', side, value: `${j.score} / 100`, how: j.why, score: clamp(j.score), kind: 'judgement' })
    }
    const sideScore = (s: Side) => mean(indicators.filter((i) => i.side === s).map((i) => i.score))
    return { id, name: def.name, weight: cfg.weights[id], built: sideScore('built'), real: sideScore('real'), status: def.status(f), indicators, raise: def.raise }
  })
  const total = (s: Side) => clamp(dimensions.reduce((t, d) => t + d.weight * d[s], 0))
  return { dimensions, real: total('real'), built: total('built') }
}

export function stageOf(built: number, real: number, at = READINESS_CONFIG.stageAt): StageId {
  if (built < at.prototypeBuilt) return 'concept'
  if (real < at.pilotReal) return 'prototype'
  if (real < at.marketReal) return 'pilot'
  return 'market'
}

/** The whole model. Pure: the same facts and config give the same result. */
export function readiness(f: BrainFacts = brainFacts(), cfg: ReadinessConfig = READINESS_CONFIG): Readiness {
  const base = score(f, cfg)
  const si = STAGES.findIndex((s) => s.id === stageOf(base.built, base.real, cfg.stageAt))
  const blockers = cfg.blockers
    .map((b) => ({ ...b, impact: score({ ...f, ...b.done }, cfg).real - base.real, dimensionName: DEFS[b.dimension].name }))
    .sort((a, b) => b.impact - a.impact || a.id.localeCompare(b.id))
  return { version: cfg.version, lastReviewed: cfg.lastReviewed, real: base.real, built: base.built, stage: STAGES[si], next: STAGES[si + 1] ?? null, dimensions: base.dimensions, blockers }
}

/* ======================================================== AKP readiness */

/**
 * AKP readiness (U231, J320): the knowledge base read closely, from AKP 3.0
 * and the AKP Explorer. Its score IS the Knowledge base dimension's (real and
 * design, same indicators, same weight in the total), so the dashboard shows
 * it twice without counting it twice. The extra figures here (naming,
 * orphans, evidence split, chapter-plan coverage) are context, not scored.
 */
export interface AkpReadiness {
  total: number
  tiers: { core: number; extended: number; dormant: number }
  reviewed: number
  /** Reviewed or approved ÷ core, 0–100. */
  reviewedShare: number
  evidence: { backed: number; practice: number; draft: number }
  /** 3.0 names that pass every naming rule ÷ all AKPs, and how many 2.1 names had to be fixed for it. */
  naming: { compliant: number; fixed: number; idsChanged: number }
  orphans: number
  /** StateFlips whose chapter kit (script, voice, music, image) the core can fill. */
  kit: { ready: number; of: number }
  /** StateFlips with a chapter-by-chapter plan (sleep only today). */
  plans: { ready: number; of: number }
  real: number
  built: number
  weight: number
  /** The dimension it shares its score with. */
  dimension: DimensionId
  raise: { title: string; points: number; line: string }[]
}

export function akpReadiness(f: BrainFacts = brainFacts(), cfg: ReadinessConfig = READINESS_CONFIG): AkpReadiness {
  const s = akp3Summary()
  const r = readiness(f, cfg)
  const k = r.dimensions.find((d) => d.id === 'knowledge')!
  const gain = (done: Partial<BrainFacts>) => {
    const after = score({ ...f, ...done }, cfg).dimensions.find((d) => d.id === 'knowledge')!
    return after.real - k.real
  }
  return {
    total: f.akpTotal,
    tiers: { core: f.akpCore, extended: f.akpExtended, dormant: f.akpDormant },
    reviewed: f.akpReviewed,
    reviewedShare: share(f.akpReviewed, f.akpCore),
    evidence: { backed: f.akpEvidenceBacked, practice: f.akpPracticeBased, draft: s.byEvidence.draft },
    naming: { compliant: s.total, fixed: s.namesFixed, idsChanged: s.idsChanged },
    orphans: f.akpOrphan,
    kit: { ready: f.flipsKitReady, of: f.flips },
    plans: { ready: f.flipsWithPlan, of: f.flips },
    real: k.real,
    built: k.built,
    weight: k.weight,
    dimension: 'knowledge',
    raise: [
      { title: 'Review the core', points: gain({ akpReviewed: f.akpCore }), line: `A wellness expert reads the ${fmt(f.akpCore)} core AKPs: name, definition, source and claim check.` },
      { title: 'Name the evidence', points: gain({ akpEvidenceBacked: Math.round(f.akpTotal / 4) }), line: 'One AKP in four cites a published source on the AKP itself.' },
      { title: 'Both, the review blocker', points: gain(cfg.blockers.find((b) => b.id === 'review')?.done ?? {}), line: 'The “Review the core AKPs” blocker as configured: points to the knowledge base, not the total.' },
    ],
  }
}
