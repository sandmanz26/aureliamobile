import { mediaCostAt } from '../chapters'
import { STAGES, total } from '../costModel'
import { reportCost } from './ownerMetrics'

/**
 * The cost model's prices as a run's formula manifest records them (J447, docs/simulation/board/series-b/lib/manifest.mjs):
 * one chapter's AI price at each length a Series B chapter can have (3, 4, 6, 8 minutes; Balanced preset, stage 1, chapter
 * builds only, chat not priced), the Cost report's price per person helped and each stage's cost factor. Read from the
 * cost model itself, never retyped.
 */
export function costModel() {
  const r4 = (x: number) => Math.round(x * 10000) / 10000
  return {
    source: 'src/admin/data/chapters.ts mediaCostAt (src/admin/data/costModel.ts)',
    preset: 'Balanced',
    stage: 1,
    perChapterByMinutes: Object.fromEntries([3, 4, 6, 8].map((m) => [String(m), r4(total(mediaCostAt(m, 1)))])),
    reportPrice: r4(reportCost().price),
    stageCostFactor: Object.fromEntries(([1, 2, 3] as const).map((s) => [String(s), STAGES[s].costFactor])),
  }
}
