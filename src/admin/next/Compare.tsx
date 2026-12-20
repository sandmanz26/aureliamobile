import { ArrowRight, Power, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/** Live is grey, prepared is the series-1 colour, on every prepared page. */
export const LIVE_TONE = 'bg-adm-muted'
export const PREP_TONE = 'bg-adm-s1'

export function SideLegend({ live = 'Live today', prepared = 'Prepared' }: { live?: string; prepared?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-12 text-12 text-adm-ink-2">
      <span className="inline-flex items-center gap-6"><span className={`size-8 rounded-full ${LIVE_TONE}`} aria-hidden />{live}</span>
      <span className="inline-flex items-center gap-6"><span className={`size-8 rounded-full ${PREP_TONE}`} aria-hidden />{prepared}</span>
    </div>
  )
}

/** One plain line: what approval switches on. */
export function ApprovalLine({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 text-13 text-adm-ink" data-approval-line>
      <Power size={16} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden />
      <span><span className="font-semibold">On approval: </span>{children}</span>
    </p>
  )
}

export interface CompareMetric {
  icon: LucideIcon
  label: string
  live: string
  prepared: string
  /** A short note on the change, or why it holds. */
  note?: string
  changed?: boolean
}

/** Live → prepared tiles, same metric on both sides. Two columns from phone width up. */
export function CompareGrid({ items }: { items: CompareMetric[] }) {
  return (
    <ul className="grid min-w-0 grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((m) => (
        <li key={m.label} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-14" data-compare={m.label}>
          <span className="inline-flex items-center gap-6 text-11 font-medium uppercase tracking-wider text-adm-muted">
            <m.icon size={14} aria-hidden /> {m.label}
          </span>
          <div className="flex min-w-0 flex-wrap items-baseline gap-8">
            <span className="inline-flex items-center gap-6 text-15 tabular-nums text-adm-ink-2"><span className={`size-8 shrink-0 rounded-full ${LIVE_TONE}`} aria-hidden />{m.live}</span>
            <ArrowRight size={14} className="shrink-0 text-adm-muted" aria-label="prepared" />
            <span className="inline-flex items-center gap-6 text-20 font-semibold tabular-nums text-adm-ink"><span className={`size-8 shrink-0 rounded-full ${PREP_TONE}`} aria-hidden />{m.prepared}</span>
          </div>
          {m.note && <span className={`text-12 ${m.changed ? 'text-adm-info-ink' : 'text-adm-muted'}`}>{m.note}</span>}
        </li>
      ))}
    </ul>
  )
}

/** A pair of bars, live over prepared, on one scale. */
export function PairBar({ label, live, prepared, max, format }: { label: string; live: number; prepared: number; max: number; format: (x: number) => string }) {
  const w = (x: number) => `${max > 0 ? Math.max(x > 0 ? 1 : 0, (x / max) * 100) : 0}%`
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <span className="text-13 font-medium text-adm-ink">{label}</span>
      {[{ v: live, tone: LIVE_TONE, side: 'Live' }, { v: prepared, tone: PREP_TONE, side: 'Prepared' }].map((b) => (
        <div key={b.side} className="grid grid-cols-[1fr_64px] items-center gap-8">
          <div className="h-8 overflow-hidden rounded-full bg-adm-hover" role="img" aria-label={`${b.side}: ${format(b.v)}`}>
            <div className={`h-full rounded-full ${b.tone}`} style={{ width: w(b.v) }} />
          </div>
          <span className="text-right text-12 tabular-nums text-adm-ink-2">{format(b.v)}</span>
        </div>
      ))}
    </div>
  )
}
