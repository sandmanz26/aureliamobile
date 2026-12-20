import { ArrowRight, Database, Eye, Lightbulb, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { usePageTab } from '../../components/pageTab'
import { Badge, type Tone } from '../../components/ui'
import type { TermId } from '../../data/glossary'
import { briefKind, briefSources, type BriefKind, type BriefStep, type Confidence, type ReportBrief } from '../../data/reportBriefs'
import { DataSourceTypeBadge } from './DataSources'
import { RichText, Term } from './Term'

/*
 * The top of every report and analysis Summary tab (U151, J208), one look
 * everywhere: 1. what the report is for, 2. its conclusion (the answer, up to
 * three key numbers with how far to trust each, what it means for us, the
 * next steps), 3. where it comes from (a compact list of the sources, with a
 * link to the full Data sources block at the end of Detail). Copy and numbers
 * come from data/reportBriefs.ts; sources from data/dataSources.ts.
 *
 * U161 (J216): two wordings. Reports keep the report words and the numbered
 * circles. AI brain pages are tools and models, not reports, so they read
 * "What this page shows / What it tells us / Where the numbers come from",
 * with an icon per block, open on one plain headline sentence and take a
 * `visual` (a small diagram) between the headline and the detail.
 */

const WORDS: Record<BriefKind, { purpose: string; conclusion: string; sources: string }> = {
  report: { purpose: 'What this report is for', conclusion: 'Conclusion', sources: 'Where it comes from' },
  tool: { purpose: 'What this page shows', conclusion: 'What it tells us', sources: 'Where the numbers come from' },
}
const TOOL_ICON = { purpose: Eye, conclusion: Lightbulb, sources: Database } satisfies Record<string, LucideIcon>

const CONFIDENCE: Record<Confidence, { text: string; tone: Tone; term: TermId }> = {
  measured: { text: 'Measured', tone: 'good', term: 'measured' },
  simulated: { text: 'Simulated', tone: 'info', term: 'simulated' },
  assumed: { text: 'Assumed', tone: 'serious', term: 'assumption' },
}

/** How many sources the compact list shows before "and N more". */
const MAX_SOURCES = 6

const linkCls = 'inline-flex shrink-0 items-center gap-4 text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink'

export function ConfidenceBadge({ c }: { c: Confidence }) {
  const k = CONFIDENCE[c]
  return (
    <Term id={k.term}>
      <Badge tone={k.tone}>{k.text}</Badge>
    </Term>
  )
}

function BlockLabel({ n, icon: Icon, children }: { n: number; icon?: LucideIcon; children: ReactNode }) {
  if (Icon) {
    return (
      <h2 className="flex items-center gap-8 text-[12px] font-semibold uppercase tracking-[0.07em] text-adm-brand-ink">
        <Icon size={15} strokeWidth={2.1} aria-hidden="true" className="shrink-0 text-adm-brand-ink" />
        {children}
      </h2>
    )
  }
  return (
    <h2 className="flex items-center gap-8 text-[12px] font-semibold uppercase tracking-[0.07em] text-adm-brand-ink">
      <span aria-hidden="true" className="flex size-22 shrink-0 items-center justify-center rounded-full bg-adm-brand-soft text-[11px] font-bold text-adm-brand-ink tabular-nums">
        {n}
      </span>
      {children}
    </h2>
  )
}

function StepLink({ s }: { s: BriefStep }) {
  if (!s.to) return null
  const label = s.linkLabel ?? 'Open'
  if (s.to.startsWith('#')) {
    return (
      <a href={s.to} className={linkCls}>
        {label} <ArrowRight size={12} aria-hidden="true" />
      </a>
    )
  }
  return (
    <Link to={s.to} className={linkCls}>
      {label} <ArrowRight size={12} aria-hidden="true" />
    </Link>
  )
}

export function ReportHeaderCard({ route, brief, visual }: { route: string; brief: ReportBrief; visual?: ReactNode }) {
  const [, setTab] = usePageTab()
  const kind = briefKind(route)
  const tool = kind === 'tool'
  const words = WORDS[kind]
  const icon = (k: keyof typeof TOOL_ICON) => (tool ? TOOL_ICON[k] : undefined)
  const sources = briefSources(route)
  const shown = sources.slice(0, MAX_SOURCES)
  const more = sources.length - shown.length

  function toDetail(selector?: string) {
    setTab('detail')
    if (!selector) return
    // Detail un-hides after the URL change renders; wait for it, then scroll.
    let tries = 0
    const go = () => {
      const el = document.querySelector<HTMLElement>(selector)
      if (el?.offsetParent) el.scrollIntoView({ block: 'start' })
      else if (tries++ < 30) requestAnimationFrame(go)
    }
    requestAnimationFrame(go)
  }

  return (
    <section aria-label="Summary" data-report-header={route} data-brief-kind={kind} className="flex min-w-0 flex-col rounded-12 border border-adm-line bg-adm-surface">
      {tool ? (
        <div data-block="purpose" className="flex flex-col gap-10 border-b border-adm-line p-16 lg:px-20">
          {brief.headline && (
            <p data-headline className="max-w-[920px] text-19 font-semibold leading-snug text-adm-ink lg:text-[22px] lg:leading-[30px]">
              <RichText text={brief.headline} />
            </p>
          )}
          <div className="flex flex-col gap-4">
            <BlockLabel n={1} icon={icon('purpose')}>{words.purpose}</BlockLabel>
            <p className="max-w-[920px] text-14 leading-snug text-adm-ink-2">
              <RichText text={brief.purpose} />
            </p>
          </div>
        </div>
      ) : (
        <div data-block="purpose" className="flex flex-col gap-6 border-b border-adm-line p-16 lg:px-20">
          <BlockLabel n={1}>{words.purpose}</BlockLabel>
          <p className="max-w-[920px] text-15 font-medium leading-snug text-adm-ink">
            <RichText text={brief.purpose} />
          </p>
        </div>
      )}

      {visual && (
        <div data-block="visual" className="min-w-0 border-b border-adm-line p-16 lg:px-20">
          {visual}
        </div>
      )}

      <div className="grid min-w-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div data-block="conclusion" className="flex min-w-0 flex-col gap-14 border-b border-adm-line p-18 lg:border-r lg:border-b-0 lg:px-22">
          <BlockLabel n={2} icon={icon('conclusion')}>{words.conclusion}</BlockLabel>
          <p className={tool ? 'text-[15px] leading-[1.55] text-adm-ink' : 'text-[18px] font-semibold leading-[1.35] tracking-[-0.015em] text-adm-ink lg:text-[20px]'}>
            <RichText text={brief.answer} />
          </p>
          <dl className="grid gap-10 sm:grid-cols-3">
            {brief.numbers.slice(0, 3).map((x) => (
              <div key={x.label} data-key-number className="flex min-w-0 flex-col gap-6 rounded-10 border border-adm-line bg-adm-bg/70 p-12">
                <dt className="text-[12px] font-medium leading-snug text-adm-muted">
                  <RichText text={x.label} />
                </dt>
                <dd className="text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-adm-ink">{x.value}</dd>
                <dd>
                  <ConfidenceBadge c={x.confidence} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="rounded-10 border-l-4 border-adm-gold bg-adm-brand-soft px-14 py-10 text-[13.5px] leading-[1.55] text-adm-ink" data-meaning>
            <span className="font-semibold text-adm-brand-ink">What it means for us: </span>
            <RichText text={brief.meaning} />
          </p>
          <div className="flex flex-col gap-6">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-adm-muted">Next steps</h3>
            <ol className="flex flex-col gap-6">
              {brief.next.slice(0, 2).map((s, i) => (
                <li key={s.text} className="flex flex-col gap-4 text-13 text-adm-ink lg:flex-row lg:items-baseline lg:justify-between lg:gap-12">
                  <span>
                    <span className="mr-6 font-semibold tabular-nums">{i + 1}.</span>
                    <RichText text={s.text} />
                  </span>
                  <StepLink s={s} />
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div data-block="sources" className="flex min-w-0 flex-col gap-10 p-16 lg:px-20">
          <BlockLabel n={3} icon={icon('sources')}>{words.sources}</BlockLabel>
          <ul className="flex flex-col">
            {shown.map((s) => (
              <li key={s.id} data-brief-source={s.id} className="flex min-w-0 flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-adm-line py-6 first:border-0 first:pt-0">
                <span className="min-w-0 text-13 text-adm-ink">{s.source.name}</span>
                <DataSourceTypeBadge type={s.type} />
              </li>
            ))}
          </ul>
          {more > 0 && <p className="text-12 text-adm-muted">and {more} more</p>}
          <button type="button" onClick={() => toDetail('[data-sources="full"]')} className={`${linkCls} self-start`}>
            All sources, with files and dates <ArrowRight size={12} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex justify-end border-t border-adm-line px-16 py-10 lg:px-20">
        <button type="button" onClick={() => toDetail()} className="inline-flex items-center gap-4 text-13 font-semibold text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">
          See everything in Detail <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
