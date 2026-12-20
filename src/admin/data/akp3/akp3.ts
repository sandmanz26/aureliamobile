/**
 * AKP 3.0 (U223, J312): AKP proposal 2.1 plus every fix the red team
 * (docs/research/akp-red-team.md) justified, as a computed VIEW over the live
 * catalogue. It reads `baseAkps()` and never writes to it: every row here is a
 * new object, and akp3.test.ts proves the base data byte-identical.
 *
 * What 3.0 adds to each of the 4,058 live AKPs:
 *   - id and name: universal naming v2 (src/admin/next/naming), adopted. The
 *     2.1 id and the old sheet id are kept as fields, never lost.
 *   - tier: core / extended / dormant, by the fixed rules below. Dormant is
 *     not deleted: it stays searchable and comes back when something uses it.
 *   - evidence: evidence-backed / practice-based / draft, by what the AKP
 *     itself carries, not by whether a measurement plan was written.
 *   - review: unreviewed / reviewed / approved / retired (0 reviewed today).
 *   - Business in 16 dimensions: 2.1's two empty ones folded into Brand.
 *   - Marketing as a named group inside Brand (the MK- ids), the AKP-1 default.
 *
 * Deterministic: the same catalogue always gives the same 3.0.
 */

import { baseAkps, type Akp } from '../akps'
import { explorerGraph } from '../akpExplorer'
import { BUSINESS_18 } from '../akpProposal21'
import { UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, type Media, type UniversalFunction, type UniversalLayer } from '../akpUniversal'
import { namingV2, type NamingRow } from '../../next/naming/namingV2'
import { SIMILARITY_METHOD, similarityIndex } from '../similarity'
import { stateFlips } from '../stateFlips'

export const AKP3_PATH = '/admin/akp-3'

/* ------------------------------------------------------------ Tiers */

export type Tier = 'core' | 'extended' | 'dormant'
export const TIERS: Tier[] = ['core', 'extended', 'dormant']
export const TIER_LABEL: Record<Tier, string> = { core: 'Core', extended: 'Extended', dormant: 'Dormant' }
export const TIER_PLAIN: Record<Tier, string> = {
  core: 'What the planner and the chapter builder actually use or stand on. Reviewed first.',
  extended: 'Kept and searchable, offered when the core has nothing for a slot.',
  dormant: 'Kept, not offered: nothing uses it yet. Comes back the day something links to it.',
}

export type TierReason = 'chapter' | 'route' | 'workbook' | 'chapter-kit' | 'function-floor' | 'extended' | 'mapped' | 'superseded' | 'orphan' | 'retired-orphan' | 'unused-media'
export const TIER_REASON_TEXT: Record<TierReason, string> = {
  chapter: 'Used in a planned chapter',
  route: 'A StateFlip, its steps or its check-in marker',
  workbook: 'From his workbooks and wired in',
  'chapter-kit': 'Completes a StateFlip’s chapter kit',
  'function-floor': 'Keeps the function in the core',
  extended: 'Live, not core',
  mapped: 'Was an orphan; mapped by meaning',
  superseded: 'Replaced by his workbook row',
  orphan: 'No link in or out',
  'retired-orphan': 'Was an orphan; no close match, retired',
  'unused-media': 'Media AKP nothing uses',
}
export const CORE_REASONS: TierReason[] = ['chapter', 'route', 'workbook', 'chapter-kit', 'function-floor']
/** The media a chapter needs one of each (akps.ts CHAPTER_FAMILIES): the core must let every StateFlip fill them. */
export const KIT_MEDIA: Media[] = ['script', 'voice', 'music', 'image']
export const DORMANT_REASONS: TierReason[] = ['superseded', 'orphan', 'retired-orphan', 'unused-media']

/* ---------------------------------------------------- Orphan mapping */

/**
 * U240: an orphan (no link in or out) is mapped by meaning to the StateFlip or
 * sub-branch of its own function whose text is closest to its name, category
 * and description (similarity.ts), when the score reaches this threshold. Those
 * become extended with reason "mapped"; the rest are retired (dormant). Every
 * mapping keeps its score and method, labelled `mappedBy: 'similarity'`, and is
 * reversible: set ORPHAN_MAPPING to false and the 383 orphans come back as they were.
 */
export const ORPHAN_MAPPING = true
export const ORPHAN_THRESHOLD = 0.2

export interface OrphanMapping {
  kind: 'stateflip' | 'sub-branch'
  /** StateFlip id, or "<function> · <sub-branch>". */
  to: string
  label: string
  score: number
  method: string
  mappedBy: 'similarity'
}

/** Every function keeps at least this many core AKPs (the Foundation's floor, kept). */
export const CORE_FUNCTION_MIN = 20

/* ---------------------------------------------------------- Evidence */

export type Evidence = 'evidence-backed' | 'practice-based' | 'draft'
export const EVIDENCE: Evidence[] = ['evidence-backed', 'practice-based', 'draft']
export const EVIDENCE_LABEL: Record<Evidence, string> = { 'evidence-backed': 'Evidence-backed', 'practice-based': 'Practice-based', draft: 'Draft' }
export const EVIDENCE_PLAIN: Record<Evidence, string> = {
  'evidence-backed': 'Names a published source (author and year, DOI or PubMed id) on the AKP itself.',
  'practice-based': 'From the business owner’s workbooks: practitioner material, not a cited study.',
  draft: 'Drafted by us from his briefs. A measurement plan is not evidence.',
}
/** A citation on the AKP: "et al.", a DOI, a PubMed id, or "(Author, 2019)". Brand examples like "Apple 1984 ad" do not count. */
const CITATION = /\bet al\.?|\bdoi:|\bPMID\b|\([A-Z][A-Za-z-]+,? (19|20)\d{2}\)/

/* ------------------------------------------------------------ Review */

export type Review = 'unreviewed' | 'reviewed' | 'approved' | 'retired'
export const REVIEWS: Review[] = ['unreviewed', 'reviewed', 'approved', 'retired']
export const REVIEW_LABEL: Record<Review, string> = { unreviewed: 'Unreviewed', reviewed: 'Reviewed', approved: 'Approved', retired: 'Retired' }
/** The workflow, in order. A claim check (no cure or treatment promise, safety note where a technique needs one) is part of "reviewed". */
export const REVIEW_STEPS: { id: Review; what: string }[] = [
  { id: 'unreviewed', what: 'As generated or imported.' },
  { id: 'reviewed', what: 'A person read it: name, definition, source, claim check.' },
  { id: 'approved', what: 'The business owner or a wellness lead signed it off for use with people.' },
  { id: 'retired', what: 'Replaced by a better row; kept for history.' },
]

/* ---------------------------------------------------------- Business */

/** The two 2.1 Business dimensions with no Business AKP, folded into Brand where their rows already live. */
export const BUSINESS_FOLDED: { id: string; name: string; into: string; rows: number }[] = [
  { id: 'BD05', name: 'Buyer states', into: 'Brand · Goals (Buyer StateFlips)', rows: 30 },
  { id: 'BD18', name: 'Business story & voice', into: 'Brand · Script (Narrative frameworks)', rows: 10 },
]
export const BUSINESS_16 = BUSINESS_18.filter((d) => !BUSINESS_FOLDED.some((f) => f.id === d.id))

/* ----------------------------------------------------------- Phases */

/** VOC-1: a chapter's stage is a Phase; "layer" is only the AKP depth (Outcome → Skill). */
export const PHASE_WORD = 'Phase'

/* -------------------------------------------------------------- Row */

export interface Akp3 {
  /** 3.0 id (naming v2), e.g. WL-MET-PAM-012. */
  id: string
  /** 3.0 name: passes every naming rule. */
  name: string
  /** The sheet id (WS-…, PR-…): the key every other page uses. */
  legacyId: string
  /** The 2.1 universal id. */
  legacyUId: string
  /** The 2.1 name, when 3.0 changed it. */
  legacyName?: string
  fn: UniversalFunction
  /** Marketing is a group inside Brand (MK- ids). */
  group?: 'Marketing'
  dimension: string
  /** The level 2.1 added: Business dimension code or Wellness sub-branch. */
  sub?: string
  layer: UniversalLayer
  media?: Media
  tier: Tier
  why: TierReason
  evidence: Evidence
  review: Review
  idChanged: boolean
  nameFixed: boolean
  /** StateFlips served and planned chapters it is in (read-only copies). */
  flips: number
  chapters: number
  /** U240: a former orphan's closest StateFlip or sub-branch by meaning. Set on mapped rows only. */
  mapping?: OrphanMapping
}

function evidenceOf(a: Akp): Evidence {
  if (CITATION.test(`${a.description} ${a.causalRole} ${a.signal ?? ''} ${a.source}`)) return 'evidence-backed'
  return a.fromFile ? 'practice-based' : 'draft'
}

function reviewOf(a: Akp): Review {
  if (a.status === 'superseded draft') return 'retired'
  if (a.status === 'reviewed') return 'reviewed'
  if (a.status === 'approved') return 'approved'
  return 'unreviewed'
}

let CACHE: { list: readonly Akp[]; rows: Akp3[] } | undefined

/** The whole 3.0 layer, one row per live AKP, catalogue order. Pass a list for tests; default the live one, cached. */
export function akp3(list: readonly Akp[] = baseAkps()): Akp3[] {
  if (CACHE?.list === list) return CACHE.rows
  const naming: NamingRow[] = namingV2(list)
  const g = explorerGraph(list)
  const node = new Map(g.nodes.map((n) => [n.id, n]))

  const rows: Akp3[] = list.map((a, i) => {
    const n = naming[i]
    const x = node.get(a.id)!
    const fn = a.uFunction!
    let why: TierReason
    if (a.status === 'superseded draft') why = 'superseded'
    else if (x.degree === 0) why = 'orphan'
    else if (a.media && a.flips.length === 0 && x.chapters === 0) why = 'unused-media'
    else if (x.chapters > 0) why = 'chapter'
    else if (a.family === 'goal' || a.id.startsWith('AN-CK-')) why = 'route'
    else if (a.fromFile && (a.flips.length > 0 || x.degree > 0)) why = 'workbook'
    else why = 'extended'
    const tier: Tier = CORE_REASONS.includes(why) ? 'core' : DORMANT_REASONS.includes(why) ? 'dormant' : 'extended'
    return {
      id: n.v2Id,
      name: n.v2Name,
      legacyId: a.id,
      legacyUId: a.uId!,
      ...(n.nameFixed ? { legacyName: a.name } : {}),
      fn,
      ...(fn === 'Brand' && a.uId!.startsWith('MK-') ? { group: 'Marketing' as const } : {}),
      dimension: n.v2Dimension,
      ...(n.v2Level ? { sub: n.v2Level } : {}),
      layer: a.uLayer!,
      ...(a.media ? { media: a.media } : {}),
      tier,
      why,
      evidence: evidenceOf(a),
      review: reviewOf(a),
      idChanged: n.v2Id !== a.uId,
      nameFixed: n.nameFixed,
      flips: a.flips.length,
      chapters: x.chapters,
    }
  })

  if (ORPHAN_MAPPING) mapOrphans(list, rows)

  // Chapter kit: for each media a chapter needs, while some StateFlip has no core AKP of that media,
  // promote the extended AKP of that media serving most such StateFlips (ties: links, id).
  const flipsOf = new Map(list.map((a) => [a.id, a.flips]))
  const rank = (p: Akp3, q: Akp3) => (node.get(q.legacyId)!.degree - node.get(p.legacyId)!.degree) || q.flips - p.flips || p.legacyId.localeCompare(q.legacyId)
  const allFlips = [...new Set(list.filter((a) => a.family === 'goal' && a.layer === 'StateFlip').flatMap((a) => a.flips))]
  for (const m of KIT_MEDIA) {
    const open = new Set(allFlips.filter((f) => !rows.some((r) => r.tier === 'core' && r.media === m && flipsOf.get(r.legacyId)!.includes(f))))
    const pool = rows.filter((r) => r.tier === 'extended' && r.media === m)
    while (open.size) {
      const gain = (r: Akp3) => flipsOf.get(r.legacyId)!.filter((f) => open.has(f)).length
      const pick = pool.filter((r) => r.tier === 'extended' && gain(r) > 0).sort((p, q) => gain(q) - gain(p) || rank(p, q))[0]
      if (!pick) break
      for (const f of flipsOf.get(pick.legacyId)!) open.delete(f)
      pick.tier = 'core'
      pick.why = 'chapter-kit'
    }
  }

  // Function floor: a function with fewer than CORE_FUNCTION_MIN core AKPs takes its most-linked extended ones.
  for (const fn of UNIVERSAL_FUNCTIONS) {
    const have = rows.filter((r) => r.fn === fn && r.tier === 'core').length
    if (have >= CORE_FUNCTION_MIN) continue
    rows
      .filter((r) => r.fn === fn && r.tier === 'extended')
      .sort(rank)
      .slice(0, CORE_FUNCTION_MIN - have)
      .forEach((r) => {
        r.tier = 'core'
        r.why = 'function-floor'
      })
  }
  CACHE = { list, rows }
  return rows
}

/** The sub-branch an AKP 3.0 row sits in: its function and the level below the dimension (or the dimension). */
export const branchOf = (r: Akp3) => `${r.fn} · ${r.sub ?? r.dimension}`

/** Map each orphan to a StateFlip or a sub-branch of its function by meaning, or retire it. Mutates the 3.0 rows only. */
function mapOrphans(list: readonly Akp[], rows: Akp3[]) {
  const byId = new Map(list.map((a) => [a.id, a]))
  const text = (r: Akp3) => {
    const a = byId.get(r.legacyId)!
    return `${a.name} ${a.uSub ?? ''} ${a.description}`
  }
  const orphans = rows.filter((r) => r.why === 'orphan')
  if (!orphans.length) return
  // A sub-branch is described by its linked members (never orphans, unused media or superseded rows).
  const members = new Map<string, { fn: UniversalFunction; texts: string[] }>()
  for (const r of rows) {
    if (r.why === 'orphan' || r.why === 'unused-media' || r.why === 'superseded') continue
    const k = branchOf(r)
    if (!members.has(k)) members.set(k, { fn: r.fn, texts: [] })
    members.get(k)!.texts.push(text(r))
  }
  type T = { kind: OrphanMapping['kind']; to: string; label: string; fn?: UniversalFunction }
  const targets: { item: T; text: string }[] = [
    ...stateFlips().map((f) => ({ item: { kind: 'stateflip' as const, to: f.id, label: f.title }, text: `${f.title} ${f.bad} ${f.good} ${f.need.label} ${f.issues.join(' ')}` })),
    ...[...members].sort(([a], [b]) => a.localeCompare(b)).map(([k, m]) => ({ item: { kind: 'sub-branch' as const, to: k, label: k, fn: m.fn }, text: `${k} ${m.texts.join(' ')}` })),
  ]
  const rank = similarityIndex(targets, orphans.map(text))
  for (const r of orphans) {
    const best = rank(text(r), 1, (t) => (t.kind === 'sub-branch' && (t.fn !== r.fn || t.to === branchOf(r))))[0]
    if (best && best.score >= ORPHAN_THRESHOLD) {
      r.mapping = { kind: best.item.kind, to: best.item.to, label: best.item.label, score: best.score, method: SIMILARITY_METHOD, mappedBy: 'similarity' }
      r.tier = 'extended'
      r.why = 'mapped'
    } else {
      r.why = 'retired-orphan'
    }
  }
}

let BY_LEGACY: { rows: Akp3[]; map: Map<string, Akp3> } | undefined
/** The 3.0 row for a sheet id; undefined for an AKP added in the admin after 3.0. */
export function akp3ByLegacy(legacyId: string): Akp3 | undefined {
  const rows = akp3()
  if (BY_LEGACY?.rows !== rows) BY_LEGACY = { rows, map: new Map(rows.map((r) => [r.legacyId, r])) }
  return BY_LEGACY.map.get(legacyId)
}

/* ---------------------------------------------------------- Summary */

export interface Akp3Summary {
  total: number
  byTier: Record<Tier, number>
  byReason: Record<TierReason, number>
  byEvidence: Record<Evidence, number>
  byReview: Record<Review, number>
  idsChanged: number
  namesFixed: number
  byFunction: { fn: UniversalFunction; total: number; tiers: Record<Tier, number> }[]
  /** Wellness AKPs per media, core and all: the list a chapter slot chooses from. */
  coreByMedia: Record<Media, number>
  allByMedia: Record<Media, number>
  marketing: number
  /** Where the Foundation 1,000 lands in 3.0. */
  foundationIn: Record<Tier, number>
  business: { id: string; name: string; count: number; core: number }[]
  /** StateFlips that can fill a script, voice, music and image slot from the core alone, of all StateFlips. */
  kitReady: number
  flips: number
  /** U240: what happened to the orphans 2.1 had (no link in or out). */
  orphanMap: { found: number; mapped: number; toFlip: number; toBranch: number; retired: number; left: number; threshold: number }
}

const zero = <K extends string>(keys: readonly K[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>
const MEDIA_KEYS: Media[] = ['script', 'voice', 'music', 'image', 'video']

export function akp3Summary(list: readonly Akp[] = baseAkps()): Akp3Summary {
  const rows = akp3(list)
  const byTier = zero(TIERS)
  const byReason = zero(Object.keys(TIER_REASON_TEXT) as TierReason[])
  const byEvidence = zero(EVIDENCE)
  const byReview = zero(REVIEWS)
  const coreByMedia = zero(MEDIA_KEYS)
  const allByMedia = zero(MEDIA_KEYS)
  const foundationIn = zero(TIERS)
  const found = new Set(list.filter((a) => a.foundation).map((a) => a.id))
  for (const r of rows) {
    byTier[r.tier] += 1
    byReason[r.why] += 1
    byEvidence[r.evidence] += 1
    byReview[r.review] += 1
    if (r.media && r.fn === 'Wellness') {
      allByMedia[r.media] += 1
      if (r.tier === 'core') coreByMedia[r.media] += 1
    }
    if (found.has(r.legacyId)) foundationIn[r.tier] += 1
  }
  const biz = rows.filter((r) => r.fn === 'Business')
  const flipsOf = new Map(list.map((a) => [a.id, a.flips]))
  const allFlips = [...new Set(list.filter((a) => a.family === 'goal' && a.layer === 'StateFlip').flatMap((a) => a.flips))]
  const core = rows.filter((r) => r.tier === 'core')
  const kitReady = allFlips.filter((f) => KIT_MEDIA.every((m) => core.some((r) => r.media === m && flipsOf.get(r.legacyId)!.includes(f)))).length
  const mappedRows = rows.filter((r) => r.why === 'mapped')
  const orphanMap = {
    found: byReason.mapped + byReason['retired-orphan'] + byReason.orphan,
    mapped: mappedRows.length,
    toFlip: mappedRows.filter((r) => r.mapping?.kind === 'stateflip').length,
    toBranch: mappedRows.filter((r) => r.mapping?.kind === 'sub-branch').length,
    retired: byReason['retired-orphan'],
    left: byReason.orphan,
    threshold: ORPHAN_THRESHOLD,
  }
  return {
    kitReady,
    orphanMap,
    flips: allFlips.length,
    total: rows.length,
    byTier, byReason, byEvidence, byReview,
    idsChanged: rows.filter((r) => r.idChanged).length,
    namesFixed: rows.filter((r) => r.nameFixed).length,
    byFunction: UNIVERSAL_FUNCTIONS.map((fn) => {
      const mine = rows.filter((r) => r.fn === fn)
      const tiers = zero(TIERS)
      for (const r of mine) tiers[r.tier] += 1
      return { fn, total: mine.length, tiers }
    }),
    coreByMedia, allByMedia,
    marketing: rows.filter((r) => r.group === 'Marketing').length,
    foundationIn,
    business: BUSINESS_16.map((d) => {
      const mine = biz.filter((r) => r.dimension === d.name)
      return { id: d.id, name: d.name, count: mine.length, core: mine.filter((r) => r.tier === 'core').length }
    }),
  }
}

/* ------------------------------------------------------------ Tree */

export interface TreeDim { name: string; total: number; core: number; layers: { layer: UniversalLayer; total: number; core: number }[] }
export interface TreeFn { fn: UniversalFunction; total: number; core: number; dims: TreeDim[] }

/** Function → dimension → layer, with core counts at every node; every count adds up to its parent. */
export function akp3Tree(list: readonly Akp[] = baseAkps()): TreeFn[] {
  const rows = akp3(list)
  return UNIVERSAL_FUNCTIONS.map((fn) => {
    const mine = rows.filter((r) => r.fn === fn)
    const dimNames = [...new Set(mine.map((r) => r.dimension))]
    const dims = dimNames.map((name) => {
      const d = mine.filter((r) => r.dimension === name)
      return {
        name,
        total: d.length,
        core: d.filter((r) => r.tier === 'core').length,
        layers: UNIVERSAL_LAYERS.map((layer) => {
          const l = d.filter((r) => r.layer === layer)
          return { layer, total: l.length, core: l.filter((r) => r.tier === 'core').length }
        }).filter((l) => l.total > 0),
      }
    }).sort((p, q) => q.total - p.total)
    return { fn, total: mine.length, core: mine.filter((r) => r.tier === 'core').length, dims }
  })
}

/** A short fingerprint of the id and name map, pinned by the test so 3.0 ids cannot drift unnoticed. */
export function akp3Fingerprint(rows: readonly Akp3[] = akp3()): string {
  let h = 0x811c9dc5
  for (const r of rows) {
    const s = `${r.legacyId}>${r.id}|${r.name}|${r.tier}\n`
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}
