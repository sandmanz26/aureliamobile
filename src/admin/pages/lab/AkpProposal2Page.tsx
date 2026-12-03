import { ArrowDown, ArrowRight, ChevronRight, Quote, Square } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../../components/ui'
import { familyRows, PROPOSED_LAYERS, today, type FamilyRow } from '../../data/akpProposal'
import {
  BRAND_WORKBOOK,
  CHANGES,
  DECISIONS_2,
  FILTERS,
  glossary,
  LEVELS,
  MEDIA_STEPS,
  namingToday,
  PIPELINE,
  PIPELINE_ENDS,
  SCRIPT_SUBDIMENSIONS,
  trees,
  type Tree,
} from '../../data/akpProposal2'
import { CASCADE } from '../../data/sessionBuilder'

/*
 * Admin → AI brain → AKP proposal 2.0 (U179, J238). Before = proposal 1.0
 * (/admin/akp-proposal, unchanged); after = 1.0 with the business owner's
 * feedback of 2–3 Dec. Changes nothing in the AKP system; counts are read
 * from akps.ts through data/akpProposal2.ts.
 */

const n = (x: number) => x.toLocaleString('en-US')
const link = 'underline underline-offset-2'

type Group = FamilyRow['group']
const GROUP_FILL: Record<Group, string> = {
  wellness: 'var(--color-adm-critical)',
  product: 'var(--color-adm-s1)',
  business: 'var(--color-adm-s4)',
  brand: 'var(--color-adm-s3)',
  analysis: 'var(--color-adm-gold)',
}

type Side = { big: string; small: string; body: ReactNode }

function Compare({ id, title, before, after, children }: { id: string; title: string; before: Side; after: Side; children?: ReactNode }) {
  const side = (tag: string, { big, small, body }: Side, accent: boolean) => (
    <div className={`flex min-w-0 flex-col gap-16 rounded-16 border p-20 ${accent ? 'border-adm-ink-2 bg-adm-surface' : 'border-adm-line bg-adm-hover'}`}>
      <div className="flex flex-col gap-4">
        <span className="text-11 font-semibold uppercase tracking-wider text-adm-muted">{tag}</span>
        <span className="flex flex-wrap items-baseline gap-8">
          <span className="text-32 leading-none font-semibold tabular-nums text-adm-ink">{big}</span>
          <span className="text-14 text-adm-ink-2">{small}</span>
        </span>
      </div>
      {body}
    </div>
  )
  return (
    <section id={id} aria-label={title} className="flex min-w-0 flex-col gap-12">
      <h2 className="text-19 font-semibold text-adm-ink">{title}</h2>
      <div className="grid min-w-0 items-stretch gap-12 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
        {side('Before · 1.0', before, false)}
        <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
        {side('After · 2.0', after, true)}
      </div>
      {children}
    </section>
  )
}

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
  const rows = familyRows()
  const t = today()
  const nt = namingToday()
  const gl = glossary()
  const ts = trees()
  const brand = ts.find((x) => x.fn === 'brand')!
  const wellness = ts.find((x) => x.fn === 'wellness')!
  const branchCount = ts.reduce((s, x) => s + x.branches.length, 0)
  const workbookRows = BRAND_WORKBOOK.reduce((s, w) => s + w.rows, 0)
  const analysis = rows.filter((r) => r.group === 'analysis').reduce((s, r) => s + r.count, 0)
  const identity = rows.filter((r) => r.family === 'identity').reduce((s, r) => s + r.count, 0)

  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="AKP proposal 2.0"
        description="Proposal 1.0 updated with your feedback: one naming for all four functions, each as a knowledge tree. Nothing changes until you approve."
        actions={<Badge tone="warning">Proposal 2.0 · not built</Badge>}
      />

      <Compare
        id="p2-structure"
        title="1 · Structure"
        before={{ big: '3', small: 'levels: Function → Layer → AKP', body: (
          <div className="flex flex-col gap-8">
            <Steps items={['Function', 'Layer', 'AKP']} />
            <p className="text-12 text-adm-ink-2">4 functions + Analysis. Media (script, voice …) only a tag on a Technique.</p>
          </div>
        )}}
        after={{ big: String(LEVELS.length), small: 'levels, the same in every function', body: (
          <div className="flex flex-col gap-8">
            <Steps items={LEVELS.map((l) => l.id)} />
            <ul className="flex flex-col gap-4 text-12">
              {LEVELS.map((l) => (
                <li key={l.id} className="flex min-w-0 gap-8"><strong className="w-72 shrink-0 font-semibold text-adm-ink">{l.id}</strong><span className="min-w-0 text-adm-ink-2">{l.plain} · e.g. {l.example}</span></li>
              ))}
            </ul>
          </div>
        )}}
      />

      <Compare
        id="p2-naming"
        title="2 · Naming"
        before={{ big: String(nt.layerNames), small: 'different layer names today', body: (
          <div className="flex flex-col gap-8">
            <Chips items={FILTERS.map((f) => f.old)} />
            <p className="text-12 text-adm-ink-2">1.0 agreed the five words but each sheet keeps its own: “Musical Mechanisms”, “Cognitive / emotional levers”, “Interaction Mechanics” all mean Mechanism.</p>
          </div>
        )}}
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
          </div>
        )}}
      >
        <p className="text-12 text-adm-ink-2">All {n(t.total)} AKPs, counted from today’s data. The full glossary is in Details.</p>
      </Compare>

      <Compare
        id="p2-tree"
        title="3 · Knowledge tree"
        before={{ big: String(t.families), small: 'flat families', body: (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {rows.map((r) => (
              <div key={r.family} className="flex min-w-0 items-center gap-6 rounded-8 border-l-4 bg-adm-surface px-8 py-6 text-12" style={{ borderLeftColor: GROUP_FILL[r.group] }}>
                <span className="min-w-0 truncate text-adm-ink">{r.label}</span>
                <span className="ml-auto tabular-nums text-adm-ink-2">{n(r.count)}</span>
              </div>
            ))}
          </div>
        )}}
        after={{ big: '4', small: `trees, ${branchCount} branches + Analysis`, body: (
          <div className="flex flex-col gap-8">
            <div className="grid min-w-0 gap-8 sm:grid-cols-2">
              {ts.map((tr) => <TreeCard key={tr.fn} tree={tr} compact />)}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
              <strong className="font-semibold text-adm-ink">Analysis</strong>
              <span className="text-adm-ink-2">the root all four read · signals {n(analysis)} · person context {n(identity)}</span>
            </div>
          </div>
        )}}
      >
        <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16">
          <h3 className="text-14 font-semibold text-adm-ink">Wellness · Script: the {SCRIPT_SUBDIMENSIONS.length} sub-dimensions you pointed at</h3>
          <Steps items={SCRIPT_SUBDIMENSIONS} />
          <p className="text-12 text-adm-ink-2">From <Link className={link} to="/admin/session-builder">How a session is built</Link>, steps {CASCADE.find((c) => c.name === SCRIPT_SUBDIMENSIONS[0])?.n}–{CASCADE.find((c) => c.name === SCRIPT_SUBDIMENSIONS[SCRIPT_SUBDIMENSIONS.length - 1])?.n}. Every branch gets its sub-dimensions the same way.</p>
        </div>
      </Compare>

      <Compare
        id="p2-media"
        title="4 · Media pipeline"
        before={{ big: '1', small: 'function makes media', body: (
          <div className="flex flex-col gap-8">
            <span className="text-12 font-semibold text-adm-ink">Wellness</span>
            <Steps items={MEDIA_STEPS} />
            <p className="text-12 text-adm-ink-2">Brand had campaign goals, levers and story arcs, but no media steps.</p>
          </div>
        )}}
        after={{ big: '2', small: 'functions, same 5 steps', body: (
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
        <p className="text-12 text-adm-ink-2">Brand’s steps come from your Brand & Marketing workbook: {BRAND_WORKBOOK.length} dimensions, {workbookRows} rows filled. Your “copy paste” sheet stays the pipeline that turns a wellness script into marketing scripts.</p>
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
            <p className="text-12 text-adm-ink-2">Wellness, Product and Business counts are today’s AKPs; Brand’s leaves are your workbook dimensions (not imported yet). Grouping is our draft.</p>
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
