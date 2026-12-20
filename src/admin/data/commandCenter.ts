import { applyLifts, brainMetrics, candidateFeatures, CORE_FNS, EFFORT_COST, FUNCTION_LABEL, functionChance, rankFeatures, stageChance } from './aiBrain'
import type { BrainMetric, Feature, FunctionId } from './aiBrain'
import { akps, CHAPTER_FAMILIES } from './akps'
import type { Akp } from './akps'
import { stateFlips } from './stateFlips'

/**
 * MVP Market-Fit Command Center (U198, J271; A49): "use the AKPs to identify
 * the minimum viable feature set". Everything here is pure and simulated:
 *
 * - Targets: the AI brain's MVP metrics (aiBrain.ts brainMetrics), each with
 *   its gap and a status.
 * - Selection: an exact search over every subset of the 13 candidate features
 *   (aiBrain.ts candidateFeatures; 2^12 subsets, the safety floor is fixed)
 *   for the set that maximises the weighted share of targets reached within
 *   an effort budget (S 1, M 2, L 4). Exact rather than greedy so a larger
 *   budget can never pick a worse set (monotonic). Ties: lower cost, fewer
 *   features, then the AI brain's ranking order.
 * - AKP link: each feature names the screens it changes and whether it needs
 *   chapters or StateFlip goals. Its "AKP slots" are one product AKP per
 *   product dimension (18) per screen, and for wellness one strategy AKP per
 *   chapter family (script, voice, music, image) or one goal AKP per StateFlip.
 *   A slot is filled when an AKP exists for it; reviewed = status not draft.
 *   The AKPs behind a feature are its screen AKPs, the sheet AKPs they apply,
 *   and the wellness AKPs that fill its slots.
 */

/** The 8 app screens product AKPs are applied to (PR-…-ONB etc., U150). */
export const SCREENS = { ONB: 'Onboarding', CRT: 'Create chat', PLY: 'Player', LIB: 'Library', PRG: 'Progress', ME: 'Me and settings', PAY: 'Checkout', CHK: 'Check-in' } as const
export type ScreenCode = keyof typeof SCREENS
export const SCREEN_CODES = Object.keys(SCREENS) as ScreenCode[]

export type BuiltStatus = 'built' | 'partial' | 'not built'

export interface FeatureNeeds {
  screens: ScreenCode[]
  /** 'chapters': a chapter per StateFlip (4 families × 125); 'goals': a goal AKP per StateFlip. */
  wellness?: 'chapters' | 'goals'
  built: BuiltStatus
  builtNote: string
  /** Moves no target but ships regardless (the safety floor). */
  required?: boolean
}

/** Which screens and AKPs each AI-brain feature needs, and whether the app has it (read from the code, 4 Dec 2026). */
export const FEATURE_NEEDS: Record<string, FeatureNeeds> = {
  persist: { screens: ['ONB', 'ME'], built: 'not built', builtNote: 'Sign-in resets on every load, on purpose (AuthContext).' },
  'progress-upgrade': { screens: ['PRG', 'PAY'], built: 'not built', builtNote: 'Funnel decision d4, the one not built.' },
  'checkin-once': { screens: ['CHK'], built: 'partial', builtNote: 'The v4 player asks “How do you feel now?”; no once-a-day rule.' },
  calendar: { screens: ['PLY', 'PRG'], built: 'built', builtNote: 'v4 journey offers a .ics reminder for the next chapter.' },
  adaptive: { screens: ['PLY'], wellness: 'chapters', built: 'not built', builtNote: 'Chapters are a five-step journey; nothing adapts to a milestone yet.' },
  'free-week': { screens: ['ONB', 'PAY'], built: 'partial', builtNote: 'The free limit counts after the first build; no free week.' },
  refund: { screens: ['PAY'], built: 'not built', builtNote: 'No refund line at checkout.' },
  'sf-journey': { screens: ['ONB', 'PRG'], wellness: 'goals', built: 'partial', builtNote: 'v4 journey and v7 Coach Planner (staging) name StateFlips; no price.' },
  'chapter-preview': { screens: ['ONB', 'PLY'], wellness: 'chapters', built: 'not built', builtNote: 'Assembled in the admin only (akpAssembly.ts).' },
  'creator-voice': { screens: ['ONB', 'PLY'], built: 'not built', builtNote: 'No creator page.' },
  'data-line': { screens: ['ONB', 'ME'], built: 'not built', builtNote: 'No plain data line.' },
  bahasa: { screens: [...SCREEN_CODES], built: 'not built', builtNote: 'English only.' },
  'need-help': { screens: ['CHK', 'PLY', 'PRG'], built: 'not built', builtNote: 'No crisis link on the feelings screens.', required: true },
}

export type Weights = Record<'wellness' | 'product' | 'business', number>
export const DEFAULT_WEIGHTS: Weights = { wellness: 1, product: 1, business: 1 }

/** Weighted mean of the three core functions' share of targets reached, 0–1. */
export function weightedShare(metrics: BrainMetric[], w: Weights): number {
  const total = CORE_FNS.reduce((s, f) => s + (w[f as keyof Weights] ?? 0), 0)
  if (total <= 0) return 0
  return CORE_FNS.reduce((s, f) => s + (w[f as keyof Weights] ?? 0) * functionChance(metrics, f), 0) / total
}

export const featureCost = (f: Pick<Feature, 'effort'>) => EFFORT_COST[f.effort]

export interface Selection {
  /** In the order they were added (best marginal gain per effort first; the required floor first). */
  chosen: Feature[]
  cost: number
  budget: number
  before: number
  after: number
  /** Cumulative share after each feature in `chosen`; index 0 is before any. */
  curve: number[]
  /** The weighted share with every feature shipped: the ceiling of this model. */
  ceiling: number
  totalCost: number
}

/**
 * The minimum viable feature set for a budget. Exact over all subsets of the
 * optional features; a required feature is taken first when it fits.
 */
export function selectMvp(budget: number, w: Weights = DEFAULT_WEIGHTS, features: Feature[] = rankedOrder(), base: BrainMetric[] = brainMetrics()): Selection {
  const req = features.filter((f) => FEATURE_NEEDS[f.id]?.required)
  const fixed = req.filter((_, i) => req.slice(0, i + 1).reduce((s, f) => s + featureCost(f), 0) <= budget)
  const left = budget - fixed.reduce((s, f) => s + featureCost(f), 0)
  const opt = features.filter((f) => !FEATURE_NEEDS[f.id]?.required)
  let best: { mask: number; score: number; cost: number; n: number } = { mask: 0, score: weightedShare(applyLifts(base, fixed), w), cost: 0, n: 0 }
  for (let mask = 1; mask < 1 << opt.length; mask++) {
    let cost = 0
    let n = 0
    const set: Feature[] = []
    for (let i = 0; i < opt.length; i++) if (mask & (1 << i)) { cost += featureCost(opt[i]); n++; set.push(opt[i]) }
    if (cost > left) continue
    const score = weightedShare(applyLifts(base, [...fixed, ...set]), w)
    const EPS = 1e-12
    const better = score > best.score + EPS || (Math.abs(score - best.score) <= EPS && (cost < best.cost || (cost === best.cost && (n < best.n || (n === best.n && lexLess(mask, best.mask, opt.length))))))
    if (better) best = { mask, score, cost, n }
  }
  const picked = opt.filter((_, i) => best.mask & (1 << i))
  // Order for the curve: greedy by marginal gain per effort inside the chosen set.
  const order: Feature[] = [...fixed]
  const curve = [weightedShare(base, w)]
  if (fixed.length) curve.push(weightedShare(applyLifts(base, order), w))
  const rest = [...picked]
  while (rest.length) {
    const now = weightedShare(applyLifts(base, order), w)
    let bi = 0
    let bv = -Infinity
    rest.forEach((f, i) => {
      const v = (weightedShare(applyLifts(base, [...order, f]), w) - now) / featureCost(f)
      if (v > bv + 1e-12) { bv = v; bi = i }
    })
    order.push(rest.splice(bi, 1)[0])
    curve.push(weightedShare(applyLifts(base, order), w))
  }
  return {
    chosen: order,
    cost: order.reduce((s, f) => s + featureCost(f), 0),
    budget,
    before: curve[0],
    after: curve[curve.length - 1],
    curve,
    ceiling: weightedShare(applyLifts(base, features), w),
    totalCost: features.reduce((s, f) => s + featureCost(f), 0),
  }
}

/** Is subset a earlier than b in ranking order (the lowest index that differs is in a)? */
function lexLess(a: number, b: number, len: number): boolean {
  for (let i = 0; i < len; i++) {
    const x = a & (1 << i)
    const y = b & (1 << i)
    if (x !== y) return !!x
  }
  return false
}

/** The candidate features in the AI brain's ranking order (deterministic). */
export function rankedOrder(): Feature[] {
  const order = rankFeatures().map((f) => f.id)
  return [...candidateFeatures()].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}

/* ------------------------------------------------------------- Targets */

export type TargetStatus = 'reached' | 'close' | 'far'

export interface TargetRow {
  metric: BrainMetric
  share: number
  gap: number
  status: TargetStatus
  /** Modelled value with the chosen set shipped. */
  afterValue: number
}

export function targetRows(chosen: Feature[], base: BrainMetric[] = brainMetrics()): TargetRow[] {
  const after = applyLifts(base, chosen)
  return base.filter((m) => CORE_FNS.includes(m.fn)).map((m) => {
    const share = stageChance(m)
    const gap = m.better === 'up' ? Math.max(0, m.target - m.current) : Math.max(0, m.current - m.target)
    return { metric: m, share, gap, status: share >= 1 ? 'reached' : share >= 0.8 ? 'close' : 'far', afterValue: after.find((x) => x.id === m.id)!.current }
  })
}

export const functionShares = (metrics: BrainMetric[]) => Object.fromEntries(CORE_FNS.map((f) => [f, functionChance(metrics, f)])) as Partial<Record<FunctionId, number>>
export { FUNCTION_LABEL }

/* ------------------------------------------------------------ AKP link */

/** His 18 product dimensions (13 sheet + 5 drafted), read from the PR- AKPs. */
export function productDimensions(list: Akp[] = akps()): string[] {
  return [...new Set(list.filter((a) => a.id.startsWith('PR-')).map((a) => a.layer))]
}

export interface FeatureAkps {
  id: string
  slots: number
  filled: number
  /** Distinct AKPs behind the feature. */
  akpIds: string[]
  foundation: number
  reviewed: number
  byPart: { label: string; slots: number; filled: number }[]
}

export function featureAkps(featureId: string, list: Akp[] = akps()): FeatureAkps {
  const need = FEATURE_NEEDS[featureId]
  const dims = productDimensions(list)
  const ids = new Set<string>()
  const byPart: FeatureAkps['byPart'] = []
  for (const s of need?.screens ?? []) {
    const onScreen = list.filter((a) => a.id.startsWith('PR-') && a.id.endsWith(`-${s}`))
    // Each screen AKP applies a sheet AKP (PR-UO1-ONB applies PR-UO1): the sheet AKP is needed too.
    onScreen.forEach((a) => { ids.add(a.id); const parent = a.id.replace(/-[A-Z]+$/, ''); if (list.some((x) => x.id === parent)) ids.add(parent) })
    byPart.push({ label: `${SCREENS[s]} screen`, slots: dims.length, filled: dims.filter((d) => onScreen.some((a) => a.layer === d)).length })
  }
  if (need?.wellness) {
    const fs = stateFlips()
    if (need.wellness === 'chapters') {
      let filled = 0
      for (const f of fs) for (const fam of CHAPTER_FAMILIES) {
        const hit = list.filter((a) => a.family === fam && a.kind === 'strategy' && a.flips.includes(f.id))
        if (hit.length) filled++
        hit.forEach((a) => ids.add(a.id))
      }
      byPart.push({ label: `Chapters: ${CHAPTER_FAMILIES.join(', ')} for ${fs.length} StateFlips`, slots: fs.length * CHAPTER_FAMILIES.length, filled })
    } else {
      const goals = list.filter((a) => a.family === 'goal' && a.layer === 'StateFlip')
      goals.forEach((a) => ids.add(a.id))
      byPart.push({ label: `StateFlip goals (${fs.length})`, slots: fs.length, filled: fs.filter((f) => goals.some((g) => g.flips.includes(f.id) || g.id === f.id.replace(/^SF-/, 'WG-'))).length })
    }
  }
  const byId = new Map(list.map((a) => [a.id, a]))
  const behind = [...ids].map((id) => byId.get(id)!).filter(Boolean)
  return {
    id: featureId,
    slots: byPart.reduce((s, p) => s + p.slots, 0),
    filled: byPart.reduce((s, p) => s + p.filled, 0),
    akpIds: [...ids],
    foundation: behind.filter((a) => a.foundation).length,
    reviewed: behind.filter((a) => a.status !== 'draft' && a.status !== 'superseded draft').length,
    byPart,
  }
}

export interface Readiness {
  slots: number
  filled: number
  /** Distinct AKPs the set needs that exist. */
  exist: number
  foundation: number
  reviewed: number
  catalogue: number
  catalogueReviewed: number
}

/** AKP readiness of a feature set: distinct AKPs across its features. */
export function readiness(features: Pick<Feature, 'id'>[], list: Akp[] = akps()): Readiness {
  const per = features.map((f) => featureAkps(f.id, list))
  const ids = new Set(per.flatMap((p) => p.akpIds))
  const byId = new Map(list.map((a) => [a.id, a]))
  const behind = [...ids].map((id) => byId.get(id)!).filter(Boolean)
  const isReviewed = (a: Akp) => a.status !== 'draft' && a.status !== 'superseded draft'
  return {
    slots: per.reduce((s, p) => s + p.slots, 0),
    filled: per.reduce((s, p) => s + p.filled, 0),
    exist: ids.size,
    foundation: behind.filter((a) => a.foundation).length,
    reviewed: behind.filter(isReviewed).length,
    catalogue: list.length,
    catalogueReviewed: list.filter(isReviewed).length,
  }
}

/** The business owner's figure for the catalogue, quoted as he gave it (27 Nov prototype). */
export const OWNER_AKP_FIGURE = 10087

/* ------------------------------------------------------------ Blockers */

export interface Blocker {
  id: string
  title: string
  why: string
  to?: string
}

export function blockers(r: Readiness): Blocker[] {
  return [
    { id: 'review', title: 'AKP review', why: `${r.reviewed.toLocaleString('en-GB')} of the ${r.exist.toLocaleString('en-GB')} AKPs this set needs are reviewed (${r.catalogueReviewed} of ${r.catalogue.toLocaleString('en-GB')} in the whole catalogue). Every feature ships on drafted AKPs until someone reviews them.`, to: '/admin/akps' },
    { id: 'backend', title: 'Backend', why: 'Both clients are frontend-only: no accounts, no stored check-ins, no payments. Day-7, day-30 and paid cannot be measured.' },
    { id: 'auth', title: 'Admin authentication (P0)', why: 'Every /admin module is reachable by URL. The PRD’s P0, in the code as well as the document.' },
    { id: 'users', title: 'Real users for tournaments', why: 'Tournaments pick a champion AKP per slot from real outcomes; with buyer agents only, every figure here stays simulated.' },
  ]
}
