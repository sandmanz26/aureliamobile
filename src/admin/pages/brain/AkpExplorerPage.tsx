import {
  Activity, Bookmark, BookmarkPlus, CircleAlert, CircleCheck, FileText, GitCompare, History, Image as ImageIcon, Mic, Music, Network, RotateCcw, Search, Trash2,
  TriangleAlert, Video, type LucideIcon,
} from 'lucide-react'
import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader, inputClass } from '../../components/ui'
import { AKP3_ON, shownId, shownName, shownNameOf } from '../../data/akp3/display'
import { FOUNDATION_FUNCTION_MIN, LINK_TEXT, akpByIdAny, akps, getAkpEdits, subscribeAkpEdits } from '../../data/akps'
import { AKP_LINK_TYPES, makeEdit } from '../../data/akpEdits'
import { useAkpEdits } from '../../data/akpEditsSync'
import {
  EMPTY_FILTER, EXPLORER_MEDIA, EXPLORER_MEDIA_LABEL, GRAPH_MAX, SOURCE_LABEL, UNDERUSED_MAX, USAGE_BANDS, VERSIONS, WARN_SHARE, applyFilter, catalogueDiff,
  catalogueHistory, facetCounts, filterName, foundationCoverage, graphSlice, healthChecks, healthScore, newSnapshot, readSnapshots, statusCounts, writeSnapshots,
  type ExplorerFilter, type ExplorerMedia, type ExplorerNode, type HealthCheck, type HealthLevel, type Snapshot, type VersionId,
} from '../../data/akpExplorer'
import { UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, type UniversalLayer } from '../../data/akpUniversal'
import { namingSummary, namingV2 } from '../../next/naming/namingV2'
import { DetailDrawerProvider, useDetail } from '../reports/DetailDrawer'
import { AkpGraph, Mark, type GraphEditing, type GraphNode } from '../lab/AkpGraph'
import { AkpDetail } from '../lab/StateFlipsCatalogue'
import { LINK_STYLES, type Look, type Shape } from '../lab/akpStyle'

/*
 * Admin → AI brain → AKP Explorer (U218, J305; A37, staging only behind
 * RELEASES.akpExplorer): the admin version of the business owner's prototype
 * "AKP Graph Explorer". Graph explorer, Health monitor and Version history
 * over the one catalogue; every number comes from data/akpExplorer.ts. The
 * graph is the shared AkpGraph, so drag-to-link, the edit drawer and the pan
 * fix behave as on AKPs; below lg it is the same list with the same filters.
 */

/* Colours: media as on AKP Insights, layers as on AKP proposal 2.1. */
const MEDIA_FILL: Record<ExplorerMedia, string> = {
  script: 'fill-adm-s5', voice: 'fill-adm-s1', music: 'fill-adm-s3', image: 'fill-adm-s4', video: 'fill-adm-axis', identity: 'fill-adm-gold', analysis: 'fill-adm-muted', none: 'fill-adm-ink-2',
}
const MEDIA_BG: Record<ExplorerMedia, string> = {
  script: 'bg-adm-s5', voice: 'bg-adm-s1', music: 'bg-adm-s3', image: 'bg-adm-s4', video: 'bg-adm-axis', identity: 'bg-adm-gold', analysis: 'bg-adm-muted', none: 'bg-adm-ink-2',
}
const MEDIA_ICON: Partial<Record<ExplorerMedia, LucideIcon>> = { script: FileText, voice: Mic, music: Music, image: ImageIcon, video: Video }
const LAYER_BG: Record<UniversalLayer, string> = {
  Outcome: 'bg-adm-s5', Mechanism: 'bg-adm-s6', Method: 'bg-adm-s1', Technique: 'bg-adm-s2', Skill: 'bg-adm-s3', 'Person context': 'bg-adm-gold', Signal: 'bg-adm-muted',
}
/** Shape per layer in the graph, so a node reads media (colour) and layer (shape) at once. */
const LAYER_SHAPE: Record<UniversalLayer, Shape> = {
  Outcome: 'circle', Mechanism: 'diamond', Method: 'square', Technique: 'triangle', Skill: 'star', 'Person context': 'hexagon', Signal: 'triangle-down',
}
const lookOf = (n: Pick<ExplorerNode, 'media' | 'layer'>): Look => ({ bg: MEDIA_BG[n.media], fill: MEDIA_FILL[n.media], shape: LAYER_SHAPE[n.layer] })

const fmt = (n: number) => n.toLocaleString('en-US')
const pct = (n: number, d: number) => (!d || !n ? '0%' : n / d < 0.01 ? 'under 1%' : `${Math.round((n / d) * 100)}%`)
const fmtDate = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

type Tab = 'graph' | 'health' | 'history'
const TABS: { id: Tab; label: string; short: string; icon: LucideIcon }[] = [
  { id: 'graph', label: 'Graph explorer', short: 'Graph', icon: Network },
  { id: 'health', label: 'Health monitor', short: 'Health', icon: Activity },
  { id: 'history', label: 'Version history', short: 'History', icon: History },
]

/** Re-renders when an admin edit lands (here, on AKPs, or from the shared store). */
function useEditsVersion() {
  return useSyncExternalStore(subscribeAkpEdits, getAkpEdits, getAkpEdits)
}

export function AkpExplorerPage() {
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'graph') as Tab
  const total = akps().length
  return (
    <DetailDrawerProvider>
      <div className="flex flex-col gap-20">
        <PageHeader
          title="AKP Explorer"
          description={`All ${fmt(total)} AKPs as one graph you can filter by media, layer, function, source, usage and connection type; a health check of the whole catalogue; and how it grew to this size, version by version.`}
        />
        <div role="tablist" aria-label="AKP Explorer views" className="grid w-full max-w-full grid-cols-3 gap-4 rounded-12 border border-adm-line bg-adm-surface p-4 sm:flex sm:w-fit" data-explorer-tabs>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                const next = new URLSearchParams(params)
                if (t.id === 'graph') next.delete('tab')
                else next.set('tab', t.id)
                setParams(next, { replace: true })
              }}
              className={`inline-flex min-w-0 items-center justify-center gap-6 rounded-8 px-10 py-6 text-13 font-medium ${tab === t.id ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink hover:bg-adm-hover'}`}
            >
              <t.icon size={14} aria-hidden="true" className="shrink-0" />
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>
        {tab === 'graph' ? <GraphTab /> : tab === 'health' ? <HealthTab /> : <HistoryTab />}
      </div>
    </DetailDrawerProvider>
  )
}

/* ============================================================ Shared bits */

function useOpenAkp() {
  const open = useDetail()
  return (id: string) => {
    const a = akpByIdAny(id)
    if (!a) return
    open({
      kicker: `${shownId(a)} · was ${AKP3_ON ? a.uId ?? a.id : a.legacyId ?? a.id} · ${a.uFunction ?? ''} · ${a.uDimension ?? ''}`,
      title: shownName(a),
      numbers: [
        { label: 'Layer', value: a.uLayer ?? '–' },
        { label: 'Media', value: a.media ? EXPLORER_MEDIA_LABEL[a.media] : '–' },
        { label: 'StateFlips', value: fmt(a.flips.length) },
        { label: 'Source', value: a.added ? 'Added in the admin' : a.fromFile ? 'From his sheets' : 'Drafted by us' },
      ],
      extra: <AkpDetail id={id} />,
    })
  }
}

function Section({ title, lead, icon: Icon, children, id }: { title: string; lead?: string; icon: LucideIcon; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20">
      <div className="flex min-w-0 items-start gap-10">
        <span className="flex size-32 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-bg text-adm-ink" aria-hidden="true">
          <Icon size={16} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h2 className="text-15 font-semibold text-adm-ink">{title}</h2>
          {lead && <p className="mt-2 max-w-[760px] text-12 text-adm-ink-2">{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

function Tile({ label, value, sub, icon: Icon }: { label: string; value: string; sub: string; icon: LucideIcon }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16">
      <dt className="flex items-center gap-6 text-11 font-medium text-adm-muted">
        <Icon size={13} aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-24 font-semibold tabular-nums text-adm-ink">{value}</dd>
      <dd className="text-11 text-adm-ink-2">{sub}</dd>
    </div>
  )
}

function Chip({ on, onClick, children, count, dot }: { on: boolean; onClick: () => void; children: ReactNode; count?: number; dot?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex items-center gap-6 rounded-full border px-10 py-4 text-12 font-medium ${on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line text-adm-ink hover:bg-adm-hover'}`}
    >
      {dot}
      {children}
      {count !== undefined && <span className={`tabular-nums ${on ? 'text-adm-surface/80' : 'text-adm-muted'}`}>{fmt(count)}</span>}
    </button>
  )
}

const Dot = ({ cls }: { cls: string }) => <span aria-hidden="true" className={`inline-block size-8 shrink-0 rounded-full ${cls}`} />

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-start lg:gap-12">
      <span className="shrink-0 pt-4 text-11 font-semibold text-adm-muted lg:w-112">{label}</span>
      <div className="flex min-w-0 flex-wrap gap-6">{children}</div>
    </div>
  )
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

/* ============================================================ Graph tab */

function GraphTab() {
  useEditsVersion()
  const store = useAkpEdits()
  const openAkp = useOpenAkp()
  const [f, setF] = useState<ExplorerFilter>(EMPTY_FILTER)
  const [snaps, setSnaps] = useState<Snapshot[]>(() => readSnapshots())
  /* A drag or Connect link says what it did, with an undo, as on AKPs. */
  const [linked, setLinked] = useState<{ id: string; text: string; undone?: boolean } | null>(null)
  const list = akps()
  const r = useMemo(() => applyFilter(f, list), [f, list])
  const facets = useMemo(() => facetCounts(f, list), [f, list])
  const slice = useMemo(() => graphSlice(r), [r])
  const set = (patch: Partial<ExplorerFilter>) => setF((x) => ({ ...x, ...patch }))
  const any = JSON.stringify(f) !== JSON.stringify(EMPTY_FILTER)

  const saveSnaps = (next: Snapshot[]) => {
    setSnaps(next)
    writeSnapshots(next)
  }
  const nodes: GraphNode[] = slice.nodes.map((n) => {
    const a = akpByIdAny(n.id)
    return { id: n.id, label: shownNameOf(n.id, n.name), group: `${EXPLORER_MEDIA_LABEL[n.media]} · ${n.layer}`, look: lookOf(n), draft: n.source === 'drafted', edited: !!a?.edited, tier: 2 }
  })
  const usedMedia = EXPLORER_MEDIA.filter((m) => slice.nodes.some((n) => n.media === m))
  const usedLayers = UNIVERSAL_LAYERS.filter((l) => slice.nodes.some((n) => n.layer === l))
  const legend = usedMedia.map((m) => ({ label: EXPLORER_MEDIA_LABEL[m], look: { bg: MEDIA_BG[m], fill: MEDIA_FILL[m], shape: 'circle' as Shape } }))
  const editing: GraphEditing = {
    linkTypes: AKP_LINK_TYPES.map((t) => [t, LINK_STYLES[t]?.label ?? t]),
    onLink: (from, to, type) => {
      const a = akpByIdAny(from)
      const t = AKP_LINK_TYPES.find((x) => x === type)
      if (!a || !t || a.links.some((l) => l.to === to && l.type === t)) return
      const e = makeEdit('link-add', from, store.who, { to, type: t })
      store.commit([...store.edits, e])
      setLinked({ id: e.id, text: `${a.name} ${LINK_TEXT[t]} ${akpByIdAny(to)?.name ?? to}` })
    },
  }
  const shown = slice.nodes.length
  const caption = r.nodes.length > shown ? `${fmt(shown)} of ${fmt(r.nodes.length)} AKPs drawn (the most linked) · ${fmt(slice.links.length)} links among them` : `${fmt(shown)} AKPs · ${fmt(slice.links.length)} links`

  return (
    <div className="flex min-w-0 flex-col gap-16" data-explorer-graph>
      <dl className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4" data-explorer-stats>
        <Tile icon={Network} label="AKPs in the graph" value={fmt(r.nodes.length)} sub={`${fmt(r.links.length)} links among them`} />
        <Tile icon={GitCompare} label="Cross-modality links" value={fmt(r.crossLinks)} sub="Links between two different media" />
        <Tile icon={TriangleAlert} label="Underused AKPs" value={fmt(r.underused)} sub={`Media AKPs serving ${UNDERUSED_MAX} StateFlip or none, in no chapter`} />
        <Tile icon={Bookmark} label="Saved snapshots" value={fmt(snaps.length)} sub="Filter sets saved in this browser" />
      </dl>

      <section aria-label="Filters" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-explorer-filters>
        <div className="flex flex-wrap items-center justify-between gap-8">
          <h2 className="text-15 font-semibold text-adm-ink">Filters</h2>
          <div className="flex flex-wrap gap-6">
            <button type="button" disabled={!any} onClick={() => setF(EMPTY_FILTER)} className="inline-flex items-center gap-4 rounded-8 border border-adm-line px-10 py-4 text-12 font-medium text-adm-ink hover:bg-adm-hover disabled:opacity-40" data-explorer-reset>
              <RotateCcw size={12} aria-hidden="true" /> Reset
            </button>
            <button type="button" disabled={snaps.length >= 20} onClick={() => saveSnaps([newSnapshot(f), ...snaps])} className="inline-flex items-center gap-4 rounded-8 border border-adm-ink bg-adm-ink px-10 py-4 text-12 font-medium text-adm-surface disabled:opacity-40" data-explorer-save>
              <BookmarkPlus size={12} aria-hidden="true" /> Save snapshot
            </button>
          </div>
        </div>
        <FilterGroup label="Media">
          {EXPLORER_MEDIA.map((m) => {
            const Icon = MEDIA_ICON[m]
            return (
              <Chip key={m} on={f.media.includes(m)} onClick={() => set({ media: toggle(f.media, m) })} count={facets.media[m]} dot={<Dot cls={MEDIA_BG[m]} />}>
                {Icon && <Icon size={12} aria-hidden="true" />}
                {EXPLORER_MEDIA_LABEL[m]}
              </Chip>
            )
          })}
        </FilterGroup>
        <FilterGroup label="Layer">
          {UNIVERSAL_LAYERS.map((l) => (
            <Chip key={l} on={f.layers.includes(l)} onClick={() => set({ layers: toggle(f.layers, l) })} count={facets.layers[l]} dot={<Mark look={{ bg: '', fill: 'fill-current', shape: LAYER_SHAPE[l] }} size={10} />}>
              {l}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Function">
          {UNIVERSAL_FUNCTIONS.map((x) => (
            <Chip key={x} on={f.functions.includes(x)} onClick={() => set({ functions: toggle(f.functions, x) })} count={facets.functions[x]}>
              {x}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Source">
          {(['all', 'sheet', 'drafted'] as const).map((s) => (
            <Chip key={s} on={f.source === s} onClick={() => set({ source: s })} count={facets.source[s]}>
              {s === 'all' ? 'All' : SOURCE_LABEL[s]}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="StateFlips served">
          {USAGE_BANDS.map((b) => (
            <Chip key={b.id} on={f.usage.includes(b.id)} onClick={() => set({ usage: toggle(f.usage, b.id) })} count={facets.usage[b.id]}>
              {b.label}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Connections">
          {AKP_LINK_TYPES.map((t) => (
            <Chip key={t} on={f.linkTypes.includes(t)} onClick={() => set({ linkTypes: toggle(f.linkTypes, t) })} count={r.nodes.length ? applyLinksOfType(r, t) : 0}>
              {LINK_STYLES[t]?.label ?? t}
            </Chip>
          ))}
        </FilterGroup>
        <p className="text-12 text-adm-ink-2" aria-live="polite" data-explorer-showing>
          Showing: <span className="font-semibold text-adm-ink">{filterName(f)}</span>. Counts beside each choice are the AKPs it would leave with the other filters kept; beside a connection type, the links of that type among them.
        </p>
      </section>

      {snaps.length > 0 && (
        <section aria-label="Saved snapshots" className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-explorer-snapshots>
          <h2 className="text-15 font-semibold text-adm-ink">Saved snapshots</h2>
          <ul className="flex flex-col divide-y divide-adm-line">
            {snaps.map((s) => (
              <li key={s.id} className="flex min-w-0 flex-wrap items-center gap-8 py-8">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-13 font-medium text-adm-ink">{s.name}</span>
                  <span className="text-11 text-adm-muted">{new Date(s.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {fmt(applyFilter(s.filter, list).nodes.length)} AKPs now</span>
                </span>
                <button type="button" onClick={() => setF(s.filter)} className="inline-flex items-center gap-4 rounded-8 border border-adm-line px-10 py-4 text-12 font-medium text-adm-ink hover:bg-adm-hover" data-snapshot-restore>
                  <RotateCcw size={12} aria-hidden="true" /> Restore
                </button>
                <button type="button" onClick={() => saveSnaps(snaps.filter((x) => x.id !== s.id))} aria-label={`Delete snapshot ${s.name}`} className="inline-flex items-center rounded-8 border border-adm-line p-6 text-adm-ink-2 hover:bg-adm-hover">
                  <Trash2 size={12} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="AKP relationship graph" className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20">
        <div>
          <h2 className="text-15 font-semibold text-adm-ink">AKP relationship graph</h2>
          <p className="mt-2 text-12 text-adm-ink-2">
            Colour is the media, shape is the layer. The graph draws up to {GRAPH_MAX} AKPs, the most linked inside your filters first; narrow the filters to see others. <span className="hidden lg:inline">Click a node to read or edit it; drag from one node to another to link them; the overview in the corner moves the view.</span>
            <span className="lg:hidden">On a phone the graph is a list: tap an AKP to read or edit it.</span>
          </p>
        </div>
        {usedLayers.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-12 gap-y-4 text-11 text-adm-ink-2" aria-label="Shapes: the layer" data-explorer-shapes>
            <span className="font-semibold text-adm-muted">Shape = layer</span>
            {usedLayers.map((l) => (
              <span key={l} className="inline-flex items-center gap-4">
                <Mark look={{ bg: '', fill: 'fill-none stroke-adm-ink-2 [stroke-width:1.5]', shape: LAYER_SHAPE[l] }} size={12} />
                {l}
              </span>
            ))}
          </p>
        )}
        <p role="status" className="min-h-16 text-12 font-medium text-adm-ink" data-explorer-linked>
          {linked && (
            <>
              {linked.undone ? `Undone: ${linked.text}.` : `Linked: ${linked.text}. Saved as an edit. `}
              {!linked.undone && (
                <button
                  type="button"
                  onClick={() => {
                    store.commit(store.edits.filter((x) => x.id !== linked.id))
                    setLinked({ ...linked, undone: true })
                  }}
                  className="u-tap font-semibold text-adm-accent underline underline-offset-2"
                  data-explorer-undo
                >
                  Undo
                </button>
              )}
            </>
          )}
        </p>
        {r.nodes.length === 0 ? (
          <p className="rounded-8 border border-dashed border-adm-line p-16 text-13 text-adm-ink-2">No AKP passes these filters. Remove one to see the graph again.</p>
        ) : (
          <AkpGraph
            key={JSON.stringify(f)}
            nodes={nodes}
            links={slice.links.map((l) => ({ ...l }))}
            linkStyles={LINK_STYLES}
            legend={legend}
            onOpen={openAkp}
            editing={editing}
            followPath={false}
            minimap
            listLimit={12}
            caption={caption}
            aria={`Network graph of ${shown} AKPs and ${slice.links.length} links`}
          />
        )}
      </section>
    </div>
  )
}

const applyLinksOfType = (r: { links: { type: string }[] }, t: string) => r.links.filter((l) => l.type === t).length

/* =========================================================== Health tab */

const LEVEL: Record<HealthLevel, { label: string; cls: string; icon: LucideIcon; bar: string }> = {
  good: { label: 'Good', cls: 'bg-adm-good/12 text-adm-good-ink', icon: CircleCheck, bar: 'bg-adm-good' },
  warning: { label: 'Warning', cls: 'bg-adm-warning/18 text-adm-ink', icon: TriangleAlert, bar: 'bg-adm-warning' },
  critical: { label: 'Critical', cls: 'bg-adm-critical/12 text-adm-critical-ink', icon: CircleAlert, bar: 'bg-adm-critical' },
}

function LevelChip({ level, children }: { level: HealthLevel; children?: ReactNode }) {
  const L = LEVEL[level]
  return (
    <span className={`inline-flex items-center gap-4 whitespace-nowrap rounded-full px-8 py-2 text-11 font-semibold ${L.cls}`} data-level={level}>
      <L.icon size={12} aria-hidden="true" />
      {children ?? L.label}
    </span>
  )
}

function HealthTab() {
  useEditsVersion()
  const list = akps()
  const checks = useMemo(() => healthChecks(list), [list])
  const score = healthScore(checks)
  const st = useMemo(() => statusCounts(list), [list])
  const fc = useMemo(() => foundationCoverage(list), [list])
  const naming = useMemo(() => namingSummary(), [])
  const get = (id: HealthCheck['id']) => checks.find((c) => c.id === id)!
  return (
    <div className="flex min-w-0 flex-col gap-16" data-explorer-health>
      <section aria-label="Health scorecard" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-health-score>
        <p className="max-w-[920px] text-18 font-semibold leading-snug text-adm-ink lg:text-19">
          {checks.length} checks on {fmt(list.length)} AKPs: {score.good} good, {score.warning} {score.warning === 1 ? 'warning' : 'warnings'}, {score.critical} critical. No AKP has been reviewed yet ({fmt(st.reviewed + st.approved)} of {fmt(list.length - st.superseded)}), so every block is still a draft.
        </p>
        <div className="flex flex-wrap gap-6">
          <LevelChip level="good">{score.good} good</LevelChip>
          <LevelChip level="warning">{score.warning} warning</LevelChip>
          <LevelChip level="critical">{score.critical} critical</LevelChip>
        </div>
        <dl className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-4" data-health-status>
          {([['Draft', st.draft], ['Reviewed', st.reviewed], ['Approved', st.approved], ['Superseded drafts', st.superseded]] as const).map(([l, n]) => (
            <div key={l} className="flex min-w-0 flex-col rounded-8 border border-adm-line bg-adm-bg p-10">
              <dt className="text-11 text-adm-muted">{l}</dt>
              <dd className="text-18 font-semibold tabular-nums text-adm-ink">{fmt(n)}</dd>
            </div>
          ))}
        </dl>
        <p className="text-12 text-adm-ink-2">Good means none fail. A warning means up to {Math.round(WARN_SHARE * 100)}% of the AKPs checked fail; critical, more than that. Review is critical while no AKP has been reviewed. The four status counts add up to the {fmt(list.length)}.</p>
      </section>

      <ul className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-2" data-health-checks>
        {checks.map((c) => (
          <li key={c.id} className="min-w-0">
            <CheckCard c={c} extra={c.id === 'naming' ? <p className="text-12 text-adm-ink-2">The prepared naming update would rewrite {fmt(naming.namesFixed)} names to all five naming rules (four words, plain English, sentence case, no abbreviations, unique in the dimension). {AKP3_ON ? <span className="font-semibold text-adm-ink">Adopted in AKP 3.0: the pages show the fixed names; the live data keeps the old ones.</span> : <><span className="font-semibold text-adm-ink">Prepared · not live</span>: no name has changed.</>}</p> : c.id === 'unused' ? <p className="text-12 text-adm-ink-2">{fmt(get('unused').byFunction.Wellness)} of them are Wellness, {fmt(get('unused').byFunction.Brand)} Brand. Product, Business and Analysis blocks make no media, so they are not counted here.</p> : undefined} />
          </li>
        ))}
      </ul>

      <Section icon={Bookmark} title={`Foundation ${fmt(fc.total)}: ${fmt(fc.reviewed)} reviewed, every function at ${FOUNDATION_FUNCTION_MIN} or more`} lead="The fixed first thousand the knowledge base stands on, by function and by layer. An empty cell is a layer of a function with no Foundation AKP.">
        <div className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-5">
          {fc.byFunction.map((x) => (
            <div key={x.fn} className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line bg-adm-bg p-10" data-foundation-fn={x.fn}>
              <span className="flex items-center justify-between gap-6 text-12 font-semibold text-adm-ink">
                {x.fn}
                <LevelChip level={x.ok ? 'good' : 'critical'}>{x.ok ? 'Covered' : 'Short'}</LevelChip>
              </span>
              <span className="text-18 font-semibold tabular-nums text-adm-ink">{fmt(x.count)}</span>
              <span className="text-11 text-adm-muted">of {fmt(x.all)} in the function ({pct(x.count, x.all)})</span>
            </div>
          ))}
        </div>
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-12" data-foundation-grid>
            <thead>
              <tr className="text-left text-11 text-adm-muted">
                <th className="py-6 pr-8 font-medium">Function</th>
                {UNIVERSAL_LAYERS.map((l) => (
                  <th key={l} className="px-6 py-6 text-right font-medium">
                    <span className="inline-flex items-center gap-4">
                      <Dot cls={LAYER_BG[l]} />
                      {l}
                    </span>
                  </th>
                ))}
                <th className="py-6 pl-6 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {UNIVERSAL_FUNCTIONS.map((fn) => (
                <tr key={fn} className="border-t border-adm-line">
                  <th className="py-6 pr-8 text-left font-medium text-adm-ink">{fn}</th>
                  {UNIVERSAL_LAYERS.map((l) => {
                    const n = fc.grid[fn][l]
                    return (
                      <td key={l} className={`px-6 py-6 text-right tabular-nums ${n ? 'text-adm-ink' : 'text-adm-muted'}`}>
                        {n ? fmt(n) : '–'}
                      </td>
                    )
                  })}
                  <td className="py-6 pl-6 text-right font-semibold tabular-nums text-adm-ink">{fmt(fc.byFunction.find((x) => x.fn === fn)!.count)}</td>
                </tr>
              ))}
              <tr className="border-t border-adm-line font-semibold">
                <th className="py-6 pr-8 text-left text-adm-ink">All</th>
                {fc.byLayer.map((x) => (
                  <td key={x.layer} className="px-6 py-6 text-right tabular-nums text-adm-ink">
                    {fmt(x.count)}
                  </td>
                ))}
                <td className="py-6 pl-6 text-right tabular-nums text-adm-ink">{fmt(fc.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}

const PAGE = 25

function CheckCard({ c, extra }: { c: HealthCheck; extra?: ReactNode }) {
  const openAkp = useOpenAkp()
  const [n, setN] = useState(0)
  const L = LEVEL[c.level]
  const fns = UNIVERSAL_FUNCTIONS.filter((f) => c.byFunction[f] > 0)
  return (
    <article className="flex h-full min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16" data-check={c.id}>
      <div className="flex flex-wrap items-start justify-between gap-8">
        <h3 className="text-14 font-semibold text-adm-ink">{c.title}</h3>
        <LevelChip level={c.level} />
      </div>
      <p className="flex items-baseline gap-6">
        <span className="text-24 font-semibold tabular-nums text-adm-ink">{fmt(c.count)}</span>
        <span className="text-12 text-adm-muted">
          of {fmt(c.scope)} checked · {pct(c.count, c.scope)}
        </span>
      </p>
      <span className="block h-6 w-full overflow-hidden rounded-full bg-adm-hover" aria-hidden="true">
        <span className={`block h-full rounded-full ${L.bar}`} style={{ width: `${c.scope ? Math.max(c.count ? 1 : 0, (c.count / c.scope) * 100) : 0}%` }} />
      </span>
      <p className="text-12 text-adm-ink-2">{c.rule}</p>
      {fns.length > 0 && <p className="text-11 text-adm-muted">{fns.map((f) => `${f} ${fmt(c.byFunction[f])}`).join(' · ')}</p>}
      {extra}
      {c.count > 0 && c.id !== 'review' && (
        <details className="group mt-auto" onToggle={(e) => setN((e.currentTarget as HTMLDetailsElement).open ? PAGE : 0)}>
          <summary className="cursor-pointer text-12 font-semibold text-adm-accent">Show the AKPs</summary>
          <ul className="mt-6 flex flex-col divide-y divide-adm-line">
            {c.ids.slice(0, n).map((id) => {
              const a = akpByIdAny(id)
              return (
                <li key={id}>
                  <button type="button" onClick={() => openAkp(id)} className="flex w-full min-w-0 items-baseline gap-8 py-6 text-left hover:bg-adm-hover">
                    <span className="shrink-0 font-mono text-11 text-adm-muted">{a ? shownId(a) : id}</span>
                    <span className="min-w-0 truncate text-12 text-adm-ink">{a ? shownName(a) : id}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          {n < c.ids.length && (
            <button type="button" onClick={() => setN(n + PAGE)} className="mt-6 text-12 font-semibold text-adm-accent">
              Show {fmt(Math.min(PAGE, c.ids.length - n))} more of {fmt(c.ids.length - n)}
            </button>
          )}
        </details>
      )}
    </article>
  )
}

/* ========================================================== History tab */

function HistoryTab() {
  const edits = useEditsVersion()
  const naming = useMemo(() => namingSummary(), [])
  const events = useMemo(() => catalogueHistory({ idsChanged: naming.idsChanged, namesFixed: naming.namesFixed }, edits), [naming, edits])
  const live = events.filter((e) => e.state === 'live')
  const sum = live.filter((e) => e.added !== 0)
  const [a, setA] = useState<VersionId>('nov28')
  const [b, setB] = useState<VersionId>('dec04')
  const diff = catalogueDiff(a, b)
  return (
    <div className="flex min-w-0 flex-col gap-16" data-explorer-history>
      <Section icon={History} title={`How the catalogue reached ${fmt(live[live.length - 1].total)} AKPs`} lead={`Each step with its date and what it changed. ${sum.map((e) => fmt(e.added)).join(' + ')} = ${fmt(live[live.length - 1].total)}.`}>
        <ol className="flex flex-col" data-history-events>
          {events.map((e, i) => (
            <li key={`${e.date}-${i}`} className="relative flex min-w-0 gap-12 pb-16 last:pb-0">
              <span className="relative flex w-12 shrink-0 justify-center" aria-hidden="true">
                <span className={`mt-4 size-10 rounded-full ${e.state === 'prepared' ? 'border-2 border-dashed border-adm-muted bg-adm-surface' : e.added > 0 ? 'bg-adm-s1' : 'bg-adm-ink-2'}`} />
                {i < events.length - 1 && <span className="absolute top-16 bottom-0 w-px bg-adm-line" />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex flex-wrap items-center gap-6 text-11 text-adm-muted">
                  {fmtDate(e.date)}
                  {e.state === 'prepared' && <span className="rounded-full border border-dashed border-adm-muted px-6 py-0 font-semibold text-adm-ink-2">Prepared · not live</span>}
                </span>
                <span className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-2">
                  <span className="text-13 font-semibold text-adm-ink">{e.title}</span>
                  <span className="text-12 tabular-nums text-adm-ink-2">
                    {e.added > 0 ? <span className="font-semibold text-adm-good-ink">+{fmt(e.added)}</span> : e.added < 0 ? <span className="font-semibold text-adm-critical-ink">{fmt(e.added)}</span> : 'no AKPs added'} · {fmt(e.total)} total
                  </span>
                </span>
                <p className="text-12 text-adm-ink-2">{e.what}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section icon={GitCompare} title={`Compare two versions: ${fmt(diff.totalA)} → ${fmt(diff.totalB)}`} lead="AKPs by function and by layer in each version, and the difference. Superseded drafts are counted in both, as in the catalogue.">
        <div className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2 lg:max-w-[560px]">
          <VersionSelect label="From" value={a} onChange={setA} />
          <VersionSelect label="To" value={b} onChange={setB} />
        </div>
        <p className="text-12 text-adm-ink-2" data-diff-summary>
          {fmt(diff.added)} AKPs added, {fmt(diff.removed)} removed; {fmt(diff.totalB - diff.totalA)} net.
        </p>
        <div className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-2">
          <DiffTable title="By function" rows={diff.byFunction} totalA={diff.totalA} totalB={diff.totalB} />
          <DiffTable title="By layer" rows={diff.byLayer} totalA={diff.totalA} totalB={diff.totalB} dots />
        </div>
      </Section>

      <IdLookup />
    </div>
  )
}

function VersionSelect({ label, value, onChange }: { label: string; value: VersionId; onChange: (v: VersionId) => void }) {
  return (
    <label className="flex min-w-0 flex-col gap-4 text-11 font-medium text-adm-muted">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as VersionId)} className={inputClass}>
        {VERSIONS.map((v) => (
          <option key={v.id} value={v.id}>
            {v.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function DiffTable({ title, rows, totalA, totalB, dots }: { title: string; rows: { key: string; a: number; b: number }[]; totalA: number; totalB: number; dots?: boolean }) {
  const delta = (d: number) => (d > 0 ? <span className="font-semibold text-adm-good-ink">+{fmt(d)}</span> : d < 0 ? <span className="font-semibold text-adm-critical-ink">{fmt(d)}</span> : <span className="text-adm-muted">0</span>)
  return (
    <table className="w-full border-collapse text-12" data-diff-table={title}>
      <caption className="pb-6 text-left text-12 font-semibold text-adm-ink">{title}</caption>
      <thead>
        <tr className="text-left text-11 text-adm-muted">
          <th className="py-4 pr-8 font-medium" />
          <th className="px-6 py-4 text-right font-medium">From</th>
          <th className="px-6 py-4 text-right font-medium">To</th>
          <th className="py-4 pl-6 text-right font-medium">Change</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-t border-adm-line">
            <th className="py-6 pr-8 text-left font-medium text-adm-ink">
              <span className="inline-flex items-center gap-6">
                {dots && <Dot cls={LAYER_BG[r.key as UniversalLayer] ?? 'bg-adm-muted'} />}
                {r.key}
              </span>
            </th>
            <td className="px-6 py-6 text-right tabular-nums text-adm-ink-2">{fmt(r.a)}</td>
            <td className="px-6 py-6 text-right tabular-nums text-adm-ink">{fmt(r.b)}</td>
            <td className="py-6 pl-6 text-right tabular-nums">{delta(r.b - r.a)}</td>
          </tr>
        ))}
        <tr className="border-t border-adm-line font-semibold">
          <th className="py-6 pr-8 text-left text-adm-ink">All</th>
          <td className="px-6 py-6 text-right tabular-nums text-adm-ink-2">{fmt(totalA)}</td>
          <td className="px-6 py-6 text-right tabular-nums text-adm-ink">{fmt(totalB)}</td>
          <td className="py-6 pl-6 text-right tabular-nums">{delta(totalB - totalA)}</td>
        </tr>
      </tbody>
    </table>
  )
}

/** Per AKP: its old id, its universal id today and the prepared v2 id and name. */
function IdLookup() {
  const [q, setQ] = useState('')
  const openAkp = useOpenAkp()
  const rows = useMemo(() => new Map(namingV2().map((r) => [r.id, r])), [])
  const found = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    return akps()
      .filter((a) => a.name.toLowerCase().includes(s) || a.id.toLowerCase().includes(s) || (a.uId ?? '').toLowerCase().includes(s))
      .slice(0, 8)
  }, [q])
  return (
    <Section icon={Search} title="One AKP’s ids, old to new" lead="Find an AKP by name or id: its first id, its universal id today, and the id and name the prepared naming update would give it.">
      <label className="flex min-w-0 flex-col gap-4 text-11 font-medium text-adm-muted lg:max-w-[420px]">
        Name or id
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. sleep, WL-MET-012" className={inputClass} data-id-search />
      </label>
      {q.trim().length >= 2 && found.length === 0 && <p className="text-12 text-adm-ink-2">No AKP matches “{q.trim()}”.</p>}
      {found.length > 0 && (
        <ul className="flex flex-col gap-8" data-id-results>
          {found.map((a) => {
            const v2 = rows.get(a.id)
            return (
              <li key={a.id} className="flex min-w-0 flex-col gap-6 rounded-8 border border-adm-line bg-adm-bg p-10">
                <button type="button" onClick={() => openAkp(a.id)} className="min-w-0 truncate text-left text-13 font-semibold text-adm-ink hover:underline">
                  {shownName(a)}
                </button>
                <ol className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-4 text-12">
                  <li className="flex flex-col">
                    <span className="text-11 text-adm-muted">First id</span>
                    <span className="font-mono text-adm-ink-2">{a.legacyId ?? a.id}</span>
                  </li>
                  <li aria-hidden="true" className="text-adm-muted">→</li>
                  <li className="flex flex-col">
                    <span className="text-11 text-adm-muted">Universal id · live</span>
                    <span className="font-mono font-semibold text-adm-ink">{a.uId ?? a.id}</span>
                  </li>
                  <li aria-hidden="true" className="text-adm-muted">→</li>
                  <li className="flex min-w-0 flex-col">
                    <span className="text-11 text-adm-muted">{AKP3_ON ? 'AKP 3.0 · adopted' : 'v2 · prepared · not live'}</span>
                    {v2 ? (
                      <span className="min-w-0 text-adm-ink-2">
                        <span className="font-mono">{v2.v2Id}</span>
                        {v2.nameFixed && <span> · “{v2.v2Name}”</span>}
                        {!v2.idChanged && !v2.nameFixed && <span> · unchanged</span>}
                      </span>
                    ) : (
                      <span className="text-adm-muted">Added in the admin after the update was prepared</span>
                    )}
                  </li>
                </ol>
              </li>
            )
          })}
        </ul>
      )}
    </Section>
  )
}
