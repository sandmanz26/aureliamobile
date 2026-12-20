import { APP_FEATURES, effortMid, impactOf, pctText, ranked, waterfalls, type AppFeature } from '../../data/featureReviewV2'
import { METRIC_LABEL } from '../../data/productGoals'

/**
 * Feature review v2 impact charts (admin only), drawn in HTML/CSS so every
 * label stays real text at 13px or more on a phone and in print: an
 * impact-versus-effort map, forest-plot range bars per feature and a waterfall
 * per goal. All values come from featureReviewV2.ts; all are simulated.
 */

const rankOf = (id: string) => ranked().findIndex((f) => f.id === id) + 1
const STATUS_DOT: Record<AppFeature['status'], string> = { existing: 'bg-adm-s1', new: 'bg-adm-s2' }

/** Impact (mean uplift, points) against effort (weeks, middle of the range). */
export function ImpactEffortChart({ onOpen }: { onOpen?: (id: string) => void }) {
  const fs = ranked()
  const maxX = Math.max(...fs.map(effortMid)) + 0.5
  const maxY = Math.ceil(Math.max(...fs.map((f) => impactOf(f).meanLift)) * 2) / 2 + 0.25
  const yTicks = Array.from({ length: Math.floor(maxY / 0.5) + 1 }, (_, i) => i * 0.5)
  const xTicks = Array.from({ length: Math.floor(maxX) + 1 }, (_, i) => i).filter((x) => x % 2 === 0)
  return (
    <figure aria-label="Impact against effort" className="flex min-w-0 flex-col gap-8">
      <div className="flex min-w-0 gap-6">
        <div className="flex w-16 shrink-0 items-center"><span className="-rotate-90 whitespace-nowrap text-[13px] text-adm-muted">Mean uplift (pts)</span></div>
        <div className="relative h-[280px] min-w-0 flex-1 rounded-8 border border-adm-line bg-adm-surface">
          <span className="absolute left-8 top-6 text-[13px] font-semibold text-adm-good-ink">Quick wins</span>
          <span className="absolute right-8 top-6 text-[13px] font-semibold text-adm-ink-2">Big bets</span>
          {yTicks.map((y) => (
            <span key={y} className="absolute left-0 right-0 border-t border-dashed border-adm-grid" style={{ bottom: `${(y / maxY) * 100}%` }}>
              <span className="absolute -left-2 -translate-x-full -translate-y-1/2 text-[13px] tabular-nums text-adm-muted">{y}</span>
            </span>
          ))}
          {fs.map((f) => {
            const i = impactOf(f)
            const x = (effortMid(f) / maxX) * 100
            const y = (i.meanLift / maxY) * 100
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onOpen?.(f.id)}
                title={`${f.name}: ${i.meanLift.toFixed(1)} pts, ${effortMid(f)} weeks`}
                aria-label={`${rankOf(f.id)}. ${f.name}: mean uplift ${i.meanLift.toFixed(1)} points, effort ${effortMid(f)} weeks`}
                className={`absolute flex size-22 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full text-[13px] font-semibold text-white ring-2 ring-adm-surface ${STATUS_DOT[f.status]}`}
                style={{ left: `${x}%`, bottom: `${y}%` }}
              >
                {rankOf(f.id)}
              </button>
            )
          })}
        </div>
      </div>
      <div className="ml-22 flex justify-between pl-0 text-[13px] tabular-nums text-adm-muted">
        {xTicks.map((x) => <span key={x}>{x}</span>)}
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-8 text-[13px] text-adm-muted">
        <span>Effort, weeks of one team (middle of the range) →</span>
        <span className="flex gap-12">
          <span className="inline-flex items-center gap-4"><span aria-hidden="true" className="size-10 rounded-full bg-adm-s1" />Existing</span>
          <span className="inline-flex items-center gap-4"><span aria-hidden="true" className="size-10 rounded-full bg-adm-s2" />New</span>
        </span>
      </figcaption>
    </figure>
  )
}

/** Forest plot: the uplift per draw, 10th to 90th percentile, with the mean. */
export function ForestPlot({ features, onOpen }: { features?: AppFeature[]; onOpen?: (id: string) => void }) {
  const fs = features ?? ranked()
  const max = Math.ceil(Math.max(...APP_FEATURES.map((f) => impactOf(f).lift.p90)))
  const ticks = Array.from({ length: max + 1 }, (_, i) => i)
  return (
    <figure aria-label="Uplift range per feature" className="flex min-w-0 flex-col gap-4">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-x-8 gap-y-2 lg:grid-cols-[260px_minmax(0,1fr)_96px]">
        {fs.map((f) => {
          const i = impactOf(f)
          const l = (v: number) => `${(v / max) * 100}%`
          return (
            <div key={f.id} className="contents" data-forest={f.id}>
              <button type="button" onClick={() => onOpen?.(f.id)} className="min-w-0 truncate py-4 text-left text-[13px] leading-[1.3] text-adm-ink hover:underline">
                <span className="tabular-nums text-adm-muted">{rankOf(f.id)}.</span> {f.name}
              </button>
              <div className="relative my-auto h-16 border-l border-adm-axis">
                <span className="absolute top-1/2 h-4 -translate-y-1/2 rounded-full bg-adm-s1/45" style={{ left: l(i.lift.p10), width: `calc(${l(i.lift.p90 - i.lift.p10)} + 2px)` }} />
                <span className="absolute top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-adm-s1-solid" style={{ left: l(i.meanLift) }} />
              </div>
              <span className="hidden py-4 text-right text-[13px] tabular-nums text-adm-ink-2 lg:block">{i.meanLift.toFixed(1)} ({i.lift.p10.toFixed(1)}–{i.lift.p90.toFixed(1)})</span>
            </div>
          )
        })}
        <span />
        <div className="relative h-18 text-[13px] tabular-nums text-adm-muted">
          {ticks.map((t) => <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / max) * 100}%` }}>{t}</span>)}
        </div>
      </div>
      <figcaption className="text-[13px] leading-[1.45] text-adm-muted">Points of uplift on the feature’s goal across 2,000 simulated draws: the bar runs from the 10th to the 90th percentile, the diamond is the mean. A bar that starts at 0 means the feature fails to deliver in at least one draw in ten.</figcaption>
    </figure>
  )
}

/** One goal: today’s median, each feature’s mean uplift, the total, against the target. */
export function GoalWaterfall({ metric }: { metric: string }) {
  const w = waterfalls().find((x) => x.metric === metric)
  if (!w) return null
  const lo = Math.max(0, Math.floor(Math.min(w.start, w.target) - 5))
  const hi = Math.ceil(Math.max(w.end, w.target) + 2)
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`
  const before = (k: number) => w.start + w.steps.slice(0, k).reduce((t, s) => t + s.lift, 0)
  const rows = [
    { label: 'Today (median)', from: lo, to: w.start, tone: 'bg-adm-axis', value: `${w.start.toFixed(1)}%` },
    ...w.steps.map((s, k) => ({ label: s.name, from: before(k), to: before(k) + s.lift, tone: 'bg-adm-s3', value: `+${s.lift.toFixed(1)}` })),
    { label: 'With all of them', from: lo, to: w.end, tone: 'bg-adm-s1', value: `${w.end.toFixed(1)}%` },
  ]
  return (
    <figure aria-label={`Waterfall for ${METRIC_LABEL[w.metric]}`} className="flex min-w-0 flex-col gap-6 break-inside-avoid rounded-12 border border-adm-line bg-adm-surface p-12">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-6">
        <span className="text-[15px] font-semibold text-adm-ink">{METRIC_LABEL[w.metric]}</span>
        <span className="text-[13px] text-adm-muted">Target {pctText(w.target / 100)} · axis from {lo}%</span>
      </figcaption>
      <div className="relative flex flex-col gap-4">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_52px] items-center gap-8">
            <span className="min-w-0 truncate text-[13px] text-adm-ink-2">{r.label}</span>
            <span className="relative h-14">
              <span className={`absolute top-0 h-14 rounded-2 ${r.tone}`} style={{ left: x(r.from), width: `calc(${x(r.to)} - ${x(r.from)} + 2px)` }} />
              <span aria-hidden="true" className="absolute -bottom-2 -top-2 z-10 border-l-2 border-dashed border-adm-critical" style={{ left: x(w.target) }} />
            </span>
            <span className="text-right text-[13px] tabular-nums text-adm-ink">{r.value}</span>
          </div>
        ))}
      </div>
      <p className="text-[13px] text-adm-muted">Red dashed line: the closed pilot target. Uplifts are added as if independent; together they may overlap.</p>
    </figure>
  )
}
