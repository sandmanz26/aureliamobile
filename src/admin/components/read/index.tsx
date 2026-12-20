import { ChevronDown, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Drawer } from '../Drawer'
import { SCROLL_MT } from '../ui'
import { CHIP_TONE, READ, type ChipTone } from './type'

/**
 * Admin reading primitives (U224, J313). Summary first, then scannable rows,
 * with every long detail one tap away in a drawer or a disclosure, never
 * removed. Sizes and gaps come from `READ` in ./type.ts.
 *
 * - `ReadPage`  : the column, capped at 1120px so a wide screen is not one
 *                 narrow strip with an empty right side.
 * - `Section`   : eyebrow + title + one-line summary + content.
 * - `KeyFacts` / `KeyFact` : 2-up on a phone, 4-up on desktop; big number, label.
 * - `Chip`      : a short label; tone never carries meaning alone.
 * - `ScanList`  : rows of lead, title, one line, chips and a chevron; a tap
 *                 opens the detail (usually a `DetailDrawer`).
 * - `DetailDrawer` : the shared Drawer, with `DetailList` for label/value pairs.
 * - `Disclosure`: "Details" / "More" that keeps its content in the page
 *                 (a <details>, so find-in-page and tests still reach it).
 */

export function ReadPage({ children }: { children: ReactNode }) {
  return <div className={`${READ.page} ${READ.sections}`}>{children}</div>
}

export function ReadHeader({ title, purpose, meta }: { title: string; purpose: string; meta?: ReactNode }) {
  return (
    <header className="flex flex-col gap-6 border-b border-adm-line pb-16">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
        <h1 className={READ.h1}>{title}</h1>
        {meta}
      </div>
      <p className={READ.body}>{purpose}</p>
    </header>
  )
}

export function Section({ id, eyebrow, title, summary, actions, children }: { id?: string; eyebrow?: string; title: string; summary?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} aria-label={id ? undefined : title} className={`flex min-w-0 flex-col gap-12 ${id ? SCROLL_MT : ''}`}>
      <div className={`flex flex-wrap items-end justify-between gap-12 ${READ.rule}`}>
        <div className="flex min-w-0 flex-col gap-2">
          {eyebrow && <span className={READ.eyebrow}>{eyebrow}</span>}
          <h2 id={id ? `${id}-title` : undefined} className={READ.h2}>{title}</h2>
          {summary && <p className={`${READ.body} mt-2`}>{summary}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function KeyFacts({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">{children}</div>
}

export function KeyFact({ value, label, note }: { value: ReactNode; label: string; note?: ReactNode }) {
  return (
    <div data-key-fact="" className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16">
      <span className="text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-[14px] font-medium leading-[1.45] text-adm-ink-2">{label}</span>
      {note && <span className="text-[13px] leading-[1.45] text-adm-muted">{note}</span>}
    </div>
  )
}

export function Chip({ tone = 'neutral', children, dashed }: { tone?: ChipTone; children: ReactNode; dashed?: boolean }) {
  return <span className={`inline-flex items-center gap-4 whitespace-nowrap rounded-full border px-10 py-2 text-[13px] font-medium leading-[1.4] ${dashed ? 'border-dashed' : ''} ${CHIP_TONE[tone]}`}>{children}</span>
}

/** A round initial or icon at the start of a row. */
export function Lead({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span aria-hidden="true" className="flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[14px] font-semibold text-adm-ink" style={color ? { background: color, color: '#fff' } : undefined}>
      {children}
    </span>
  )
}

export interface ScanItem {
  id: string
  title: ReactNode
  line?: ReactNode
  lead?: ReactNode
  chips?: ReactNode
  /** Accessible name of the row's button; defaults to the title when it is a string. */
  label?: string
}

export function ScanList({ items, onOpen, label }: { items: ScanItem[]; onOpen: (id: string) => void; label?: string }) {
  return (
    <ul aria-label={label} className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line bg-adm-surface">
      {items.map((it) => (
        <li key={it.id} data-scan-row={it.id} className="border-b border-adm-line last:border-0">
          <button
            type="button"
            onClick={() => onOpen(it.id)}
            aria-label={it.label ?? (typeof it.title === 'string' ? `${it.title}, details` : undefined)}
            className="flex w-full min-w-0 items-center gap-12 px-12 py-10 text-left hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-accent lg:px-16"
          >
            {it.lead}
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{it.title}</span>
              {it.line && <span className="text-[14px] leading-[1.5] text-adm-ink-2">{it.line}</span>}
              {it.chips && <span className="mt-2 flex flex-wrap gap-6">{it.chips}</span>}
            </span>
            <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-adm-muted" />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function DetailDrawer(props: { open: boolean; title: string; kicker?: string; icon?: ReactNode; meta?: ReactNode; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  return <Drawer {...props} />
}

/** Label/value pairs inside a drawer: label on its own line above the value. */
export function DetailList({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="flex flex-col gap-10">
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-2">
          <dt className={READ.eyebrow}>{r.label}</dt>
          <dd className="text-[16px] leading-[1.6] text-adm-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Disclosure({ label = 'Details', hint, children, defaultOpen }: { label?: string; hint?: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details data-disclosure="" open={defaultOpen} className="group min-w-0 rounded-12 border border-adm-line bg-adm-surface">
      <summary className="flex cursor-pointer list-none items-center gap-10 px-12 py-10 text-[16px] font-semibold text-adm-ink lg:px-16 [&::-webkit-details-marker]:hidden">
        <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-adm-muted transition-transform group-open:rotate-180" />
        <span className="min-w-0 flex-1">{label}</span>
        {hint && <span className="hidden text-[14px] font-normal text-adm-muted sm:inline">{hint}</span>}
      </summary>
      <div className="flex min-w-0 flex-col gap-12 border-t border-adm-line px-12 py-12 lg:px-16 lg:py-16">{children}</div>
    </details>
  )
}
