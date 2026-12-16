import { CURRENT_DESIGN, LIVE_DESIGN, SCORE_DESIGNS, type ScoreDesign } from '../data/buyerSim'
import { designComparison, type DesignRow } from '../data/productGoalsLive'

/**
 * U262: every buyer-agent number on two designs, side by side. "Current
 * design (v10, staging)" leads; "Live on production (v5)" stays for honesty.
 * Read from productGoalsLive.designComparison(); nothing typed in.
 */

const show = (r: DesignRow, v: number) => (r.unit === 'share' ? `${Math.round(v * 1000) / 10}%` : `${Math.round(v)}`)
const target = (r: DesignRow) => (r.target === null ? '—' : r.unit === 'share' ? `${Math.round(r.target * 1000) / 10}%` : `${r.target}`)
const label = (d: ScoreDesign) => SCORE_DESIGNS.find((x) => x.id === d)!.label

export function DesignCompare({ only, title = 'Scores by design' }: { only?: DesignRow['id'][]; title?: string }) {
  const rows = designComparison().filter((r) => !only || only.includes(r.id))
  return (
    <section aria-label={title} data-design-compare="" className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16">
      <div className="flex flex-wrap items-baseline justify-between gap-8">
        <h2 className="text-15 font-semibold text-adm-ink">{title}</h2>
        <span className="text-12 text-adm-muted">Simulated buyer agents (agent v3) walking each design’s screens; mock screens count at half weight. v15 is the live design’s walk plus its guided-journey offers (assumed effects).</span>
      </div>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-13">
          <thead className="text-11 uppercase tracking-wider text-adm-muted">
            <tr>
              <th className="py-6 pr-8 font-medium">Number</th>
              <th className="py-6 pr-8 text-right font-medium text-adm-ink">{label(CURRENT_DESIGN)}</th>
              <th className="py-6 pr-8 text-right font-medium">{label(15)}</th>
              <th className="py-6 pr-8 text-right font-medium">{label(LIVE_DESIGN)}</th>
              <th className="py-6 text-right font-medium">Target</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} data-row={r.id} className="border-t border-adm-line">
                <td className="py-6 pr-8 text-adm-ink">{r.label}</td>
                <td className={`py-6 pr-8 text-right font-semibold tabular-nums ${r.current > r.live ? 'text-adm-good-ink' : 'text-adm-ink'}`}>{show(r, r.current)}</td>
                <td data-col="v15" className="py-6 pr-8 text-right tabular-nums text-adm-ink">{show(r, r.v15)}</td>
                <td className="py-6 pr-8 text-right tabular-nums text-adm-muted">{show(r, r.live)}</td>
                <td className="py-6 text-right tabular-nums text-adm-muted">{target(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** A two-way switch between the current design and production's. */
export function DesignPicker({ value, onChange }: { value: ScoreDesign; onChange: (d: ScoreDesign) => void }) {
  return (
    <div className="flex flex-wrap gap-4" role="group" aria-label="Design scored">
      {SCORE_DESIGNS.map((d) => (
        <button key={d.id} type="button" aria-pressed={value === d.id} onClick={() => onChange(d.id)} className={`rounded-full border px-10 py-4 text-[13px] font-semibold ${value === d.id ? 'border-adm-s1/60 bg-adm-s1/10 text-adm-info-ink' : 'border-adm-line text-adm-ink-2 hover:bg-adm-hover'}`}>
          {d.label}
        </button>
      ))}
    </div>
  )
}
