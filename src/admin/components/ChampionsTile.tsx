import { Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { championSummary } from '../data/champions'
import { SLOT_NAME } from '../data/champions'

const pct = (x: number) => `${Math.round(x * 100)}%`

/** The Dashboard's Champions tile (A50): our computed champions, labelled simulated. */
export function ChampionsTile() {
  const s = championSummary()
  return (
    <Link to="/admin/champions" data-champions-tile="" className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 hover:bg-adm-hover lg:p-16">
      <span className="flex items-center gap-6 text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted"><Trophy size={14} aria-hidden="true" />Champions · simulated</span>
      <span className="flex flex-wrap items-baseline gap-x-16 gap-y-4">
        <span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{s.champions}<span className="text-[14px] font-normal text-adm-muted"> champions</span></span>
        <span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{pct(s.avgEffectiveness)}<span className="text-[14px] font-normal text-adm-muted"> effectiveness</span></span>
      </span>
      <span className="text-[13px] leading-[1.45] text-adm-ink-2">
        {s.bySlot.map((b) => `${SLOT_NAME[b.slot]} ${b.contested ? pct(b.avgEffectiveness) : '—'}`).join(' · ')}. {s.uncontested} slots uncontested; {s.distinctAkps} AKPs hold a slot.
      </span>
    </Link>
  )
}
