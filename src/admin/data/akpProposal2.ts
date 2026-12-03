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

/** The four fixed levels, the same in every function (D8). */
export const LEVELS: { id: string; plain: string; example: string }[] = [
  { id: 'Function', plain: 'Which part of Aurelia it serves', example: 'Wellness' },
  { id: 'Dimension', plain: 'A branch of that function’s knowledge tree', example: 'Script' },
  { id: 'Layer', plain: 'Outcome, Mechanism, Method, Technique or Skill', example: 'Method' },
  { id: 'AKP', plain: 'One knowledge point, plain English, 4 words or fewer', example: 'Longer out-breath' },
]

export type UniversalLayer = 'Outcome' | 'Mechanism' | 'Method' | 'Technique' | 'Skill' | 'Person context' | 'Signal'
export const UNIVERSAL_LAYERS: UniversalLayer[] = ['Outcome', 'Mechanism', 'Method', 'Technique', 'Skill', 'Person context', 'Signal']

/**
 * Today's layer name → its universal layer. First matching rule wins; the
 * family decides the two non-AKP buckets (identity → person context,
 * analysis → signal). Our draft: every row is open to the business owner's review.
 */
const RULES: [RegExp, UniversalLayer][] = [
  [/outcome|campaign goal|stateflip|funnel stage|^step [xyz]/i, 'Outcome'],
  [/skill|growth vector/i, 'Skill'],
  [/mechanis|mechanic|lever|emotion|state|mood|affect|narrative dynamics|emotional tone/i, 'Mechanism'],
  [/method|framework|strateg|planner|story arc|concept|retention|experiment|objection/i, 'Method'],
]

export function universalLayer(family: AkpFamily, layer: string): UniversalLayer {
  if (family === 'identity') return 'Person context'
  if (family === 'analysis') return 'Signal'
  for (const [re, u] of RULES) if (re.test(layer)) return u
  return 'Technique'
}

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

const countFamily = (f: AkpFamily) => baseAkps().filter((a) => a.family === f).length
const countLayers = (f: AkpFamily, layers: string[]) => baseAkps().filter((a) => a.family === f && layers.includes(a.layer)).length
const layersOf = (f: AkpFamily) => [...new Set(baseAkps().filter((a) => a.family === f).map((a) => a.layer))]

/** Product and Business branches: each of today's layers in exactly one (our draft grouping). */
export const PRODUCT_BRANCHES: { name: string; layers: string[] }[] = [
  { name: 'Goals', layers: ['UX Outcomes'] },
  { name: 'Experience', layers: ['UX Mechanisms', 'Interaction Mechanics', 'Cognitive User States'] },
  { name: 'Flows', layers: ['Navigation Methods', 'Flow Frameworks', 'Interaction Techniques'] },
  { name: 'Look and feel', layers: ['System Archetypes', 'UI Styles & Tones'] },
  { name: 'Context', layers: ['Session Contexts', 'Platform Environments', 'Dynamic Parameters'] },
  { name: 'Skills', layers: ['Product Usage Skills'] },
  { name: 'Platform', layers: ['Accessibility', 'Trust & Safety', 'Data & Privacy', 'Personalisation Engine', 'Monetisation Surfaces'] },
]
export const BUSINESS_BRANCHES: { name: string; layers: string[] }[] = [
  { name: 'Goals', layers: ['Funnel stage'] },
  { name: 'Channels', layers: ['B2B2C channel', 'Channel × stage play'] },
  { name: 'Pricing', layers: ['Pricing', 'Unit economics metric'] },
  { name: 'Retention', layers: ['Retention lever', 'Objection handler'] },
  { name: 'Growth tests', layers: ['Experiment design', 'B2B feature'] },
]

/** His Brand & Marketing workbook: 13 dimensions, rows filled (from the .md summary). */
export const BRAND_WORKBOOK: { dimension: string; rows: number }[] = [
  { dimension: 'Brand Outcomes', rows: 20 },
  { dimension: 'Brand Mechanisms', rows: 20 },
  { dimension: 'Marketing Mechanics', rows: 30 },
  { dimension: 'Audience Emotions & States', rows: 30 },
  { dimension: 'Audience Development Skills', rows: 19 },
  { dimension: 'Messaging Methods', rows: 10 },
  { dimension: 'Messaging Techniques', rows: 10 },
  { dimension: 'Narrative Frameworks', rows: 10 },
  { dimension: 'Brand Archetypes', rows: 10 },
  { dimension: 'Brand Styles & Tones', rows: 10 },
  { dimension: 'Campaign Contexts', rows: 10 },
  { dimension: 'Channel Environments', rows: 26 },
  { dimension: 'Dynamic Parameters', rows: 10 },
]

/** Brand branches: the same media pipeline as Wellness, fed by his workbook dimensions (our draft grouping). */
export const BRAND_BRANCHES: { name: string; feeds: string[] }[] = [
  { name: 'Goals', feeds: ['Brand Outcomes', 'Audience Emotions & States'] },
  { name: 'Script', feeds: ['Brand Mechanisms', 'Messaging Methods', 'Messaging Techniques', 'Narrative Frameworks'] },
  { name: 'Voice', feeds: ['Brand Archetypes', 'Brand Styles & Tones'] },
  { name: 'Music', feeds: ['Brand Styles & Tones'] },
  { name: 'Image', feeds: ['Brand Styles & Tones', 'Brand Archetypes'] },
  { name: 'Video', feeds: ['Brand Styles & Tones', 'Dynamic Parameters'] },
  { name: 'Channels', feeds: ['Campaign Contexts', 'Channel Environments', 'Marketing Mechanics'] },
  { name: 'Skills', feeds: ['Audience Development Skills'] },
]

export function trees(): Tree[] {
  const short = (f: AkpFamily, n = 3) => layersOf(f).slice(0, n)
  return [
    {
      fn: 'wellness', name: 'Wellness', purpose: 'Makes media for the product',
      branches: [
        { name: 'Goals', leaves: ['StateFlip', 'Step X', 'Step Y', 'Step Z'], count: countFamily('goal') },
        { name: 'Script', leaves: SCRIPT_SUBDIMENSIONS, count: countFamily('script') },
        { name: 'Voice', leaves: short('voice'), count: countFamily('voice') },
        { name: 'Music', leaves: short('music'), count: countFamily('music') },
        { name: 'Image', leaves: short('image'), count: countFamily('image') },
        { name: 'Video', leaves: short('video'), count: countFamily('video') },
      ],
    },
    {
      fn: 'product', name: 'Product', purpose: 'How the app helps',
      branches: PRODUCT_BRANCHES.map((b) => ({ name: b.name, leaves: b.layers, count: countLayers('product', b.layers) })),
    },
    {
      fn: 'business', name: 'Business', purpose: 'How the company earns',
      branches: BUSINESS_BRANCHES.map((b) => ({ name: b.name, leaves: b.layers, count: countLayers('business', b.layers) })),
    },
    {
      fn: 'brand', name: 'Brand', purpose: 'Makes media for marketing',
      branches: BRAND_BRANCHES.map((b) => ({ name: b.name, leaves: b.feeds })),
    },
  ]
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
