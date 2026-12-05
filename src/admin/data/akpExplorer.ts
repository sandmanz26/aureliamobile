/**
 * Admin → AI brain → AKP Explorer (U218, J305; A37): the admin version of the
 * business owner's prototype "AKP Graph Explorer". Three views over the one
 * catalogue, all computed here from akps.ts, never typed in:
 *
 * - Graph explorer: filters by media, universal layer, function, source,
 *   usage (how many StateFlips an AKP serves) and connection type, with the
 *   prototype's stat tiles and saved snapshots of a filter set.
 * - Health monitor: per-AKP checks (orphans, unused, naming, duplicates,
 *   missing fields, review state) and Foundation 1,000 coverage.
 * - Version history: how the catalogue reached its size, per-AKP ids
 *   (legacy → universal → the prepared v2), and a diff between versions.
 *
 * Reads only. Nothing here changes an AKP, an id or a name.
 */
import { z } from 'zod'
import { readJson, writeJson } from '../../lib/storage'
import { FOUNDATION_FUNCTION_MIN, akps, baseAkps, coreAkps, getAkpEdits, norm, type Akp, type LinkType } from './akps'
import { AKP_LINK_TYPES, type AkpEdit, type AkpView } from './akpEdits'
import { isImported } from './akpImport'
import { MEDIA, UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, nameOk, type Media, type UniversalFunction, type UniversalLayer } from './akpUniversal'
import { sleepChapterPlan } from './sleepChapterPlan'

/* =============================================================== Nodes */

/** The five media an AKP can make, plus the two kinds that make none but feed a chapter (identity, analysis), plus none. */
export type ExplorerMedia = Media | 'identity' | 'analysis' | 'none'
export const EXPLORER_MEDIA: ExplorerMedia[] = [...MEDIA, 'identity', 'analysis', 'none']
export const EXPLORER_MEDIA_LABEL: Record<ExplorerMedia, string> = {
  script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video', identity: 'Identity', analysis: 'Analysis', none: 'No media',
}
export type SourceKind = 'sheet' | 'drafted'
export const SOURCE_LABEL: Record<SourceKind, string> = { sheet: 'From his sheets', drafted: 'Drafted by us' }

export interface ExplorerNode {
  id: string
  uId: string
  name: string
  fn: UniversalFunction
  layer: UniversalLayer
  dimension: string
  media: ExplorerMedia
  source: SourceKind
  /** StateFlips this AKP serves (its `flips`). The usage frequency. */
  flips: number
  /** Sleep chapters (of the planned 42) that use it. */
  chapters: number
  /** Live links in and out. */
  degree: number
  status: string
  foundation: boolean
}

export interface ExplorerLink {
  from: string
  to: string
  type: LinkType
}

export function mediaOf(a: Pick<Akp, 'media' | 'family'>): ExplorerMedia {
  if (a.media) return a.media
  if (a.family === 'identity') return 'identity'
  if (a.family === 'analysis') return 'analysis'
  return 'none'
}

/** How many planned sleep chapters use each AKP. */
export function chapterUse(): Map<string, number> {
  const m = new Map<string, number>()
  for (const c of sleepChapterPlan()) for (const id of new Set(c.drivers.map((d) => d.id))) m.set(id, (m.get(id) ?? 0) + 1)
  return m
}

let GRAPH: { list: readonly Akp[]; nodes: ExplorerNode[]; links: ExplorerLink[] } | undefined

/** Every live AKP as a node and every live link (both ends in the catalogue) as an edge. */
export function explorerGraph(list: readonly Akp[] = akps()): { nodes: ExplorerNode[]; links: ExplorerLink[] } {
  if (GRAPH?.list === list) return GRAPH
  const ids = new Set(list.map((a) => a.id))
  const links: ExplorerLink[] = []
  for (const a of list) for (const l of a.links) if (ids.has(l.to) && l.to !== a.id) links.push({ from: a.id, to: l.to, type: l.type })
  const deg = new Map<string, number>()
  for (const l of links) {
    deg.set(l.from, (deg.get(l.from) ?? 0) + 1)
    deg.set(l.to, (deg.get(l.to) ?? 0) + 1)
  }
  const ch = chapterUse()
  const nodes = list.map((a) => ({
    id: a.id,
    uId: a.uId ?? a.id,
    name: a.name,
    fn: a.uFunction ?? 'Wellness',
    layer: a.uLayer ?? 'Technique',
    dimension: a.uDimension ?? '',
    media: mediaOf(a),
    source: (a.fromFile ? 'sheet' : 'drafted') as SourceKind,
    flips: a.flips.length,
    chapters: ch.get(a.id) ?? 0,
    degree: deg.get(a.id) ?? 0,
    status: a.status,
    foundation: !!a.foundation,
  }))
  GRAPH = { list, nodes, links }
  return GRAPH
}

/* ============================================================= Filters */

/** Usage bands: how many StateFlips an AKP serves. */
export const USAGE_BANDS: { id: string; label: string; min: number; max: number }[] = [
  { id: '0', label: 'None', min: 0, max: 0 },
  { id: '1', label: '1', min: 1, max: 1 },
  { id: '2-4', label: '2–4', min: 2, max: 4 },
  { id: '5-19', label: '5–19', min: 5, max: 19 },
  { id: '20+', label: '20 or more', min: 20, max: Infinity },
]

export const explorerFilterSchema = z.object({
  media: z.array(z.enum(EXPLORER_MEDIA as [ExplorerMedia, ...ExplorerMedia[]])).max(8).catch([]),
  layers: z.array(z.enum(UNIVERSAL_LAYERS as [UniversalLayer, ...UniversalLayer[]])).max(7).catch([]),
  functions: z.array(z.enum(UNIVERSAL_FUNCTIONS as [UniversalFunction, ...UniversalFunction[]])).max(5).catch([]),
  source: z.enum(['all', 'sheet', 'drafted']).catch('all'),
  usage: z.array(z.string().max(8)).max(5).catch([]),
  linkTypes: z.array(z.enum(AKP_LINK_TYPES)).max(8).catch([]),
})
export type ExplorerFilter = z.infer<typeof explorerFilterSchema>
export const EMPTY_FILTER: ExplorerFilter = { media: [], layers: [], functions: [], source: 'all', usage: [], linkTypes: [] }

/** An empty list lets everything through, as in every other admin filter. */
export function nodePasses(n: ExplorerNode, f: ExplorerFilter): boolean {
  if (f.media.length && !f.media.includes(n.media)) return false
  if (f.layers.length && !f.layers.includes(n.layer)) return false
  if (f.functions.length && !f.functions.includes(n.fn)) return false
  if (f.source !== 'all' && n.source !== f.source) return false
  if (f.usage.length && !USAGE_BANDS.some((b) => f.usage.includes(b.id) && n.flips >= b.min && n.flips <= b.max)) return false
  return true
}

/** A media AKP (script, voice, music, image, video) serving at most this many StateFlips and in no planned chapter counts as underused. */
export const UNDERUSED_MAX = 1

export const isCross = (a: ExplorerMedia, b: ExplorerMedia) => (MEDIA as string[]).includes(a) && (MEDIA as string[]).includes(b) && a !== b
export const isUnderused = (n: ExplorerNode) => (MEDIA as string[]).includes(n.media) && n.flips <= UNDERUSED_MAX && n.chapters === 0

export interface FilterResult {
  nodes: ExplorerNode[]
  links: ExplorerLink[]
  crossLinks: number
  underused: number
}

/** The AKPs that pass a filter and the links among them (only the chosen connection types, when any are chosen). */
export function applyFilter(f: ExplorerFilter, list: readonly Akp[] = akps()): FilterResult {
  const g = explorerGraph(list)
  const nodes = g.nodes.filter((n) => nodePasses(n, f))
  const by = new Map(nodes.map((n) => [n.id, n]))
  const links = g.links.filter((l) => by.has(l.from) && by.has(l.to) && (!f.linkTypes.length || f.linkTypes.includes(l.type)))
  return {
    nodes,
    links,
    crossLinks: links.filter((l) => isCross(by.get(l.from)!.media, by.get(l.to)!.media)).length,
    underused: nodes.filter(isUnderused).length,
  }
}

/** How many AKPs each filter value would leave, with the other filters held (the counts beside each chip). */
export function facetCounts(f: ExplorerFilter, list: readonly Akp[] = akps()) {
  const g = explorerGraph(list)
  const count = <K extends keyof ExplorerFilter>(key: K, value: ExplorerFilter[K]) => g.nodes.filter((n) => nodePasses(n, { ...f, [key]: value })).length
  return {
    media: Object.fromEntries(EXPLORER_MEDIA.map((m) => [m, count('media', [m])])) as Record<ExplorerMedia, number>,
    layers: Object.fromEntries(UNIVERSAL_LAYERS.map((l) => [l, count('layers', [l])])) as Record<UniversalLayer, number>,
    functions: Object.fromEntries(UNIVERSAL_FUNCTIONS.map((x) => [x, count('functions', [x])])) as Record<UniversalFunction, number>,
    source: { all: count('source', 'all'), sheet: count('source', 'sheet'), drafted: count('source', 'drafted') },
    usage: Object.fromEntries(USAGE_BANDS.map((b) => [b.id, count('usage', [b.id])])) as Record<string, number>,
  }
}

/** The graph draws at most this many AKPs: the most linked inside the filter. */
export const GRAPH_MAX = 60

/** A drawn AKP pulls in at most this many neighbours, so one hub (a StateFlip, Wellness Outcomes) cannot fill the picture with its leaves. */
export const SLICE_FANOUT = 6

/**
 * The AKPs drawn, so that what is drawn hangs together and reaches more than
 * one level: start from the most linked AKP inside the filter, then keep
 * adding a neighbour of what is drawn (the one with the most links into the
 * drawing, then the most linked), each drawn AKP pulling in at most
 * SLICE_FANOUT; when nothing more can be added, start again from the next
 * most linked. Ties go by universal id, so the same filter always draws the
 * same graph.
 */
export function graphSlice(r: FilterResult, max = GRAPH_MAX): { nodes: ExplorerNode[]; links: ExplorerLink[] } {
  const deg = new Map<string, number>()
  const adj = new Map<string, string[]>()
  for (const l of r.links) {
    deg.set(l.from, (deg.get(l.from) ?? 0) + 1)
    deg.set(l.to, (deg.get(l.to) ?? 0) + 1)
    adj.set(l.from, [...(adj.get(l.from) ?? []), l.to])
    adj.set(l.to, [...(adj.get(l.to) ?? []), l.from])
  }
  const rank = (a: ExplorerNode, b: ExplorerNode) => (deg.get(b.id) ?? 0) - (deg.get(a.id) ?? 0) || b.degree - a.degree || a.uId.localeCompare(b.uId)
  const order = [...r.nodes].sort(rank)
  const by = new Map(r.nodes.map((n) => [n.id, n]))
  const picked = new Set<string>()
  const pulled = new Map<string, number>()
  const out: ExplorerNode[] = []
  const take = (n: ExplorerNode, from?: string) => {
    picked.add(n.id)
    out.push(n)
    if (from) pulled.set(from, (pulled.get(from) ?? 0) + 1)
  }
  const into = (id: string) => (adj.get(id) ?? []).filter((m) => picked.has(m)).length
  let next = 0
  const want = Math.min(max, order.length)
  while (out.length < want) {
    let best: { n: ExplorerNode; from: string; into: number } | undefined
    for (const p of out) {
      if ((pulled.get(p.id) ?? 0) >= SLICE_FANOUT) continue
      for (const m of adj.get(p.id) ?? []) {
        if (picked.has(m)) continue
        const n = by.get(m)!
        const k = into(m)
        if (!best || k > best.into || (k === best.into && rank(n, best.n) < 0)) best = { n, from: p.id, into: k }
      }
    }
    if (best) {
      take(best.n, best.from)
      continue
    }
    while (picked.has(order[next].id)) next++
    take(order[next])
  }
  return { nodes: out, links: r.links.filter((l) => picked.has(l.from) && picked.has(l.to)) }
}

/* =========================================================== Snapshots */

export const SNAPSHOTS_KEY = 'aurelia.admin.akpExplorer.snapshots'
export const SNAPSHOTS_MAX = 20
export const snapshotSchema = z.object({ id: z.string().max(40), name: z.string().max(80), at: z.string().max(40), filter: explorerFilterSchema })
export type Snapshot = z.infer<typeof snapshotSchema>
const snapshotsSchema = z.array(snapshotSchema).max(SNAPSHOTS_MAX)

export const readSnapshots = (): Snapshot[] => readJson(SNAPSHOTS_KEY, snapshotsSchema, [])
export const writeSnapshots = (list: Snapshot[]) => writeJson(SNAPSHOTS_KEY, list.slice(0, SNAPSHOTS_MAX))

/** A plain name for a filter set, e.g. "Script, Music · Method · drafted". */
export function filterName(f: ExplorerFilter): string {
  const parts = [
    f.media.map((m) => EXPLORER_MEDIA_LABEL[m]).join(', '),
    f.layers.join(', '),
    f.functions.join(', '),
    f.source === 'all' ? '' : SOURCE_LABEL[f.source].toLowerCase(),
    f.usage.length ? `StateFlips served: ${f.usage.map((u) => USAGE_BANDS.find((b) => b.id === u)?.label ?? u).join(', ')}` : '',
    f.linkTypes.join(', '),
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : 'Whole catalogue'
}

export function newSnapshot(f: ExplorerFilter, now = new Date()): Snapshot {
  return { id: `s${now.getTime().toString(36)}`, name: filterName(f), at: now.toISOString(), filter: f }
}

/* ============================================================== Health */

export type HealthLevel = 'good' | 'warning' | 'critical'
export interface HealthCheck {
  id: 'orphan' | 'unused' | 'naming' | 'duplicate' | 'description' | 'evidence' | 'source' | 'review'
  title: string
  /** What the check reads, in one line. */
  rule: string
  /** AKPs the check looks at. */
  scope: number
  /** AKPs failing it (for review: not yet reviewed). */
  count: number
  level: HealthLevel
  /** The failing AKPs, catalogue order. */
  ids: string[]
  /** Failing AKPs per function; sums to `count`. */
  byFunction: Record<UniversalFunction, number>
}

/** Good at 0; a warning up to 5% of the AKPs checked; critical above. */
export const WARN_SHARE = 0.05
export const levelOf = (count: number, scope: number): HealthLevel => (count === 0 ? 'good' : count / Math.max(1, scope) <= WARN_SHARE ? 'warning' : 'critical')

const blank = (s?: string) => !s || !s.trim()
const hasMedia = (a: Akp) => !!a.media
const reviewed = (a: Akp) => a.status === 'reviewed' || a.status === 'approved'

/** Duplicate names inside one dimension (same function and branch, ignoring case and spacing): every AKP of a clash. Superseded drafts are left out: his row replaced them on purpose. */
export function duplicateGroups(list: readonly Akp[] = akps()): Akp[][] {
  const m = new Map<string, Akp[]>()
  for (const a of list) {
    if (a.status === 'superseded draft') continue
    const k = `${a.uFunction}|${a.uDimension}|${norm(a.name)}`
    m.set(k, [...(m.get(k) ?? []), a])
  }
  return [...m.values()].filter((g) => g.length > 1)
}

let HEALTH: { list: readonly Akp[]; checks: HealthCheck[] } | undefined

export function healthChecks(list: readonly Akp[] = akps()): HealthCheck[] {
  if (HEALTH?.list === list) return HEALTH.checks
  const g = explorerGraph(list)
  const node = new Map(g.nodes.map((n) => [n.id, n]))
  const dup = new Set(duplicateGroups(list).flat().map((a) => a.id))
  const live = list.filter((a) => a.status !== 'superseded draft')
  const make = (id: HealthCheck['id'], title: string, rule: string, scope: readonly Akp[], fails: (a: Akp) => boolean, level?: (n: number, s: number) => HealthLevel): HealthCheck => {
    const bad = scope.filter(fails)
    const byFunction = Object.fromEntries(UNIVERSAL_FUNCTIONS.map((f) => [f, bad.filter((a) => a.uFunction === f).length])) as Record<UniversalFunction, number>
    return { id, title, rule, scope: scope.length, count: bad.length, level: (level ?? levelOf)(bad.length, scope.length), ids: bad.map((a) => a.id), byFunction }
  }
  const media = list.filter(hasMedia)
  const checks: HealthCheck[] = [
    make('orphan', 'Orphan AKPs', 'No link in or out to another AKP in the catalogue.', list, (a) => (node.get(a.id)?.degree ?? 0) === 0),
    make('unused', 'Media AKPs no StateFlip or chapter uses', 'An AKP that makes script, voice, music, image or video, serving no StateFlip and in no planned sleep chapter.', media, (a) => a.flips.length === 0 && (node.get(a.id)?.chapters ?? 0) === 0),
    make('naming', 'Names over four words', 'The naming rule: plain English, four words or fewer.', list, (a) => !nameOk(a.name)),
    make('duplicate', 'Duplicate names in a dimension', 'The same name twice inside one function and dimension, ignoring case; superseded drafts left out.', live, (a) => dup.has(a.id)),
    make('description', 'No description', 'The description field is empty.', list, (a) => blank(a.description)),
    make('evidence', 'No evidence or measure', 'No signal: neither the science named in the sheet nor how its effect would be read.', list, (a) => blank(a.signal)),
    make('source', 'No source', 'The source field (which sheet, or drafted by us) is empty.', list, (a) => blank(a.source)),
    // Nobody has reviewed an AKP yet: critical until the first review, whatever the share.
    make('review', 'Not yet reviewed', 'Status is draft (superseded drafts left out); reviewed or approved passes.', live, (a) => !reviewed(a), (n, s) => (n === 0 ? 'good' : n === s ? 'critical' : levelOf(n, s))),
  ]
  HEALTH = { list, checks }
  return checks
}

export function healthScore(checks: HealthCheck[] = healthChecks()): Record<HealthLevel, number> {
  const out: Record<HealthLevel, number> = { good: 0, warning: 0, critical: 0 }
  for (const c of checks) out[c.level] += 1
  return out
}

/** Per AKP: which checks it fails (for the drill-down and the per-AKP line). */
export function healthOf(id: string, checks: HealthCheck[] = healthChecks()): HealthCheck['id'][] {
  return checks.filter((c) => c.ids.includes(id)).map((c) => c.id)
}

/** Status counts; every AKP is in exactly one. */
export function statusCounts(list: readonly Akp[] = akps()): { draft: number; reviewed: number; approved: number; superseded: number } {
  const out = { draft: 0, reviewed: 0, approved: 0, superseded: 0 }
  for (const a of list) {
    if (a.status === 'superseded draft') out.superseded += 1
    else if (a.status === 'reviewed') out.reviewed += 1
    else if (a.status === 'approved') out.approved += 1
    else out.draft += 1
  }
  return out
}

export interface FoundationCoverage {
  total: number
  reviewed: number
  byFunction: { fn: UniversalFunction; count: number; all: number; ok: boolean }[]
  byLayer: { layer: UniversalLayer; count: number; all: number }[]
  /** function × layer, Foundation AKPs. */
  grid: Record<UniversalFunction, Record<UniversalLayer, number>>
}

export function foundationCoverage(list: readonly Akp[] = akps()): FoundationCoverage {
  const f = list.filter((a) => a.foundation)
  const grid = Object.fromEntries(UNIVERSAL_FUNCTIONS.map((fn) => [fn, Object.fromEntries(UNIVERSAL_LAYERS.map((l) => [l, 0]))])) as Record<UniversalFunction, Record<UniversalLayer, number>>
  for (const a of f) if (a.uFunction && a.uLayer) grid[a.uFunction][a.uLayer] += 1
  return {
    total: f.length,
    reviewed: f.filter(reviewed).length,
    byFunction: UNIVERSAL_FUNCTIONS.map((fn) => {
      const count = f.filter((a) => a.uFunction === fn).length
      return { fn, count, all: list.filter((a) => a.uFunction === fn).length, ok: count >= FOUNDATION_FUNCTION_MIN }
    }),
    byLayer: UNIVERSAL_LAYERS.map((layer) => ({ layer, count: f.filter((a) => a.uLayer === layer).length, all: list.filter((a) => a.uLayer === layer).length })),
    grid,
  }
}

/* ============================================================= History */

/** The first draft catalogue (27 Nov 2026), from the update log: it was rebuilt, not kept, so only its total is known. */
export const FIRST_DRAFT_TOTAL = 1046
export const FIRST_DRAFT_FROM_SHEETS = 637

export interface CatalogueEvent {
  date: string
  title: string
  what: string
  /** AKPs added (negative: removed); 0 for a change that adds none. */
  added: number
  /** The catalogue's total after the event. */
  total: number
  /** AKPs whose fields changed, where it applies. */
  changed?: number
  state: 'live' | 'prepared'
}

export interface ImportSplit {
  core: number
  pathAtlas: number
  brand: number
  superseded: number
  foundation: number
}

export function importSplit(): ImportSplit {
  const base = baseAkps()
  return {
    core: coreAkps().length,
    pathAtlas: base.filter((a) => a.id.startsWith('WS-PA-')).length,
    brand: base.filter((a) => a.id.startsWith('BR-WB-')).length,
    superseded: base.filter((a) => a.status === 'superseded draft').length,
    foundation: base.filter((a) => a.foundation).length,
  }
}

const day = (iso: string) => iso.slice(0, 10)

/** Admin edits grouped by day: what each day changed. */
export function editDays(edits: readonly AkpEdit[] = getAkpEdits()): { date: string; edits: number; added: number; deleted: number; links: number; updated: number; akps: number }[] {
  const m = new Map<string, AkpEdit[]>()
  for (const e of edits) m.set(day(e.at), [...(m.get(day(e.at)) ?? []), e])
  return [...m.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, es]) => ({
      date,
      edits: es.length,
      added: es.filter((e) => e.op === 'add').length,
      deleted: es.filter((e) => e.op === 'delete').length - es.filter((e) => e.op === 'restore').length,
      links: es.filter((e) => e.op === 'link-add').length - es.filter((e) => e.op === 'link-remove').length,
      updated: es.filter((e) => e.op === 'update').length,
      akps: new Set(es.map((e) => e.akp)).size,
    }))
}

export interface PreparedNaming {
  idsChanged: number
  namesFixed: number
}

/** The catalogue's history, oldest first. Totals chain: each total is the one before plus what was added. */
export function catalogueHistory(prepared?: PreparedNaming, edits: readonly AkpEdit[] = getAkpEdits()): CatalogueEvent[] {
  const s = importSplit()
  const rebuilt = s.core - FIRST_DRAFT_TOTAL
  const events: CatalogueEvent[] = [
    { date: '2026-11-27', title: 'First draft catalogue', what: `${FIRST_DRAFT_TOTAL.toLocaleString('en-US')} AKPs: ${FIRST_DRAFT_FROM_SHEETS} read from the business owner’s workbooks, the rest drafted by us. StateFlip goals, identity, script, music, image, video and product blocks.`, added: FIRST_DRAFT_TOTAL, total: FIRST_DRAFT_TOTAL, state: 'live' },
    { date: '2026-11-28', title: 'Second build: every StateFlip can assemble a chapter', what: `Rebuilt to ${s.core.toLocaleString('en-US')}: a new voice family, Business and Brand blocks drafted from his marketing types, Analysis signals, every AKP linked and every StateFlip given a script, voice, music and image block.`, added: rebuilt, total: s.core, state: 'live' },
    { date: '2026-11-28', title: 'Editing opened in the admin', what: 'Any AKP can be edited, linked, added or deleted here; every change is kept as a dated edit over the generated catalogue, so it can be undone.', added: 0, total: s.core, state: 'live' },
    { date: '2026-11-29', title: 'Foundation 1,000 marked', what: `A fixed first ${s.foundation.toLocaleString('en-US')} chosen by rule: every workbook AKP, every function kept in, a chapter kit per StateFlip, then the most linked.`, added: 0, total: s.core, changed: s.foundation, state: 'live' },
    { date: '2026-12-03', title: 'Universal naming', what: 'Every AKP given a universal id (function, layer, number, like WL-MET-012), a function, a dimension and a layer; the old id kept beside it. No name was changed.', added: 0, total: s.core, changed: s.core, state: 'live' },
    { date: '2026-12-04', title: 'PathAtlas imported', what: `${s.pathAtlas} methods, techniques, frameworks and script guides from the PathAtlas workbook, under Wellness · Script.`, added: s.pathAtlas, total: s.core + s.pathAtlas, state: 'live' },
    { date: '2026-12-04', title: 'Brand & Marketing workbook imported', what: `${s.brand} rows from his Brand & Marketing workbook, his ids kept. ${s.superseded} Brand AKPs we had drafted are now covered by his rows and marked superseded; they stay in the count, so nothing linked to them breaks.`, added: s.brand, total: s.core + s.pathAtlas + s.brand, changed: s.superseded, state: 'live' },
  ]
  let total = s.core + s.pathAtlas + s.brand
  for (const d of editDays(edits)) {
    const added = d.added - d.deleted
    total += added
    const parts = [d.added && `${d.added} added`, d.deleted && `${d.deleted} deleted`, d.updated && `${d.updated} field changes`, d.links && `${d.links} links added`].filter(Boolean)
    events.push({ date: d.date, title: 'Edits in the admin', what: `${d.edits} edits to ${d.akps} AKPs${parts.length ? `: ${parts.join(', ')}` : ''}.`, added, total, changed: d.akps, state: 'live' })
  }
  if (prepared)
    events.push({ date: '2026-12-05', title: 'Universal naming v2', what: `Prepared for your approval, not live: ${prepared.idsChanged.toLocaleString('en-US')} ids move to the 2.1 structure and ${prepared.namesFixed.toLocaleString('en-US')} names are rewritten to the naming rules.`, added: 0, total, changed: prepared.idsChanged, state: 'prepared' })
  return events.sort((a, b) => a.date.localeCompare(b.date) || Number(a.state === 'prepared') - Number(b.state === 'prepared'))
}

/* ---------------------------------------------------------------- Diff */

export type VersionId = 'nov28' | 'dec04' | 'today'
export const VERSIONS: { id: VersionId; label: string }[] = [
  { id: 'nov28', label: '28 Nov · second build' },
  { id: 'dec04', label: '4 Dec · with the imports' },
  { id: 'today', label: 'Today · with admin edits' },
]

export function versionList(v: VersionId): readonly Akp[] {
  if (v === 'nov28') return coreAkps()
  if (v === 'dec04') return baseAkps()
  return akps()
}

export interface DiffRow {
  key: string
  a: number
  b: number
}
export interface CatalogueDiff {
  totalA: number
  totalB: number
  byFunction: DiffRow[]
  byLayer: DiffRow[]
  added: number
  removed: number
}

export function catalogueDiff(a: VersionId, b: VersionId): CatalogueDiff {
  const la = versionList(a)
  const lb = versionList(b)
  const ia = new Set(la.map((x) => x.id))
  const ib = new Set(lb.map((x) => x.id))
  const rows = <K extends string>(keys: readonly K[], get: (x: Akp) => K | undefined) => keys.map((key) => ({ key, a: la.filter((x) => get(x) === key).length, b: lb.filter((x) => get(x) === key).length }))
  return {
    totalA: la.length,
    totalB: lb.length,
    byFunction: rows(UNIVERSAL_FUNCTIONS, (x) => x.uFunction),
    byLayer: rows(UNIVERSAL_LAYERS, (x) => x.uLayer),
    added: lb.filter((x) => !ia.has(x.id)).length,
    removed: la.filter((x) => !ib.has(x.id)).length,
  }
}

/* --------------------------------------------------------- Per AKP ids */

export interface AkpIds {
  legacyId: string
  uId: string
  imported: boolean
  added: boolean
}

export function idsOf(a: AkpView): AkpIds {
  return { legacyId: a.legacyId ?? a.id, uId: a.uId ?? a.id, imported: isImported(a.id), added: !!a.added }
}
