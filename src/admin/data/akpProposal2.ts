/**
 * Admin → AI brain → AKP proposal 2.0 (U179, J238). Proposal 1.0
 * (akpProposal.ts, U174/U177) updated with the business owner's feedback of
 * 2–3 Dec (docs/briefs/2026-12-03-akp-naming-feedback.md): one universal
 * naming taxonomy across all four functions, each function as a knowledge
 * tree, Brand making media for marketing the way Wellness makes it for the
 * product, and a before/after page for every version update.
 *
 * Like 1.0 it changes nothing in the AKP system. Every count is read from
 * akps.ts (baseAkps) and the Script sub-dimensions from sessionBuilder.ts.
 * The Brand workbook's row counts are the ones recorded in
 * docs/briefs/2026-12-01-akp-brand-marketing.md (rows filled, not targets).
 * The groupings and the wording are our draft.
 *
 * Pure: no React, deterministic.
 */

import { baseAkps, type AkpFamily } from './akps'
import { CASCADE } from './sessionBuilder'
// The mapping itself lives in akpUniversal.ts since U181 (every AKP carries it now); re-exported so 2.0 reads the same source.
import { BRAND_BRANCH_ORDER, BRAND_BRANCHES, BRAND_WORKBOOK, BUSINESS_BRANCHES, BUSINESS_MODEL_PLAIN, BUSINESS_MODELS, businessModel, PRODUCT_BRANCHES, UNIVERSAL_LAYERS, universalLayer, type BusinessModel, type UniversalLayer } from './akpUniversal'

/** The four fixed levels, the same in every function (D8). */
export const LEVELS: { id: string; plain: string; example: string }[] = [
  { id: 'Function', plain: 'Which part of Aurelia it serves', example: 'Wellness' },
  { id: 'Dimension', plain: 'A branch of that function’s knowledge tree', example: 'Script' },
  { id: 'Layer', plain: 'Outcome, Mechanism, Method, Technique or Skill', example: 'Method' },
  { id: 'AKP', plain: 'One knowledge point, plain English, 4 words or fewer', example: 'Longer out-breath' },
]

export { BUSINESS_BRANCHES, BUSINESS_MODELS, businessModel, PRODUCT_BRANCHES, UNIVERSAL_LAYERS, universalLayer, type BusinessModel, type UniversalLayer }

export interface GlossaryRow {
  universal: UniversalLayer
  /** Distinct old layer names that become this one word. */
  oldNames: string[]
  count: number
}

/** "Old names → universal name", built from the real layer strings in akps.ts. */
export function glossary(): GlossaryRow[] {
  const by = new Map<UniversalLayer, { names: Set<string>; count: number }>()
  for (const a of baseAkps()) {
    const u = universalLayer(a.family, a.layer)
    const row = by.get(u) ?? { names: new Set<string>(), count: 0 }
    row.names.add(a.layer)
    row.count++
    by.set(u, row)
  }
  return UNIVERSAL_LAYERS.filter((u) => by.has(u)).map((u) => ({ universal: u, oldNames: [...by.get(u)!.names].sort(), count: by.get(u)!.count }))
}

export interface NamingToday {
  layerNames: number
  modalities: number
  families: number
}

export function namingToday(): NamingToday {
  const as = baseAkps()
  return {
    layerNames: new Set(as.map((a) => a.layer)).size,
    modalities: new Set(as.map((a) => a.modality)).size,
    families: new Set(as.map((a) => a.family)).size,
  }
}

/** The All AKPs filters today (the business owner's screenshot) → the fixed filters. */
export const FILTERS: { old: string; universal: string; note: string }[] = [
  { old: 'family', universal: 'Function + Dimension', note: '11 families split into 4 functions and their branches' },
  { old: 'layer', universal: 'Layer', note: 'one of 5 words, not one name per sheet' },
  { old: 'modality', universal: 'Media', note: 'script, voice, music, image, video' },
  { old: 'source', universal: 'Source', note: 'workbook or our draft' },
  { old: 'set', universal: 'Set', note: 'Foundation 1,000 or all' },
  { old: 'status', universal: 'Status', note: 'draft, reviewed, approved' },
]

/* ---------------------------------------------------- Knowledge trees */

export type TreeFunction = 'wellness' | 'product' | 'business' | 'brand'
export interface Branch {
  name: string
  /** Sub-dimensions (leaves) shown under the branch. */
  leaves: string[]
  /** AKPs in akps.ts behind it; undefined where there are none yet (Brand media). */
  count?: number
}
export interface Tree {
  fn: TreeFunction
  name: string
  purpose: string
  branches: Branch[]
}

/** Script: write it — the six sub-dimensions the business owner pointed at. */
export const SCRIPT_SUBDIMENSIONS: string[] = CASCADE.filter((c) => c.domain === 'SCRIPT').map((c) => c.name)

export const MEDIA_STEPS = ['Script', 'Voice', 'Music', 'Image', 'Video'] as const

const countLayers = (f: AkpFamily, layers: string[]) => baseAkps().filter((a) => a.family === f && layers.includes(a.layer)).length
const layersOf = (f: AkpFamily) => [...new Set(baseAkps().filter((a) => a.family === f).map((a) => a.layer))]

// BRAND_WORKBOOK and BRAND_BRANCHES live in akpUniversal.ts since U183 (the import reads them too).
export { BRAND_BRANCHES, BRAND_WORKBOOK }

/** Count of a function's AKPs in one canonical dimension (uDimension, U184), today's catalogue. */
const countDim = (fn: string, dim: string) => baseAkps().filter((a) => a.uFunction === fn && a.uDimension === dim).length

/** Business segments (B2C / B2B / B2B2C / Shared) inside one Business branch, with counts. */
export function segmentsOf(branch: string): { segment: BusinessModel; count: number }[] {
  const mine = baseAkps().filter((a) => a.family === 'business' && a.uDimension === branch)
  return BUSINESS_MODELS.map((m) => ({ segment: m, count: mine.filter((a) => a.uSub === m).length })).filter((x) => x.count)
}

/**
 * The canonical knowledge tree (U184): the business owner, of this tree, "I like this structure".
 * Every branch has a count from today's catalogue (uDimension); Business's leaves are its segments.
 */
export function trees(): Tree[] {
  const short = (f: AkpFamily, n = 3) => layersOf(f).slice(0, n)
  return [
    {
      fn: 'wellness', name: 'Wellness', purpose: 'Makes media for the product',
      branches: [
        { name: 'Goals', leaves: ['StateFlip', 'Step X', 'Step Y', 'Step Z'], count: countDim('Wellness', 'Goals') },
        { name: 'Script', leaves: SCRIPT_SUBDIMENSIONS, count: countDim('Wellness', 'Script') },
        { name: 'Voice', leaves: short('voice'), count: countDim('Wellness', 'Voice') },
        { name: 'Music', leaves: short('music'), count: countDim('Wellness', 'Music') },
        { name: 'Image', leaves: short('image'), count: countDim('Wellness', 'Image') },
        { name: 'Video', leaves: short('video'), count: countDim('Wellness', 'Video') },
      ],
    },
    {
      fn: 'product', name: 'Product', purpose: 'How the app helps',
      branches: PRODUCT_BRANCHES.map((b) => ({ name: b.name, leaves: b.layers, count: countLayers('product', b.layers) })),
    },
    {
      fn: 'business', name: 'Business', purpose: 'How the company earns',
      branches: BUSINESS_BRANCHES.map((b) => ({ name: b.name, leaves: segmentsOf(b.name).map((x) => `${x.segment} ${x.count}`), count: countLayers('business', b.layers) })),
    },
    {
      fn: 'brand', name: 'Brand', purpose: 'Makes media for marketing',
      branches: BRAND_BRANCH_ORDER.map((name) => ({ name, leaves: BRAND_BRANCHES.find((b) => b.name === name)?.feeds ?? [], count: countDim('Brand', name) })),
    },
  ]
}

export interface BusinessSegment {
  model: BusinessModel
  plain: string
  count: number
}

/** 2.0's structure headline (big number + small line), shared by the 2.0 and 2.1 pages (U199). */
export function structureHeadline(): { big: string; small: string } {
  const branchCount = trees().reduce((s, x) => s + x.branches.length, 0)
  return { big: String(LEVELS.length), small: `levels, ${branchCount} dimensions in 4 knowledge trees` }
}

/** Inside Business: B2C, B2B, B2B2C, Shared across all branches (U184), by businessModel(). */
export function businessSegments(): BusinessSegment[] {
  const biz = baseAkps().filter((a) => a.family === 'business')
  return BUSINESS_MODELS.map((m) => ({ model: m, plain: BUSINESS_MODEL_PLAIN[m], count: biz.filter((a) => businessModel(a) === m).length }))
}

/** Same five steps, two purposes (D9). Our draft wording. */
export const PIPELINE: { step: (typeof MEDIA_STEPS)[number]; wellness: string; brand: string }[] = [
  { step: 'Script', wellness: 'A chapter for one person', brand: 'An ad, post or page' },
  { step: 'Voice', wellness: 'The guide’s calm voice', brand: 'The brand’s voice' },
  { step: 'Music', wellness: 'Music that slows the body', brand: 'A sound people remember' },
  { step: 'Image', wellness: 'A cover that feels safe', brand: 'A visual that stops the scroll' },
  { step: 'Video', wellness: 'Optional chapter video', brand: 'A short clip for a channel' },
]

export const PIPELINE_ENDS = {
  wellness: { input: 'A person + a StateFlip', output: 'A chapter they play', signal: 'Their check-in' },
  brand: { input: 'An audience + a Buyer StateFlip', output: 'A campaign piece', signal: 'Clicks, sign-ups, sales' },
}

/* -------------------------------------------------------- Decisions */

export type DecisionStatus = 'open' | 'new'
export interface Decision {
  id: string
  q: string
  ours: string
  status: DecisionStatus
  /** The business owner's words that led to it (new decisions only). */
  quote?: string
}

export const DECISIONS_2: Decision[] = [
  { id: 'D1', q: 'Four functions + Analysis as the shared maths', ours: 'Yes', status: 'open' },
  { id: 'D2', q: 'Marketing inside Brand, not a fifth function', ours: 'Yes for now; your call', status: 'open' },
  { id: 'D3', q: 'One 8-field AKP shape for every function', ours: 'Yes', status: 'open' },
  { id: 'D4', q: 'Script, voice, music, image, video as a tag', ours: 'Yes, now also a Dimension', status: 'open' },
  { id: 'D5', q: 'Identity as person context, not AKPs', ours: 'Yes', status: 'open' },
  { id: 'D6', q: '16 build steps merged into 8', ours: 'Yes', status: 'open' },
  { id: 'D7', q: 'Add columns beside today’s data, delete nothing', ours: 'Yes', status: 'open' },
  { id: 'D8', q: 'Four fixed levels: Function → Dimension → Layer → AKP', ours: 'Yes', status: 'new', quote: 'Find 1 universal language across all AKP sections' },
  { id: 'D9', q: 'Brand gets the same media pipeline, for marketing', ours: 'Yes', status: 'new', quote: 'Brand will produce multi media as well.. but for marketing purpose' },
  { id: 'D10', q: 'Each function shown as a knowledge tree', ours: 'Yes', status: 'new', quote: 'Each function as under dimensions.. as a knowledge tree' },
  { id: 'D11', q: 'Every version update gets a before/after page', ours: 'Yes', status: 'new', quote: 'You should do this for every version update going forward' },
]

export const CHANGES: { change: string; quote: string }[] = [
  { change: 'One vocabulary in all four functions: four levels, five layers, six filters.', quote: 'within the 4 functions.. there has to be a universal naming convention' },
  { change: 'Every old layer name maps to one universal word (glossary below).', quote: 'the background data you got get many different names so it might become confused' },
  { change: 'Each function is a tree of branches; Script shows its 6 sub-dimensions.', quote: 'Here you see 6 under dimensions' },
  { change: 'Brand gets Script → Voice → Music → Image → Video, from his workbook.', quote: 'brand needs to have as well below their logic ai sent you on excel sheet' },
  { change: 'Wellness keeps the same pipeline, for the product.', quote: 'Wellness will produce multi media but for product purposes' },
  { change: 'Before/after sign-off page for every version update.', quote: 'very easy to understand and sign off' },
]

/* ---------------------------------------------- Ready for approval (U184) */

export type AskStatus = 'done' | 'partly' | 'open' | 'next'
export interface ApprovalAsk {
  ask: string
  /** His ask id in docs/briefs/EUGENE-CONTEXT.md §0, or the decision it rests on. */
  ref: string
  status: AskStatus
  note: string
}

/** The AKP audit for his sign-off (4 Dec): each of his AKP asks, honestly. Same list as docs/briefs/2026-12-04-akp-approval-checklist.md. */
export const APPROVAL: ApprovalAsk[] = [
  { ask: 'One universal naming in all four functions', ref: 'A67 · D8', status: 'partly', note: 'Every AKP has uId, function, dimension, layer (on production since 3 Dec). 994 names are still longer than 4 words: not renamed, waiting for your naming pass.' },
  { ask: '4 functions + Analysis', ref: 'A66 · D1', status: 'done', note: 'Every AKP sits in Wellness, Product, Business, Brand or Analysis.' },
  { ask: 'A knowledge tree per function', ref: 'A69 · D10', status: 'done', note: 'This tree (the one you liked) is the structure everywhere, every branch with a count. The Tree view on /admin/akps is still staging only.' },
  { ask: 'Brand makes media for marketing', ref: 'A68 · D9', status: 'partly', note: 'Script → Voice → Music → Image → Video mapped from your workbook as data; no Brand media is generated yet.' },
  { ask: 'Marketing inside Brand', ref: 'A30 · D2', status: 'done', note: 'Marketing mechanics are the MK- group inside Brand. Your call whether it becomes a fifth function.' },
  { ask: 'PathAtlas imported', ref: 'A73', status: 'partly', note: '737 Wellness AKPs under Script, Path steps 5–7 restated. The script atlas Google Sheet is not imported yet.' },
  { ask: 'Brand & Marketing workbook imported', ref: 'A68', status: 'done', note: 'All 215 rows, your ids kept; 34 of our drafts marked superseded.' },
  { ask: '16 build steps → 8', ref: 'A66 · D6', status: 'open', note: 'Proposal only: How a session is built still shows 16 steps.' },
  { ask: 'Before/after page for every version', ref: 'A70 · D11', status: 'done', note: 'This page, and /admin/versions/v6 and v7.' },
  { ask: 'Business is business, b2c, b2b inside', ref: 'A77', status: 'done', note: 'B2C, B2B, B2B2C and Shared inside every Business branch.' },
  { ask: 'Chapter repetitions from training models', ref: 'A76', status: 'next', note: 'Research drafted (fitness, martial arts, sport, habit, MBSR, CBT-I), not applied to the chapter model yet.' },
]
