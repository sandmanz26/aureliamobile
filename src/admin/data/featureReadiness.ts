import { brainFacts, REAL_WORLD } from './brainReadiness'
import { CURRENT_DESIGN, V10_OFFERS, type V10OfferId } from './buyerSim'
import { ranked, type AppFeature } from './featureReviewV2'
import { APPROVED_FEATURE_IDS, SHIPPED, goal, type ApprovedFeatureId, type MetricId } from './productGoals'
import { currentValues, shippedResults, statusOf } from './productGoalsLive'

/**
 * Feature readiness (U263, J352). Admin → Dashboard.
 *
 * Each feature through four stages, every one read from the models:
 * - Model: a pure, tested module carries it (productGoals SHIPPED.modules).
 * - UI: on a design v10 screen; built counts 1, mock (example data or a
 *   stand-in, V10_OFFERS credit) counts MOCK-style half; an existing app
 *   feature from the Feature review counts 1.
 * - Real backend: none exists (REAL_WORLD.backendHoursBuilt is 0), so every
 *   feature that needs one is 0; a feature that does not need one is n/a.
 * - Reviewed: a wellness or clinical sign-off of the feature. None is
 *   recorded (the plans and the safety rules wait for the reviewers), so 0.
 *
 * Readiness = weighted share of the applicable stages: model 25, UI 25,
 * backend 30, reviewed 20 (ours). Verdict: for the seven approved features,
 * the shipped verdict (productGoalsLive.shippedResults, judged on v10); for
 * the rest, whether the goal it moves is at target on v10.
 */

export type StageId = 'model' | 'ui' | 'backend' | 'reviewed'
export const STAGES: { id: StageId; label: string; weight: number; rule: string }[] = [
  { id: 'model', label: 'Model', weight: 25, rule: 'A pure, tested module carries it and the simulation reads it.' },
  { id: 'ui', label: 'UI', weight: 25, rule: 'On a design v10 screen (built 1, mock ½) or an existing app screen.' },
  { id: 'backend', label: 'Real backend', weight: 30, rule: 'Runs on a real backend for real people. No backend hour is built yet.' },
  { id: 'reviewed', label: 'Reviewed', weight: 20, rule: 'Signed off by the wellness reviewer or the clinical safety lead.' },
]

/** 1 done, 0.5 mock, 0 not done, null not applicable. */
export type StageValue = 1 | 0.5 | 0 | null
export type Kind = 'approved' | 'v10 extra' | 'review'
export const KIND_LABEL: Record<Kind, string> = { approved: 'Approved', 'v10 extra': 'v10 extra', review: 'Feature review' }

export interface FeatureRow {
  id: string
  name: string
  kind: Kind
  stages: Record<StageId, StageValue>
  readiness: number
  metric: MetricId | null
  metricLabel: string
  verdict: 'Met' | 'Not met' | 'No goal'
  verdictWhy: string
  blockers: string[]
  source: string
}

/** Which v10 offers put each approved feature on screen. */
export const OFFERS_OF: Record<ApprovedFeatureId, V10OfferId[]> = {
  'first-chapter': ['onboarding', 'first-wait'],
  safety: ['safety-route', 'safety-notes'],
  match: ['plan'],
  checkin: ['steer'],
  pacing: ['pacing'],
  proactive: ['proactive'],
  wrapped: ['recap'],
}
/** Feature review items that are one of the approved features (not listed twice). */
export const REVIEW_SAME_AS: Record<string, ApprovedFeatureId> = { safety: 'safety', generate: 'first-chapter', onboarding: 'first-chapter', chapter: 'checkin', reminder: 'pacing', recap: 'wrapped', sources: 'proactive', brief: 'match' }
/** Feature review items shown after the approved ones (the next by the review's own ranking). */
export const REVIEW_COUNT = 8

const uiOf = (ids: V10OfferId[]): StageValue => {
  const os = ids.map((id) => V10_OFFERS.find((o) => o.id === id)!)
  return os.every((o) => o.credit === 'built') ? 1 : 0.5
}

export function readinessOf(stages: Record<StageId, StageValue>): number {
  const on = STAGES.filter((s) => stages[s.id] !== null)
  const total = on.reduce((t, s) => t + s.weight, 0)
  return total ? Math.round((on.reduce((t, s) => t + s.weight * (stages[s.id] as number), 0) / total) * 100) : 0
}

function blockersOf(stages: Record<StageId, StageValue>, extra: string[]): string[] {
  const out: string[] = []
  if (stages.model === 0) out.push('No model module yet')
  if (stages.ui === 0) out.push('Not on a screen')
  if (stages.ui === 0.5) out.push('Screen runs on example data or a stand-in (mock)')
  if (stages.backend === 0) out.push(`Needs the backend (${REAL_WORLD.backendHoursBuilt} of ${REAL_WORLD.backendHoursPlanned} hours built)`)
  if (stages.reviewed === 0) out.push('No wellness or clinical sign-off')
  return [...out, ...extra]
}

let CACHE: FeatureRow[] | null = null

export function featureReadiness(): FeatureRow[] {
  if (CACHE) return CACHE
  const shipped = shippedResults()
  const v10 = currentValues(CURRENT_DESIGN)
  const rows: FeatureRow[] = []
  const reviewOf = (id: ApprovedFeatureId) => ranked().find((f) => REVIEW_SAME_AS[f.id] === id)

  for (const id of APPROVED_FEATURE_IDS) {
    const s = SHIPPED.find((x) => x.id === id)
    const r = shipped.find((x) => x.id === id)!
    const rev = reviewOf(id)
    const stages: Record<StageId, StageValue> = { model: s && s.modules.length ? 1 : 0, ui: s?.ui.version === 10 ? uiOf(OFFERS_OF[id]) : 0, backend: 0, reviewed: 0 }
    rows.push({
      id, name: r.title, kind: 'approved', stages, readiness: readinessOf(stages), metric: r.metric, metricLabel: goal(r.metric).label,
      verdict: r.verdict === 'met' ? 'Met' : 'Not met', verdictWhy: r.reason,
      blockers: blockersOf(stages, rev?.dependencies ?? []), source: s ? s.modules.join(', ') : '—',
    })
  }
  for (const id of ['next-card', 'no-coins', 'copy'] as V10OfferId[]) {
    const o = V10_OFFERS.find((x) => x.id === id)!
    const stages: Record<StageId, StageValue> = { model: id === 'next-card' ? 1 : null, ui: o.credit === 'built' ? 1 : 0.5, backend: id === 'next-card' ? 0 : null, reviewed: null }
    const metric: MetricId | null = id === 'next-card' ? 'd7' : null
    const met = metric ? statusOf(goal(metric), v10[metric].value) === 'met' : false
    rows.push({
      id, name: `${o.screen}: ${o.offers.split('.')[0]}`, kind: 'v10 extra', stages, readiness: readinessOf(stages), metric, metricLabel: metric ? goal(metric).label : 'No goal (the walk reads nothing from it)',
      verdict: metric ? (met ? 'Met' : 'Not met') : 'No goal', verdictWhy: metric ? `${goal(metric).label} on v10 is ${Math.round((v10[metric].value ?? 0) * 1000) / 10}% against ${Math.round(goal(metric).target * 1000) / 10}%.` : o.effect,
      blockers: blockersOf(stages, []), source: o.source,
    })
  }
  const review = ranked().filter((f) => !REVIEW_SAME_AS[f.id]).slice(0, REVIEW_COUNT)
  for (const f of review) rows.push(reviewRow(f, v10))
  CACHE = rows
  return rows
}

function reviewRow(f: AppFeature, v10: ReturnType<typeof currentValues>): FeatureRow {
  const existing = f.status === 'existing'
  const stages: Record<StageId, StageValue> = { model: existing ? 1 : 0, ui: existing ? 1 : 0, backend: f.backend ? 0 : null, reviewed: 0 }
  const g = goal(f.metric)
  const v = v10[f.metric]
  const met = statusOf(g, v.value) === 'met'
  return {
    id: f.id, name: f.name, kind: 'review', stages, readiness: readinessOf(stages), metric: f.metric, metricLabel: g.label,
    verdict: met ? 'Met' : 'Not met',
    verdictWhy: v.value === null ? `${g.label} is not measured yet.` : `${g.label} on v10 is ${g.unit === 'share' ? `${Math.round(v.value * 1000) / 10}%` : v.value} against ${g.unit === 'share' ? `${Math.round(g.target * 1000) / 10}%` : g.target} (the goal, not the feature alone).`,
    blockers: blockersOf(stages, f.dependencies), source: `Feature review: ${f.screens.join(', ')}`,
  }
}

export function stageTotals(rows: FeatureRow[] = featureReadiness()) {
  return STAGES.map((s) => ({ ...s, done: rows.filter((r) => r.stages[s.id] === 1).length, mock: rows.filter((r) => r.stages[s.id] === 0.5).length, applicable: rows.filter((r) => r.stages[s.id] !== null).length }))
}

export const reviewedAkps = () => brainFacts().akpReviewed
