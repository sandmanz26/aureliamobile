// The metrics registry (J444): what a run is measured on. A seed-row measure names its `field` in a run's seed rows
// (../../chain.mjs measure); the business owner's four name their `owner` field in ownerMetrics.ts's OwnerBlock; cost is
// reported, never judged (J443).
import { registry } from '../registry.mjs'
import mood from './mood.mjs'
import retention from './retention.mjs'
import endOutcome from './end-outcome.mjs'
import stopped from './stopped.mjs'
import stateflips from './stateflips.mjs'
import safetyPauses from './safety-pauses.mjs'
import costChapter from './owner-cost-chapter.mjs'
import costFlip from './owner-cost-flip.mjs'
import profit from './owner-profit.mjs'
import breakEven from './owner-break-even.mjs'
import ticker from './cost-ticker.mjs'

export const METRICS = registry('metrics', [mood, retention, endOutcome, stopped, stateflips, safetyPauses, costChapter, costFlip, profit, breakEven, ticker])
for (const m of Object.values(METRICS)) if (!['primary', 'guard', 'diagnostic', 'reported'].includes(m.role)) throw new Error(`metrics/${m.id}: role`)
/** A seed row's value of a metric (null when the row does not carry it). */
export const valueOf = (m, row) => (m.field && typeof row?.[m.field] === 'number' ? row[m.field] : null)
