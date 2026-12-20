// Design v8 (U222, J311): each v8 feature against the AI brain's MVP metric.
// v7 = the brain's current prediction; v8 = v7 plus the assumed uplift (an
// assumption until real usage). Read by Admin → v8 before / after.

import { V8_FEATURES } from '../../versions/v8Features'
import { brainMetrics } from './aiBrain'

export interface V8MetricRow {
  id: string
  feature: string
  metric: string
  brainLabel: string | null
  target: number | null
  before: number | null
  after: number | null
  uplift: number
  why: string
  wellness: string
}

/** Each v8 feature against the brain's MVP metric: v7 (the brain's current prediction) → v8 (plus the assumed uplift). */
export function v8MetricRows(): V8MetricRow[] {
  const metrics = brainMetrics()
  return V8_FEATURES.map((f) => {
    const m = metrics.find((x) => x.id === f.metric)
    const before = m ? m.current : null
    return {
      id: f.id,
      feature: f.feature,
      metric: f.metricName,
      brainLabel: m?.label ?? null,
      target: m ? m.target : f.target,
      before,
      after: before == null ? null : Math.min(1, before + f.uplift),
      uplift: f.uplift,
      why: f.why,
      wellness: f.wellness,
    }
  })
}
