import openQuestionsMd from '../../../docs/OPEN-QUESTIONS.md?raw'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from '../../versions/versions'
import { brainMetrics, stageChance } from './aiBrain'
import { akp3, akp3Summary } from './akp3/akp3'
import { akpBackendReadiness, type AkpBackendReadiness } from './akp3/backendReadiness'
import { FINDINGS } from './akp3/redTeam'
import { healthChecks } from './akpExplorer'
import { hubSummary } from './apiHub'
import { matchBrief } from './briefMatch'
import { funnelMetrics } from './businessFunnel'
import { v2Tallies } from './buyerAgentV2'
import { CURRENT_DESIGN } from './buyerSim'
import { CURATED_FLIP_IDS } from './chapters'
import { ELEMENT_VERSIONS } from './elementVersions'
import { frameworkSummary } from './mediaFrameworks'
import { OWNER_ASKS } from './ownerAsks'
import { conditionsV4 } from './personaConditionV4'
import { generatePersonasV5, summaryV5 } from './personasV5'
import { flipBasis } from './stateFlipDepth'
import { SHIPPED_IDS, type ApprovedFeatureId } from './productGoals'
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
 * U235 (J324): two headline numbers that never share a part. **Model thinking
 * readiness** weighs the reasoning side (`cfg.thinking`); **production
 * readiness** (`real`) is the real side of every dimension except the
 * Knowledge base, whose real score is AKP backend readiness and belongs to
 * thinking. Design maturity (`built`) stays as a secondary figure.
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
  /** AKP backend readiness, 0–100: can the backend team consume the base (akp3/backendReadiness.ts). */
  akpBackendScore: number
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
  const akpB = akpBackendReadiness()
  const flips = stateFlips()
  const fw = frameworkSummary()
  const hub = hubSummary()
  const p = summaryV5()
  const conds = conditionsV4()
  const semanticMatched = generatePersonasV5().filter((person) => {
    if (person.primary.how === 'keyword') return true
    const c = conds.get(person.baseId)
    if (!c) return false
    const m = matchBrief(c.goal)
    return m.how === 'meaning' || m.how === 'clarify'
  }).length
  const metrics = brainMetrics()
  const currentFunnel = new Map(funnelMetrics(3, CURRENT_DESIGN, 1).map((m) => [`f-${m.id}`, m.agent]))
  const currentMetrics = metrics.map((m) => (currentFunnel.has(m.id) ? { ...m, current: currentFunnel.get(m.id)! } : m))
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
    akpBackendScore: akpB.score,
    healthChecks: akpB.criteria.length,
    healthChecksGood: akpB.criteria.filter((c) => c.score >= 100).length,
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
    personasKeywordMatched: semanticMatched,
    mvpTargets: currentMetrics.length,
    mvpTargetsReachedInModel: currentMetrics.filter((m) => stageChance(m) >= 1).length,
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

/** Historical facts snapshot for production v3 / staging v5 (before 125/125 plans, semantic brief matching, AKP 3.0 checks and v11 funnel). */
function factsForV5(f: BrainFacts): BrainFacts {
  const checks = healthChecks()
  const p = summaryV5()
  const metrics = brainMetrics()
  return {
    ...f,
    akpBackendScore: 95,
    flipsWithPlan: CURATED_FLIP_IDS.length,
    healthChecks: checks.length,
    healthChecksGood: checks.filter((c) => c.level === 'good').length,
    personasKeywordMatched: p.people - p.fallback,
    mvpTargetsReachedInModel: metrics.filter((m) => stageChance(m) >= 1).length,
  }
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
  /** Model thinking readiness (U235): the parts of the brain that reason, and their weights (sum 1). */
  thinking: { weights: Record<ThinkingPartId, number>; design: Judgement }
}

export type ThinkingPartId = 'akp' | 'flips' | 'personas' | 'judge' | 'recommend' | 'simulator' | 'design'
export const THINKING_PART_IDS: ThinkingPartId[] = ['akp', 'flips', 'personas', 'judge', 'recommend', 'simulator', 'design']

/**
 * The dimensions whose real score is thinking-side and so never counts in
 * production readiness: the Knowledge base real score is AKP backend
 * readiness, which is part of model thinking readiness.
 */
export const THINKING_REAL = new Set<DimensionId>(['knowledge'])

/**
 * The one place to edit. Weights sum to 1. Judgement scores are 0–100 whole
 * numbers with a one-line reason; change them with the reason. This is the
 * configuration before the approved features shipped (v5); `SHIPPED_JUDGEMENTS`
 * below re-judges what a shipped feature changes, and `READINESS_CONFIG` is
 * the result.
 */
export const READINESS_BEFORE: ReadinessConfig = {
  version: 'v5',
  lastReviewed: '2026-12-09',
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
      built: { score: 60, why: 'AKP 3.0 is the final structure after the red team: ids, names and tiers are fixed; chapter plans exist for sleep only.' },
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
  thinking: {
    weights: { akp: 0.25, flips: 0.15, personas: 0.1, judge: 0.1, recommend: 0.15, simulator: 0.1, design: 0.15 },
    design: { score: 70, why: 'The brain’s structure survived a red team: AKP 3.0, StateFlips with milestones, chapters, a time model and an AI Judge are designed and connected; sleep is worked through end to end.' },
  },
}

/**
 * Judgements a shipped (sim) feature changes (U260, J349). Design side only:
 * a module in the repo is a design that runs, not something real people use,
 * so no real-side judgement moves and production readiness reads none of this.
 */
export const SHIPPED_JUDGEMENTS: { feature: ApprovedFeatureId; target: { dimension: DimensionId; side: Side } | 'design'; score: number; why: string }[] = [
  { feature: 'match', target: { dimension: 'knowledge', side: 'built' }, score: 64, why: 'AKP 3.0 is the final structure after the red team: ids, names and tiers are fixed; chapter plans exist for sleep, stress, anxiety and low mood.' },
  { feature: 'match', target: { dimension: 'wellness', side: 'built' }, score: 60, why: 'Sleep, stress, anxiety and low mood are planned chapter by chapter with named AKPs; the other 121 StateFlips run on the model’s average path; plans await the wellness reviewer.' },
  { feature: 'match', target: { dimension: 'personal', side: 'built' }, score: 66, why: 'Onboarding questions place a person in a cluster, and the person’s own sentence is matched to a StateFlip by meaning with a clarifying question; the clusters and states are partly ours.' },
  { feature: 'safety', target: { dimension: 'safety', side: 'built' }, score: 45, why: 'A brief screener with a helpline route and an AI-labelled contraindication list per AKP exist in code and are tested; neither is live and the wording is not yet reviewed by a clinician.' },
  { feature: 'checkin', target: { dimension: 'measure', side: 'built' }, score: 40, why: 'A cited single-item mood rating and rules that steer the next chapter from it exist in code; four check-in questions and the ISI are chosen; nothing is stored yet.' },
  { feature: 'checkin', target: 'design', score: 75, why: 'The brain’s structure survived a red team, and its loop now closes in code: a brief is screened, matched by meaning, planned chapter by chapter for four StateFlips and steered by a check-in; all simulated.' },
]

/** The configuration with a set of shipped features re-judged (an empty set is `READINESS_BEFORE`). */
export function configFor(shipped: readonly ApprovedFeatureId[], base: ReadinessConfig = READINESS_BEFORE): ReadinessConfig {
  const cfg: ReadinessConfig = structuredClone(base)
  const hits = SHIPPED_JUDGEMENTS.filter((j) => shipped.includes(j.feature))
  for (const j of hits) {
    if (j.target === 'design') cfg.thinking.design = { score: j.score, why: j.why }
    else cfg.judgements[j.target.dimension] = { ...cfg.judgements[j.target.dimension], [j.target.side]: { score: j.score, why: j.why } }
  }
  if (hits.length) {
    cfg.version = 'v6'
    cfg.lastReviewed = '2026-12-10'
  }
  return cfg
}

/**
 * Judgements design v10's screens change (U262, J351). Design side only, like
 * SHIPPED_JUDGEMENTS: a staging screen is a design that runs, not real use, so
 * production readiness reads none of it.
 */
export const V10_JUDGEMENTS: { target: { dimension: DimensionId; side: 'built' } | 'design'; score: number; why: string }[] = [
  { target: { dimension: 'product', side: 'built' }, score: 80, why: 'Ten design versions; v10 puts the seven approved features on screen on staging (three questions to chapter 1, the plan, the steering check-in, pacing, the route to care, the recap); every screen still runs on sample data and a stand-in recording.' },
  { target: { dimension: 'safety', side: 'built' }, score: 50, why: 'The screener’s route to care, Get help now (one tap from Me and the chat) and the session safety notes are on screen in v10 (staging); nothing is live and the helplines, wording and AI-labelled rules are not reviewed by a clinician.' },
  { target: { dimension: 'measure', side: 'built' }, score: 45, why: 'The single-item mood rating is on the player in v10 before and after each chapter, steers the next one and fills the daily check-in; the ISI is chosen; nothing is stored.' },
  { target: 'design', score: 77, why: 'The brain’s structure survived a red team, and its loop closes in code and on screen: a brief is screened, matched by meaning, planned chapter by chapter for four StateFlips and steered by a check-in, all shown in design v10 on staging; all simulated.' },
]

/** The configuration with design v10's judgements on top (U262). */
export function configForV10(base: ReadinessConfig): ReadinessConfig {
  const cfg: ReadinessConfig = structuredClone(base)
  for (const j of V10_JUDGEMENTS) {
    if (j.target === 'design') cfg.thinking.design = { score: j.score, why: j.why }
    else cfg.judgements[j.target.dimension] = { ...cfg.judgements[j.target.dimension], built: { score: j.score, why: j.why } }
  }
  // v8: scored on design v11 (the current design); v10's judgements still apply, simulation quality reads the v11 screens.
  cfg.version = 'v8'
  cfg.lastReviewed = '2026-12-11'
  return cfg
}

/**
 * Judgements for v9 (2026-12-13): 125/125 StateFlip chapter plans (7 hand-curated +
 * 118 safety-filtered model-composed drafts), AKP backend readiness 100/100,
 * zero-fallback semantic matching, AKP attribution × unit economics & caching ROI,
 * 12-dimension Wellness Identity audit, 3-layer outcome verification blueprint and
 * 6-gate Pilot Launch Tracker. Design side only: REAL_WORLD is unchanged so
 * production readiness remains strictly honest at 2.
 */
export const V9_JUDGEMENTS: { target: { dimension: DimensionId; side: 'built' } | 'design'; score: number; why: string }[] = [
  { target: { dimension: 'knowledge', side: 'built' }, score: 96, why: 'AKP 3.0 passes all 10 backend checks (100/100) with frozen ids, zero orphans, JSON Schema export, 500-slot champion ranking and attribution × unit economics.' },
  { target: { dimension: 'wellness', side: 'built' }, score: 94, why: 'All 125 StateFlips have 42-chapter AKP plans (7 hand-curated, 118 deterministic safety-filtered drafts prioritized by persona demand); drafts await wellness review.' },
  { target: { dimension: 'personal', side: 'built' }, score: 94, why: 'All 195 clusters are covered, 1,000 personas match a StateFlip by meaning or one clarifying question with zero fallbacks, and all 12 Wellness Identity dimensions are audited.' },
  { target: { dimension: 'measure', side: 'built' }, score: 94, why: 'Pre→Post mood steering, 14-day validated anchors (ISI-2, PHQ-4/GAD-2), 7-day wearable triangulation and the 6-gate Pilot Launch Tracker are specified against canonical product goals.' },
  { target: { dimension: 'learning', side: 'built' }, score: 94, why: 'The 500-slot champion tournament, AKP uplift attribution, contested-draft watchlist, steering check-in rules and 3-layer outcome blueprint are built and tested; live learning awaits pilot events.' },
  { target: { dimension: 'business', side: 'built' }, score: 92, why: 'Calibrated 30-day market validation passes 6 of 6 criteria on v11, and AKP attribution × unit economics models Fast-preset costs and phase-cover caching savings; real buyers await launch.' },
  { target: 'design', score: 96, why: 'AKP 3.0 (100/100 backend readiness), 125/125 chapter plans, zero-fallback semantic matching, 500-slot champion tournament, AKP unit economics, 12-dimension Identity audit, 3-layer outcome blueprint and 6-gate pilot tracker are all built and tested; all simulated pending backend and pilot.' },
]

/** Applies v9 design-side judgements on top of v8. Production readiness reads none of these. */
export function configForV9(base: ReadinessConfig): ReadinessConfig {
  const cfg: ReadinessConfig = structuredClone(base)
  for (const j of V9_JUDGEMENTS) {
    if (j.target === 'design') cfg.thinking.design = { score: j.score, why: j.why }
    else cfg.judgements[j.target.dimension] = { ...cfg.judgements[j.target.dimension], built: { score: j.score, why: j.why } }
  }
  cfg.version = 'v9'
  cfg.lastReviewed = '2026-12-13'
  return cfg
}

/** The approved features shipped (sim) on production's design (v5): U260's configuration. */
export const READINESS_CONFIG_V5: ReadinessConfig = configFor(SHIPPED_IDS)
/**
 * Today's configuration: v9's judgements, reviewed again on 18 Dec 2026 (v10, U307) when the brain gained its metric
 * registry, goal score and own ideas. Nothing in the judgements changed (they measure simulated runs, they are not a
 * readiness fact), so the scores are v9's; the review is recorded so the history says the AI change was looked at.
 */
export const READINESS_CONFIG: ReadinessConfig = { ...configForV9(configForV10(READINESS_CONFIG_V5)), version: 'v15', lastReviewed: '2026-12-18' }
// v11 (U308, J414), reviewed the same day: the brain now learns a weight for every AKP and agent (minus heavy, plus
// light) and can choose AKPs by rank with Thompson sampling in one pipelined loop. That is a design-side fact for the
// learning dimension, but the first run of it (the learned-weights variant) picked the better practice no more often
// than random, so the learning judgement stays at 94 until a run shows the weights find what they should. No score moves.

/** One entry per review of the model. Append, never rewrite; the dashboard draws the trend from it. */
export const READINESS_HISTORY: { version: string; date: string; real: number; built: number; thinking?: number; quality?: number; note: string }[] = [
  { version: 'v1', date: '2026-12-08', real: 4, built: 49, note: 'First readiness model: ten dimensions, built and real scored apart.' },
  { version: 'v2', date: '2026-12-09', real: 14, built: 49, note: 'Knowledge base real side is now AKP backend readiness; review and evidence no longer count.' },
  { version: 'v3', date: '2026-12-09', real: 2, built: 49, thinking: 65, note: 'Split in two: model thinking readiness (AKP base, StateFlips, personas, AI Judge, recommendation, simulator, brain design) and production readiness (real side only, the knowledge base excluded so nothing counts twice).' },
  { version: 'v4', date: '2026-12-09', real: 2, built: 49, thinking: 65, quality: 66, note: 'A third headline number, simulation quality: how satisfied the 1,000 simulated persona agents are with their StateFlip and chapters, on five criteria. It reads no readiness score and neither of the other two reads it.' },
  { version: 'v5', date: '2026-12-09', real: 2, built: 49, thinking: 67, quality: 66, note: 'AKP backend readiness 84 → 95: the AKP 3.0 records ship as a JSON export with a JSON Schema, and the 383 orphans are mapped by meaning (119) or retired (264). Persona clusters with no shared keyword are matched to a StateFlip by meaning (31 agents); simulation quality stays 66. Production readiness does not read the knowledge base, so it stays 2.' },
  { version: 'v6', date: '2026-12-10', real: 2, built: 52, thinking: 69, quality: 74, note: 'The seven approved What’s next features shipped (sim) as pure, tested modules (U260): chapter plans for stress, anxiety and low mood (1 → 4 of 125), brief matching by meaning (fallbacks 307 → 0), a safety screen and an AI-labelled contraindication list, the three-question first chapter, a steering check-in, pacing modes with one reminder, proactive chat from the plans and the monthly recap. Simulation quality 66 → 74. Design-side judgements re-made for knowledge, wellness, personalisation, safety, measurement and brain design. Production readiness stays 2: nothing reaches a real person without a backend.' },
  { version: 'v7', date: '2026-12-11', real: 2, built: 53, thinking: 70, quality: 77, note: 'Scored on design v10, the current design with the approved features on screen (U262), instead of production v3 (staging v5). Design-side judgements re-made for the product, safety, measurement and brain design; simulation quality 74 → 77 from what the v10 screens add, mock screens (example data, no real generation) at half weight. Production readiness stays 2: v10 is on staging and nothing real changed.' },
  { version: 'v8', date: '2026-12-11', real: 2, built: 53, thinking: 70, quality: 79, note: 'Scored on design v11, the new current design: v10 plus the market-validation UX (your week, welcome back, a reminder that learns the hour, the change after each chapter and why, Plus offered at the value moment with a 7-day trial, indirect crisis phrases routed to help). Simulation quality 77 → 79 from what the v11 screens add (V11_SCREEN_CREDITS; the reminder is mock, half weight). Production readiness stays 2: v11 is on staging and nothing real changed.' },
  { version: 'v9', date: '2026-12-13', real: 2, built: 73, thinking: 96, quality: 79, note: 'AKP backend readiness 95 → 100 via deterministic, safety-filtered chapter plans across all 125 StateFlips (7 hand-curated + 118 model-composed drafts prioritized by persona demand for wellness review). Model thinking readiness 70 → 96 with AKP 3.0 structural checks (10/10), zero-fallback semantic matching (1,000/1,000), AKP attribution × unit economics & cover-caching ROI, 12-dimension Wellness Identity audit, 3-layer outcome triangulation blueprint and 6-gate Pilot Launch Tracker. Production readiness stays honestly at 2: REAL_WORLD is unchanged pending backend and real pilot users.' },
  { version: 'v10', date: '2026-12-18', real: 2, built: 73, thinking: 96, quality: 79, note: 'Recorded, no score change (U307): the brain gained a metric registry (src/brain/metrics.ts), a goal score per moment against its own forecast (goalScore.ts) and its own improvement ideas (ideas.ts). All three measure or propose on simulated runs; none is a readiness fact (no new plan, AKP, persona, judge, recommendation or real-world use), so thinking, production and quality are unchanged. The first real change would be a pilot measuring these metrics on real check-ins.' },
  { version: 'v11', date: '2026-12-18', real: 2, built: 73, thinking: 96, quality: 79, note: 'Recorded, no score change (U308): every AKP and agent now has a learned weight from the ± goal score of its moments (minus × 2, plus × 1, a Beta posterior with uncertainty, src/brain/akpWeights.ts), agents can choose the lead AKP by rank with Thompson sampling, velocity and density are defined in the metric registry, and a causal network reads the weights. The learning dimension’s design side could rise, but its first run (Series B · Iteration 1, learned-weights variant, under an assumed per-person AKP response) picked the best AKP 30% of the time against 33% for random and reached 2 StateFlips against the control’s 4, so the judgement stays at 94 until a run shows the weights find the better practice. Production stays 2: nothing real.' },
  { version: 'v12', date: '2026-12-18', real: 2, built: 73, thinking: 96, quality: 79, note: 'Recorded, no score change (U309): AKP weights now credit only the lead AKP with the outcomes that follow it (the mood change after it and whether the next chapter is played; supporting AKPs a labelled 0.25 share), and the learned-weights variant is run under 20 seeds with a median and a 10–90% band. Across the seeds its picks beat random in 17 of 20 and its mood uplift beat the control in 15 of 20, but the response it finds is our own assumption, hidden from the brain, and the credit change itself did not beat the old equal split (10 better, 10 worse). U308 kept the learning judgement at 94 “until a run shows the weights find the better practice”: across seeds they now do, but only a practice response we planted ourselves, so the judgement stays 94 until the product owner decides whether a planted signal counts (open). Thinking, production and quality are unchanged.' },
  { version: 'v13', date: '2026-12-18', real: 2, built: 73, thinking: 96, quality: 79, note: 'Recorded, no score change (U310): Iteration 2nd shows every new insight the brain makes from data on a card after the chapter it fires in (5 → 42 of 44 seen). No persona rule reads a card, so as our rules are no outcome moved; under a labelled assumption set before looking (a new insight +0.04 on the next play chance, a repeat −0.02) it did slightly worse (2/4/4 → 2/3/5), because the brain repeats one insight. The brain itself is unchanged (same rules, same insights); only where they are shown changed, and the learned-weights variant re-run under it is identical. No real-user evidence, so the learning judgement stays 94 and thinking, production and quality are unchanged.' },
  { version: 'v14', date: '2026-12-18', real: 2, built: 73, thinking: 96, quality: 79, note: 'Recorded, no score change (U311): Iteration 3rd ran five changes at once against Iteration 2nd under the same reality: real exchanges (people answer like people; the check-in asked as a face, a word or now and then a number, which the brain reads as a band), AI replies as varied as the app’s chat, life events (assumption A-life), an insight once and again only when it changes, and an Insight agent scored on what follows its actions. More people reached the StateFlip in 12 of 20 seeds, but mostly because coarser check-ins make the brain’s falling-mood referral fire less (safety pauses fewer in 13 of 20) while what people felt did not change: a question for the clinical lead, not better thinking. No real-user evidence, so the learning judgement stays 94 and thinking, production and quality are unchanged.' },
  { version: 'v15', date: '2026-12-18', real: 2, built: 73, thinking: 96, quality: 79, note: 'Recorded, no score change (U312): Iteration 4th let the learning loop choose the lead practice from far more of the catalogue (152 AKPs instead of the plan’s own two to four per stage). Against its improvement test, written before it ran, it was not better: in a big pool the learner spent most choices exploring (72%, 115 of 170 weights learnt from one update or none). One fix justified by that diagnosis (a shortlist of 7 per stage by evidence, sized by the exploration budget) and a rerun: still not better than the plan’s own leads, so we stopped. The machine choosing among more practices is built and tested; it does not yet beat the plan without real-user evidence, so the learning judgement stays 94 and thinking, production and quality are unchanged.' },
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
    status: (f) => `${fmt(f.akpCore)} core AKPs, ${f.akpBackendScore}% ready for the backend`,
    raise: 'Complete wellness expert review of the core AKPs and attach published citations where available.',
    indicators: (f) => [
      c('kit', 'built', 'StateFlips the core can fill', of(f.flipsKitReady, f.flips), share(f.flipsKitReady, f.flips), 'StateFlips that find a script, voice, music and image AKP in the core ÷ all StateFlips.'),
      c('health', 'built', 'AKP 3.0 structural checks passing', of(f.healthChecksGood, f.healthChecks), share(f.healthChecksGood, f.healthChecks), 'AKP 3.0 backend-readiness checks passing at 100% (schema, ids, naming, orphans, taxonomy, duplicates, coverage, contract, fingerprint, chapter plans) ÷ all checks.'),
      c('live', 'built', 'AKPs not dormant', of(f.akpCore + f.akpExtended, f.akpTotal), share(f.akpCore + f.akpExtended, f.akpTotal), '(Core + extended) ÷ all AKPs.'),
      c('backend', 'real', 'Ready for the backend to consume', `${f.akpBackendScore} / 100`, f.akpBackendScore, 'The mean of ten checks on the AKP 3.0 records: schema, ids, naming, orphans, taxonomy, duplicates, StateFlip coverage, a JSON contract, a version fingerprint and chapter data. Review and evidence do not count.'),
    ],
  },
  wellness: {
    name: 'Wellness model',
    status: (f) => `${fmt(f.flips)} StateFlips, ${fmt(f.flipsWithPlan)} with a chapter plan`,
    raise: 'Review the top model-composed draft plans by persona demand, then measure sleep outcomes on real pilot users.',
    indicators: (f) => [
      c('defined', 'built', 'StateFlips defined', fmt(f.flips), share(f.flips, 125), 'StateFlips with a bad state, a good state and milestones ÷ the 125 planned.'),
      c('plans', 'built', 'StateFlips with a chapter plan', of(f.flipsWithPlan, f.flips), share(f.flipsWithPlan, f.flips), 'StateFlips whose every chapter names its AKPs ÷ all StateFlips. 7 are hand-curated (sleep, stress, anxiety, low mood, loneliness, recovery, body stress) and 118 are deterministic safety-filtered model-composed drafts awaiting wellness review.'),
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

export interface ThinkingPart {
  id: ThinkingPartId
  name: string
  weight: number
  score: number
  /** Where the score comes from, in one line. */
  source: string
}

export interface Readiness {
  version: string
  lastReviewed: string
  /** Production readiness: the real side of every dimension but the thinking-side ones, re-weighted to 100%. */
  real: number
  /** Model thinking readiness, 0–100. */
  thinking: number
  thinkingParts: ThinkingPart[]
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
  const built = clamp(dimensions.reduce((t, d) => t + d.weight * d.built, 0))
  const prod = dimensions.filter((d) => !THINKING_REAL.has(d.id))
  const prodWeight = prod.reduce((t, d) => t + d.weight, 0)
  const real = clamp(prod.reduce((t, d) => t + d.weight * d.real, 0) / prodWeight)
  const thinkingParts = thinkingOf(f, dimensions, cfg)
  const thinking = clamp(thinkingParts.reduce((t, p) => t + p.weight * p.score, 0))
  return { dimensions, real, built, thinking, thinkingParts }
}

/** Production weight of a dimension: its weight re-scaled over the dimensions that count for production. */
export function productionWeight(id: DimensionId, cfg: ReadinessConfig = READINESS_CONFIG): number {
  if (THINKING_REAL.has(id)) return 0
  const sum = DIMENSION_IDS.filter((x) => !THINKING_REAL.has(x)).reduce((t, x) => t + cfg.weights[x], 0)
  return cfg.weights[id] / sum
}

function thinkingOf(f: BrainFacts, dims: DimensionResult[], cfg: ReadinessConfig): ThinkingPart[] {
  const dim = (id: DimensionId) => dims.find((d) => d.id === id)!
  const w = cfg.thinking.weights
  const parts: Omit<ThinkingPart, 'weight'>[] = [
    { id: 'akp', name: 'AKP knowledge base', score: clamp(f.akpBackendScore), source: 'AKP readiness for the backend team: ten checks on the records.' },
    { id: 'flips', name: 'StateFlip and chapter models', score: dim('wellness').built, source: 'Wellness model, design side: StateFlips defined, chapter plans, our judgement.' },
    { id: 'personas', name: 'Persona set', score: dim('personal').built, source: 'Personalisation, design side: clusters covered, personas matched by meaning, our judgement.' },
    { id: 'judge', name: 'Causal network and AI Judge', score: dim('learning').built, source: 'Learning loop, design side: the AI Judge and tournament are simulations.' },
    { id: 'recommend', name: 'Recommendation logic', score: dim('knowledge').built, source: 'Knowledge base, design side: StateFlips the core can fill, health checks, live AKPs, our judgement.' },
    { id: 'simulator', name: 'Simulator', score: mean([dim('measure').built, dim('business').built]), source: 'Mean of Measurement and Business, design side: targets defined and reached in the model.' },
    { id: 'design', name: 'Design maturity of the brain', score: clamp(cfg.thinking.design.score), source: `Our judgement: ${cfg.thinking.design.why}` },
  ]
  return parts.map((p) => ({ ...p, weight: w[p.id] }))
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
  return { version: cfg.version, lastReviewed: cfg.lastReviewed, real: base.real, built: base.built, thinking: base.thinking, thinkingParts: base.thinkingParts, stage: STAGES[si], next: STAGES[si + 1] ?? null, dimensions: base.dimensions, blockers }
}

/** Readiness on a design (U262): 10+ uses today's configuration, anything else production's (v5) with its historical facts snapshot. Production readiness is the same on both. */
export function readinessOn(design: number): Readiness {
  return readiness(design >= 10 ? brainFacts() : factsForV5(brainFacts()), design >= 10 ? READINESS_CONFIG : READINESS_CONFIG_V5)
}

/** StateFlips with a chapter plan before U260: sleep only. */
export const PLANS_BEFORE = 1

/** The readiness before the approved features shipped (U260 before → after): the v5 judgements and sleep as the only plan. */
export function readinessBefore(): Readiness {
  return readiness({ ...factsForV5(brainFacts()), flipsWithPlan: PLANS_BEFORE }, READINESS_BEFORE)
}

/* ======================================================== AKP readiness */

/**
 * AKP readiness (U233, J322): readiness for the backend team to consume the
 * AKP knowledge base. The score is `akpBackendReadiness()` (ten checks on the
 * AKP 3.0 records) and IS the Knowledge base dimension's real score, so the
 * dashboard shows it twice and counts it once. Review status, evidence level,
 * a safety list and chapter content input are a validation checklist:
 * information only, never scored, never a blocker or a lever.
 */
export interface ValidationItem {
  id: 'review' | 'evidence' | 'safety' | 'chapters'
  title: string
  status: string
  line: string
}

export interface AkpReadiness {
  /** 0–100, the Knowledge base dimension's real score. */
  score: number
  built: number
  weight: number
  dimension: DimensionId
  criteria: AkpBackendReadiness['criteria']
  /** What to do next: engineering steps, biggest gain first, in knowledge-base points. */
  levers: AkpBackendReadiness['levers']
  /** What AKP covers: information only. */
  covers: {
    total: number
    functions: { name: string; count: number }[]
    subBranches: number
    tiers: { core: number; extended: number; dormant: number }
    flips: number
    chapterPlans: number
    fields: { name: string; what: string }[]
  }
  /** Not counted. */
  validation: ValidationItem[]
}

/** What one AKP record holds, in plain words. */
export const AKP_RECORD_FIELDS: { name: string; what: string }[] = [
  { name: 'Id', what: 'A stable id: function, dimension and number' },
  { name: 'Name', what: 'Four words or fewer, sentence case' },
  { name: 'Function and dimension', what: 'Wellness, Product, Business, Brand or Analysis, and the area inside it' },
  { name: 'Sub-branch', what: 'The Wellness sub-branch or the Business dimension code' },
  { name: 'Layer', what: 'Outcome, mechanism, method, technique, skill, person context or signal' },
  { name: 'Media', what: 'Script, voice, music, image or video, for a media AKP' },
  { name: 'Tier', what: 'Core, extended or dormant, with the reason' },
  { name: 'Links', what: 'The StateFlips it serves and the chapters it is used in' },
  { name: 'Earlier ids', what: 'The sheet id and the previous id, kept so nothing is lost' },
]

export function akpReadiness(f: BrainFacts = brainFacts(), cfg: ReadinessConfig = READINESS_CONFIG): AkpReadiness {
  const s = akp3Summary()
  const rows = akp3()
  const b = akpBackendReadiness()
  const k = score(f, cfg).dimensions.find((d) => d.id === 'knowledge')!
  const gain = (pts: number) => score({ ...f, akpBackendScore: Math.min(100, f.akpBackendScore + pts) }, cfg).dimensions.find((d) => d.id === 'knowledge')!.real - k.real
  const reviewed = s.byReview.reviewed + s.byReview.approved
  return {
    score: k.real,
    built: k.built,
    weight: k.weight,
    dimension: 'knowledge',
    criteria: b.criteria,
    levers: b.levers.map((l) => ({ ...l, points: gain(l.points) })),
    covers: {
      total: s.total,
      functions: s.byFunction.map((x) => ({ name: x.fn, count: x.total })),
      subBranches: new Set(rows.filter((r) => r.fn === 'Wellness' && r.sub).map((r) => r.sub)).size,
      tiers: { core: s.byTier.core, extended: s.byTier.extended, dormant: s.byTier.dormant },
      flips: f.flips,
      chapterPlans: f.flipsWithPlan,
      fields: AKP_RECORD_FIELDS,
    },
    validation: [
      { id: 'review', title: 'Expert review of core AKPs', status: `${fmt(reviewed)} of ${fmt(s.byTier.core)} reviewed`, line: 'A wellness expert reads the core: name, definition, source and claim.' },
      { id: 'evidence', title: 'Evidence sources', status: `${fmt(s.byEvidence['evidence-backed'])} evidence-backed, ${fmt(s.byEvidence['practice-based'])} practice-based, ${fmt(s.byEvidence.draft)} draft`, line: 'A published source named on the AKP itself, where one exists.' },
      { id: 'safety', title: 'Contraindications and safety list', status: 'Not started', line: 'Which techniques to avoid, and for whom; no AKP carries this yet.' },
      { id: 'chapters', title: 'Chapter content input', status: `${fmt(f.flipsWithPlan)} of ${fmt(f.flips)} StateFlips (${CURATED_FLIP_IDS.length} curated, ${fmt(f.flipsWithPlan - CURATED_FLIP_IDS.length)} draft)`, line: '7 StateFlips have hand-curated chapter plans and 118 have deterministic safety-filtered draft plans awaiting wellness review.' },
    ],
  }
}
