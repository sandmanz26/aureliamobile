import { Chip } from './read'
import { READ, type ChipTone } from './read/type'
import { LOOP_STATUS_LABEL, METRIC_LABEL, type LoopStatus } from '../data/productGoals'
import { featureLoop, formatValue, iterationLog, type LoopRow } from '../data/productGoalsLive'

/** What's next → Feature improvement report (U249): feature → goal → baseline → target → status → next. */

const STATUS_TONE: Record<LoopStatus, ChipTone> = { proposed: 'neutral', approved: 'good', 'in-build': 'info', 'shipped-sim': 'warning', met: 'good', 'not-met': 'accent' }

function expectedText(r: LoopRow) {
  if (r.sim) return `Simulation quality ${r.sim.before} → ${r.sim.after} with it on (computed)`
  if (r.expected) return `${formatValue(r.metric, r.expected[0])}–${formatValue(r.metric, r.expected[1])} (assumed +${r.feature.uplift[0]} to ${r.feature.uplift[1]} pts)`
  return 'Measured in the pilot'
}

function simVerdict(r: LoopRow) {
  if (!r.sim) return null
  return r.sim.after >= r.sim.target ? `The simulation says it would meet ${r.sim.target}` : `The simulation says it stays under ${r.sim.target}`
}

export function FeatureLoopReport() {
  const rows = featureLoop()
  const log = iterationLog()
  return (
    <>
      <div className="hidden min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface lg:block">
        <table data-loop-table="" className="w-full border-collapse text-left text-[14px] leading-[1.45]">
          <caption className="sr-only">Each feature, the goal it moves, its baseline, target, status and next iteration</caption>
          <thead>
            <tr className="border-b border-adm-line text-adm-ink-2">
              {['Feature', 'Goals it moves', 'Baseline', 'Target', 'Expected', 'Done when', 'Status', 'Next if met / not met'].map((h) => <th key={h} scope="col" className="px-8 py-8 font-semibold first:pl-12">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.feature.id} className="border-b border-adm-line align-top last:border-0">
                <th scope="row" className="py-8 pl-12 pr-8 font-semibold text-adm-ink">{r.feature.title}</th>
                <td className="px-8 py-8 text-adm-ink-2">{r.feature.loop.metrics.map((m) => METRIC_LABEL[m]).join(' · ')}</td>
                <td className="px-8 py-8 tabular-nums text-adm-ink">{formatValue(r.metric, r.baseline.value)}<span className="block text-[13px] text-adm-muted">{r.baseline.kind}</span></td>
                <td className="px-8 py-8 tabular-nums text-adm-ink">{formatValue(r.metric, r.metric.target)}</td>
                <td className="px-8 py-8 text-adm-ink-2">{expectedText(r)}{simVerdict(r) && <span className="block text-[13px] font-semibold text-adm-ink">{simVerdict(r)}</span>}</td>
                <td className="px-8 py-8 text-adm-ink-2">{r.feature.loop.doneWhen}</td>
                <td className="px-8 py-8"><Chip tone={STATUS_TONE[r.feature.loop.status]}>{LOOP_STATUS_LABEL[r.feature.loop.status]}</Chip></td>
                <td className="px-8 py-8 text-adm-ink-2"><span className="block"><b className="font-semibold text-adm-ink">Met:</b> {r.feature.loop.ifMet}</span><span className="mt-4 block"><b className="font-semibold text-adm-ink">Not met:</b> {r.feature.loop.ifNotMet}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul aria-label="Feature improvement report" className="flex min-w-0 flex-col gap-8 lg:hidden">
        {rows.map((r) => (
          <li key={r.feature.id} data-loop-card={r.feature.id} className={`${READ.card} flex min-w-0 flex-col gap-6 p-12 text-[14px] leading-[1.45]`}>
            <span className="flex items-start justify-between gap-8">
              <span className="text-[16px] font-semibold text-adm-ink">{r.feature.title}</span>
              <Chip tone={STATUS_TONE[r.feature.loop.status]}>{LOOP_STATUS_LABEL[r.feature.loop.status]}</Chip>
            </span>
            <span className="text-adm-ink-2"><b className="font-semibold text-adm-ink">{r.metric.label}:</b> {formatValue(r.metric, r.baseline.value)} now ({r.baseline.kind}) → target {formatValue(r.metric, r.metric.target)}</span>
            <span className="text-adm-ink-2">{expectedText(r)}{simVerdict(r) ? `. ${simVerdict(r)}.` : ''}</span>
            <span className="text-adm-ink-2"><b className="font-semibold text-adm-ink">Done when:</b> {r.feature.loop.doneWhen}</span>
            <span className="text-adm-ink-2"><b className="font-semibold text-adm-ink">If met:</b> {r.feature.loop.ifMet}</span>
            <span className="text-adm-ink-2"><b className="font-semibold text-adm-ink">If not:</b> {r.feature.loop.ifNotMet}</span>
          </li>
        ))}
      </ul>
      <div className="flex min-w-0 flex-col gap-8">
        <h3 className={READ.h3}>Iteration log</h3>
        <ul data-iteration-log="" className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line bg-adm-surface">
          {log.map((i) => (
            <li key={`${i.date}-${i.what}`} className="flex min-w-0 flex-col gap-4 border-b border-adm-line px-12 py-10 text-[14px] leading-[1.45] last:border-0">
              <span className="flex flex-wrap items-center gap-6">
                <span className="tabular-nums text-adm-muted">{i.date}</span>
                <span className="font-semibold text-adm-ink">{i.what}</span>
                <Chip tone={i.outcome === 'met' ? 'good' : i.outcome === 'not-met' ? 'accent' : i.outcome === 'simulated' ? 'warning' : 'info'}>{i.outcome === 'not-met' ? 'Not met' : i.outcome === 'met' ? 'Met' : i.outcome === 'simulated' ? 'Simulated' : 'Shipped'}</Chip>
              </span>
              {i.result && <span className="text-adm-ink-2">{i.metric ? `${METRIC_LABEL[i.metric]}: ` : ''}{i.result}</span>}
              <span className="text-adm-ink-2"><b className="font-semibold text-adm-ink">Next:</b> {i.next}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
