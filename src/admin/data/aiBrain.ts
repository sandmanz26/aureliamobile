import { akpSummary, akps } from './akps'
import { funnelMetrics, type FunnelMetric } from './businessFunnel'
import { V8_OBJECTION_LABEL, v8Tallies } from './buyerRunV8'
import { v9Change, v9Findings, v9Tallies } from './buyerRunV9'
import { ALL_RUN_DECLARATIONS } from './runChanges'
import { STAGES } from './costModel'
import { sleepFlip } from './flipModel'
import { stateFlipSummary } from './stateFlips'
import { targetOf } from './productGoals'
import type { DataSourceType } from './dataSources'

/*
 * Admin → AI brain (U147, J206): the business owner's five functions
 * (Wellness, Product, Business, Brand, Analysis) as one model. Each function
 * has core metrics with an MVP target, a current value with its source type,
 * and a transparent "share of target reached" (U162, J216; it was called a
 * "chance" until the foundation audit showed it read as a probability):
 *
 *   share of target p = min(1, current ÷ target)      (higher is better)
 *                     = min(1, target ÷ current)      (lower is better, e.g. cost)
 *   function share P = Π p over the function's metrics
 *   MVP share = P(wellness) × P(product) × P(business)
 *
 * p is NOT a probability: it says how far the current value is towards the
 * target, capped at 1 (100% = target reached). A product of many shares is
 * always small, so the page shows each function's share and its bars, never
 * the product as "the chance the project works". Crude on purpose, so that
 * every step can be checked by hand. Every value is simulated or assumed
 * until real users exist; the page says which. The one real probability here
 * is w-chance, the sleep group's chance it works (flipModel.ts).
 *
 * Feature ranking: each candidate feature lifts named metrics by an assumed
 * amount. impact = the rise in the function chances when that lift is
 * applied; score = impact × confidence ÷ effort (S 1, M 2, L 4).
 */

export type FunctionId = 'wellness' | 'product' | 'business' | 'brand' | 'analysis'
export const FUNCTION_LABEL: Record<FunctionId, string> = { wellness: 'Wellness', product: 'Product', business: 'Business', brand: 'Brand', analysis: 'Analysis' }

export interface BrainMetric {
  id: string
  fn: FunctionId
  label: string
  target: number
  current: number
  unit: 'share' | 'usd' | 'count'
  better: 'up' | 'down'
  source: DataSourceType
  sourceNote: string
}

/** Share of target reached for one metric, 0–1 (not a probability; see the header). */
export const stageChance = (m: Pick<BrainMetric, 'target' | 'current' | 'better'>) =>
  m.better === 'up' ? Math.min(1, m.target > 0 ? m.current / m.target : 1) : Math.min(1, m.current > 0 ? m.target / m.current : 1)

/** The funnel's metrics with the default buyer agent and design (as the Business funnel page opens). */
function funnel(): FunnelMetric[] {
  return funnelMetrics(3, 3, 1)
}

const FUNNEL_FN: Record<string, FunctionId> = { activation: 'product', completion: 'product', felt: 'product', cap: 'business', plus: 'business', d7: 'business', d30: 'business', ellis: 'business' }

export function brainMetrics(): BrainMetric[] {
  const c = sleepFlip()
  const sf = stateFlipSummary()
  const ak = akpSummary()
  const x9 = v9Tallies()
  const out: BrainMetric[] = [
    { id: 'w-chance', fn: 'wellness', label: 'Chance it works, sleep group (people who reach good sleep)', target: targetOf('stateflip'), current: c.chance, unit: 'share', better: 'up', source: 'simulated', sourceNote: `The one StateFlips model (flipModel.ts), ${c.people} people of persona set v4; target = the plan’s stage 1 success (${Math.round(STAGES[1].success * 100)}%)` },
    { id: 'w-cover', fn: 'wellness', label: 'StateFlips with at least one strategy AKP', target: targetOf('flip-coverage'), current: ak.flips ? ak.flipsCovered / ak.flips : 0, unit: 'share', better: 'up', source: 'assumed', sourceNote: `akps.ts: ${ak.flipsCovered} of ${sf.total} StateFlips; target: every StateFlip can be built` },
    { id: 'w-cost', fn: 'wellness', label: 'Cost per StateFlip (sleep, stage 1)', target: targetOf('cost-flip'), current: c.costPerFlip, unit: 'usd', better: 'down', source: 'assumed', sourceNote: `Cost model; target = the spec’s stage 1 cost per StateFlip ($${STAGES[1].specCostPerFlip}); his $1 floor is a later-stage thesis` },
  ]
  for (const m of funnel()) out.push({ id: `f-${m.id}`, fn: FUNNEL_FN[m.id], label: m.label, target: m.target, current: m.agent, unit: 'share', better: 'up', source: 'simulated', sourceNote: 'Business funnel: buyer agent prediction against the funnel target' })
  out.push({ id: 'b-paid', fn: 'business', label: 'Would pay after the free week (test 9, StateFlip journey with their first chapter shown)', target: targetOf('plus'), current: x9.payB.yes / x9.n, unit: 'share', better: 'up', source: 'simulated', sourceNote: `Buyer agent test 9: ${x9.payB.yes} of ${x9.n} (test 8’s journey alone: ${x9.payA.yes}); target = the funnel’s “chooses Plus” 15%` })
  return out
}

export const CORE_FNS: FunctionId[] = ['wellness', 'product', 'business']

export function functionChance(metrics: BrainMetric[], fn: FunctionId): number {
  return metrics.filter((m) => m.fn === fn).reduce((p, m) => p * stageChance(m), 1)
}

export const mvpChance = (metrics: BrainMetric[]) => CORE_FNS.reduce((p, f) => p * functionChance(metrics, f), 1)

/* ---------------------------------------------------------- Feature ranking */

export type Effort = 'S' | 'M' | 'L'
export const EFFORT_COST: Record<Effort, number> = { S: 1, M: 2, L: 4 }

export interface Feature {
  id: string
  name: string
  from: string
  /** Assumed lift of named metrics, in the metric's unit (share points as 0.05). */
  lifts: { metric: string; by: number }[]
  confidence: number
  effort: Effort
  evidence: string
}

/** Stated intent from synthetic buyers is discounted to a real-world lift by this factor (assumption). */
export const STATED_TO_REAL = 0.2

export function candidateFeatures(): Feature[] {
  const x = v8Tallies()
  const x9 = v9Tallies()
  const v9lift = Math.round(((x9.payB.yes - x9.payA.yes) / x9.n) * STATED_TO_REAL * 100) / 100
  const v8lift = Math.round(((x.payB.yes - x.payA.yes) / x.n) * STATED_TO_REAL * 100) / 100
  return [
    { id: 'sf-journey', name: 'A journey named after their StateFlip, free first week, then $10/month', from: 'Buyer agent test 8 (B)', lifts: [{ metric: 'f-plus', by: v8lift }, { metric: 'b-paid', by: v8lift }], confidence: 0.4, effort: 'M', evidence: `Test 8: would pay ${x.payA.yes} → ${x.payB.yes} of ${x.n}, × ${STATED_TO_REAL} for stated → real = +${Math.round(v8lift * 100)} pts.` },
    { id: 'chapter-preview', name: 'Show each person their first chapter, built from AKPs matched to them, before the free week', from: 'Buyer agent test 9 (B)', lifts: [{ metric: 'f-plus', by: v9lift }, { metric: 'f-activation', by: v9lift }], confidence: 0.35, effort: 'M', evidence: `Test 9: would pay ${x9.payA.yes} → ${x9.payB.yes} of ${x9.n} against test 8’s journey, × ${STATED_TO_REAL} for stated → real = +${Math.round(v9lift * 100)} pts. Needs the AKP assembly (akpAssembly.ts) in the product.` },
    { id: 'free-week', name: 'A free first week of every journey, no card', from: 'B2B2C features, top 1', lifts: [{ metric: 'f-activation', by: 0.05 }, { metric: 'f-plus', by: 0.03 }], confidence: 0.5, effort: 'M', evidence: 'Test 6: free app 17.5 expected paid plans against 1 for a ticket; longer trials convert better (RevenueCat 2026).' },
    { id: 'creator-voice', name: 'The creator’s page with a 60-second sample in their own voice', from: 'B2B2C features, top 2', lifts: [{ metric: 'f-activation', by: 0.06 }], confidence: 0.4, effort: 'M', evidence: 'Test 6: trust was the top objection; the creator’s voice moved 5 answers.' },
    { id: 'refund', name: 'Full refund until week 4, said before paying', from: 'B2B2C features, top 3', lifts: [{ metric: 'f-plus', by: 0.02 }], confidence: 0.3, effort: 'S', evidence: 'Maven’s guarantee badge; lowers the risk of paying.' },
    { id: 'progress-upgrade', name: 'Upgrade offer that names their own progress', from: 'Business funnel decision d4', lifts: [{ metric: 'f-plus', by: 0.03 }], confidence: 0.4, effort: 'S', evidence: 'The one funnel decision not built; test 8 shows a visible chance moves payers.' },
    { id: 'persist', name: 'Sign-in that persists for pilot accounts', from: 'Product opportunities 1.13', lifts: [{ metric: 'f-d7', by: 0.05 }, { metric: 'f-d30', by: 0.02 }], confidence: 0.6, effort: 'M', evidence: 'Without it nobody can come back as themselves; day-7 and day-30 cannot be measured.' },
    { id: 'checkin-once', name: 'One check-in a day at most, never a streak', from: 'Insight Timer quick wins (test 7)', lifts: [{ metric: 'f-d7', by: 0.02 }], confidence: 0.4, effort: 'S', evidence: 'Tests 6 and 7: daily pressure was a deal breaker for many followers.' },
    { id: 'data-line', name: 'One plain line on what we keep and who sees it', from: 'B2B2C features', lifts: [{ metric: 'f-activation', by: 0.02 }], confidence: 0.4, effort: 'S', evidence: 'Test 7: 8 of 17 very protective people would try; data was still their first question.' },
    { id: 'bahasa', name: 'Bahasa Indonesia and a rupiah price', from: 'B2B2C features', lifts: [{ metric: 'f-activation', by: 0.03 }], confidence: 0.3, effort: 'L', evidence: `Test 8: “${V8_OBJECTION_LABEL.language}” was the objection of ${x.objectionsB.find(([k]) => k === 'language')?.[1] ?? 0} people.` },
    { id: 'adaptive', name: 'Chapters that adapt to the milestone reached (X → Y → Z)', from: 'StateFlips, journey items', lifts: [{ metric: 'w-chance', by: 0.05 }, { metric: 'f-felt', by: 0.04 }], confidence: 0.3, effort: 'L', evidence: 'StateFlips: the chance rises with fit and adherence; an assumption until chapters exist.' },
    { id: 'calendar', name: 'Next-chapter reminder in the calendar', from: 'User journey (v4 journey)', lifts: [{ metric: 'f-d7', by: 0.02 }], confidence: 0.3, effort: 'S', evidence: 'The app already makes .ics reminders; forgetting is a top reason to stop.' },
    { id: 'need-help', name: '“Need help now?” on every feelings screen', from: 'B2B2C features (safety floor)', lifts: [], confidence: 1, effort: 'M', evidence: 'Moves no target, required regardless: crisis handling is a legal floor in some markets.' },
  ]
}

export function applyLifts(metrics: BrainMetric[], features: Feature[]): BrainMetric[] {
  return metrics.map((m) => {
    const by = features.flatMap((f) => f.lifts).filter((l) => l.metric === m.id).reduce((s, l) => s + l.by, 0)
    if (!by) return m
    const current = m.better === 'up' ? (m.unit === 'share' ? Math.min(1, m.current + by) : m.current + by) : Math.max(0, m.current - by)
    return { ...m, current }
  })
}

export interface RankedFeature extends Feature {
  impact: Record<FunctionId, number>
  impactTotal: number
  score: number
}

export function rankFeatures(): RankedFeature[] {
  const base = brainMetrics()
  return candidateFeatures()
    .map((f) => {
      const after = applyLifts(base, [f])
      const impact = Object.fromEntries((Object.keys(FUNCTION_LABEL) as FunctionId[]).map((fn) => [fn, CORE_FNS.includes(fn) ? functionChance(after, fn) - functionChance(base, fn) : 0])) as Record<FunctionId, number>
      const impactTotal = CORE_FNS.reduce((s, fn) => s + impact[fn], 0)
      return { ...f, impact, impactTotal, score: (impactTotal * f.confidence) / EFFORT_COST[f.effort] }
    })
    .sort((a, b) => b.score - a.score)
}

export function topThreeEffect() {
  const base = brainMetrics()
  const top = rankFeatures().slice(0, 3)
  const after = applyLifts(base, top)
  return {
    top,
    before: Object.fromEntries(CORE_FNS.map((f) => [f, functionChance(base, f)])) as Record<FunctionId, number>,
    after: Object.fromEntries(CORE_FNS.map((f) => [f, functionChance(after, f)])) as Record<FunctionId, number>,
    mvpBefore: mvpChance(base),
    mvpAfter: mvpChance(after),
  }
}

/* --------------------------------------------------- The prototype, mapped */

export interface PrototypeRow {
  fn: string
  prototype: number | null
  ours: number
  oursNote: string
}

/** His Figma Make numbers (display only, no logic) beside our catalogue (akps.ts). */
export function prototypeMap(): PrototypeRow[] {
  const s = akpSummary()
  const product = akps().filter((a) => a.id.startsWith('PR-')).length
  const as = akps()
  const maxwell = as.filter((a) => a.id.startsWith('AN-MX')).length
  const thera = as.filter((a) => a.id.startsWith('AN-TG') || a.id.startsWith('AN-CK')).length
  return [
    { fn: 'Wellness', prototype: 4590, ours: s.byFunction.wellness, oursNote: 'Goal and strategy AKPs (WG, WS, WM, WI, WV, WN voice)' },
    { fn: 'Brand', prototype: 1847, ours: s.byFunction.brand, oursNote: 'Drafted from his marketing ReadMe types (BR-); pending the marketing sheet' },
    { fn: 'Product', prototype: 1970, ours: product, oursNote: 'Product AKPs (PR-): 13 sheet dimensions + 5 drafted to make 18, and sheet AKPs applied to our screens' },
    { fn: 'Business', prototype: 1680, ours: s.byFunction.business, oursNote: 'Business AKPs (BZ-): funnel stages, B2B2C channels, pricing, retention, unit economics, plays; drafted by us' },
    { fn: 'Identity (persona mindspace)', prototype: null, ours: s.byFunction.identity, oursNote: 'Wellness Identity AKPs (ID-) and their values; not a prototype function' },
    { fn: 'MicroBite “Maxwell”', prototype: 4870, ours: maxwell, oursNote: 'Resonance and micro-detail signals (AN-MX); no learned links until real outcomes' },
    { fn: 'TheraGPS “Governor”', prototype: 10497, ours: thera, oursNote: 'Therapeutic-precision signals (AN-TG) and one check-in marker per StateFlip (AN-CK)' },
  ]
}

/** Share of target reached before and after test 9: business and MVP share with test 8's journey alone vs with the first-chapter preview. */
export function v9BrainImpact() {
  const after = brainMetrics()
  const x9 = v9Tallies()
  const before = after.map((m) => (m.id === 'b-paid' ? { ...m, current: x9.payA.yes / x9.n } : m))
  return {
    paidBefore: x9.payA.yes / x9.n,
    paidAfter: x9.payB.yes / x9.n,
    paidTarget: after.find((m) => m.id === 'b-paid')!.target,
    businessBefore: functionChance(before, 'business'),
    businessAfter: functionChance(after, 'business'),
    mvpBefore: mvpChance(before),
    mvpAfter: mvpChance(after),
  }
}

/* ------------------------------------------------------------ Weekly report */

export const pct = (x: number) => (x > 0 && x < 0.1 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`)

/** "before → after", or why it cannot move: a share already at 100% of its target stays there (U162: the old "6.7% → 6.7%"). */
export function changeLine(label: string, before: number, after: number, why: string): string {
  return Math.abs(after - before) < 0.0005 ? `${label}: ${pct(before)}, unchanged, because ${why}` : `${label}: ${pct(before)} → ${pct(after)}`
}

/** The functions the top 3 move, before → after; the ones they do not move, named as unchanged. */
export function topThreeLine(t3: ReturnType<typeof topThreeEffect>): string {
  const moved = CORE_FNS.filter((f) => Math.abs(t3.after[f] - t3.before[f]) >= 0.0005)
  const still = CORE_FNS.filter((f) => !moved.includes(f))
  return [...moved.map((f) => `${FUNCTION_LABEL[f]} ${pct(t3.before[f])} → ${pct(t3.after[f])} of target`), ...(still.length ? [`${still.map((f) => FUNCTION_LABEL[f]).join(' and ')} unchanged (none of the three lifts their metrics)`] : [])].join('; ')
}

export function weeklyReport(): string {
  const m = brainMetrics()
  const t3 = topThreeEffect()
  const ch = v9Change()
  const last = ALL_RUN_DECLARATIONS[ALL_RUN_DECLARATIONS.length - 1]
  const im = v9BrainImpact()
  const ak = akpSummary()
  return [
    'Aurelia weekly report (generated from the admin; every figure is simulated or assumed until real users exist)',
    '',
    'This week',
    `- Buyer agent test ${last.version}: ${v9Findings()[0]}`,
    `- What changed against test ${last.previous}: offer — ${last.offer.note} Panel — ${last.panel.note}`,
    `- ${ch.lines[4]}`,
    `- Would pay after the free week, with the first-chapter preview: ${pct(im.paidBefore)} → ${pct(im.paidAfter)} (target ${pct(im.paidTarget)}).`,
    `- ${changeLine('Business, share of target reached', im.businessBefore, im.businessAfter, `would-pay was already above its ${pct(im.paidTarget)} target before the preview (${pct(im.paidBefore)} → ${pct(im.paidAfter)}), and a share stops at 100% of its target`)}.`,
    `- AKPs: ${ak.total.toLocaleString('en-US')} (${ak.fromFile} from the sheets, ${ak.drafted.toLocaleString('en-US')} drafted by us; Foundation ${ak.foundation.toLocaleString('en-US')}, ${ak.foundationReviewed} reviewed); ${ak.flipsCovered} of ${ak.flips} StateFlips have a strategy AKP.`,
    '',
    'Share of target reached, per function (how far each is towards its MVP targets; not a probability)',
    ...CORE_FNS.map((f) => `- ${FUNCTION_LABEL[f]}: ${pct(functionChance(m, f))}`),
    '',
    `If the top 3 features ship (${t3.top.map((f) => f.name).join('; ')}): ${topThreeLine(t3)}.`,
    '',
    'Waiting on: the marketing AKP sheet (Brand AKPs are drafted from his ReadMe types), real users for Analysis, the feature lock for the API.',
  ].join('\n')
}
