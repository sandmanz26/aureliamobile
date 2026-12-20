/**
 * The universal AKP naming (U181, J240): proposal 2.0's taxonomy
 * (akpProposal2.ts, /admin/akp-proposal-2) applied to every AKP as extra
 * fields beside the old ones. Approved in principle by the business owner
 * (docs/briefs/2026-12-03-akp-naming-feedback.md); nothing old is removed:
 * `legacyId` keeps today's id, and family, layer and modality stay.
 *
 * Function → Dimension → Layer → AKP. Universal id = FUNCTION-LAYER-NUMBER,
 * e.g. WL-MET-012, numbered in catalogue order inside each function+layer,
 * so the same catalogue always gets the same ids.
 *
 * Pure: only types from akps.ts (akps.ts imports this, not the other way).
 */

import type { Akp, AkpFamily } from './akps'

export type UniversalFunction = 'Wellness' | 'Product' | 'Business' | 'Brand' | 'Analysis'
export const UNIVERSAL_FUNCTIONS: UniversalFunction[] = ['Wellness', 'Product', 'Business', 'Brand', 'Analysis']
export const FUNCTION_CODE: Record<UniversalFunction, string> = { Wellness: 'WL', Product: 'PR', Business: 'BZ', Brand: 'BR', Analysis: 'AN' }
export const FUNCTION_PLAIN: Record<UniversalFunction, string> = {
  Wellness: 'Makes media for the product',
  Product: 'How the app helps',
  Business: 'How the company earns',
  Brand: 'Makes media for marketing',
  Analysis: 'Signals: how an effect is read',
}

export type UniversalLayer = 'Outcome' | 'Mechanism' | 'Method' | 'Technique' | 'Skill' | 'Person context' | 'Signal'
export const UNIVERSAL_LAYERS: UniversalLayer[] = ['Outcome', 'Mechanism', 'Method', 'Technique', 'Skill', 'Person context', 'Signal']
export const LAYER_CODE: Record<UniversalLayer, string> = { Outcome: 'OUT', Mechanism: 'MEC', Method: 'MET', Technique: 'TEC', Skill: 'SKL', 'Person context': 'CTX', Signal: 'SIG' }

export type Media = 'script' | 'voice' | 'music' | 'image' | 'video'
export const MEDIA: Media[] = ['script', 'voice', 'music', 'image', 'video']

/**
 * Today's layer name → its universal layer. First matching rule wins; the
 * family decides the two non-AKP buckets (identity → person context,
 * analysis → signal).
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
/**
 * Inside Business: B2C, B2B, B2B2C (U184, J244). The business owner: "Business is
 * business. Inside its.. b2c..b2b etc", and of proposal 2.0's tree: "I like this
 * structure". So the tree's branches stay (Goals, Channels, Pricing, Retention,
 * Growth tests) and the business model is a second level, the AKP's `uSub`
 * (segment), inside every branch. Why inside every branch and not only Channels:
 * the data cuts across them (Channels holds all three models; Pricing has an
 * employer seat and a retreat box; Growth tests holds the B2B features and the
 * employer and clinician pilots).
 *
 *   B2C    the person finds Aurelia and pays for it themselves (stores, creators, podcasts, search)
 *   B2B    an organisation buys Aurelia for its own people (employer, EAP, university, clinician licence)
 *   B2B2C  a partner hands Aurelia to its own customers or members (insurer, clinic, gym, studio,
 *          pharmacy, telehealth, retreat centre, hotel), the model of the B2B2C research
 *   Shared what every model runs on (funnel stages, most pricing, retention, unit economics)
 *
 * The rule is deterministic, first match wins:
 *   1. a channel (BZ-CHnn) and its eight channel × stage plays (BZ-CHnn-xx) take the channel's model (BUSINESS_CHANNEL_MODEL);
 *   2. a name that names one model: employer / employee / clinician / seat → B2B, retreat → B2B2C, creator → B2C;
 *   3. otherwise the layer: B2B feature → B2B; Objection handler and Experiment design → B2C
 *      (a person deciding to buy, a consumer test); Funnel stage, Pricing, Retention lever and
 *      Unit economics metric → Shared.
 * Our draft rule; his to correct.
 */
export type BusinessModel = 'B2C' | 'B2B' | 'B2B2C' | 'Shared'
export const BUSINESS_MODELS: BusinessModel[] = ['B2C', 'B2B', 'B2B2C', 'Shared']
export const BUSINESS_MODEL_PLAIN: Record<BusinessModel, string> = {
  B2C: 'The person finds us and pays',
  B2B: 'An organisation buys for its people',
  B2B2C: 'A partner offers us to its customers',
  Shared: 'What every model runs on',
}
/** The 20 drafted channels (BZ-CH01–20) → their model. */
export const BUSINESS_CHANNEL_MODEL: Record<string, BusinessModel> = {
  'BZ-CH01': 'B2B', // Employer wellbeing benefit
  'BZ-CH02': 'B2B2C', // Health insurer member perk
  'BZ-CH03': 'B2B2C', // Therapist referral
  'BZ-CH04': 'B2B2C', // Clinic waiting-room code
  'BZ-CH05': 'B2B', // University student services
  'BZ-CH06': 'B2B2C', // Gym membership add-on
  'BZ-CH07': 'B2B2C', // Yoga studio partner
  'BZ-CH08': 'B2B', // Employee assistance programme
  'BZ-CH09': 'B2B2C', // Pharmacy partnership
  'BZ-CH10': 'B2B2C', // Telehealth bundle
  'BZ-CH11': 'B2C', // Wearable app marketplace
  'BZ-CH12': 'B2C', // Apple Health listing
  'BZ-CH13': 'B2C', // App Store organic
  'BZ-CH14': 'B2C', // Google Play organic
  'BZ-CH15': 'B2C', // Creator partnerships
  'BZ-CH16': 'B2C', // Podcast sponsorship
  'BZ-CH17': 'B2C', // Newsletter swaps
  'BZ-CH18': 'B2C', // Search via the wiki
  'BZ-CH19': 'B2B2C', // Retreat centres (retreat in a box)
  'BZ-CH20': 'B2B2C', // Hotel in-room wellness
}
const BUSINESS_LAYER_MODEL: Record<string, BusinessModel> = {
  'B2B feature': 'B2B',
  'Objection handler': 'B2C',
  'Experiment design': 'B2C',
  'Funnel stage': 'Shared',
  Pricing: 'Shared',
  'Retention lever': 'Shared',
  'Unit economics metric': 'Shared',
}

export function businessModel(a: { id: string; name: string; layer: string }): BusinessModel {
  const ch = /^BZ-CH\d{2}/.exec(a.id)?.[0]
  if (ch && BUSINESS_CHANNEL_MODEL[ch]) return BUSINESS_CHANNEL_MODEL[ch]
  if (/employer|employee|clinician|\bseat/i.test(a.name)) return 'B2B'
  if (/retreat/i.test(a.name)) return 'B2B2C'
  if (/creator/i.test(a.name)) return 'B2C'
  return BUSINESS_LAYER_MODEL[a.layer] ?? 'Shared'
}

export const BUSINESS_BRANCHES: { name: string; layers: string[] }[] = [
  { name: 'Goals', layers: ['Funnel stage'] },
  { name: 'Channels', layers: ['B2B2C channel', 'Channel × stage play'] },
  { name: 'Pricing', layers: ['Pricing', 'Unit economics metric'] },
  { name: 'Retention', layers: ['Retention lever', 'Objection handler'] },
  { name: 'Growth tests', layers: ['Experiment design', 'B2B feature'] },
]
/** Today's drafted Brand layers → the Brand tree's branches (same media pipeline as Wellness, D9). */
export const BRAND_LAYER_BRANCH: Record<string, string> = {
  'Campaign goals': 'Goals',
  'Audience affect / cognitive states': 'Goals',
  'Cognitive / emotional levers': 'Script',
  'Macro strategies': 'Script',
  'Tactical units': 'Script',
  'Story arcs': 'Script',
  'Persona voices': 'Voice',
  'Emotional aesthetics': 'Image',
  'Real-time adaptive knobs': 'Video',
  'Functional causal levers': 'Channels',
  'Situational anchors': 'Channels',
  'Delivery ecosystems': 'Channels',
  'Long-term growth vectors': 'Skills',
}

/**
 * His 13 workbook dimensions (the imported rows, U183) → the one Brand branch they count under in the
 * canonical tree (U184). Exclusive, so every node has a count that adds up; BRAND_BRANCHES below still
 * says which dimensions *feed* each media step (a dimension can feed several).
 */
export const BRAND_DIM_BRANCH: Record<string, string> = {
  'Brand Outcomes': 'Goals',
  'Buyer StateFlips': 'Goals',
  'Brand Mechanisms': 'Script',
  'Messaging Methods': 'Script',
  'Messaging Techniques': 'Script',
  'Narrative Frameworks': 'Script',
  'Brand Archetypes': 'Voice',
  'Brand Styles & Tones': 'Music',
  'Dynamic Parameters': 'Video',
  'Campaign Contexts': 'Channels',
  'Channel Environments': 'Channels',
  'Marketing Mechanics': 'Channels',
  'Audience Development Skills': 'Skills',
}
/** The Brand tree's branches in order (proposal 2.0). */
export const BRAND_BRANCH_ORDER = ['Goals', 'Script', 'Voice', 'Music', 'Image', 'Video', 'Channels', 'Skills'] as const

/** His Brand & Marketing workbook: 13 dimensions, rows filled (from the .md summary; the import U183 reads the same 215 rows). */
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

const WELLNESS_DIM: Partial<Record<AkpFamily, string>> = { goal: 'Goals', script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video', identity: 'Person context' }
const BRANCH_MEDIA: Record<string, Media> = { Script: 'script', Voice: 'voice', Music: 'music', Image: 'image', Video: 'video' }

export function universalFunction(family: AkpFamily): UniversalFunction {
  if (family === 'product') return 'Product'
  if (family === 'business') return 'Business'
  if (family === 'brand') return 'Brand'
  if (family === 'analysis') return 'Analysis'
  return 'Wellness'
}

export function universalDimension(family: AkpFamily, layer: string): string {
  if (WELLNESS_DIM[family]) return WELLNESS_DIM[family]!
  const find = (bs: { name: string; layers: string[] }[], fallback: string) => bs.find((b) => b.layers.includes(layer))?.name ?? fallback
  if (family === 'product') return find(PRODUCT_BRANCHES, 'Platform')
  if (family === 'business') return find(BUSINESS_BRANCHES, 'Growth tests')
  if (family === 'brand') return BRAND_LAYER_BRANCH[layer] ?? 'Script'
  // Analysis: the engine that reads the signal ("TheraGPS “Governor” · Route position" → "TheraGPS").
  return layer.split(/[ ·“]/)[0] || 'Signals'
}

export interface Universal {
  uFunction: UniversalFunction
  uDimension: string
  /** The second level inside a dimension: Business's segment (B2C / B2B / B2B2C / Shared), PathAtlas's category, a Brand workbook dimension. */
  uSub?: string
  uLayer: UniversalLayer
  /** Script, voice, music, image or video, where the AKP makes one. */
  media?: Media
}

export function universalOf(a: Pick<Akp, 'family' | 'layer' | 'modality'> & Partial<Pick<Akp, 'id' | 'name'>>): Universal {
  const uDimension = universalDimension(a.family, a.layer)
  const media = a.modality !== '—' ? (a.modality.toLowerCase() as Media) : BRANCH_MEDIA[uDimension]
  const uSub = a.family === 'business' ? businessModel({ id: a.id ?? '', name: a.name ?? '', layer: a.layer }) : undefined
  return { uFunction: universalFunction(a.family), uDimension, ...(uSub ? { uSub } : {}), uLayer: universalLayer(a.family, a.layer), ...(media && a.family !== 'goal' && a.family !== 'identity' ? { media } : {}) }
}

export const uIdOf = (fn: UniversalFunction, layer: UniversalLayer, n: number) => `${FUNCTION_CODE[fn]}-${LAYER_CODE[layer]}-${String(n).padStart(3, '0')}`

/**
 * Gives every AKP its universal fields. An AKP that already has a `uId`
 * keeps it (ids are stable); the rest are numbered after the highest number
 * in their function+layer, in list order.
 */
export function withUniversal<T extends Akp>(list: readonly T[]): T[] {
  const top = new Map<string, number>()
  for (const a of list) {
    const m = a.uId && /^([A-Z]{2}-[A-Z]{3})-(\d+)$/.exec(a.uId)
    if (m) top.set(m[1], Math.max(top.get(m[1]) ?? 0, Number(m[2])))
  }
  return list.map((a) => {
    // Imported rows (U183) carry their universal fields from the workbook; keep them.
    if (a.uFixed) return a
    const u = universalOf(a)
    let uId = a.uId
    if (!uId) {
      const key = `${FUNCTION_CODE[u.uFunction]}-${LAYER_CODE[u.uLayer]}`
      const n = (top.get(key) ?? 0) + 1
      top.set(key, n)
      uId = uIdOf(u.uFunction, u.uLayer, n)
    }
    const { media: _old, ...rest } = a
    void _old
    return { ...rest, ...u, uId, legacyId: a.legacyId ?? a.id } as T
  })
}

/** The naming rule: plain English, 4 words or fewer. A report only; names are not rewritten (U181). */
export const NAME_MAX_WORDS = 4
export const nameOk = (name: string) => name.trim().split(/\s+/).filter(Boolean).length <= NAME_MAX_WORDS
