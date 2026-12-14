import { ArrowRight, ChevronRight, PanelRightOpen } from 'lucide-react'
import { DetailsCue } from './ReportParts'
import type { ReactNode } from 'react'
import { Badge, type Tone } from '../../components/ui'
import { plainText, type TermId } from '../../data/glossary'
import type { NextAction, ReportSummary, SummaryStatus } from '../../data/reportSummaries'
import { useDetail } from './DetailDrawer'
import { decisionItem, tileItem } from './detailItems'
import { LABEL_TEXT, type SourceLabel } from '../../data/reportSources'
import { LABEL_TONE } from './reportColors'
import { RichText, Term } from './Term'

/*
 * The summary-first top of every Admin → Report (U126, J179): the question,
 * a one-sentence answer, 3–4 KPI tiles, the next moves and how sure we are.
 * Everything below it folds into closed <Details> sections.
 */

const STATUS: Record<SummaryStatus, { tone: Tone; text: string }> = {
  'on-track': { tone: 'good', text: 'On track' },
  'at-risk': { tone: 'critical', text: 'At risk' },
  'not-measured': { tone: 'neutral', text: 'Not measured' },
}

/** What kind of number a tile is, in words, with the glossary behind it (U128). */
const TILE_LABEL: Partial<Record<SourceLabel, { text: string; term: TermId }>> = {
  prediction: { text: 'Simulated', term: 'simulated' },
  estimate: { text: 'Estimate', term: 'estimate' },
  scenario: { text: 'Assumption', term: 'assumption' },
  measured: { text: 'Measured', term: 'measured' },
  sample: { text: 'Sample', term: 'sample' },
}

function TileLabel({ label }: { label: SourceLabel }) {
  const t = TILE_LABEL[label]
  const badge = <Badge tone={LABEL_TONE[label]}>{t?.text ?? LABEL_TEXT[label]}</Badge>
  return t ? <Term id={t.term}>{badge}</Term> : badge
}

/** A next move's link: a section on this page scrolls; anything else opens the drawer (U129), never a new page. */
function ActionLink({ a }: { a: NextAction }) {
  const open = useDetail()
  const cls = 'inline-flex shrink-0 items-center gap-4 text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink'
  if (a.to.startsWith('#')) {
    const go = () => {
      const el = document.getElementById(a.to.slice(1))
      const det = el?.closest('details') ?? (el instanceof HTMLDetailsElement ? el : null)
      if (det) det.open = true
    }
    return (
      <a href={a.to} onClick={go} className={cls}>
        {a.linkLabel} <ArrowRight size={12} aria-hidden="true" />
      </a>
    )
  }
  return (
    <button
      type="button"
      onClick={() => open(a.decision ? decisionItem(a.decision) : { kicker: 'Next move', title: a.linkLabel, summary: a.text, to: a.to, toLabel: 'Open full page' })}
      className={cls}
    >
      {a.linkLabel} <PanelRightOpen size={12} aria-hidden="true" />
    </button>
  )
}

/** "Goal": what decision a report helps make, and for whom (U129). */
export function GoalLine({ goal }: { goal: string }) {
  return (
    <p className="flex flex-col gap-4 rounded-10 border-l-4 border-adm-gold bg-adm-brand-soft px-14 py-10 lg:flex-row lg:items-baseline lg:gap-12" data-goal>
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.09em] text-adm-brand-ink">Goal</span>
      <span className="text-[14.5px] font-medium leading-[1.45] text-adm-ink">
        <RichText text={goal} />
      </span>
    </p>
  )
}

/**
 * `compact` (U146, B6) keeps a Summary tab short: no per-test rows, no tile
 * notes or deltas, no confidence breakdown. The full block lives in Detail.
 */
export function SummaryBlock({ s, aside, compact = false }: { s: ReportSummary; aside?: ReactNode; compact?: boolean }) {
  const st = STATUS[s.status]
  const open = useDetail()
  return (
    <section aria-label="Summary" data-compact={compact || undefined} className="flex min-w-0 flex-col gap-18 rounded-14 border border-adm-line bg-adm-surface p-18 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:p-22">
      <GoalLine goal={s.goal} />
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-8">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-adm-muted">The question</span>
          <span className="text-13 text-adm-ink-2">
            <RichText text={s.question} />
          </span>
        </div>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <p className="max-w-[820px] text-[20px] font-semibold leading-[1.3] tracking-[-0.018em] text-adm-ink lg:text-[22px]">
            <RichText text={compact ? (s.shortHeadline ?? s.headline) : s.headline} />
          </p>
          <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
            <Badge tone={st.tone}>{st.text}</Badge>
            {!compact && <span className="text-11 text-adm-muted">{s.statusNote}</span>}
          </div>
        </div>
      </div>

      {s.rows && !compact && (
        <div className="flex flex-col gap-8" aria-label="By test">
          {s.rows.map((r) => (
            <div key={r.label} data-summary-row className="flex min-w-0 flex-col gap-8 rounded-8 border border-adm-line p-10 lg:flex-row lg:items-center lg:gap-16">
              <div className="flex min-w-0 flex-col gap-2 lg:w-[260px] lg:shrink-0">
                <span className="text-13 font-semibold text-adm-ink">
                  <RichText text={r.label} />
                </span>
                <span className="text-11 text-adm-muted">
                  Base: <RichText text={r.base} />
                </span>
              </div>
              <dl className="grid min-w-0 flex-1 grid-cols-3 gap-8">
                {r.figures.map((f) => (
                  <div key={f.label} className="flex min-w-0 flex-col gap-2">
                    <dt className="text-11 text-adm-muted">{f.label}</dt>
                    <dd className="text-15 font-semibold tabular-nums text-adm-ink">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-10 lg:grid-cols-4">
        {s.tiles.map((t) => (
          <div key={t.label} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-bg p-14">
            <dt className="flex flex-wrap items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[0.06em] text-adm-muted">
              <span>
                <RichText text={t.label} />
              </span>
              <TileLabel label={t.badge} />
            </dt>
            <dd>
              <button
                type="button"
                onClick={() => open(tileItem(t, s))}
                aria-label={`${plainText(t.label)}: ${plainText(t.value)}. Show details`}
                className="group inline-flex items-center gap-6 rounded-4 text-left text-[26px] font-semibold leading-tight tracking-[-0.02em] tabular-nums text-adm-ink hover:underline hover:decoration-adm-axis focus-visible:outline-2 focus-visible:outline-adm-accent"
              >
                {plainText(t.value)}
                <DetailsCue />
              </button>
            </dd>
            {t.delta && !compact && (
              <dd className={`text-12 font-medium tabular-nums ${t.deltaGood ? 'text-adm-good-ink' : 'text-adm-critical-ink'}`}>
                <RichText text={t.delta} />
              </dd>
            )}
            {t.note && !compact && (
              <dd className="text-11 text-adm-ink-2">
                <RichText text={t.note} />
              </dd>
            )}
          </div>
        ))}
      </dl>

      {aside}

      <div className="grid gap-14 lg:grid-cols-[3fr_2fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <h2 className="border-b border-adm-line/70 pb-6 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-adm-brand-ink">What to do next</h2>
          <ol className="flex flex-col gap-6">
            {(compact ? s.actions.slice(0, 2) : s.actions).map((a, i) => (
              <li key={a.text} className="flex flex-col gap-4 rounded-10 border border-adm-line p-12 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
                <span className="text-13 leading-[1.5] text-adm-ink">
                  <span className="mr-6 font-semibold text-adm-brand-ink tabular-nums">{i + 1}.</span>
                  <RichText text={a.text} />
                </span>
                <ActionLink a={a} />
              </li>
            ))}
          </ol>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <h2 className="border-b border-adm-line/70 pb-6 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-adm-brand-ink">How sure are we</h2>
          {s.sure && (
            <p className="text-13 font-medium text-adm-ink">
              <RichText text={s.sure} />
            </p>
          )}
          {!compact && <dl className="flex flex-col overflow-hidden rounded-8 border border-adm-line text-12">
            {([
              ['Measured', 'good', s.confidence.measured],
              [s.sure ? 'Simulated' : 'Predicted', 'info', s.confidence.predicted],
              ['Assumed', 'serious', s.confidence.assumed],
            ] as const).map(([k, tone, v]) => (
              <div key={k} className="flex items-start gap-8 border-b border-adm-line p-8 last:border-0">
                <dt className="w-[76px] shrink-0">
                  <Badge tone={tone}>{k}</Badge>
                </dt>
                <dd className="min-w-0 text-adm-ink-2">
                  <RichText text={v} />
                </dd>
              </div>
            ))}
          </dl>}
        </div>
      </div>
    </section>
  )
}

/** A collapsible block below the summary, closed by default. */
export function Details({ id, title, hint, children }: { id?: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <details id={id} className="group min-w-0 scroll-mt-16 rounded-14 border border-adm-line bg-adm-surface shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <summary className="flex cursor-pointer list-none items-center gap-10 px-18 py-14 text-[16px] font-semibold tracking-[-0.01em] text-adm-ink hover:bg-adm-hover [&::-webkit-details-marker]:hidden">
        <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-adm-brand-ink transition-transform group-open:rotate-90" />
        <span>{title}</span>
        {hint && <span className="hidden text-13 font-normal text-adm-muted lg:inline">· {hint}</span>}
      </summary>
      <div className="flex min-w-0 flex-col gap-16 border-t border-adm-line p-16 lg:p-20">{children}</div>
    </details>
  )
}
