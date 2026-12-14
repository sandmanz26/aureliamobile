import { ArrowDownRight, ArrowUpRight, Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { RouteVersionTag, VersionTag } from './VersionTag'

/* ------------------------------------------------------------------ Badge */

const TONES = {
  neutral: 'bg-adm-hover text-adm-ink-2',
  good: 'bg-adm-good/12 text-adm-good-ink',
  warning: 'bg-adm-warning/18 text-adm-ink',
  serious: 'bg-adm-serious/18 text-adm-ink',
  critical: 'bg-adm-critical/12 text-adm-critical-ink',
  info: 'bg-adm-s1/12 text-adm-info-ink',
} as const

export type Tone = keyof typeof TONES

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-4 whitespace-nowrap rounded-full px-8 py-2 text-11 font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  )
}

/** Status colors never carry meaning alone — every badge ships with its label. */
export function StatusBadge({ status }: { status: string }) {
  const tone: Tone =
    status === 'active' || status === 'published' || status === 'resolved' || status === 'ok' || status === 'success'
      ? 'good'
      : status === 'suspended' || status === 'removed' || status === 'error' || status === 'denied' || status === 'critical'
        ? 'critical'
        : status === 'under_review' || status === 'in_review' || status === 'pending' || status === 'serious'
          ? 'serious'
          : status === 'open' || status === 'timeout' || status === 'refusal' || status === 'warning'
            ? 'warning'
            : 'neutral'
  return <Badge tone={tone}>{status.replace(/_/g, ' ')}</Badge>
}

/* --------------------------------------------------------------- StatCard */

interface StatCardProps {
  label: string
  value: string
  /** Percent change vs the prior period. */
  delta?: number
  /** true when a rise is bad (cost, errors, latency). */
  inverse?: boolean
  hint?: string
}

export function StatCard({ label, value, delta, inverse, hint }: StatCardProps) {
  const rising = (delta ?? 0) >= 0
  const good = inverse ? !rising : rising
  return (
    <div className="flex flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-16 shadow-[0_1px_2px_rgba(28,26,23,0.04)]">
      <span data-stat-label="" className="text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">{label}</span>
      <span className="text-[28px] font-semibold tracking-[-0.025em] tabular-nums leading-none text-adm-ink">{value}</span>
      <div className="flex items-center gap-6 text-12">
        {delta !== undefined && (
          <span className={`inline-flex items-center gap-2 font-medium tabular-nums ${good ? 'text-adm-good-ink' : 'text-adm-critical-ink'}`}>
            {rising ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {hint && <span className="text-adm-muted">{hint}</span>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Panel */

export function Panel({
  title,
  description,
  actions,
  children,
  id,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  /** An anchor for "On this page" and #links; it lands below the staging bar. */
  id?: string
}) {
  return (
    // min-w-0: a Panel is almost always a grid or flex item, and the default
    // min-width:auto lets a wide child (a chart with a min-width, a table)
    // push the whole column past the viewport instead of scrolling inside
    // its own container.
    <section
      id={id}
      className={`flex min-w-0 flex-col gap-16 rounded-14 border border-adm-line bg-adm-surface p-18 shadow-[0_1px_3px_rgba(28,26,23,0.04)] lg:p-20 ${id ? SCROLL_MT : ''}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-10 border-b border-adm-line/70 pb-12">
        <div className="min-w-0">
          <div className="flex items-center gap-8">
            <span aria-hidden="true" className="h-16 w-[3px] shrink-0 rounded-full bg-adm-gold" />
            <h2 className="text-[18px] font-semibold leading-[1.28] tracking-[-0.015em] text-adm-ink">{title}</h2>
          </div>
          {description && (
            <p className="mt-4 pl-11 text-[13px] leading-[1.5] text-adm-muted">{description}</p>
          )}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function PageHeader({
  title,
  description,
  actions,
  version,
  eyebrow,
}: {
  title: string
  description: string
  actions?: ReactNode
  /** U194: the version tag's registry key; default the current route, false for none. */
  version?: string | false
  /** Optional warm editorial eyebrow above the page H1. */
  eyebrow?: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-14 border-b border-adm-line pb-18">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-4 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-adm-brand-ink">
            {eyebrow}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
          <h1 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-adm-ink lg:text-[30px]">
            {title}
          </h1>
          {/* U194: the page's version label, from elementVersions.ts (staging only). */}
          {version === false ? null : version ? <VersionTag id={version} /> : <RouteVersionTag />}
        </div>
        <p className="mt-6 max-w-[700px] text-[14px] leading-[1.55] text-adm-ink-2">{description}</p>
      </div>
      {actions}
    </div>
  )
}

/* ----------------------------------------------------------------- Button */

const BUTTON_VARIANTS = {
  primary: 'bg-adm-ink text-adm-surface hover:opacity-90',
  secondary: 'border border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover',
  danger: 'bg-adm-critical text-white hover:opacity-90',
  ghost: 'text-adm-ink-2 hover:bg-adm-hover',
} as const

interface AdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof BUTTON_VARIANTS
  size?: 'sm' | 'md'
  loading?: boolean
  icon?: ReactNode
}

/** The one button style every admin page should reach for, so "Invite user",
 *  "New challenge" and "Delete" all read as the same product rather than
 *  each page inventing its own pill. */
export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  className = '',
  children,
  ...rest
}: AdminButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-6 whitespace-nowrap rounded-8 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
        size === 'sm' ? 'h-30 px-10 text-12' : 'h-34 px-14 text-13'
      } ${BUTTON_VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 size={size === 'sm' ? 12 : 14} className="animate-spin" /> : icon}
      {children}
    </button>
  )
}

/* ------------------------------------------------------------- form bits */

export function FormField({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="flex flex-col gap-6">
      <span className="text-12 font-medium text-adm-ink-2">{label}</span>
      {children}
      {hint && <span className="text-11 text-adm-muted">{hint}</span>}
    </label>
  )
}

/** Offset for a jump target, so it lands below the staging bar. */
export const SCROLL_MT = 'scroll-mt-[calc(var(--staging-bar,0px)+16px)]'

export const inputClass =
  'h-34 w-full rounded-8 border border-adm-line bg-adm-surface px-10 text-13 text-adm-ink outline-none focus:border-adm-accent'
const FIELD_CLASS = inputClass
export const textareaClass = `${FIELD_CLASS} h-auto min-h-[72px] resize-y py-8`

/** Legend for a multi-series chart. Identity is never color-alone. */
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-14 gap-y-4">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-6 text-12 text-adm-ink-2">
          <span className="size-8 rounded-2" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  )
}
