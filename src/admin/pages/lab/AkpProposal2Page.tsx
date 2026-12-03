import { ArrowRight, ChevronRight, Quote, Square } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../../components/ui'
import { GROUP_FILL, NEW_STEPS, PROPOSED_LAYERS, SNAPSHOT_1_0_TOTAL, today, UNIVERSAL_FIELDS } from '../../data/akpProposal'
import { isImported } from '../../data/akpImport'
import { baseAkps } from '../../data/akps'
import { Compare, ProposalFunctions, ProposalOneAkp, ProposalSteps } from './akpProposalParts'
import {
  BRAND_WORKBOOK,
  APPROVAL,
  BUSINESS_BRANCHES,
  BUSINESS_MODELS,
  businessSegments,
  segmentsOf,
  type AskStatus,
  CHANGES,
  DECISIONS_2,
  FILTERS,
  glossary,
  LEVELS,
  MEDIA_STEPS,
  PIPELINE,
  PIPELINE_ENDS,
  SCRIPT_SUBDIMENSIONS,
  trees,
  type Tree,
} from '../../data/akpProposal2'
import { CASCADE } from '../../data/sessionBuilder'
import { RELEASES } from '../../../versions/releases'

/*
 * Admin → AI brain → AKP proposal 2.0 (U179, J238). BEFORE · 1.0 is exactly
 * proposal 1.0's AFTER (/admin/akp-proposal): since U184 (J244) both pages draw
 * it with the same components (akpProposalParts.tsx) from the same 1.0 snapshot
 * (coreAkps(), 3,106), so they cannot drift. AFTER is what 2.0 changes on top,
 * compared like with like (structure, naming, build steps and media); its counts
 * are today's catalogue, the AKP update's imports included, and say so.
 */

const n = (x: number) => x.toLocaleString('en-US')
const link = 'underline underline-offset-2'
const STATUS_TEXT: Record<AskStatus, string> = { done: 'Done', partly: 'Partly', open: 'Open', next: 'Next' }
const STATUS_TONE: Record<AskStatus, 'good' | 'warning' | 'neutral' | 'info'> = { done: 'good', partly: 'warning', open: 'neutral', next: 'info' }
const BEFORE = 'Before · 1.0'
const AFTER = 'After · 2.0'

function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-6">
      {items.map((s) => <span key={s} className="rounded-full border border-adm-line bg-adm-surface px-8 py-2 text-11 text-adm-ink">{s}</span>)}
    </div>
  )
}

function Steps({ items }: { items: readonly string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-6 text-12">
      {items.map((s, i) => (
        <li key={s} className="flex items-center gap-6">
          <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-adm-ink">{s}</span>
          {i < items.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}

/** One function as a tree: root on the left, branches, leaves under each. Plain HTML so it wraps on a phone. */
function TreeCard({ tree, compact = false }: { tree: Tree; compact?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-12 border-t-4 bg-adm-hover p-12" style={{ borderTopColor: GROUP_FILL[tree.fn] }}>
      <div className="flex flex-wrap items-baseline gap-8">
        <span className="text-14 font-semibold text-adm-ink">{tree.name}</span>
        <span className="text-11 text-adm-ink-2">{tree.purpose}</span>
      </div>
      <ul className="flex flex-col gap-4 border-l-2 border-adm-line pl-10">
        {tree.branches.map((b) => (
          <li key={b.name} className="relative flex min-w-0 flex-col gap-2 text-12 before:absolute before:top-9 before:-left-10 before:h-0 before:w-8 before:border-t-2 before:border-adm-line">
            <span className="flex items-baseline gap-6">
              <span className="font-medium text-adm-ink">{b.name}</span>
              {b.count !== undefined && <span className="tabular-nums text-adm-ink-2">{n(b.count)}</span>}
            </span>
            {!compact && <span className="text-11 text-adm-ink-2">{b.leaves.join(' · ')}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AkpProposal2Page() {
  const t = today()
  const gl = glossary()
  const ts = trees()
  const brand = ts.find((x) => x.fn === 'brand')!
  const wellness = ts.find((x) => x.fn === 'wellness')!
  const branchCount = ts.reduce((s, x) => s + x.branches.length, 0)
  const workbookRows = BRAND_WORKBOOK.reduce((s, w) => s + w.rows, 0)
  const all = baseAkps()
  const imported = all.filter((a) => isImported(a.id)).length
  const signals = all.filter((a) => a.family === 'analysis').length
  const identity = all.filter((a) => a.family === 'identity').length
  const biz = businessSegments()

  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="AKP proposal 2.0"
        description="Left: proposal 1.0 exactly as it was approved for review. Right: what 2.0 changes on top of it. Nothing changes until you approve."
        actions={<Badge tone="warning">Proposal 2.0 · not built</Badge>}
      />

      {RELEASES.approvalSections && (
      <section id="p2-approval" aria-label="Ready for your approval" className="flex min-w-0 flex-col gap-12" data-testid="p2-approval">
        <h2 className="text-19 font-semibold text-adm-ink">Ready for your approval</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {APPROVAL.map((a) => (
            <li key={a.ask} className="flex min-w-0 flex-col gap-4 px-16 py-10 text-13 sm:flex-row sm:items-baseline sm:gap-12">
              <span className="w-72 shrink-0"><Badge tone={STATUS_TONE[a.status]}>{STATUS_TEXT[a.status]}</Badge></span>
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="font-medium text-adm-ink">{a.ask} <span className="font-mono text-11 font-normal text-adm-ink-2">{a.ref}</span></span>
                <span className="text-12 text-adm-ink-2">{a.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="text-13 text-adm-ink-2">{APPROVAL.filter((a) => a.status === 'done').length} done, {APPROVAL.filter((a) => a.status === 'partly').length} partly, {APPROVAL.filter((a) => a.status === 'open').length} open, {APPROVAL.filter((a) => a.status === 'next').length} next. Then tick D1–D11 under <a className={link} href="#p2-decisions">Your decisions</a>.</p>
      </section>
      )}

      <p className="rounded-12 border border-adm-line bg-adm-surface p-16 text-13 text-adm-ink-2">
        <strong className="font-semibold text-adm-ink">How to read the numbers.</strong> Before · 1.0 counts the catalogue proposal 1.0 was written on: <span className="tabular-nums" data-testid="p2-snapshot">{n(t.total)}</span> AKPs, the same blocks as <Link className={link} to="/admin/akp-proposal">AKP proposal</Link>. After · 2.0 counts today’s catalogue: <span className="tabular-nums" data-testid="p2-today">{n(all.length)}</span> AKPs, the {n(all.length - SNAPSHOT_1_0_TOTAL)} more being the AKP update’s {n(imported)} imported rows (PathAtlas and your Brand & Marketing workbook).
      </p>

      <Compare
        id="p2-structure"
        title="1 · Structure"
        beforeTag={BEFORE}
        afterTag={AFTER}
        before={{ big: '4', small: 'functions + Analysis', body: <ProposalFunctions /> }}
        after={{ big: String(LEVELS.length), small: `levels, ${branchCount} dimensions in 4 knowledge trees`, body: (
          <div className="flex flex-col gap-10">
            <Steps items={LEVELS.map((l) => l.id)} />
            <div className="grid min-w-0 gap-8 sm:grid-cols-2">
              {ts.map((tr) => <TreeCard key={tr.fn} tree={tr} compact />)}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
              <strong className="font-semibold text-adm-ink">Analysis</strong>
              <span className="text-adm-ink-2">math for all four · signals {n(signals)} · person context {n(identity)}</span>
            </div>
          </div>
        )}}
      >
        <div className="grid min-w-0 gap-12 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16">
            <h3 className="text-14 font-semibold text-adm-ink">Wellness · Script: the {SCRIPT_SUBDIMENSIONS.length} sub-dimensions you pointed at</h3>
            <Steps items={SCRIPT_SUBDIMENSIONS} />
            <p className="text-12 text-adm-ink-2">From <Link className={link} to="/admin/session-builder">How a session is built</Link>, steps {CASCADE.find((c) => c.name === SCRIPT_SUBDIMENSIONS[0])?.n}–{CASCADE.find((c) => c.name === SCRIPT_SUBDIMENSIONS[SCRIPT_SUBDIMENSIONS.length - 1])?.n}.</p>
          </div>
          <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16" data-testid="p2-business">
            <h3 className="text-14 font-semibold text-adm-ink">Business is business: B2C, B2B and B2B2C inside every branch</h3>
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[360px] text-left text-12">
                <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-4 pr-8 font-medium">Branch</th>{BUSINESS_MODELS.map((m) => <th key={m} className="py-4 pr-8 text-right font-medium">{m}</th>)}</tr></thead>
                <tbody>
                  {BUSINESS_BRANCHES.map((b) => {
                    const seg = segmentsOf(b.name)
                    return (
                      <tr key={b.name} className="border-b border-adm-line">
                        <td className="py-4 pr-8 font-medium text-adm-ink">{b.name}</td>
                        {BUSINESS_MODELS.map((m) => <td key={m} className="py-4 pr-8 text-right tabular-nums text-adm-ink-2">{seg.find((x) => x.segment === m)?.count ?? '–'}</td>)}
                      </tr>
                    )
                  })}
                  <tr><td className="py-4 pr-8 font-semibold text-adm-ink">All</td>{biz.map((d) => <td key={d.model} className="py-4 pr-8 text-right font-semibold tabular-nums text-adm-ink">{n(d.count)}</td>)}</tr>
                </tbody>
              </table>
            </div>
            <p className="text-12 text-adm-ink-2">The branches you liked stay; the model is the level inside them, because it cuts across them (Channels holds all three, Pricing has an employer seat and a retreat box). A channel and its 8 plays share one model; employer, clinician or seat → B2B, retreat → B2B2C; the rest by layer. Our draft rule, yours to correct.</p>
          </div>
        </div>
      </Compare>

      <Compare
        id="p2-naming"
        title="2 · Naming"
        beforeTag={BEFORE}
        afterTag={AFTER}
        before={{ big: String(UNIVERSAL_FIELDS.length), small: 'fields, same for every function', body: <ProposalOneAkp /> }}
        after={{ big: String(PROPOSED_LAYERS.length), small: 'layer words + person context + signal', body: (
          <div className="flex flex-col gap-8">
            <Chips items={FILTERS.map((f) => f.universal)} />
            <ul className="flex flex-col gap-4">
              {gl.map((g) => (
                <li key={g.universal} className="flex min-w-0 items-baseline gap-8 text-12">
                  <strong className="w-104 shrink-0 font-semibold text-adm-ink">{g.universal}</strong>
                  <span className="w-48 shrink-0 text-right tabular-nums text-adm-ink">{n(g.count)}</span>
                  <span className="min-w-0 text-adm-ink-2">← {g.oldNames.length} old names</span>
                </li>
              ))}
            </ul>
            <p className="text-12 text-adm-ink-2">1.0 named the five layers; each sheet still kept its own words (“Musical Mechanisms”, “Interaction Mechanics” …). 2.0 maps every old name to one word, adds Dimension, and gives Identity and Analysis their own two words.</p>
          </div>
        )}}
      >
        <p className="text-12 text-adm-ink-2">After: all {n(all.length)} AKPs of today’s catalogue. The full glossary is in Details.</p>
      </Compare>

      <Compare
        id="p2-media"
        title="3 · Build steps and media"
        beforeTag={BEFORE}
        afterTag={AFTER}
        before={{ big: String(NEW_STEPS.length), small: 'steps; only Wellness makes media (step 6)', body: <ProposalSteps mark={6} /> }}
        after={{ big: '2', small: 'functions make media, same 5 steps', body: (
          <div className="grid min-w-0 gap-8 sm:grid-cols-2">
            {(['wellness', 'brand'] as const).map((fn) => {
              const e = PIPELINE_ENDS[fn]
              return (
                <div key={fn} className="flex min-w-0 flex-col gap-6 rounded-12 border-t-4 bg-adm-hover p-12" style={{ borderTopColor: GROUP_FILL[fn] }}>
                  <span className="text-14 font-semibold text-adm-ink">{fn === 'wellness' ? 'Wellness · for the product' : 'Brand · for marketing'}</span>
                  <span className="text-11 text-adm-ink-2">In: {e.input}</span>
                  <ol className="flex flex-col gap-2 text-12">
                    {PIPELINE.map((p, i) => (
                      <li key={p.step} className="flex min-w-0 gap-6"><span className="w-12 shrink-0 tabular-nums text-adm-muted">{i + 1}</span><strong className="w-48 shrink-0 font-semibold text-adm-ink">{p.step}</strong><span className="min-w-0 text-adm-ink-2">{p[fn]}</span></li>
                    ))}
                  </ol>
                  <span className="text-11 text-adm-ink-2">Out: {e.output} · read by: {e.signal}</span>
                </div>
              )
            })}
          </div>
        )}}
      >
        <p className="text-12 text-adm-ink-2">The 8 steps stay; step 6 now runs {MEDIA_STEPS.join(' → ')} for both. Brand’s steps come from your Brand & Marketing workbook: {BRAND_WORKBOOK.length} dimensions, {workbookRows} rows. Your “copy paste” sheet stays the pipeline that turns a wellness script into marketing scripts.</p>
      </Compare>

      <section id="p2-changes" aria-label="What changed from 1.0" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">What changed from 1.0</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {CHANGES.map((c) => (
            <li key={c.change} className="flex min-w-0 flex-col gap-4 px-16 py-10 text-13 sm:flex-row sm:items-baseline sm:gap-16">
              <span className="min-w-0 flex-1 text-adm-ink">{c.change}</span>
              <span className="flex min-w-0 items-start gap-6 text-12 text-adm-ink-2 sm:w-[44%]"><Quote size={12} className="mt-2 shrink-0" aria-hidden="true" /><em>{c.quote}</em></span>
            </li>
          ))}
        </ul>
      </section>

      {RELEASES.approvalSections && (
      <section id="p2-decisions" aria-label="Decisions" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">Your decisions</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {DECISIONS_2.map((d) => (
            <li key={d.id} className="flex min-w-0 items-start gap-12 px-16 py-10 text-13">
              <Square size={16} className="mt-2 shrink-0 text-adm-muted" aria-hidden="true" />
              <span className="w-32 shrink-0 font-semibold tabular-nums text-adm-ink">{d.id}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-12">
                <span className="min-w-0 flex-1 text-adm-ink">{d.q}</span>
                <span className="flex shrink-0 flex-wrap items-center gap-8 sm:w-[340px]">
                  {d.status === 'new' ? <Badge tone="info">New in 2.0</Badge> : <Badge>From 1.0 · open</Badge>}
                  <span className="text-12 text-adm-ink-2">Our view: {d.ours}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="text-13 text-adm-ink-2">
          D11 starts here: this page is the first before/after sign-off (<Link className={link} to="/admin/akp-proposal-2">/admin/akp-proposal-2</Link>), and the next version page (<span className="font-mono text-12">/admin/versions/v6</span>) follows the same pattern. Proposal 1.0 stays at <Link className={link} to="/admin/akp-proposal">AKP proposal</Link>.
        </p>
      </section>
      )}

      <details className="group min-w-0 rounded-12 border border-adm-line bg-adm-surface">
        <summary className="flex cursor-pointer list-none items-center gap-8 p-16 text-14 font-semibold text-adm-ink">
          <ChevronRight size={16} className="shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
          Details: full glossary, filters, every tree, Brand workbook
        </summary>
        <div className="flex min-w-0 flex-col gap-20 border-t border-adm-line p-16">
          <div className="flex min-w-0 flex-col gap-8">
            <h3 className="text-14 font-semibold text-adm-ink">Glossary: old names → universal name</h3>
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-12">
                <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-6 pr-12 font-medium">Universal</th><th className="py-6 pr-12 text-right font-medium">AKPs</th><th className="py-6 font-medium">Old names in today’s data</th></tr></thead>
                <tbody>
                  {gl.map((g) => (
                    <tr key={g.universal} className="border-b border-adm-line align-top">
                      <td className="py-6 pr-12 font-semibold text-adm-ink">{g.universal}</td>
                      <td className="py-6 pr-12 text-right tabular-nums text-adm-ink">{n(g.count)}</td>
                      <td className="py-6 text-adm-ink-2">{g.oldNames.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-12 text-adm-ink-2">Our draft mapping, by keyword; every row is yours to correct.</p>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <h3 className="text-14 font-semibold text-adm-ink">AKPs page filters</h3>
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-12">
                <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-6 pr-12 font-medium">Today</th><th className="py-6 pr-12 font-medium">Universal</th><th className="py-6 font-medium">Means</th></tr></thead>
                <tbody>
                  {FILTERS.map((f) => (
                    <tr key={f.old} className="border-b border-adm-line"><td className="py-6 pr-12 font-mono text-adm-ink-2">{f.old}</td><td className="py-6 pr-12 font-semibold text-adm-ink">{f.universal}</td><td className="py-6 text-adm-ink-2">{f.note}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <h3 className="text-14 font-semibold text-adm-ink">Every tree with its sub-dimensions</h3>
            <div className="grid min-w-0 gap-8 lg:grid-cols-2">
              {[wellness, ...ts.filter((x) => x.fn !== 'wellness' && x.fn !== 'brand'), brand].map((tr) => <TreeCard key={tr.fn} tree={tr} />)}
            </div>
            <p className="text-12 text-adm-ink-2">Wellness, Product and Business counts are today’s AKPs, the import included; Business’s leaves are the old layers under each model; Brand’s leaves are your workbook dimensions. Grouping is our draft.</p>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <h3 className="text-14 font-semibold text-adm-ink">Your Brand & Marketing workbook</h3>
            <div className="grid min-w-0 grid-cols-1 gap-x-16 gap-y-2 text-12 sm:grid-cols-2">
              {BRAND_WORKBOOK.map((w) => (
                <div key={w.dimension} className="flex min-w-0 justify-between gap-8 border-b border-adm-line py-4"><span className="min-w-0 text-adm-ink">{w.dimension}</span><span className="tabular-nums text-adm-ink-2">{w.rows} rows</span></div>
              ))}
            </div>
            <p className="text-12 text-adm-ink-2">Marketing Mechanics sits under Channels until D2 decides whether Marketing is its own function.</p>
          </div>
        </div>
      </details>
    </div>
  )
}
