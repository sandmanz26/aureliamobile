/**
 * The AKP update (U183, J242). Since U184 (J244) the data is on both sites
 * behind RELEASES.akpImportData; only the tree / pipeline UI stays staging
 * behind RELEASES.akpUpdate. The
 * business owner's two new workbooks as AKPs in the universal language
 * (akpUniversal.ts). Rows are extracted by scripts/akp/extract.py into
 * generated/akpSource.ts (`pathAtlas`, `brandMarketing`); this file turns
 * them into AKPs. Pure and deterministic: the same rows always get the same
 * ids. akps.ts appends them to the catalogue when akpImportData is on;
 * coreAkps() keeps the catalogue without them (proposal 1.0's 3,106).
 *
 * 1. PathAtlas CNN (Path steps 5–7 of "How a session is built"):
 *    - Methods (Category <> Methods, plus the methods named only in Methods
 *      <> Techniques) → layer Method;
 *    - Techniques (Methods <> Techniques) → layer Technique, each `part-of`
 *      its method (the Method → Technique tab);
 *    - Frameworks (Cat <> Frameworks + SubCategoryView) → layer Method. The
 *      differentiation sheet defines a framework as a "conceptual structure
 *      that scaffolds the experience", the "thematic lens" a method or
 *      technique is delivered through: a strategy, not a causal driver, so it
 *      is a Method by the owner's own words (Mechanism = causal driver), and
 *      the catalogue's other Frameworks layer is a Method already;
 *    - CategoryScriptEnhancements → one Technique per technique type (how its
 *      script is written: pauses, sentences, tone, closing).
 *    Every one sits under Wellness · Script (the canonical tree, U184), sub-dimension "Path · <category>".
 *    The workbook has no technique column next to frameworks, so Technique →
 *    Framework links are made where the framework's name or focus names the
 *    technique (stated on each link's AKP source). A name another Wellness
 *    AKP already has (or an earlier PathAtlas row has) is not added again:
 *    links point at that AKP instead.
 *
 * 2. Brand & Marketing workbook: all 215 rows as Brand AKPs, his id kept as
 *    `legacyId`, the layer by his naming answers of 1 Dec; Marketing
 *    mechanics as the MK- group inside Brand (proposal D2). Audience Emotions
 *    & States are the states Buyer StateFlips move between (his answer 6:
 *    "Transition = StateFlip … Skepticism → Trust as a Buyer StateFlip"), so
 *    they sit as Outcome-layer AKPs in the dimension "Buyer StateFlips", each
 *    with its transition. Our drafted Brand AKPs stay; one whose name an
 *    imported row has is marked "superseded draft".
 */

import type { Akp, AkpStatusAny } from './akps'
import { AKP_SOURCE } from './generated/akpSource'
import { BRAND_BRANCHES, BRAND_DIM_BRANCH, FUNCTION_CODE, LAYER_CODE, type Media, type UniversalLayer } from './akpUniversal'

const PA = AKP_SOURCE.pathAtlas
const BM = AKP_SOURCE.brandMarketing
const pad3 = (n: number) => String(n).padStart(3, '0')
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const PA_FROM = (tab: string, id: string) => `from PathAtlas CNN / ${tab} / ${id}`
const BM_FROM = (sheet: string, id: string) => `from Brand & Marketing workbook / ${sheet} / ${id}`

/** An AKP the update imported (PathAtlas or the Brand workbook), by its id. */
export const isImported = (id: string) => id.startsWith('WS-PA-') || id.startsWith('BR-WB-')

export const SUPERSEDED: AkpStatusAny = 'superseded draft'

/* ------------------------------------------------------------ Brand map */

export interface BrandSheetMap {
  sheet: string
  /** The dimension name of his ReadMe (and proposal 2.0's BRAND_WORKBOOK). */
  dimension: string
  layer: UniversalLayer
  /** The id group: BR for Brand, MK for Marketing inside Brand (D2). */
  group: 'BR' | 'MK'
}

/** His 13 sheets → universal dimension and layer (naming answers, 1 Dec). */
export const BRAND_SHEET_MAP: BrandSheetMap[] = [
  { sheet: 'Brand outcomes', dimension: 'Brand Outcomes', layer: 'Outcome', group: 'BR' },
  { sheet: 'Brand mechanics', dimension: 'Brand Mechanisms', layer: 'Mechanism', group: 'BR' },
  { sheet: 'Marketing mechanics', dimension: 'Marketing Mechanics', layer: 'Mechanism', group: 'MK' },
  { sheet: 'Audience Emotions & States', dimension: 'Buyer StateFlips', layer: 'Outcome', group: 'BR' },
  { sheet: 'Audience Development Skills', dimension: 'Audience Development Skills', layer: 'Skill', group: 'BR' },
  { sheet: 'Messaging Methods', dimension: 'Messaging Methods', layer: 'Method', group: 'BR' },
  { sheet: 'Messaging Techniques', dimension: 'Messaging Techniques', layer: 'Technique', group: 'BR' },
  { sheet: 'Narrative Frameworks', dimension: 'Narrative Frameworks', layer: 'Technique', group: 'BR' },
  { sheet: 'Brand Archetypes', dimension: 'Brand Archetypes', layer: 'Technique', group: 'BR' },
  { sheet: 'Brand Styles & Tones', dimension: 'Brand Styles & Tones', layer: 'Technique', group: 'BR' },
  { sheet: 'Campaign Contexts', dimension: 'Campaign Contexts', layer: 'Technique', group: 'BR' },
  { sheet: 'Channel Environments', dimension: 'Channel Environments', layer: 'Technique', group: 'BR' },
  { sheet: 'Dynamic Parameters', dimension: 'Dynamic Parameters', layer: 'Technique', group: 'BR' },
]

/** BRAND_BRANCHES names dimensions as his ReadMe does; Audience Emotions are in "Buyer StateFlips" here. */
const readmeName = (m: BrandSheetMap) => (m.sheet === 'Audience Emotions & States' ? 'Audience Emotions & States' : m.dimension)
const MEDIA_STEP: Record<string, Media> = { Script: 'script', Voice: 'voice', Music: 'music', Image: 'image', Video: 'video' }

/** The media steps a Brand dimension feeds (proposal 2.0's BRAND_BRANCHES, our draft grouping). */
export function brandMediaOf(dimension: string): Media[] {
  const m = BRAND_SHEET_MAP.find((x) => x.dimension === dimension)
  const name = m ? readmeName(m) : dimension
  return BRAND_BRANCHES.filter((b) => MEDIA_STEP[b.name] && b.feeds.includes(name)).map((b) => MEDIA_STEP[b.name])
}

/* -------------------------------------------------------------- Builder */

export interface ImportResult {
  /** New AKPs, in a fixed order: PathAtlas first, then the Brand workbook. */
  added: Akp[]
  /** Drafted Brand AKP id → the imported ids that cover it. */
  superseded: Map<string, string[]>
  /** PathAtlas names that were already in the catalogue: name → the existing id linked to instead. */
  reused: Map<string, string>
}

const CACHE = new WeakMap<readonly Akp[], ImportResult>()

/** The imported AKPs for a base catalogue (baseAkps' list, with universal fields). */
export function importAkps(base: readonly Akp[]): ImportResult {
  const hit = CACHE.get(base)
  if (hit) return hit
  const top = new Map<string, number>()
  for (const a of base) {
    const m = a.uId && /^([A-Z]{2}-[A-Z]{3})-(\d+)$/.exec(a.uId)
    if (m) top.set(m[1], Math.max(top.get(m[1]) ?? 0, Number(m[2])))
  }
  const nextUid = (group: string, layer: UniversalLayer) => {
    const key = `${group}-${LAYER_CODE[layer]}`
    const n = (top.get(key) ?? 0) + 1
    top.set(key, n)
    return `${key}-${pad3(n)}`
  }

  const added: Akp[] = []
  const reused = new Map<string, string>()
  // Existing Wellness names (the dedupe set), then every PathAtlas row as it is added.
  const byName = new Map<string, string>()
  for (const a of base) if (a.uFunction === 'Wellness' && a.kind === 'strategy' && !byName.has(norm(a.name))) byName.set(norm(a.name), a.id)
  const fromBase = new Set(byName.values())

  const wellness = (p: { id: string; name: string; layer: UniversalLayer; oldLayer: string; dimension: string; description: string; causal: string; source: string; legacyId: string; signal?: string }): string => {
    const k = norm(p.name)
    const prior = byName.get(k)
    if (prior) {
      if (fromBase.has(prior)) reused.set(p.name, prior)
      return prior
    }
    byName.set(k, p.id)
    added.push({
      id: p.id, name: p.name, family: 'script', fn: 'wellness', kind: 'strategy', layer: p.oldLayer, modality: 'Script',
      description: p.description, causalRole: p.causal, flips: [], links: [], source: p.source, fromFile: true, status: 'draft',
      ...(p.signal ? { signal: p.signal } : {}),
      uId: nextUid(FUNCTION_CODE.Wellness, p.layer), uFunction: 'Wellness', uDimension: 'Script', uSub: p.dimension, uLayer: p.layer, media: 'script', legacyId: p.legacyId, uFixed: true,
    })
    index.set(p.id, added[added.length - 1])
    return p.id
  }
  const index = new Map<string, Akp>()
  const link = (from: string, to: string, type: Akp['links'][number]['type']) => {
    const a = index.get(from)
    if (a && from !== to && !a.links.some((l) => l.to === to)) a.links.push({ to, type })
  }

  /* PathAtlas: methods. */
  const methodId = new Map<string, string>()
  let mi = 0
  for (const m of PA.methods) {
    const legacy = m.sheetId || `row ${m.row}`
    const id = wellness({
      id: `WS-PA-M${pad3(++mi)}`, name: m.name, layer: 'Method', oldLayer: 'PathAtlas methods', dimension: `Path · ${m.category}`,
      description: m.description || `${m.name}: a ${m.category.toLowerCase()} method.`, causal: m.principle || 'A broad practice that hosts techniques (PathAtlas P1 Methods).',
      signal: m.science ? `Evidence named in the sheet: ${m.science}.` : undefined, source: PA_FROM('Category <> Methods', legacy), legacyId: legacy,
    })
    if (!methodId.has(norm(m.name))) methodId.set(norm(m.name), id)
  }
  /* Techniques, each part of its method (methods only named on this tab are added from it). */
  let ti = 0
  for (const t of PA.techniques) {
    let mid = methodId.get(norm(t.method))
    if (!mid) {
      mid = wellness({
        id: `WS-PA-M${pad3(++mi)}`, name: t.method, layer: 'Method', oldLayer: 'PathAtlas methods', dimension: `Path · ${t.category}`,
        description: `${t.method}: a ${t.category.toLowerCase()} method named in the Methods <> Techniques tab.`, causal: 'A broad practice that hosts techniques (PathAtlas P1 Methods).',
        source: PA_FROM('Methods <> Techniques', `row ${t.row}`), legacyId: `MT row ${t.row}`,
      })
      methodId.set(norm(t.method), mid)
    }
    const tid = wellness({
      id: `WS-PA-T${pad3(++ti)}`, name: t.name, layer: 'Technique', oldLayer: 'PathAtlas techniques', dimension: `Path · ${t.category}`,
      description: t.outline || `${t.name}: a technique of ${t.method}.`, causal: 'A specific, time-bound exercise inside a method (PathAtlas P2 Techniques).',
      source: PA_FROM('Methods <> Techniques', `row ${t.row}`), legacyId: `MT row ${t.row}`,
    })
    link(tid, mid, 'part-of')
  }
  /* Frameworks. */
  let fi = 0
  const fwIds: { id: string; words: Set<string> }[] = []
  for (const f of PA.frameworks) {
    const id = wellness({
      id: `WS-PA-F${pad3(++fi)}`, name: f.name, layer: 'Method', oldLayer: 'PathAtlas frameworks', dimension: `Path · ${f.category.replace(/([a-z])([A-Z])/g, '$1 $2')}`,
      description: [f.focus, f.application].filter(Boolean).join(' '), causal: 'The thematic lens a method or technique is delivered through (PathAtlas P3 Frameworks).',
      source: PA_FROM(f.tab, `row ${f.row}`), legacyId: `${f.tab === 'SubCategoryView' ? 'SV' : 'CF'} row ${f.row}`,
    })
    fwIds.push({ id, words: words(`${f.name} ${f.concepts}`) })
  }
  /*
   * Technique → Framework. The workbook has no technique column beside the
   * frameworks, so a technique supports the framework whose name shares the
   * most distinctive words with it (ties: the first in the sheet). A method
   * with no technique gets the same, so it is not left unlinked. Derived by
   * us (PATH_LINK_RULE, shown on /admin/akps).
   */
  for (const a of added.filter((x) => x.layer === 'PathAtlas techniques' || (x.layer === 'PathAtlas methods' && !x.links.length))) {
    const w = words(a.name)
    let best: { id: string; s: number } | undefined
    for (const f of fwIds) {
      const sc = [...w].filter((x) => f.words.has(x)).length
      if (sc > (best?.s ?? 0)) best = { id: f.id, s: sc }
    }
    if (best) link(a.id, best.id, 'supports')
  }
  /* Script guidance per technique type. */
  for (const g of PA.scriptGuides) {
    wellness({
      id: `WS-PA-G${g.id.slice(2)}`, name: `${g.type} script guidance`, layer: 'Technique', oldLayer: 'PathAtlas script guidance', dimension: 'Path · Script guidance',
      description: `Pauses: ${g.pauses} Sentences: ${g.sentences} Tone and pace: ${g.tone} Closing: ${g.closing}`, causal: `How a ${g.type.toLowerCase()} script is written. Example: ${g.example}`,
      source: PA_FROM('CategoryScriptEnhancements', g.id), legacyId: g.id,
    })
  }

  /* Brand & Marketing workbook: all 215 rows. */
  const brandIds = new Map<string, string>()
  for (const s of BM.sheets) {
    const m = BRAND_SHEET_MAP.find((x) => x.sheet === s.sheet)!
    const media = brandMediaOf(m.dimension)[0]
    for (const r of s.rows) {
      const id = `BR-WB-${r.id}`
      brandIds.set(id, r.name)
      added.push({
        id, name: r.name, family: 'brand', fn: 'brand', kind: 'strategy', layer: s.sheet, modality: '—',
        description: `${r.role}. Example: ${r.example}.`.replace(/\.\./g, '.'), causalRole: `${r.principle}${r.notes ? `. ${r.notes}` : ''}`,
        signal: r.signal, flips: [], links: [], source: BM_FROM(s.sheet, r.id), fromFile: true, status: 'draft',
        usedFor: m.sheet === 'Audience Emotions & States' ? `a Buyer StateFlip: ${r.transition}` : undefined,
        helps: r.transition ? `move a buyer ${r.transition}` : undefined,
        uId: nextUid(m.group, m.layer), uFunction: 'Brand', uDimension: BRAND_DIM_BRANCH[m.dimension] ?? 'Script', uSub: m.dimension, uLayer: m.layer, ...(media ? { media } : {}), legacyId: r.id, uFixed: true,
        transition: r.transition, ...(m.sheet === 'Audience Emotions & States' ? { flipDomain: 'buyer' as const } : {}),
      })
      index.set(id, added[added.length - 1])
    }
  }
  /* Brand rows name each other in their notes ("Pair with Authority Mechanism + Social Proof"): link those. */
  const brand = added.filter((a) => a.family === 'brand')
  const brandNames = brand.map((a) => ({ id: a.id, k: ` ${norm(a.name.replace(/\s*\(.*\)$/, ''))} ` })).filter((x) => x.k.trim().length > 3)
  for (const a of brand) {
    const notes = ` ${norm(a.causalRole)} `
    for (const b of brandNames) if (b.id !== a.id && notes.includes(b.k)) link(a.id, b.id, 'supports')
  }

  /* Our drafted Brand AKPs an imported row covers (same name) → superseded draft. */
  const superseded = new Map<string, string[]>()
  const importedByName = new Map<string, string[]>()
  for (const a of brand) for (const k of nameKeys(a.name)) importedByName.set(k, [...(importedByName.get(k) ?? []), a.id])
  for (const a of base) {
    if (a.family !== 'brand') continue
    const hits = [...new Set(nameKeys(a.name).flatMap((k) => importedByName.get(k) ?? []))]
    if (hits.length) superseded.set(a.id, hits)
  }

  const result = { added, superseded, reused }
  CACHE.set(base, result)
  return result
}

/** How Technique → Framework links are made (no technique column in the workbook). */
export const PATH_LINK_RULE = 'Technique → Framework links are ours: the workbook lists frameworks without techniques, so each technique (and each method without techniques) supports the framework sharing most distinctive words with it.'

const GENERIC = new Set(['breathing', 'breath', 'practice', 'practices', 'technique', 'techniques', 'method', 'methods', 'framework', 'frameworks', 'therapy', 'based', 'guided', 'healing', 'meditation', 'exercise', 'exercises', 'with', 'context', 'mindful', 'self'])
function words(s: string): Set<string> {
  return new Set(norm(s).split(' ').filter((w) => w.length > 3 && !GENERIC.has(w)).map((w) => w.replace(/(ing|s)$/, '')))
}

/** "FOMO (Fear of Missing Out)" → "fomo", "fear of missing out"; "Trusts" → "trust". */
function nameKeys(name: string): string[] {
  const parts = [name, ...(/\(([^)]+)\)/.exec(name)?.slice(1) ?? []), name.replace(/\s*\(.*\)$/, '')]
  return [...new Set(parts.map((p) => norm(p).replace(/s$/, '')).filter((k) => k.length > 2))]
}

/* ------------------------------------------------------------ Pipelines */

export const MEDIA_ORDER: Media[] = ['script', 'voice', 'music', 'image', 'video']

/** His "copy paste" sheet: the script_to_marketing adaptation pipeline (data only, not AKPs; naming answer 8). */
export const SCRIPT_TO_MARKETING = BM.pipeline

export interface PipelineStep {
  media: Media
  /** The AKPs that feed this step. */
  ids: string[]
  /** The dimensions they come from, with counts. */
  dimensions: { name: string; n: number }[]
}

/** Brand's Script → Voice → Music → Image → Video for marketing, fed by the imported AKPs (BRAND_BRANCHES grouping). */
export function brandPipeline(list: readonly Akp[]): PipelineStep[] {
  const imported = list.filter((a) => a.family === 'brand' && a.id.startsWith('BR-WB-'))
  return MEDIA_ORDER.map((media) => {
    const feeds = imported.filter((a) => brandMediaOf(a.uSub ?? '').includes(media))
    return { media, ids: feeds.map((a) => a.id), dimensions: countBy(feeds.map((a) => a.uSub ?? '')) }
  })
}

/** Wellness's same five steps for the product: every Wellness AKP that makes that medium. */
export function wellnessPipeline(list: readonly Akp[]): PipelineStep[] {
  const w = list.filter((a) => a.uFunction === 'Wellness' && a.media)
  return MEDIA_ORDER.map((media) => {
    const feeds = w.filter((a) => a.media === media)
    return { media, ids: feeds.map((a) => a.id), dimensions: countBy(feeds.map((a) => a.uDimension ?? '')) }
  })
}

function countBy(xs: string[]): { name: string; n: number }[] {
  const m = new Map<string, number>()
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1)
  return [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
}
