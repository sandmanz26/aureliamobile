import { CheckCircle2, CircleSlash } from 'lucide-react'
import { useMemo } from 'react'
import { SHIPPED, shippedOf } from '../data/productGoals'
import { shippedBeforeAfter, shippedResults } from '../data/productGoalsLive'
import { shippedForecast } from '../data/predictions'
import { Badge } from './ui'

const pct = (x: number) => `${Math.round(x * 100)}%`

/**
 * The approved features as shipped (sim), U260: every headline number before
 * → after, and each feature's verdict against its own "done when". Read from
 * productGoalsLive and predictions; nothing typed in. Dashboard and What's next.
 */
export function ShippedReport({ compact = false }: { compact?: boolean }) {
  const rows = useMemo(() => shippedBeforeAfter(), [])
  const results = useMemo(() => shippedResults(), [])
  const fc = useMemo(() => (compact ? null : shippedForecast()), [compact])
  const met = results.filter((r) => r.verdict === 'met').length
  return (
    <section aria-labelledby="shipped-h" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16">
      <div className="flex flex-wrap items-baseline justify-between gap-8">
        <h2 id="shipped-h" className="text-15 font-semibold text-adm-ink">Approved features · shipped (sim) {SHIPPED[0]?.date}</h2>
        <span className="text-12 text-adm-muted">{SHIPPED.length} shipped in the model · {met} met · {results.length - met} not met · no consumer screen yet (design v10)</span>
      </div>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-13">
          <thead className="text-11 uppercase tracking-wider text-adm-muted">
            <tr><th className="py-6 pr-8 font-medium">Number</th><th className="py-6 pr-8 text-right font-medium">Before</th><th className="py-6 pr-8 text-right font-medium">After</th><th className="py-6 font-medium">Why</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-adm-line">
                <td className="py-6 pr-8 text-adm-ink">{r.label}</td>
                <td className="py-6 pr-8 text-right tabular-nums text-adm-muted">{r.before}</td>
                <td className={`py-6 pr-8 text-right font-semibold tabular-nums ${r.after > r.before ? 'text-adm-good-ink' : 'text-adm-ink'}`}>{r.after} <span className="text-11 font-normal text-adm-muted">{r.unit}</span></td>
                <td className="py-6 text-12 text-adm-muted">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid min-w-0 gap-8 lg:grid-cols-2">
        {results.map((r) => (
          <li key={r.id} className="flex min-w-0 gap-8 rounded-8 border border-adm-line p-10">
            {r.verdict === 'met' ? <CheckCircle2 aria-hidden="true" className="mt-2 size-16 shrink-0 text-adm-good" /> : <CircleSlash aria-hidden="true" className="mt-2 size-16 shrink-0 text-adm-muted" />}
            <div className="flex min-w-0 flex-col gap-4">
              <span className="flex flex-wrap items-center gap-6 text-13 font-semibold text-adm-ink">{r.title} <Badge tone="neutral">Shipped (sim)</Badge> {shippedOf(r.id)?.ui && <Badge tone="info">UI on staging (v10)</Badge>} <Badge tone={r.verdict === 'met' ? 'good' : 'warning'}>{r.verdict === 'met' ? 'Met' : 'Not met'}</Badge></span>
              {r.before !== null && <span className="text-12 tabular-nums text-adm-ink-2">{r.measure}: {r.before} → {r.after}</span>}
              {!compact && <span className="text-12 leading-[1.5] text-adm-muted">{r.reason}</span>}
            </div>
          </li>
        ))}
      </ul>
      {fc && (
        <div className="min-w-0 overflow-x-auto">
          <p className="mb-6 text-12 text-adm-muted">Chance of reaching each core target (predictions, 2,000 draws), nothing new shipped → the seven counted as shipping. A forecast: their uplift reaches people only through design v10 and the pilot.</p>
          <table className="w-full min-w-[420px] text-left text-13">
            <tbody>
              {fc.goals.map((g) => (
                <tr key={g.id} className="border-t border-adm-line"><td className="py-4 pr-8 text-adm-ink">{g.label}</td><td className="py-4 pr-8 text-right tabular-nums text-adm-muted">{pct(g.before)}</td><td className="py-4 text-right font-semibold tabular-nums text-adm-ink">{pct(g.after)}</td></tr>
              ))}
              <tr className="border-t border-adm-line"><td className="py-4 pr-8 font-semibold text-adm-ink">Mean chance per target</td><td className="py-4 pr-8 text-right tabular-nums text-adm-muted">{pct(fc.before.mean)}</td><td className="py-4 text-right font-semibold tabular-nums text-adm-ink">{pct(fc.after.mean)}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
