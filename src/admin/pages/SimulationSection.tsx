import { ChevronDown, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { SIM_H2, SIM_SUB, SIM_SUMMARY } from './simulationUi'

/**
 * Simulation Board (U317, J424): a section group on any tab (was Results' ResultGroup, U313). An icon, an h2, one
 * muted line, what answers it, and the rest behind one consistent "More detail" disclosure. Blocks inside sit 20px
 * apart (the parent's gap); groups sit 48px apart (SIM_TAB).
 */
export function SimSection({ id, icon: Icon, title, sub, children, more, moreLabel, label }: { id: string; icon: LucideIcon; title: ReactNode; sub?: ReactNode; children?: ReactNode; more?: ReactNode; moreLabel?: string; label?: string }) {
  return (
    <section aria-labelledby={label ? undefined : `sim-group-${id}`} aria-label={label} className="flex min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] flex-col gap-20" data-sim-group={id} id={`sim-section-${id}`}>
      <header className="flex min-w-0 items-start gap-12">
        <span className="mt-1 inline-flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-brand-soft text-adm-brand-ink"><Icon size={16} aria-hidden="true" /></span>
        <div className="flex min-w-0 flex-col gap-2">
          <h2 id={`sim-group-${id}`} className={SIM_H2}>{title}</h2>
          {sub && <p className={SIM_SUB}>{sub}</p>}
        </div>
      </header>
      {children}
      {more && (
        <Disclosure label={`More detail${moreLabel ? ` · ${moreLabel}` : ''}`} data={{ 'data-sim-more': id }}>
          {more}
        </Disclosure>
      )}
    </section>
  )
}

/** "More detail", "See all", "Attempt 1 numbers": one look. The content opens below the button, 16px under it. */
export function Disclosure({ label, children, data, className = '', inner = 'flex min-w-0 flex-col gap-24' }: { label: ReactNode; children: ReactNode; data?: Record<string, string | number>; className?: string; inner?: string }) {
  return (
    <details className={`group min-w-0 ${className}`} {...data}>
      <summary className={SIM_SUMMARY}>
        <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
        <span>{label}</span>
      </summary>
      <div className={`mt-16 ${inner}`}>{children}</div>
    </details>
  )
}
