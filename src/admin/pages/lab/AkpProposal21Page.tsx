import {
  ArrowDown, ArrowRight, BarChart3, Briefcase, Check, ChevronDown, ChevronRight, Clapperboard, ClipboardList, Copy, FileText, FlaskConical,
  GitCompareArrows, GitMerge, Heart, Image as ImageIcon, MessageCircle, Mic, Music, Package, Route, SlidersHorizontal, Sparkles, Target, User, Wand2,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../../components/ui'
import { GROUP_FILL } from '../../data/akpProposal'
import { LEVELS, structureHeadline, trees, type Tree } from '../../data/akpProposal2'
import { baseAkps } from '../../data/akps'
import { business18, DEFAULTS, LEVELS_21, sessionBuild, structure21, wellnessDepth, whatsappMessage, type DepthDim, type DiffMark, type Tree21 } from '../../data/akpProposal21'
import { Proposal2Structure } from './akpProposalParts'
import { ExampleScript } from './ExampleScriptView'

/*
 * Admin → AI brain → AKP proposal 2.1 (U199, J275). The business owner's
 * questions on the 2.0 tree, answered on the page. Changes no data.
 * U201 (J278): phone-first; BEFORE folds to one line below lg.
 * U205 (J284): the page is the proposal. No Q&A block; before → after is
 * like-for-like (structure21()).
 * U207 (J290): visual pass. Each section title answers one of his five
 * questions, so scanning the titles answers him; one colour per concept
 * (the 2.0 function colours, a colour per universal layer, colour-coded diff
 * pills), a Lucide icon per section, function, media type and build step;
 * long text behind "More". Every number in a title is read from the data.
 */

const n = (x: number) => x.toLocaleString('en-US')
const link = 'underline underline-offset-2'
/** A tint of a concept colour that works on both admin themes. */
const tint = (c: string, pct = 12) => `color-mix(in srgb, ${c} ${pct}%, transparent)`
/** A concept colour pulled toward the ink, so a light gold or amber icon still reads on the light theme. */
const iconInk = (c: string) => `color-mix(in srgb, ${c} 75%, var(--color-adm-ink))`

/* ------------------------------------------------ Concept colours and icons */

type Fn = keyof typeof GROUP_FILL
const FN_ICON: Record<Fn, LucideIcon> = { wellness: Heart, product: Package, business: Briefcase, brand: Sparkles, analysis: BarChart3 }

/** One colour per universal layer, used for every layer chip on the page. */
const LAYER_COLOR: Record<string, string> = {
  Outcome: 'var(--color-adm-s5)',
  Mechanism: 'var(--color-adm-s6)',
  Method: 'var(--color-adm-s1)',
  Technique: 'var(--color-adm-s2)',
  Skill: 'var(--color-adm-s3)',
  'Person context': 'var(--color-adm-gold)',
}

const DIM_ICON: Record<string, LucideIcon> = { Goals: Target, Script: FileText, Voice: Mic, Music, Image: ImageIcon, Video: Clapperboard, 'Person context': User }
const STEP_ICON: Record<string, LucideIcon> = { meta: User, path: Route, script: FileText, brief: ClipboardList, media: Wand2, assembly: GitMerge }

/* ------------------------------------------------ Shared parts */

function IconTile({ icon: Icon, color, size = 'md' }: { icon: LucideIcon; color: string; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'size-28 rounded-8' : 'size-40 rounded-12'
  return (
    <span className={`flex shrink-0 items-center justify-center ${box}`} style={{ backgroundColor: tint(color, 18), color: iconInk(color) }} aria-hidden="true">
      <Icon size={size === 'sm' ? 16 : 20} strokeWidth={2.2} />
    </span>
  )
}

/** A section whose title is the answer: tinted band, icon, one line under it. */
function Section({ id, icon, color, kicker, title, lead, children, testid }: { id: string; icon: LucideIcon; color: string; kicker: string; title: ReactNode; lead?: ReactNode; children: ReactNode; testid?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="flex min-w-0 scroll-mt-16 flex-col gap-12" data-testid={testid}>
      <header className="flex min-w-0 items-start gap-12 rounded-16 border-l-4 px-12 py-12 lg:px-16" style={{ borderLeftColor: color, backgroundColor: tint(color, 10) }}>
        <IconTile icon={icon} color={color} />
        <div className="flex min-w-0 flex-col gap-4">
          <span className="text-11 font-semibold tracking-wider text-adm-muted uppercase">{kicker}</span>
          <h2 id={`${id}-t`} className="text-19 leading-snug font-semibold text-adm-ink lg:text-26">{title}</h2>
          {lead && <p className="text-13 text-adm-ink-2">{lead}</p>}
        </div>
      </header>
      {children}
    </section>
  )
}

function Chip({ color, children, strong }: { color: string; children: ReactNode; strong?: boolean }) {
  return (
    <span className="inline-flex max-w-full items-center gap-6 rounded-full border px-8 py-2 text-12 text-adm-ink" style={{ borderColor: tint(color, 55), backgroundColor: tint(color, 12) }}>
      <span className="size-8 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
      <span className={`min-w-0 ${strong ? 'font-semibold' : ''}`}>{children}</span>
    </span>
  )
}

function More({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group/m min-w-0">
      <summary className="flex min-h-44 w-fit cursor-pointer list-none items-center gap-6 text-13 font-medium text-adm-ink underline underline-offset-2">
        <ChevronDown size={14} className="shrink-0 transition-transform group-open/m:rotate-180" aria-hidden="true" />{label}
      </summary>
      <div className="mt-4 flex min-w-0 flex-col gap-8 text-13 text-adm-ink-2">{children}</div>
    </details>
  )
}

const card = 'flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16'

/* ------------------------------------------------ Diff pills */

type Mark = DiffMark | Tree21['mark']
const MARK_LABEL: Record<Mark, string> = { unchanged: 'unchanged', deeper: 'deeper', changed: 'changed', added: '+ added', draft: 'draft', empty: 'empty' }
const MARK_COLOR: Record<Mark, string> = {
  unchanged: 'var(--color-adm-muted)',
  deeper: 'var(--color-adm-good)',
  added: 'var(--color-adm-good)',
  changed: 'var(--color-adm-serious)',
  draft: 'var(--color-adm-warning)',
  empty: 'var(--color-adm-muted)',
}
const MarkTag = ({ m }: { m: Mark }) => (
  <span
    className={`inline-flex shrink-0 items-center rounded-full border px-8 py-2 text-11 leading-none font-semibold text-adm-ink ${m === 'empty' ? 'border-dashed' : ''}`}
    style={{ borderColor: MARK_COLOR[m], backgroundColor: m === 'empty' ? 'transparent' : tint(MARK_COLOR[m], 22) }}
  >
    {MARK_LABEL[m]}
  </span>
)

/* ------------------------------------------------ Before → after, like-for-like (U205) */

const colHead = 'text-12 font-semibold tracking-wider text-adm-muted uppercase'
const cell = 'flex min-w-0 flex-col gap-8 rounded-12 border-l-4 p-12'

function TreeHead({ fn, name, sub, children }: { fn: Fn; name: string; sub: string; children?: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-8">
      <IconTile icon={FN_ICON[fn]} color={GROUP_FILL[fn]} size="sm" />
      <span className="text-15 font-semibold text-adm-ink">{name}</span>
      <span className="text-12 text-adm-ink-2">{sub}</span>
      {children}
    </span>
  )
}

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
          {s.added ? <Chip color="var(--color-adm-good)" strong>+ {s.id}</Chip> : <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-adm-ink">{s.id}</span>}
          {i < items.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}

function BeforeTree({ t }: { t: Tree }) {
  return (
    <div className={cell} style={{ borderLeftColor: GROUP_FILL[t.fn], backgroundColor: tint(GROUP_FILL[t.fn], 6) }}>
      <TreeHead fn={t.fn} name={t.name} sub={`${t.branches.length} branches`} />
      <ul className="flex flex-col gap-4 pl-36 text-12">
        {t.branches.map((b) => <li key={b.name} className="flex items-baseline gap-6"><span className="font-medium text-adm-ink">{b.name}</span><span className="tabular-nums text-adm-ink-2">{n(b.count ?? 0)}</span></li>)}
      </ul>
    </div>
  )
}

function AfterTree({ t }: { t: Tree21 }) {
  return (
    <div className={cell} style={{ borderLeftColor: GROUP_FILL[t.fn], backgroundColor: tint(GROUP_FILL[t.fn], 6) }} data-testid={`p21-after-${t.fn}`}>
      <TreeHead fn={t.fn} name={t.name} sub={`${t.branches.length} ${t.fn === 'business' ? 'dimensions' : 'branches'}`}>
        <MarkTag m={t.mark} />{t.fn === 'business' && <MarkTag m="draft" />}
      </TreeHead>
      {t.mark !== 'unchanged' && <span className="pl-36 text-12 text-adm-ink-2">{t.note}</span>}
      <ul className={`flex flex-col gap-4 pl-36 text-12 ${t.fn === 'business' ? 'lg:grid lg:grid-cols-2 lg:gap-x-12' : ''}`}>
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
    <div className={cell} style={{ borderLeftColor: GROUP_FILL.analysis, backgroundColor: tint(GROUP_FILL.analysis, 8) }}>
      <TreeHead fn="analysis" name="Analysis" sub={`signals ${n(signals)} · person context ${n(identity)}`}>{after && <MarkTag m="unchanged" />}</TreeHead>
    </div>
  )
}

function Compare21() {
  const before = structureHeadline()
  const bt = trees()
  const after = structure21()
  const all = baseAkps()
  const signals = all.filter((a) => a.family === 'analysis').length
  const identity = all.filter((a) => a.family === 'identity').length
  const beforeChain = LEVELS.map((l) => ({ id: l.id, added: false }))
  const afterTree = (fn: string) => after.trees.find((t) => t.fn === fn)!
  const { beforeDims, bizBefore, bizAfter, dims } = after.sum
  return (
    <Section
      id="p21-compare" testid="p21-compare" icon={GitCompareArrows} color="var(--color-adm-ink-2)" kicker="The proposal"
      title={`${beforeDims} → ${dims} dimensions: Wellness one level deeper, Business ${bizBefore} → ${bizAfter}`}
      lead="Product, Brand and Analysis stay as they are."
    >
      <ul className="flex flex-wrap gap-6" aria-label="What changes">
        <li><Chip color={GROUP_FILL.wellness}>Wellness <MarkTag m="deeper" /></Chip></li>
        <li><Chip color={GROUP_FILL.business}>Business <MarkTag m="changed" /></Chip></li>
        <li><Chip color={GROUP_FILL.product}>Product <MarkTag m="unchanged" /></Chip></li>
        <li><Chip color={GROUP_FILL.brand}>Brand <MarkTag m="unchanged" /></Chip></li>
        <li><Chip color={GROUP_FILL.analysis}>Analysis <MarkTag m="unchanged" /></Chip></li>
      </ul>
      {/* Phone: BEFORE folds to its one line, AFTER in full. */}
      <details className="group/b min-w-0 rounded-16 border border-adm-line bg-adm-hover lg:hidden" data-testid="p21-before-mobile">
        <summary className="flex min-h-48 cursor-pointer list-none items-center gap-8 px-16 py-10 text-13">
          <span className={`${colHead} shrink-0`}>Before · 2.0</span>
          <span className="min-w-0 flex-1 truncate text-adm-ink-2">{before.big} {before.small}</span>
          <ChevronDown size={16} className="shrink-0 text-adm-ink transition-transform group-open/b:rotate-180" aria-hidden="true" />
        </summary>
        <div className="px-16 pb-16"><Proposal2Structure /></div>
      </details>
      <div className="flex min-w-0 flex-col gap-10 rounded-16 border border-adm-line bg-adm-surface p-12 lg:hidden" data-testid="p21-after">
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
      <More label="How the sum works">
        <p>{beforeDims} dimensions − Business’s {bizBefore} branches + {bizAfter} drafted Business dimensions = {dims}. Before is 2.0’s after (<Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link>). Person context stays under Analysis, as in 2.0.</p>
      </More>
    </Section>
  )
}

/* ------------------------------------------------ Q1 · Business */

const SOURCE_LABEL = (s: string) => (s === 'ours' ? 'ours' : s.startsWith('his ') ? `your ${s.slice(4)}` : s)

function Business() {
  const dims = business18()
  const total = dims.reduce((s, d) => s + d.count, 0)
  const fromHis = dims.filter((d) => d.source !== 'ours').length
  const [all, setAll] = useState(false)
  const c = GROUP_FILL.business
  return (
    <Section
      id="p21-business" testid="p21-business" icon={Briefcase} color={c} kicker="Business"
      title={`Business now has ${dims.length} dimensions: drafted from your ReadMe, Brand workbook and funnel`}
      lead={<>Your Figma Make Business list was never shared with us; send it and it replaces this draft. <Badge tone="warning">Draft</Badge></>}
    >
      <ul className="grid grid-cols-3 gap-8" aria-label="Business in numbers">
        {[{ k: 'dimensions', v: dims.length }, { k: 'from your materials', v: fromHis }, { k: 'Business AKPs placed', v: total }].map((x) => (
          <li key={x.k} className="flex min-w-0 flex-col gap-2 rounded-12 p-10" style={{ backgroundColor: tint(c, 12) }}>
            <span className="text-26 leading-none font-semibold tabular-nums text-adm-ink">{n(x.v)}</span>
            <span className="text-12 text-adm-ink-2">{x.k}</span>
          </li>
        ))}
      </ul>
      <ol className="grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {dims.map((d, i) => (
          <li key={d.id} className={`${card} border-l-4 ${i >= 6 && !all ? 'max-sm:hidden' : ''}`} style={{ borderLeftColor: d.count ? c : 'var(--color-adm-line)' }}>
            <span className="flex items-baseline justify-between gap-8">
              <span className="min-w-0 text-14 font-semibold text-adm-ink"><span className="text-adm-muted tabular-nums">{i + 1}</span> {d.name}</span>
              <span className="shrink-0 text-19 leading-none font-semibold tabular-nums text-adm-ink">{d.count}</span>
            </span>
            <span className="text-12 text-adm-ink-2">{d.purpose}</span>
            <span className="flex flex-wrap gap-4">
              {d.segments.filter((s) => s.count).map((s) => <span key={s.segment} className="rounded-full bg-adm-hover px-6 py-2 text-11 tabular-nums text-adm-ink">{s.segment} {s.count}</span>)}
              {d.count === 0 && <MarkTag m="empty" />}
              {d.count === 0 && <span className="text-11 text-adm-ink-2">fed by {d.brandRows} rows of your {d.brandFeed}</span>}
            </span>
            <span className="mt-auto flex flex-wrap items-center gap-6 pt-4">
              <Chip color={d.source === 'ours' ? 'var(--color-adm-muted)' : c}>{SOURCE_LABEL(d.source)}{d.echoes ? ` · ${d.echoes}` : ''}</Chip>
            </span>
          </li>
        ))}
      </ol>
      {!all && <button type="button" onClick={() => setAll(true)} className="min-h-44 rounded-12 border border-adm-line bg-adm-surface px-12 text-13 font-medium text-adm-ink sm:hidden">Show all {dims.length} dimensions</button>}
      <More label="Where the 18 come from, and the mapping rule">
        <p>The same logic you gave for Marketing (“same logic for Business”): campaign goals, levers, audience states, growth vectors, strategies, tactics, story arcs, voices, aesthetics, anchors, channels, adaptive knobs. Plus your Brand workbook, the business funnel, the B2B2C report and our five branches. The prototype’s 18 are Product’s.</p>
        <p>Segments: B2C, B2B, B2B2C or Shared, by the same rule as 2.0. Each Business AKP lands in exactly one dimension: plays by funnel step, prices by kind of offer, metrics by what they measure. Our draft, yours to correct. Nothing in the live data or the 2.0 tree changes.</p>
      </More>
    </Section>
  )
}

/* ------------------------------------------------ Q2 + Q3 · Wellness */

function LayerBar({ d }: { d: DepthDim }) {
  return (
    <span className="flex h-8 min-w-0 overflow-hidden rounded-full bg-adm-hover" aria-hidden="true">
      {d.layers.map((l) => <span key={l.layer} style={{ width: `${(l.count / d.count) * 100}%`, backgroundColor: LAYER_COLOR[l.layer] }} />)}
    </span>
  )
}

function LayerLegend() {
  return (
    <ul className="flex flex-wrap gap-6" aria-label="Layer colours">
      {Object.entries(LAYER_COLOR).filter(([k]) => k !== 'Person context').map(([k, c]) => <li key={k}><Chip color={c}>{k}</Chip></li>)}
    </ul>
  )
}

/** One dimension, layer by layer: each layer opens to its sub-branches and real AKP names. */
function DimLayers({ d }: { d: DepthDim }) {
  return (
    <ul className="flex min-w-0 flex-col gap-4">
      {d.layers.map((l) => (
        <li key={l.layer} className="min-w-0">
          <details className="group/l min-w-0 rounded-8 border-l-4" style={{ borderLeftColor: LAYER_COLOR[l.layer], backgroundColor: tint(LAYER_COLOR[l.layer], 8) }}>
            <summary className="flex min-h-44 cursor-pointer list-none items-center gap-8 px-10 text-13">
              <ChevronRight size={14} className="shrink-0 text-adm-muted transition-transform group-open/l:rotate-90" aria-hidden="true" />
              <strong className="font-semibold text-adm-ink">{l.layer}</strong>
              <span className="tabular-nums text-adm-ink">{n(l.count)}</span>
              <span className="ml-auto shrink-0 text-12 text-adm-ink-2">{l.subs.length} sub-branch{l.subs.length === 1 ? '' : 'es'}</span>
            </summary>
            <ul className="flex flex-col gap-6 px-10 pt-2 pb-10 pl-32">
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
  )
}

function WellnessScript() {
  const dims = wellnessDepth()
  const script = dims.find((d) => d.name === 'Script')!
  const others = dims.filter((d) => d.name === 'Goals' || d.name === 'Person context')
  const c = GROUP_FILL.wellness
  return (
    <Section
      id="p21-wellness" testid="p21-wellness" icon={Heart} color={c} kicker="Wellness"
      title={`Wellness, opened up: Script holds ${n(script.count)} AKPs in ${script.layers.length} layers`}
      lead="Each Wellness dimension now opens to layer → sub-branch → real AKPs. Tap a layer."
    >
      <LayerLegend />
      <div className={`${card} border-l-4`} style={{ borderLeftColor: c }} data-testid="p21-script-tree">
        <span className="flex items-center gap-10">
          <IconTile icon={FileText} color={c} />
          <span className="flex min-w-0 flex-col"><strong className="text-15 font-semibold text-adm-ink">Script</strong><span className="text-12 text-adm-ink-2">what the voice says, and how</span></span>
          <span className="ml-auto text-26 leading-none font-semibold tabular-nums text-adm-ink">{n(script.count)}</span>
        </span>
        <LayerBar d={script} />
        <DimLayers d={script} />
      </div>
      <ul className="grid min-w-0 gap-8 sm:grid-cols-2">
        {others.map((d) => {
          const Icon = DIM_ICON[d.name]
          return (
            <li key={d.name} className={card}>
              <span className="flex items-center gap-10">
                <IconTile icon={Icon} color={d.name === 'Person context' ? GROUP_FILL.analysis : c} size="sm" />
                <strong className="text-14 font-semibold text-adm-ink">{d.name}</strong>
                <span className="ml-auto text-19 leading-none font-semibold tabular-nums text-adm-ink">{n(d.count)}</span>
              </span>
              <DimLayers d={d} />
            </li>
          )
        })}
      </ul>
      <More label="How these are counted">
        <p>Every AKP in today’s catalogue is sorted by dimension, universal layer, then its sheet’s own layer name. Person context is not an AKP layer: it is what we know about the person, and it fills the prompt’s slots. Every AKP is in <Link className={link} to="/admin/akps">AKPs</Link>.</p>
      </More>
    </Section>
  )
}

const MEDIA = ['Music', 'Image', 'Video', 'Voice'] as const

function WellnessMedia() {
  const dims = wellnessDepth()
  const media = MEDIA.map((m) => dims.find((d) => d.name === m)!)
  const total = media.reduce((s, d) => s + d.count, 0)
  const c = GROUP_FILL.wellness
  return (
    <Section
      id="p21-media" testid="p21-media" icon={Music} color={c} kicker="Wellness media"
      title={`Inside Music, Image, Video and Voice: ${n(total)} AKPs, layer by layer`}
      lead="The same layers as Script. The bar shows the mix; tap a layer for its AKPs."
    >
      <ul className="grid min-w-0 gap-8 sm:grid-cols-2">
        {media.map((d) => (
          <li key={d.name} className={`${card} border-l-4`} style={{ borderLeftColor: c }}>
            <span className="flex items-center gap-10">
              <IconTile icon={DIM_ICON[d.name]} color={c} size="sm" />
              <strong className="text-15 font-semibold text-adm-ink">{d.name}</strong>
              <span className="ml-auto text-19 leading-none font-semibold tabular-nums text-adm-ink">{n(d.count)}</span>
            </span>
            <LayerBar d={d} />
            <DimLayers d={d} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ------------------------------------------------ Q4 · Dynamic prompt */

/** Where each slot is filled from, as a colour: the person (Analysis) or the plan (Product). */
const slotColor = (from: string) => (/check-in|preferences|time|goal/.test(from) ? GROUP_FILL.analysis : GROUP_FILL.product)

function Prompt() {
  const s = sessionBuild()
  const c = GROUP_FILL.analysis
  return (
    <Section
      id="p21-prompt" testid="p21-prompt" icon={SlidersHorizontal} color={c} kicker="The dynamic prompt"
      title={`How the dynamic prompt is built: ${s.slots.length} slots, refilled per person and chapter`}
      lead="The template stays the same; its slots change with every check-in."
    >
      <div className="flex flex-wrap gap-6" aria-label="Slot sources">
        <Chip color={GROUP_FILL.analysis}>from the person</Chip>
        <Chip color={GROUP_FILL.product}>from the plan</Chip>
      </div>
      <ul className="grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {s.slots.map((x) => (
          <li key={x.slot} className="flex min-w-0 flex-col gap-4 rounded-12 border-l-4 bg-adm-surface p-10" style={{ borderLeftColor: slotColor(x.from) }}>
            <span className="font-mono text-12 text-adm-muted">{x.slot}</span>
            <span className="text-14 font-semibold break-words text-adm-ink">{x.value}</span>
            <span className="text-12 text-adm-ink-2">← {x.from}</span>
          </li>
        ))}
      </ul>
      <More label={`Show the filled prompt (chapter ${s.brief.chapterNumber})`}>
        <pre className="min-w-0 rounded-8 bg-adm-hover p-12 text-12 break-words whitespace-pre-wrap text-adm-ink">{s.prompt}</pre>
        <p>Next week the score, step and lead AKP differ, so the same template gives a different script.</p>
      </More>
    </Section>
  )
}

/* ------------------------------------------------ Q5 · Script and video */

function Build() {
  const s = sessionBuild()
  const c = GROUP_FILL.product
  const videoSteps: { icon: LucideIcon; label: string }[] = [
    { icon: Clapperboard, label: `Cinematic AKPs (${s.video.count})` },
    { icon: FileText, label: 'Shot list from the script' },
    { icon: Wand2, label: `Supplier: ${s.supplier.name}` },
    { icon: GitMerge, label: 'Assembly with voice and music' },
  ]
  return (
    <Section
      id="p21-build" testid="p21-build" icon={Route} color={c} kicker="Build"
      title={`How a script and a video are built: sleep chapter ${s.brief.chapterNumber}, start to finish`}
      lead="Six steps, unchanged in 2.1. Each shows what it holds for this chapter."
    >
      <ol className="grid min-w-0 gap-4 lg:grid-cols-6 lg:gap-8">
        {s.stages.map((st, i) => {
          const Icon = STEP_ICON[st.id] ?? Route
          return (
            <li key={st.id} className="flex min-w-0 flex-col gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-6 rounded-12 border-t-4 bg-adm-surface p-12" style={{ borderTopColor: c }}>
                <span className="flex items-center gap-8">
                  <IconTile icon={Icon} color={c} size="sm" />
                  <span className="text-11 font-semibold tabular-nums text-adm-muted">{i + 1}</span>
                  <strong className="min-w-0 text-14 font-semibold text-adm-ink">{st.name}</strong>
                </span>
                <span className="text-12 text-adm-ink-2">{st.what}</span>
                <details className="group/s mt-auto min-w-0">
                  <summary className="flex min-h-44 cursor-pointer list-none items-center gap-6 text-12 font-medium text-adm-ink underline underline-offset-2">
                    <ChevronDown size={12} className="group-open/s:rotate-180" aria-hidden="true" />For chapter {s.brief.chapterNumber}
                  </summary>
                  <span className="block rounded-8 bg-adm-hover p-8 text-12 break-words text-adm-ink">{st.filled}</span>
                </details>
              </div>
              {i < s.stages.length - 1 && <ArrowDown size={16} className="mx-auto shrink-0 text-adm-muted lg:hidden" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>
      <div id="p21-script" className="min-w-0 scroll-mt-16"><ExampleScript /></div>
      <div className={`${card} border-l-4`} style={{ borderLeftColor: GROUP_FILL.brand }}>
        <span className="flex items-center gap-10">
          <IconTile icon={Clapperboard} color={GROUP_FILL.brand} size="sm" />
          <h3 className="text-15 font-semibold text-adm-ink">And a video</h3>
          <Chip color={GROUP_FILL.brand}>Brand only</Chip>
        </span>
        <ol className="grid min-w-0 gap-6 sm:flex sm:flex-wrap sm:items-center">
          {videoSteps.map((x, i) => (
            <li key={x.label} className="flex min-w-0 items-center gap-6">
              <span className="inline-flex min-w-0 items-center gap-6 rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-12 text-adm-ink"><x.icon size={14} className="shrink-0 text-adm-muted" aria-hidden="true" />{x.label}</span>
              {i < videoSteps.length - 1 && <ArrowRight size={14} className="hidden shrink-0 text-adm-muted sm:block" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <More label="Examples and supplier">
          <p>e.g. {s.video.examples.join(' · ')}. {s.supplier.examples}. Sleep uses no video: audio and still images only.</p>
        </More>
      </div>
      <p className="text-13 text-adm-ink-2">Every step with its status: <Link className={link} to="/admin/session-builder">How a session is built</Link>.</p>
    </Section>
  )
}

/* ------------------------------------------------ Defaults and message */

function Defaults() {
  return (
    <Section id="p21-defaults" icon={Check} color="var(--color-adm-good)" kicker="Defaults" title={`${DEFAULTS.length} defaults we follow unless you say otherwise`}>
      <ul className="grid min-w-0 gap-6 sm:grid-cols-2">
        {DEFAULTS.map((d) => (
          <li key={d.id} className="flex min-w-0 items-start gap-8 rounded-12 border border-adm-line bg-adm-surface px-12 py-10 text-13 text-adm-ink">
            <Check size={16} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />{d.short}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Message() {
  const [done, setDone] = useState(false)
  const text = whatsappMessage(typeof window === 'undefined' ? undefined : window.location.origin)
  return (
    <Section id="p21-message" icon={MessageCircle} color="var(--color-adm-ink-2)" kicker="Send" title="Message to send">
      <div className={card}>
        <pre className="min-w-0 text-13 break-words whitespace-pre-wrap text-adm-ink">{text}</pre>
        <button
          type="button"
          onClick={() => void navigator.clipboard?.writeText(text).then(() => setDone(true), () => setDone(false))}
          className="inline-flex min-h-44 w-fit items-center gap-6 rounded-12 border border-adm-line bg-adm-hover px-12 text-13 font-medium text-adm-ink hover:border-adm-ink-2"
        >
          {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {done ? 'Copied' : 'Copy message'}
        </button>
      </div>
    </Section>
  )
}

/** Title index: the five answers in one glance, each jumping to its section. */
function Answers() {
  const items: { to: string; icon: LucideIcon; color: string; label: string }[] = [
    { to: '#p21-business', icon: Briefcase, color: GROUP_FILL.business, label: 'Business' },
    { to: '#p21-wellness', icon: FileText, color: GROUP_FILL.wellness, label: 'Script' },
    { to: '#p21-media', icon: Music, color: GROUP_FILL.wellness, label: 'Media' },
    { to: '#p21-prompt', icon: SlidersHorizontal, color: GROUP_FILL.analysis, label: 'Prompt' },
    { to: '#p21-build', icon: FlaskConical, color: GROUP_FILL.product, label: 'Build' },
  ]
  return (
    <nav aria-label="Jump to" className="grid grid-cols-5 gap-6">
      {items.map((x) => (
        <a key={x.to} href={x.to} className="flex min-h-44 min-w-0 flex-col items-center justify-center gap-4 rounded-12 border border-adm-line bg-adm-surface p-6 text-11 font-medium text-adm-ink">
          <x.icon size={18} style={{ color: iconInk(x.color) }} aria-hidden="true" />
          <span className="truncate">{x.label}</span>
        </a>
      ))}
    </nav>
  )
}

export function AkpProposal21Page() {
  return (
    <div className="flex flex-col gap-32 lg:gap-40">
      <div className="flex flex-col gap-12">
        <PageHeader
          title="AKP proposal 2.1"
          description="What changes on top of 2.0. Nothing in the AKP data changes until you approve."
          actions={<Badge tone="warning">Proposal 2.1 · not built</Badge>}
        />
        <Answers />
      </div>
      <Compare21 />
      <Business />
      <WellnessScript />
      <WellnessMedia />
      <Prompt />
      <Build />
      <Defaults />
      <Message />
      <p className="text-13 text-adm-ink-2">Earlier versions stay: <Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link> · <Link className={link} to="/admin/akp-proposal">AKP proposal 1.0</Link>.</p>
    </div>
  )
}
