/**
 * AKP Strategic Intelligence for Admin → AI brain → Dashboard.
 *
 * Pure, deterministic, read-only views over the live admin models:
 *   1. `akpWatchlist()` — Chapter plan curation queue (7 curated vs 118
 *      model-composed drafts, prioritized by persona v5 demand) and tight
 *      contested draft-won champion slots where evidence curation lifts
 *      therapeutic reliability fastest.
 *   2. `akpUnitEconomics()` — AKP uplift attribution (`ROLE_SHARE`) side-by-side
 *      with real Fast-preset and Balanced-preset generation costs, plus modelled
 *      phase-level image caching savings.
 *   3. `identityAkpCoverage()` — Live audit of all 12 Wellness Identity Grand
 *      dimensions (`ID-G01`…`ID-G12`) against what is active in the app,
 *      modelled in Admin only, or not yet wired, with a prioritized wiring order.
 *   4. `pilotGateTracker()` — The 6 launch validation gates reading canonical
 *      targets from `productGoals.ts` (never hardcoded target literals) alongside
 *      `marketValidation.ts` simulated P50s, live pilot counts (`REAL_WORLD`),
 *      and the 3-layer outcome verification blueprint ready for the AI Judge.
 *
 * All figures derived from existing models; modelled economics and simulated
 * validation are explicitly labelled and never presented as measured user data.
 */
import { presetBudget } from './aiSpeedQuality'
import { ROLE_SHARE } from './akpInsights'
import { REAL_WORLD } from './brainReadiness'
import { champions, type Champion } from './champions'
import { chapterTotals, CURATED_FLIP_IDS, PLANNED_FLIP_IDS } from './chapters'
import { allPlanCatalog } from './flipPlans'
import { validate, type CriterionId as SmvCriterionId } from './marketValidation'
import { conditionsV4 } from './personaConditionV4'
import { IDENTITY_DIMENSIONS, type IdentityKey } from './personaIdentityV4'
import { generatePersonasV5 } from './personasV5'
import { goal, type MetricId, type Unit } from './productGoals'
import { resolvedFlip } from './simulationQuality'
import type { Layer } from './stateFlipSleep'

/* ================================================= 1. Bottleneck Watchlist */

export interface PlanQueueItem {
  flip: string
  title: string
  dimension: string
  /** Number of the 1,000 simulated persona v5 agents whose primary StateFlip resolves here. */
  demandAgents: number
  firstLeadId: string
  firstLeadName: string
  coreLeadsShare: number
  status: 'model-composed draft'
}

export interface ContestedDraftSlot {
  flip: string
  flipTitle: string
  slot: Champion['slot']
  championId: string
  championName: string
  evidence: Champion['evidence']
  headToHead: number
  margin: number
  runnerUpName: string
  runnerUpEvidence: Champion['evidence']
}

export interface AkpWatchlist {
  plans: {
    total: number
    curated: number
    modelComposed: number
    curatedShare: number
    topReviewQueue: PlanQueueItem[]
  }
  champions: {
    totalSlots: number
    evidenceBackedWon: number
    practiceBasedWon: number
    draftWon: number
    contestedDraftWon: number
    tightestDraftSlots: ContestedDraftSlot[]
  }
}

let WATCHLIST_CACHE: AkpWatchlist | undefined

/** Surfaces the highest-impact curation priorities across 125 plans and 500 champion slots. */
export function akpWatchlist(): AkpWatchlist {
  if (WATCHLIST_CACHE) return WATCHLIST_CACHE
  const conds = conditionsV4()
  const demand = new Map<string, number>()
  for (const p of generatePersonasV5()) {
    const f = resolvedFlip(p, conds.get(p.baseId))
    demand.set(f.id, (demand.get(f.id) ?? 0) + 1)
  }

  const catalog = allPlanCatalog()
  const topReviewQueue: PlanQueueItem[] = catalog
    .filter((entry) => entry.origin === 'model-composed')
    .map((entry) => ({
      flip: entry.flip,
      title: entry.title,
      dimension: entry.dimension,
      demandAgents: demand.get(entry.flip) ?? 0,
      firstLeadId: entry.firstLeadId,
      firstLeadName: entry.firstLeadName,
      coreLeadsShare: entry.coreLeadsShare,
      status: 'model-composed draft' as const,
    }))
    .sort((a, b) => b.demandAgents - a.demandAgents || a.flip.localeCompare(b.flip))
    .slice(0, 10)

  const champs = champions()
  const contestedDrafts = champs.filter((c) => c.evidence === 'draft' && c.contested && c.challengers.length > 0)
  const tightestDraftSlots: ContestedDraftSlot[] = [...contestedDrafts]
    .sort((a, b) => a.headToHead - b.headToHead || a.margin - b.margin || a.flip.localeCompare(b.flip) || a.slot.localeCompare(b.slot))
    .slice(0, 10)
    .map((c) => ({
      flip: c.flip,
      flipTitle: c.flipTitle,
      slot: c.slot,
      championId: c.id,
      championName: c.name,
      evidence: c.evidence,
      headToHead: c.headToHead,
      margin: c.margin,
      runnerUpName: c.challengers[0].name,
      runnerUpEvidence: c.challengers[0].evidence,
    }))

  WATCHLIST_CACHE = {
    plans: {
      total: PLANNED_FLIP_IDS.length,
      curated: CURATED_FLIP_IDS.length,
      modelComposed: PLANNED_FLIP_IDS.length - CURATED_FLIP_IDS.length,
      curatedShare: PLANNED_FLIP_IDS.length ? CURATED_FLIP_IDS.length / PLANNED_FLIP_IDS.length : 0,
      topReviewQueue,
    },
    champions: {
      totalSlots: champs.length,
      evidenceBackedWon: champs.filter((c) => c.evidence === 'evidence-backed').length,
      practiceBasedWon: champs.filter((c) => c.evidence === 'practice-based').length,
      draftWon: champs.filter((c) => c.evidence === 'draft').length,
      contestedDraftWon: contestedDrafts.length,
      tightestDraftSlots,
    },
  }
  return WATCHLIST_CACHE
}

/* ========================================== 2. Attribution × Unit Economics */

export type EconSlot = 'script' | 'voice' | 'music' | 'image'
export const ECON_SLOTS: EconSlot[] = ['script', 'voice', 'music', 'image']
export const ECON_SLOT_LABEL: Record<EconSlot, string> = {
  script: 'Script (Lead + Support)',
  voice: 'Voice (TTS)',
  music: 'Music bed',
  image: 'Cover image',
}

export interface SlotEconomics {
  slot: EconSlot
  label: string
  /** Fresh-render cost in USD under the Fast preset (aiSpeedQuality.ts). */
  fastCostUsd: number
  /** Share of Fast-preset fresh-render cost, 0–1. */
  fastCostShare: number
  /** Mean chapter cost in USD under the Balanced chapter preset (chapters.ts). */
  balancedCostUsd: number
  /** Share of Balanced chapter cost, 0–1. */
  balancedCostShare: number
  /** Mean modelled therapeutic uplift share across Mood, Habit and Skill phases, 0–1. */
  upliftShare: number
  /** Uplift share broken down by phase. */
  upliftByPhase: Record<Layer, number>
  /** Ratio of uplift share to Fast cost share (null when cost is $0). */
  upliftToCostRatio: number | null
  note: string
}

export interface CachingScenario {
  id: string
  title: string
  detail: string
  beforeCostUsd: number
  afterCostUsd: number
  savingsPerSessionUsd: number
  savingsPct: number
  savingsPer1000SessionsUsd: number
  upliftPreservedPct: number
  label: 'Modelled'
}

export interface AkpUnitEconomics {
  fastPresetName: string
  fastFreshRenderUsd: number
  fastEffectiveCostUsd: number
  balancedMeanChapterUsd: number
  slots: SlotEconomics[]
  scenarios: CachingScenario[]
  note: string
}

const PHASES: Layer[] = ['mood', 'habit', 'skill']

function slotUplift(slot: EconSlot, phase: Layer): number {
  const r = ROLE_SHARE[phase]
  if (slot === 'script') return r.Leads + r.Supports
  if (slot === 'voice') return r.Voice
  if (slot === 'music') return r.Music
  return r.Image
}

let ECON_CACHE: AkpUnitEconomics | undefined

/** Combines AKP uplift attribution with real supplier costs and modelled caching savings. */
export function akpUnitEconomics(): AkpUnitEconomics {
  if (ECON_CACHE) return ECON_CACHE
  const fast = presetBudget('fast')
  const bal = chapterTotals()
  const fastFresh = ECON_SLOTS.reduce((t, s) => t + fast.costByMedia[s], 0)
  const balPerCh = Object.fromEntries(ECON_SLOTS.map((s) => [s, bal.byMedia[s] / bal.chapters])) as Record<EconSlot, number>
  const balTotal = ECON_SLOTS.reduce((t, s) => t + balPerCh[s], 0)

  const pct0 = (x: number) => `${Math.round(x * 100)}%`
  const fastShareOf = (s: EconSlot) => (fastFresh > 0 ? fast.costByMedia[s] / fastFresh : 0)
  const notes: Record<EconSlot, string> = {
    script: 'Highest therapeutic leverage (~64% of uplift) at under 1% of generation cost.',
    voice: `Dominant variable cost (${pct0(fastShareOf('voice'))} of Fast fresh render) — optimise via length pacing and AKP-combo caching.`,
    music: 'Pre-cached licensed beds bring marginal cost to $0 while keeping ~13% of chapter uplift.',
    image: `Lowest therapeutic uplift (~9%) yet ${pct0(fastShareOf('image'))} of Fast fresh cost (and ${pct0(balTotal > 0 ? balPerCh.image / balTotal : 0)} on Balanced) — prime target for StateFlip × phase caching.`,
  }

  const slots: SlotEconomics[] = ECON_SLOTS.map((slot) => {
    const upliftByPhase = {
      mood: slotUplift(slot, 'mood'),
      habit: slotUplift(slot, 'habit'),
      skill: slotUplift(slot, 'skill'),
    }
    const upliftShare = PHASES.reduce((t, ph) => t + upliftByPhase[ph], 0) / PHASES.length
    const fastCostUsd = fast.costByMedia[slot]
    const fastCostShare = fastFresh > 0 ? fastCostUsd / fastFresh : 0
    const balancedCostUsd = balPerCh[slot]
    const balancedCostShare = balTotal > 0 ? balancedCostUsd / balTotal : 0
    return {
      slot,
      label: ECON_SLOT_LABEL[slot],
      fastCostUsd,
      fastCostShare,
      balancedCostUsd,
      balancedCostShare,
      upliftShare,
      upliftByPhase,
      upliftToCostRatio: fastCostShare > 0 ? upliftShare / fastCostShare : null,
      note: notes[slot],
    }
  })

  // Modelled caching scenario 1: cache cover images per StateFlip × phase (375 images total → ~95% cache hit).
  const imageCacheHit = 0.95
  const fastImageSaved = fast.costByMedia.image * imageCacheHit * 0.8 // 0.8 = non-session-cached share in Fast preset (20% whole-session cache)
  const fastAfterImageCache = Math.max(0, fast.costPerSession - fastImageSaved)

  // Modelled caching scenario 2: Balanced chapter preset with 95% image cache + cached music beds.
  const balAfterCache = balPerCh.script + balPerCh.voice + balPerCh.image * (1 - imageCacheHit)
  const balSaved = Math.max(0, balTotal - balAfterCache)

  const scenarios: CachingScenario[] = [
    {
      id: 'fast-phase-image-cache',
      title: 'Cache cover images per StateFlip × phase (Fast preset)',
      detail: 'Pre-render 375 phase covers (125 StateFlips × 3 phases) and reuse across users while keeping 100% of script, voice and music personalisation.',
      beforeCostUsd: fast.costPerSession,
      afterCostUsd: fastAfterImageCache,
      savingsPerSessionUsd: fastImageSaved,
      savingsPct: fast.costPerSession > 0 ? fastImageSaved / fast.costPerSession : 0,
      savingsPer1000SessionsUsd: fastImageSaved * 1000,
      upliftPreservedPct: 1,
      label: 'Modelled',
    },
    {
      id: 'balanced-media-cache',
      title: 'Pre-cached music beds + phase cover cache (Balanced preset)',
      detail: 'Move music to pre-generated AKP beds and reuse phase cover art; keeps full per-user script and voice generation intact.',
      beforeCostUsd: balTotal,
      afterCostUsd: balAfterCache,
      savingsPerSessionUsd: balSaved,
      savingsPct: balTotal > 0 ? balSaved / balTotal : 0,
      savingsPer1000SessionsUsd: balSaved * 1000,
      upliftPreservedPct: 1,
      label: 'Modelled',
    },
  ]

  ECON_CACHE = {
    fastPresetName: 'Fast (recommended)',
    fastFreshRenderUsd: fastFresh,
    fastEffectiveCostUsd: fast.costPerSession,
    balancedMeanChapterUsd: balTotal,
    slots,
    scenarios,
    note: 'Modelled from AKP role attribution shares and published supplier pricing. Real uplift per dollar awaits pilot check-ins and supplier invoices.',
  }
  return ECON_CACHE
}

/* ========================================== 3. Identity AKP Coverage Audit */

export type IdentityWiringStatus = 'active' | 'modelled-only' | 'unwired'

export interface IdentityDimensionAudit {
  key: IdentityKey
  akp: string
  name: string
  lightCount: number
  status: IdentityWiringStatus
  whereUsed: string
  nextStep: string
  wirePriority: number | null
}

export interface IdentityAkpCoverage {
  total: number
  active: number
  modelledOnly: number
  unwired: number
  activePct: number
  modelledOrActivePct: number
  dimensions: IdentityDimensionAudit[]
  nextWireOrder: IdentityDimensionAudit[]
}

const IDENTITY_AUDIT_META: Record<IdentityKey, { status: IdentityWiringStatus; whereUsed: string; nextStep: string; wirePriority: number | null }> = {
  outcomes: {
    status: 'active',
    whereUsed: 'Consumer onboarding goal, brief matcher and StateFlip journey selection.',
    nextStep: 'Persist longitudinal goal switches once accounts are live.',
    wirePriority: null,
  },
  emotional: {
    status: 'active',
    whereUsed: 'Pre→Post check-in mood rating and next-chapter steering rules.',
    nextStep: 'Pair daily check-ins with 14-day validated anchors in the pilot.',
    wirePriority: null,
  },
  regulation: {
    status: 'active',
    whereUsed: 'Sound/modality choice and practice family selection in chapter plans.',
    nextStep: 'Learn user-specific regulation preference from completed chapters.',
    wirePriority: null,
  },
  preferences: {
    status: 'active',
    whereUsed: 'Session length (3–8 min), preferred reminder time and voice/tempo settings.',
    nextStep: 'Auto-adjust reminder hour from real play timestamps on backend.',
    wirePriority: null,
  },
  risks: {
    status: 'modelled-only',
    whereUsed: 'Safety screen and AI-labelled AKP contraindication list in Admin & staging.',
    nextStep: 'Wire stored health flags and clinician-reviewed rules before opening pilot.',
    wirePriority: 1,
  },
  capacity: {
    status: 'modelled-only',
    whereUsed: 'Mood → Habit → Skill phase progression and repetition model in Admin.',
    nextStep: 'Track per-user mastery level so repeat listeners unlock Skill chapters sooner.',
    wirePriority: 2,
  },
  cognitive: {
    status: 'modelled-only',
    whereUsed: 'Persona Identity v4 (analytic/intuitive/narrative/somatic & cognitive load).',
    nextStep: 'Pass cognitive load into script prompt to trim word density on high-load days.',
    wirePriority: 3,
  },
  archetype: {
    status: 'modelled-only',
    whereUsed: 'Persona Identity v4 life-situation archetypes (Caregiver, Achiever, Seeker…).',
    nextStep: 'Use archetype to frame check-in recaps and encouragement copy.',
    wirePriority: 5,
  },
  culture: {
    status: 'unwired',
    whereUsed: 'Defined in taxonomy (language, secular vs spiritual framing); not driving copy yet.',
    nextStep: 'Respect secular-only vs spiritual language toggle in script generation.',
    wirePriority: 4,
  },
  relational: {
    status: 'unwired',
    whereUsed: 'Defined in taxonomy (solo vs social support context); not wired.',
    nextStep: 'Tailor loneliness and relationship StateFlip prompts to solo vs paired context.',
    wirePriority: 6,
  },
  values: {
    status: 'unwired',
    whereUsed: 'Defined in taxonomy (purpose, balance, belonging, security); not wired.',
    nextStep: 'Surface personal values inside monthly recap reflections.',
    wirePriority: 7,
  },
  meta: {
    status: 'unwired',
    whereUsed: 'Defined in taxonomy (identity uncertainty, drift and versioning); not wired.',
    nextStep: 'Track profile confidence decay and re-verify identity after 30 quiet days.',
    wirePriority: 8,
  },
}

let IDENTITY_CACHE: IdentityAkpCoverage | undefined

/** Audits all 12 Wellness Identity dimensions against live app usage vs Admin-only models. */
export function identityAkpCoverage(): IdentityAkpCoverage {
  if (IDENTITY_CACHE) return IDENTITY_CACHE
  const dimensions: IdentityDimensionAudit[] = IDENTITY_DIMENSIONS.map((d) => {
    const m = IDENTITY_AUDIT_META[d.key]
    return {
      key: d.key,
      akp: d.akp,
      name: d.name,
      lightCount: d.light.length,
      status: m.status,
      whereUsed: m.whereUsed,
      nextStep: m.nextStep,
      wirePriority: m.wirePriority,
    }
  })
  const active = dimensions.filter((d) => d.status === 'active').length
  const modelledOnly = dimensions.filter((d) => d.status === 'modelled-only').length
  const unwired = dimensions.filter((d) => d.status === 'unwired').length
  const total = dimensions.length
  const nextWireOrder = dimensions
    .filter((d) => d.wirePriority !== null)
    .sort((a, b) => (a.wirePriority ?? 99) - (b.wirePriority ?? 99))

  IDENTITY_CACHE = {
    total,
    active,
    modelledOnly,
    unwired,
    activePct: Math.round((active / total) * 100),
    modelledOrActivePct: Math.round(((active + modelledOnly) / total) * 100),
    dimensions,
    nextWireOrder,
  }
  return IDENTITY_CACHE
}

/* ======================================= 4. Pilot Launch Gate & 3-Layer Spec */

export interface PilotGateRow {
  id: SmvCriterionId
  label: string
  unit: Unit
  better: 'up' | 'down'
  /** Canonical target read directly from productGoals.ts (never hardcoded). */
  target: number
  simulatedP50: number
  simulatedP10: number
  simulatedP90: number
  simulatedPass: boolean
  /** Always null while REAL_WORLD.realUsers === 0. */
  pilotLiveValue: number | null
  pilotStatus: string
}

export interface OutcomeLayerSpec {
  layer: 1 | 2 | 3
  id: 'daily' | 'anchor-14d' | 'wearable-7d'
  title: string
  cadence: string
  instruments: string
  roleInJudge: string
  status: 'specified' | 'awaiting-pilot'
}

export interface PilotGateTracker {
  pilotUsersLive: number
  pilotUsersTarget: number
  telemetryLive: boolean
  simulatedPassed: number
  totalGates: number
  gates: PilotGateRow[]
  outcomeLayers: OutcomeLayerSpec[]
}

const PILOT_TARGET_USERS = 60

export const THREE_LAYER_OUTCOME_SPEC: OutcomeLayerSpec[] = [
  {
    layer: 1,
    id: 'daily',
    title: 'Daily Pre → Post Micro-Signal',
    cadence: 'Before and after each chapter (< 10 seconds)',
    instruments: 'Single-item 0–10 state rating plus helped / same / worse steering check-in',
    roleInJudge: 'Immediate session reward signal: steers chapter pacing, practice swaps and dose adjustments.',
    status: 'specified',
  },
  {
    layer: 2,
    id: 'anchor-14d',
    title: '14-Day Validated Anchor',
    cadence: 'Baseline, Day 14, Day 28 and Day 42',
    instruments: 'ISI-2 (sleep), PHQ-4 / GAD-2 (anxiety & mood), plus one daily-function anchor',
    roleInJudge: 'Ground-truth therapeutic calibration: verifies genuine state improvement beyond short-term mood lift or streaks.',
    status: 'awaiting-pilot',
  },
  {
    layer: 3,
    id: 'wearable-7d',
    title: '7-Day Wearable & Behavioural Trend',
    cadence: 'Rolling 7-day window (consented sources only)',
    instruments: 'Sleep duration, night wakings, HRV recovery trend and weekly chapter completion rhythm',
    roleInJudge: 'Passive triangulation signal: cross-checks subjective ratings against physiological recovery and habit persistence.',
    status: 'awaiting-pilot',
  },
]

let PILOT_CACHE: PilotGateTracker | undefined

/** Connects canonical productGoals targets, v11 simulated gates, honest live pilot status, and the 3-layer outcome blueprint. */
export function pilotGateTracker(): PilotGateTracker {
  if (PILOT_CACHE) return PILOT_CACHE
  const sim = validate('v11')
  const liveUsers = REAL_WORLD.realUsers
  const pilotStatus = liveUsers === 0 ? `0 / ${PILOT_TARGET_USERS} users · awaiting backend` : `${liveUsers} / ${PILOT_TARGET_USERS} users active`

  const gates: PilotGateRow[] = sim.criteria.map((c) => {
    const g = goal(c.id as MetricId)
    return {
      id: c.id,
      label: g.label,
      unit: g.unit,
      better: g.better,
      target: g.target,
      simulatedP50: c.p50,
      simulatedP10: c.p10,
      simulatedP90: c.p90,
      simulatedPass: c.pass,
      pilotLiveValue: null,
      pilotStatus,
    }
  })

  PILOT_CACHE = {
    pilotUsersLive: liveUsers,
    pilotUsersTarget: PILOT_TARGET_USERS,
    telemetryLive: liveUsers > 0 && REAL_WORLD.validatedScalesLive > 0,
    simulatedPassed: gates.filter((g) => g.simulatedPass).length,
    totalGates: gates.length,
    gates,
    outcomeLayers: THREE_LAYER_OUTCOME_SPEC,
  }
  return PILOT_CACHE
}
