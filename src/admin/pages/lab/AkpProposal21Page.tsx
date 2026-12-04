import { ArrowDown, ArrowRight, Check, ChevronDown, ChevronRight, Copy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../../components/ui'
import { GROUP_FILL } from '../../data/akpProposal'
import { LEVELS, structureHeadline, trees, type Tree } from '../../data/akpProposal2'
import { baseAkps } from '../../data/akps'
import { business18, DEFAULTS, LEVELS_21, sessionBuild, structure21, wellnessDepth, whatsappMessage, type DiffMark, type Tree21 } from '../../data/akpProposal21'
import { Proposal2Structure } from './akpProposalParts'
import { ExampleScript } from './ExampleScriptView'

/*
 * Admin → AI brain → AKP proposal 2.1 (U199, J275). The business owner's four
 * questions on the 2.0 tree, answered on the page: Wellness one level deeper,
 * 18 drafted Business dimensions, how a session (and its prompt, script and
 * video) is built, and the defaults we follow unless he says otherwise.
 * BEFORE · 2.0 is 2.0's own AFTER, drawn by the shared part. Changes no data.
 * U201 (J278): phone-first; BEFORE folds to one line below lg.
 * U205 (J284): the page is the proposal. No Q&A block; before → after is
 * like-for-like (same headline, level chain, four trees + Analysis, row against
 * row on desktop, from structure21()); Build and Defaults sit below it.
 */

const n = (x: number) => x.toLocaleString('en-US')
const link = 'underline underline-offset-2'
const card = 'flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16'
const H2 = ({ children }: { children: string }) => <h2 className="text-19 font-semibold text-adm-ink">{children}</h2>

function WellnessTree() {
  const dims = wellnessDepth()
  const subs = dims.reduce((s, d) => s + d.layers.reduce((t, l) => t + l.subs.length, 0), 0)
  return (
    <section id="p21-wellness" aria-label="Wellness with depth" className="flex min-w-0 flex-col gap-12" data-testid="p21-wellness">
      <H2>Wellness: the new level</H2>
      <p className="text-13 text-adm-ink-2">Three levels: dimension → layer → sub-branch. {n(dims.reduce((s, d) => s + d.count, 0))} Wellness AKPs in {dims.length} dimensions and {subs} sub-branches, counted from today’s catalogue. Tap a layer to see its sub-branches and 3 real AKP names each.</p>
      <figure aria-label="Wellness tree" className="flex min-w-0 flex-col gap-12 rounded-16 border-t-4 border-adm-line bg-adm-surface p-12 lg:p-20" style={{ borderTopColor: GROUP_FILL.wellness }}>
        <span className="flex items-baseline gap-8"><span className="size-8 rounded-full bg-adm-ink-2" aria-hidden /><strong className="text-14 font-semibold text-adm-ink">Wellness</strong><span className="text-13 text-adm-ink-2">makes media for the product</span></span>
        <ul className="grid min-w-0 gap-12 lg:grid-cols-2">
          {dims.map((d) => (
            <li key={d.name} className="min-w-0">
              <details open={d.name === 'Script'} className="group/d min-w-0 border-l-2 border-adm-line pl-12">
                <summary className="flex cursor-pointer list-none items-center gap-6 py-2 text-13">
                  <ChevronRight size={14} className="shrink-0 text-adm-muted transition-transform group-open/d:rotate-90" aria-hidden="true" />
                  <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-2 font-semibold text-adm-ink">{d.name}</span>
                  <span className="tabular-nums text-adm-ink-2">{n(d.count)}</span>
                </summary>
                <ul className="mt-4 flex flex-col gap-4 pl-8">
                  {d.layers.map((l) => (
                    <li key={l.layer} className="relative min-w-0 pl-12 before:absolute before:top-12 before:left-0 before:h-px before:w-8 before:bg-adm-ink-2/40">
                      <details className="group/l min-w-0">
                        <summary className="flex cursor-pointer list-none items-start gap-6 py-2 text-13">
                          <ChevronRight size={12} className="mt-3 shrink-0 text-adm-muted transition-transform group-open/l:rotate-90" aria-hidden="true" />
                          <span className="min-w-0">
                            <strong className="font-semibold text-adm-ink">{l.layer}</strong> <span className="tabular-nums text-adm-ink">{n(l.count)}</span>
                            <span className="text-adm-ink-2"> · {l.subs.slice(0, 3).map((s) => `${s.name} ${n(s.count)}`).join(', ')}{l.subs.length > 3 ? ` +${l.subs.length - 3}` : ''}</span>
                          </span>
                        </summary>
                        <ul className="mt-2 mb-6 flex flex-col gap-4 border-l border-adm-line pl-12">
                          {l.subs.map((s) => (
                            <li key={s.name} className="min-w-0 text-13">
                              <span className="font-medium text-adm-ink">{s.name}</span> <span className="tabular-nums text-adm-ink-2">{n(s.count)}</span>
                              <span className="block text-12 break-words text-adm-muted">e.g. {s.examples.join(' · ')}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </figure>
      <p className="text-13 text-adm-ink-2">Counted by <span className="font-mono">universalOf()</span> over every AKP: dimension, universal layer, then the sheet’s own layer name. Person context is not an AKP layer: it is what we know about the person, and it fills the prompt’s slots. Every AKP is in <Link className={link} to="/admin/akps">AKPs</Link>.</p>
    </section>
  )
}

function Business() {
  const dims = business18()
  const total = dims.reduce((s, d) => s + d.count, 0)
  const fromHis = dims.filter((d) => d.source !== 'ours').length
  const [all, setAll] = useState(false)
  return (
    <section id="p21-business" aria-label="Business: 18 dimensions" className="flex min-w-0 flex-col gap-12" data-testid="p21-business">
      <div className="flex flex-wrap items-center gap-8"><H2>Business: the 18 drafted dimensions</H2><Badge tone="warning">Draft, ours, to review</Badge></div>
      <p className="rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-13 text-adm-ink" style={{ borderLeftColor: GROUP_FILL.business }}>
        <strong className="font-semibold">Your Figma Make Business dimensions were never shared with us; send them and we replace this draft.</strong> The prototype’s 18 are Product’s.
      </p>
      <p className="text-13 text-adm-ink-2">Built on the same logic you gave for Marketing (“same logic for Business”): campaign goals, levers, audience states, growth vectors, strategies, tactics, story arcs, voices, aesthetics, anchors, channels, adaptive knobs; plus your Brand workbook, the business funnel, the B2B2C report and our five branches. {fromHis} of 18 come from your materials. All {n(total)} Business AKPs land in exactly one, by our draft rule. Nothing in the live data or the 2.0 tree changes.</p>
      <ol className="grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {dims.map((d, i) => (
          <li key={d.id} className={`${card} ${i >= 6 && !all ? 'max-sm:hidden' : ''}`}>
            <span className="flex items-baseline justify-between gap-8">
              <span className="min-w-0 text-14 font-semibold text-adm-ink">{i + 1}. {d.name}</span>
              <span className="shrink-0 text-19 leading-none font-semibold tabular-nums text-adm-ink">{d.count}</span>
            </span>
            <span className="text-13 text-adm-ink-2">{d.purpose}</span>
            <span className="flex flex-wrap gap-4 text-12">
              {d.segments.filter((s) => s.count).map((s) => <span key={s.segment} className="rounded-full bg-adm-hover px-6 py-2 tabular-nums text-adm-ink">{s.segment} {s.count}</span>)}
              {d.count === 0 && <span className="rounded-full bg-adm-hover px-6 py-2 text-adm-ink">0 Business AKPs · fed by {d.brandRows} rows of your {d.brandFeed}</span>}
            </span>
            {d.examples.length > 0 && <span className="text-12 break-words text-adm-muted">e.g. {d.examples.join(' · ')}</span>}
            <span className="mt-auto flex flex-wrap items-center gap-6 border-t border-adm-line pt-6 text-12 text-adm-ink-2">
              <span>Source: <strong className="font-semibold text-adm-ink">{d.source === 'ours' ? 'ours' : `your ${d.source.replace(/^his /, '')}`}</strong>{d.echoes ? ` (${d.echoes})` : ''}</span>
            </span>
          </li>
        ))}
      </ol>
      {!all && <button type="button" onClick={() => setAll(true)} className="min-h-44 rounded-8 border border-adm-line bg-adm-surface px-12 text-13 font-medium text-adm-ink sm:hidden">Show all {dims.length} dimensions</button>}
      <p className="text-13 text-adm-ink-2">Segments: B2C, B2B, B2B2C or Shared, by the same rule as 2.0. Mapping rule: plays by funnel step, prices by kind of offer, metrics by what they measure; written in <span className="font-mono">akpProposal21.ts</span>, yours to correct.</p>
    </section>
  )
}

function Build() {
  const s = sessionBuild()
  return (
    <section id="p21-build" aria-label="How a session is built" className="flex min-w-0 flex-col gap-12" data-testid="p21-build">
      <H2>How a session is built (unchanged in 2.1, shown for reference)</H2>
      <p className="text-13 text-adm-ink-2">One chain, filled in for sleep chapter {s.brief.chapterNumber}. Each box: what it does, then what it holds for this chapter.</p>
      <ol className="flex min-w-0 flex-col items-stretch gap-4 lg:grid lg:grid-cols-6 lg:gap-8">
        {s.stages.map((st, i) => (
          <li key={st.id} className="flex min-w-0 flex-col gap-4 lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">
              <span className="text-11 font-semibold tracking-wider text-adm-muted uppercase">{i + 1}</span>
              <strong className="text-13 font-semibold text-adm-ink">{st.name}</strong>
              <span className="text-13 text-adm-ink-2">{st.what}</span>
              <span className="mt-auto rounded-8 bg-adm-hover p-8 text-13 break-words text-adm-ink">{st.filled}</span>
            </div>
            {i < s.stages.length - 1 && <ArrowDown size={16} className="mx-auto shrink-0 text-adm-muted lg:hidden" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className="grid min-w-0 gap-12 lg:grid-cols-2">
        <div className={card}>
          <h3 className="text-14 font-semibold text-adm-ink">What makes the prompt dynamic</h3>
          <p className="text-13 text-adm-ink-2">The template stays; its slots are refilled for every person and every chapter, from check-ins, preferences and time.</p>
          <ul className="flex flex-col divide-y divide-adm-line">
            {s.slots.map((x) => (
              <li key={x.slot} className="flex min-w-0 flex-col gap-2 py-6 text-13 sm:grid sm:grid-cols-[104px_minmax(0,1fr)] sm:gap-8">
                <span className="font-mono text-adm-ink">{x.slot}</span>
                <span className="min-w-0"><span className="text-adm-ink">{x.value}</span> <span className="text-adm-muted">← {x.from}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className={card}>
          <h3 className="text-14 font-semibold text-adm-ink">The filled prompt (chapter {s.brief.chapterNumber})</h3>
          <p className="line-clamp-3 text-13 text-adm-ink">{s.prompt}</p>
          <details className="group/p min-w-0">
            <summary className="flex min-h-40 cursor-pointer list-none items-center gap-6 text-13 font-medium text-adm-ink underline underline-offset-2"><ChevronDown size={14} className="group-open/p:rotate-180" aria-hidden="true" />Show the whole prompt</summary>
            <pre className="mt-6 min-w-0 overflow-x-auto rounded-8 bg-adm-hover p-12 text-12 whitespace-pre-wrap text-adm-ink">{s.prompt}</pre>
          </details>
          <p className="text-13 text-adm-ink-2">Next week the score, step and lead AKP differ, so the same template gives a different script.</p>
        </div>
      </div>
      <div id="p21-script" className="min-w-0 scroll-mt-16"><ExampleScript /></div>
      <div className={card}>
        <h3 className="text-14 font-semibold text-adm-ink">And a video</h3>
        <ol className="flex flex-wrap items-center gap-6 text-13">
          {[`Cinematic AKPs (${s.video.count})`, 'Shot list from the script', `Supplier: ${s.supplier.name}`, 'Assembly with voice and music'].map((x, i, a) => (
            <li key={x} className="flex items-center gap-6">
              <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-adm-ink">{x}</span>
              {i < a.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="text-13 text-adm-ink-2">e.g. {s.video.examples.join(' · ')}. {s.supplier.examples}. Sleep uses no video: audio and still images only.</p>
      </div>
      <p className="text-13 text-adm-ink-2">Every step with its status: <Link className={link} to="/admin/session-builder">How a session is built</Link>.</p>
    </section>
  )
}

function Message() {
  const [done, setDone] = useState(false)
  const text = whatsappMessage(typeof window === 'undefined' ? undefined : window.location.origin)
  return (
    <section id="p21-message" aria-label="WhatsApp message" className="flex min-w-0 flex-col gap-12">
      <H2>Message to send</H2>
      <div className={card}>
        <pre className="min-w-0 text-13 break-words whitespace-pre-wrap text-adm-ink">{text}</pre>
        <button
          type="button"
          onClick={() => void navigator.clipboard?.writeText(text).then(() => setDone(true), () => setDone(false))}
          className="inline-flex w-fit items-center gap-6 rounded-8 border border-adm-line bg-adm-hover px-12 py-6 text-13 font-medium text-adm-ink hover:border-adm-ink-2"
        >
          {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {done ? 'Copied' : 'Copy message'}
        </button>
      </div>
    </section>
  )
}

/* ------------------------------------------------ Before → after, like-for-like (U205) */

type Mark = DiffMark | Tree21['mark']
const MARK_LABEL: Record<Mark, string> = { unchanged: 'unchanged', deeper: 'deeper', changed: 'changed', added: '+ added', draft: 'draft', empty: 'empty' }
const MARK_CLS: Record<Mark, string> = {
  unchanged: 'border-adm-line text-adm-muted',
  deeper: 'border-adm-good text-adm-good-ink',
  added: 'border-adm-good text-adm-good-ink',
  changed: 'border-adm-warning text-adm-serious-ink',
  draft: 'border-adm-warning text-adm-serious-ink',
  empty: 'border-dashed border-adm-ink-2 text-adm-muted',
}
const MarkTag = ({ m }: { m: Mark }) => <span className={`shrink-0 rounded-full border px-6 py-1 text-11 leading-none font-medium ${MARK_CLS[m]}`}>{MARK_LABEL[m]}</span>

const colHead = 'text-12 font-semibold tracking-wider text-adm-muted uppercase'
const cell = 'flex min-w-0 flex-col gap-8 rounded-12 border-t-4 bg-adm-hover p-12'

function Headline({ label, big, small }: { label: string; big: string; small: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <span className={colHead}>{label}</span>
      <span className="flex flex-wrap items-baseline gap-8"><span className="text-32 leading-none font-semibold tabular-nums text-adm-ink">{big}</span><span className="text-14 text-adm-ink-2">{small}</span></span>
    </div>
  )
}

function Chain({ items }: { items: { id: string; added: boolean }[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-6 text-12">
      {items.map((s, i) => (
        <li key={s.id} className="flex items-center gap-6">
          <span className={`rounded-full border px-10 py-4 text-adm-ink ${s.added ? 'border-adm-good bg-adm-surface font-semibold' : 'border-adm-line bg-adm-hover'}`}>{s.added ? `+ ${s.id}` : s.id}</span>
          {i < items.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}

function BeforeTree({ t }: { t: Tree }) {
  return (
    <div className={cell} style={{ borderTopColor: GROUP_FILL[t.fn] }}>
      <span className="flex flex-wrap items-baseline gap-8"><span className="text-14 font-semibold text-adm-ink">{t.name}</span><span className="text-12 text-adm-ink-2">{t.branches.length} branches</span></span>
      <ul className="flex flex-col gap-4 border-l-2 border-adm-line pl-10 text-12">
        {t.branches.map((b) => <li key={b.name} className="flex items-baseline gap-6"><span className="font-medium text-adm-ink">{b.name}</span><span className="tabular-nums text-adm-ink-2">{n(b.count ?? 0)}</span></li>)}
      </ul>
    </div>
  )
}

function AfterTree({ t }: { t: Tree21 }) {
  return (
    <div className={cell} style={{ borderTopColor: GROUP_FILL[t.fn] }} data-testid={`p21-after-${t.fn}`}>
      <span className="flex flex-wrap items-center gap-8"><span className="text-14 font-semibold text-adm-ink">{t.name}</span><span className="text-12 text-adm-ink-2">{t.branches.length} {t.fn === 'business' ? 'dimensions' : 'branches'}</span><MarkTag m={t.mark} />{t.fn === 'business' && <MarkTag m="draft" />}</span>
      {t.mark !== 'unchanged' && <span className="text-12 text-adm-ink-2">{t.note}</span>}
      <ul className={`flex flex-col gap-4 border-l-2 border-adm-line pl-10 text-12 ${t.fn === 'business' ? 'lg:grid lg:grid-cols-2 lg:gap-x-12' : ''}`}>
        {t.branches.map((b) => (
          <li key={b.name} className="flex min-w-0 flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="font-medium text-adm-ink">{b.name}</span>
            <span className="tabular-nums text-adm-ink-2">{n(b.count)}</span>
            {b.mark === 'empty' && <MarkTag m="empty" />}
            {b.detail && <span className="text-adm-ink-2">· {b.detail}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Analysis({ signals, identity, after }: { signals: number; identity: number; after?: boolean }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
      <strong className="font-semibold text-adm-ink">Analysis</strong>
      <span className="text-adm-ink-2">math for all four · signals {n(signals)} · person context {n(identity)}</span>
      {after && <MarkTag m="unchanged" />}
    </div>
  )
}

/** Before → after in one frame: the same headline, level chain, four trees and Analysis, row against row. */
function Compare21() {
  const before = structureHeadline()
  const bt = trees()
  const after = structure21()
  const all = baseAkps()
  const signals = all.filter((a) => a.family === 'analysis').length
  const identity = all.filter((a) => a.family === 'identity').length
  const beforeChain = LEVELS.map((l) => ({ id: l.id, added: false }))
  const afterTree = (fn: string) => after.trees.find((t) => t.fn === fn)!
  return (
    <section id="p21-compare" aria-label="Before → after" className="flex min-w-0 flex-col gap-12" data-testid="p21-compare">
      <H2>Before → after</H2>
      <p className="text-13 text-adm-ink-2">
        {after.sum.beforeDims} dimensions − Business’s {after.sum.bizBefore} branches + {after.sum.bizAfter} drafted Business dimensions = {after.sum.dims}. Wellness gains a level; Product, Brand and Analysis are unchanged.
      </p>
      {/* Phone: BEFORE folds to its one line, AFTER in full. */}
      <details className="group/b min-w-0 rounded-16 border border-adm-line bg-adm-hover lg:hidden" data-testid="p21-before-mobile">
        <summary className="flex min-h-48 cursor-pointer list-none items-center gap-8 px-16 py-10 text-13">
          <span className={`${colHead} shrink-0`}>Before · 2.0</span>
          <span className="min-w-0 flex-1 truncate text-adm-ink-2">{before.big} {before.small}</span>
          <span className="shrink-0 font-medium text-adm-ink underline underline-offset-2 group-open/b:hidden">show</span>
          <span className="hidden shrink-0 font-medium text-adm-ink underline underline-offset-2 group-open/b:inline">hide</span>
        </summary>
        <div className="px-16 pb-16"><Proposal2Structure /></div>
      </details>
      <div className="flex min-w-0 flex-col gap-10 rounded-16 border border-adm-ink-2 bg-adm-surface p-16 lg:hidden" data-testid="p21-after">
        <Headline label="After · 2.1" big={after.headline.big} small={after.headline.small} />
        <Chain items={LEVELS_21} />
        {after.trees.map((t) => <AfterTree key={t.fn} t={t} />)}
        <Analysis signals={signals} identity={identity} after />
      </div>
      {/* Desktop: one grid, so each BEFORE row sits level with its AFTER row. */}
      <div className="hidden min-w-0 grid-cols-2 gap-x-16 gap-y-10 rounded-16 border border-adm-line bg-adm-surface p-20 lg:grid" data-testid="p21-compare-desktop">
        <Headline label="Before · 2.0" big={before.big} small={before.small} />
        <Headline label="After · 2.1" big={after.headline.big} small={after.headline.small} />
        <Chain items={beforeChain} />
        <Chain items={LEVELS_21} />
        {bt.map((t) => [<BeforeTree key={`b-${t.fn}`} t={t} />, <AfterTree key={`a-${t.fn}`} t={afterTree(t.fn)} />])}
        <Analysis signals={signals} identity={identity} />
        <Analysis signals={signals} identity={identity} after />
      </div>
      <p className="text-13 text-adm-ink-2">Before is 2.0’s after (<Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link>). Person context stays under Analysis, as in 2.0. The detail of each change is below.</p>
    </section>
  )
}

export function AkpProposal21Page() {
  return (
    <div className="flex flex-col gap-32 lg:gap-40">
      <PageHeader
        title="AKP proposal 2.1"
        description="Proposal 2.1: what changes on top of 2.0. Nothing in the AKP data changes until you approve."
        actions={<Badge tone="warning">Proposal 2.1 · not built</Badge>}
      />
      <Compare21 />
      <WellnessTree />
      <Business />
      <Build />
      <section id="p21-defaults" aria-label="Defaults" className="flex min-w-0 flex-col gap-12">
        <H2>Defaults we follow unless you say otherwise</H2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {DEFAULTS.map((d) => (
            <li key={d.id} className="flex min-w-0 flex-col gap-2 px-16 py-10 text-13 sm:flex-row sm:items-baseline sm:gap-10">
              <span className="shrink-0 font-mono text-12 text-adm-muted sm:w-56">{d.id}</span>
              <span className="min-w-0 text-adm-ink">{d.text}</span>
            </li>
          ))}
        </ul>
      </section>
      <Message />
      <p className="text-13 text-adm-ink-2">Earlier versions stay: <Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link> · <Link className={link} to="/admin/akp-proposal">AKP proposal 1.0</Link>.</p>
    </div>
  )
}
