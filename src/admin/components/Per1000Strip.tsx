import { Link } from 'react-router-dom'
import { READ } from './read/type'
import { perThousandView } from '../data/perThousand'

const usd = (x: number) => (x >= 100 ? `$${Math.round(x).toLocaleString('en-US')}` : `$${x.toFixed(2)}`)
const num = (x: number) => Math.round(x).toLocaleString('en-US')

/** The Dashboard's per-1,000 strip (U251, A59): therapeutic output per dollar across the Causal AI stages, our model. */
export function Per1000Strip() {
  const v = perThousandView()
  const [s1, , s3] = v.model
  const tiles = [
    { label: 'StateFlips per $1,000 of AI', value: `${num(s1.flipsPerUsd1000)} → ${num(s3.flipsPerUsd1000)}`, note: `Stage 1 → 3 · plan ${num(v.plan[0].flipsPerUsd1000)} → ${num(v.plan[2].flipsPerUsd1000)}` },
    { label: 'Cost per 1,000 sessions', value: `${usd(s1.per1000Sessions.cost)} → ${usd(s3.per1000Sessions.cost)}`, note: 'One session = one chapter played' },
    { label: 'StateFlips per 1,000 sessions', value: `${num(s1.per1000Sessions.flips)} → ${num(s3.per1000Sessions.flips)}`, note: 'Fewer chapters, higher chance' },
    { label: 'StateFlips per 1,000 sign-ups', value: `${num(s1.per1000Signups.flips)} → ${num(s3.per1000Signups.flips)}`, note: `At ${Math.round(v.activation * 100)}% activation, simulated` },
  ]
  return (
    <section aria-labelledby="per1000-h" data-per1000-strip="" className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-8 border-b border-adm-line pb-8">
        <div className="flex flex-col gap-2">
          <span className={READ.eyebrow}>Per 1,000 · simulated</span>
          <h2 id="per1000-h" className={READ.h2Compact}>Output per dollar rises {v.modelGain.toFixed(1)}× with Causal AI</h2>
        </div>
        <Link to="/admin/predictions#per-1000" className="text-[14px] font-semibold text-adm-info-ink underline">Per 1,000 in full</Link>
      </div>
      <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">
            <span className="text-[13px] font-semibold leading-[1.3] text-adm-ink">{t.label}</span>
            <span className="text-[20px] font-semibold leading-none tabular-nums text-adm-ink">{t.value}</span>
            <span className="text-[13px] text-adm-muted">{t.note}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
