/**
 * Feature analysis on AKP 2.1 (U212, J296): the Command Center's minimum
 * viable feature set and its AKP readiness, redone under the 2.1 structure and
 * prepared for the business owner's yes. It reads the live modules and never
 * writes to them: the live features, metrics and catalogue are copied, and
 * featuresV21.test.ts proves the live outputs are the same before and after.
 *
 * What changes against the live analysis (2.0):
 *   (a) Every AKP a feature needs is mapped to its 2.1 id (naming v2), and the
 *       feature gains Business slots: one per Business dimension (of the 18)
 *       the feature acts on. A slot is filled when that dimension holds at
 *       least one Business AKP; the AKPs behind it are that dimension's.
 *       Product and Wellness slots are the live ones (2.1 leaves Product as it
 *       is and adds a sub-branch inside Wellness, which renames, not adds).
 *   (b) Lifts: where buyer agent v2 gives evidence, it is added as a lift on
 *       “chooses Plus” (v2 measures buying). Each lift is labelled evidence or assumption.
 *   (c) The MVP set is re-selected with the live search (selectMvp) on the
 *       prepared features, same budget (10) and weights.
 */

import { applyLifts, brainMetrics, candidateFeatures, CORE_FNS, EFFORT_COST, functionChance, stageChance, STATED_TO_REAL, type BrainMetric, type Feature } from '../../data/aiBrain'
import { akps, type Akp } from '../../data/akps'
import { BUSINESS_18, businessDimOf } from '../../data/akpProposal21'
import { K, OBJECTION_LABEL, runV2Buyers, v2Tallies, type V2Buyer } from '../../data/buyerAgentV2'
import { DEFAULT_WEIGHTS, featureAkps, rankedOrder, readiness, selectMvp, targetRows, type Readiness, type Selection } from '../../data/commandCenter'
import { namingV2 } from '../naming/namingV2'

/** The Command Center's default budget (CommandCenterPage). */
export const BUDGET = 10

export type LiftKind = 'evidence' | 'assumption'

export interface LabelledLift { metric: string; by: number; kind: LiftKind; why: string }

/** The Business dimensions (ids of the 18) each feature acts on. Ours, a draft to review. */
export const FEATURE_BUSINESS_DIMS: Record<string, string[]> = {
  persist: ['BD03', 'BD13'],
  'progress-upgrade': ['BD11', 'BD04'],
  'checkin-once': ['BD13'],
  calendar: ['BD13'],
  adaptive: ['BD12'],
  'free-week': ['BD08', 'BD07'],
  refund: ['BD06', 'BD14'],
  'sf-journey': ['BD07', 'BD05'],
  'chapter-preview': ['BD05', 'BD10'],
  'creator-voice': ['BD09', 'BD05'],
  'data-line': ['BD06'],
  bahasa: ['BD07', 'BD09'],
  'need-help': [],
}

export const businessDimName = (id: string) => BUSINESS_18.find((d) => d.id === id)?.name ?? id

/* ---------------------------------------------------------- Evidence */

const r2 = (x: number) => Math.round(x * 100) / 100
const r3 = (x: number) => Math.round(x * 1000) / 1000


/** Buyers a fix would add: for each buyer it applies to, the chance to buy with the fix minus without (capped as the engine caps). */
function extraBuyers(bs: V2Buyer[], applies: (b: V2Buyer) => boolean, pWith: (b: V2Buyer) => number): number {
  return bs.filter((b) => b.price !== null && applies(b)).reduce((s, b) => s + Math.max(0, Math.min(0.95, pWith(b)) - b.p), 0)
}

export interface V2Evidence {
  n: number
  language: { objectors: number; extra: number; lift: number }
  trust: { objectors: number; extra: number; lift: number }
  topObjection: string
}

/**
 * What buyer agent v2 says about two features, computed from its buyers as
 * they are. Not in my language: the engine multiplies the chance by 0.3 for a
 * person who does not read English; Bahasa removes that factor. I don't trust
 * it yet: a creator's voice lifts a Doubtful or Wary buyer one state (the
 * same one-step lift a partner gives in v2). v2 measures buying, so the
 * evidence lands on “chooses Plus”: extra buyers ÷ n × the stated → real
 * discount (0.2). The live activation lift stays, labelled an assumption.
 */
export function v2Evidence(bs: V2Buyer[] = runV2Buyers()): V2Evidence {
  const n = bs.length
  const langExtra = extraBuyers(bs, (b) => b.objection === 'language', (b) => b.p / K.noEnglish)
  const trustExtra = extraBuyers(bs, (b) => b.objection === 'trust', (b) => (b.p / K.stateBuy[b.state]) * K.stateBuy[Math.min(4, b.state + 1)])
  const t = v2Tallies(bs)
  return {
    n,
    language: { objectors: bs.filter((b) => b.objection === 'language').length, extra: r2(langExtra), lift: r3((langExtra / n) * STATED_TO_REAL) },
    trust: { objectors: bs.filter((b) => b.objection === 'trust').length, extra: r2(trustExtra), lift: r3((trustExtra / n) * STATED_TO_REAL) },
    topObjection: OBJECTION_LABEL[t.objections[0].objection],
  }
}

/* ---------------------------------------------------- Prepared features */

/** Live lifts that already come from a buyer test (tests 8 and 9); the rest are assumptions. */
const LIVE_EVIDENCE = new Set(['sf-journey', 'chapter-preview'])

export interface PreparedFeature extends Feature {
  labelled: LabelledLift[]
  /** The live lifts, for the side-by-side. */
  liveLifts: Feature['lifts']
  liveConfidence: number
  changed: boolean
}

export function preparedFeatures(ev: V2Evidence = v2Evidence()): PreparedFeature[] {
  return candidateFeatures().map((f) => {
    const liveLifts = f.lifts.map((l) => ({ ...l }))
    const ev0 = LIVE_EVIDENCE.has(f.id)
    let labelled: LabelledLift[] = f.lifts.map((l) => ({ ...l, kind: ev0 ? 'evidence' : 'assumption', why: ev0 ? f.evidence : 'Assumed; no buyer agent run measures it.' }))
    if (f.id === 'bahasa') {
      labelled = [...labelled, { metric: 'f-plus', by: ev.language.lift, kind: 'evidence', why: `Buyer agent v2: “Not in my language” stops ${ev.language.objectors} of ${ev.n} buyers; in their language ${ev.language.extra} more would buy, × ${STATED_TO_REAL} for stated → real.` }]
    }
    if (f.id === 'creator-voice') {
      labelled = [...labelled, { metric: 'f-plus', by: ev.trust.lift, kind: 'evidence', why: `Buyer agent v2: “I don’t trust it yet” stops ${ev.trust.objectors} of ${ev.n} buyers; one state warmer, ${ev.trust.extra} more would buy, × ${STATED_TO_REAL} for stated → real.` }]
    }
    const lifts = labelled.map(({ metric, by }) => ({ metric, by }))
    const confidence = f.confidence
    return { ...f, confidence, liveConfidence: f.confidence, lifts, labelled, liveLifts, changed: JSON.stringify(lifts) !== JSON.stringify(liveLifts) || confidence !== f.confidence }
  })
}

/** Same ranking rule as the AI brain (impact × confidence ÷ effort), on the prepared lifts. */
export function preparedRanking(fs: PreparedFeature[] = preparedFeatures(), base: BrainMetric[] = brainMetrics()) {
  return fs
    .map((f) => {
      const after = applyLifts(base, [f])
      const impact = CORE_FNS.reduce((s, fn) => s + functionChance(after, fn) - functionChance(base, fn), 0)
      return { feature: f, impact, score: (impact * f.confidence) / EFFORT_COST[f.effort] }
    })
    .sort((a, b) => b.score - a.score)
}

/* -------------------------------------------------------- 2.1 readiness */

export interface FeatureAkps21 {
  id: string
  slots: number
  filled: number
  akpIds: string[]
  /** Needed AKPs whose id changes under 2.1. */
  idsChanged: number
  foundation: number
  reviewed: number
  business: { dim: string; name: string; akps: number }[]
}

const isReviewed = (a: Akp) => a.status !== 'draft' && a.status !== 'superseded draft'

let V2MAP: Map<string, { v2Id: string; idChanged: boolean }> | null = null
function v2Map() {
  if (!V2MAP) V2MAP = new Map(namingV2().map((r) => [r.id, { v2Id: r.v2Id, idChanged: r.idChanged }]))
  return V2MAP
}

/** A needed AKP's 2.1 id (naming v2), or its live id when it has no row. */
export const v2IdOf = (id: string) => v2Map().get(id)?.v2Id ?? id

export function featureAkps21(featureId: string, list: Akp[] = akps()): FeatureAkps21 {
  const live = featureAkps(featureId, list)
  const ids = new Set(live.akpIds)
  const biz = list.filter((a) => a.family === 'business')
  const dims = FEATURE_BUSINESS_DIMS[featureId] ?? []
  const business = dims.map((d) => {
    const mine = biz.filter((a) => businessDimOf(a) === d)
    mine.forEach((a) => ids.add(a.id))
    return { dim: d, name: businessDimName(d), akps: mine.length }
  })
  const v2 = v2Map()
  const byId = new Map(list.map((a) => [a.id, a]))
  const behind = [...ids].map((id) => byId.get(id)).filter((a): a is Akp => !!a)
  return {
    id: featureId,
    slots: live.slots + dims.length,
    filled: live.filled + business.filter((b) => b.akps > 0).length,
    akpIds: [...ids],
    idsChanged: [...ids].filter((id) => v2.get(id)?.idChanged).length,
    foundation: behind.filter((a) => a.foundation).length,
    reviewed: behind.filter(isReviewed).length,
    business,
  }
}

export interface Readiness21 extends Readiness { idsChanged: number; businessSlots: number; businessFilled: number }

export function readiness21(features: Pick<Feature, 'id'>[], list: Akp[] = akps()): Readiness21 {
  const per = features.map((f) => featureAkps21(f.id, list))
  const ids = new Set(per.flatMap((p) => p.akpIds))
  const byId = new Map(list.map((a) => [a.id, a]))
  const behind = [...ids].map((id) => byId.get(id)).filter((a): a is Akp => !!a)
  const v2 = v2Map()
  return {
    slots: per.reduce((s, p) => s + p.slots, 0),
    filled: per.reduce((s, p) => s + p.filled, 0),
    exist: ids.size,
    foundation: behind.filter((a) => a.foundation).length,
    reviewed: behind.filter(isReviewed).length,
    catalogue: list.length,
    catalogueReviewed: list.filter(isReviewed).length,
    idsChanged: [...ids].filter((id) => v2.get(id)?.idChanged).length,
    businessSlots: per.reduce((s, p) => s + p.business.length, 0),
    businessFilled: per.reduce((s, p) => s + p.business.filter((b) => b.akps > 0).length, 0),
  }
}

/* ------------------------------------------------------------ Compare */

export interface Side<R extends Readiness = Readiness> {
  selection: Selection
  /** Targets reached with the chosen set shipped, of the core targets. */
  reached: number
  targets: number
  readiness: R
}

export interface FeatureComparison {
  live: Side
  prepared: Side<Readiness21>
  added: string[]
  dropped: string[]
  evidence: V2Evidence
  features: PreparedFeature[]
  rankLive: string[]
  rankPrepared: string[]
}

function reachedCount(sel: Selection, base: BrainMetric[]) {
  const rows = targetRows(sel.chosen, base)
  return { reached: rows.filter((r) => stageChance({ ...r.metric, current: r.afterValue }) >= 1).length, targets: rows.length }
}

let CMP: FeatureComparison | null = null

/** Live (2.0) and prepared (2.1) side by side, same budget, weights and metrics. */
export function compareFeatures(): FeatureComparison {
  if (CMP) return CMP
  const base = brainMetrics()
  const list = akps()
  const liveRank = rankedOrder()
  const liveSel = selectMvp(BUDGET, DEFAULT_WEIGHTS, liveRank, base)
  const evidence = v2Evidence()
  const features = preparedFeatures(evidence)
  const ranked = preparedRanking(features, base).map((r) => r.feature)
  const prepSel = selectMvp(BUDGET, DEFAULT_WEIGHTS, ranked, base)
  const liveIds = liveSel.chosen.map((f) => f.id)
  const prepIds = prepSel.chosen.map((f) => f.id)
  CMP = {
    live: { selection: liveSel, ...reachedCount(liveSel, base), readiness: readiness(liveSel.chosen, list) },
    prepared: { selection: prepSel, ...reachedCount(prepSel, base), readiness: readiness21(prepSel.chosen, list) },
    added: prepIds.filter((id) => !liveIds.includes(id)),
    dropped: liveIds.filter((id) => !prepIds.includes(id)),
    evidence,
    features,
    rankLive: liveRank.map((f) => f.id),
    rankPrepared: ranked.map((f) => f.id),
  }
  return CMP
}
