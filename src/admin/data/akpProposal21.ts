/**
 * AKP proposal 2.1 (U199, J275): the business owner's four questions on the 2.0
 * tree (4 Dec, 18.58–19.00) answered as data, so the page draws nothing by hand.
 *
 * - wellnessDepth(): the Wellness tree one level deeper. Every Wellness AKP goes
 *   through universalOf() and is grouped by dimension → universal layer → its own
 *   sheet layer, with real counts and real example names.
 * - business18(): our DRAFT of 18 Business dimensions, from his Marketing ReadMe
 *   types ("same logic for Business"), the Brand workbook, our five Business
 *   branches, the business funnel and the B2B2C report. Each Business AKP lands in
 *   exactly one dimension by BUSINESS_DIM_RULE (first match wins). A proposal only:
 *   the live data and the 2.0 tree are unchanged.
 * - sessionBuild(): the build chain with sleep chapter 7 filled in, read from
 *   exampleBrief() and sleepChapterPlan().
 */
import { LEVELS, trees, type TreeFunction } from './akpProposal2'
import { baseAkps, type Akp } from './akps'
import { BRAND_WORKBOOK, BUSINESS_MODELS, businessModel, universalOf, type BusinessModel, type UniversalLayer } from './akpUniversal'
import { briefLines, exampleBrief, EXAMPLE_CHAPTER, SUPPLIER_TEXT } from './mediaFrameworks'
import { sleepChapterPlan } from './sleepChapterPlan'

/* ======================================================= 1 · Wellness depth */

export const WELLNESS_DIMS = ['Goals', 'Script', 'Voice', 'Music', 'Image', 'Video', 'Person context'] as const
export const DEPTH_LAYERS: UniversalLayer[] = ['Outcome', 'Mechanism', 'Method', 'Technique', 'Skill', 'Person context']

export interface SubBranch { name: string; count: number; examples: string[] }
export interface LayerGroup { layer: UniversalLayer; count: number; subs: SubBranch[] }
export interface DepthDim { name: string; count: number; layers: LayerGroup[] }

/** The person-context sheet has many small "Light · …" groups: shown as one sub-branch so the tree stays readable. */
const subName = (layer: string) => (layer.startsWith('Light ·') || layer === 'Light (group)' ? 'Light traits' : layer)

export function wellnessDepth(list: readonly Akp[] = baseAkps()): DepthDim[] {
  const rows = list.map((a) => ({ a, u: universalOf(a) })).filter((r) => r.u.uFunction === 'Wellness')
  return WELLNESS_DIMS.map((dim) => {
    const mine = rows.filter((r) => r.u.uDimension === dim)
    const layers = DEPTH_LAYERS.map((layer) => {
      const inLayer = mine.filter((r) => r.u.uLayer === layer)
      const names = [...new Set(inLayer.map((r) => subName(r.a.layer)))]
      const subs = names
        .map((name) => {
          const s = inLayer.filter((r) => subName(r.a.layer) === name)
          return { name, count: s.length, examples: s.slice(0, 3).map((r) => r.a.name) }
        })
        .sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))
      return { layer, count: inLayer.length, subs }
    }).filter((g) => g.count > 0)
    return { name: dim, count: mine.length, layers }
  })
}

/* ================================================== 2 · Business, 18 drafted */

export type DimSource = 'his ReadMe' | 'his Brand workbook' | 'his funnel' | 'B2B2C report' | 'ours'

export interface BusinessDimDef {
  id: string
  name: string
  purpose: string
  /** Which of his materials it comes from (or ours). */
  source: DimSource
  /** The type in his ReadMe / workbook it echoes, where there is one. */
  echoes?: string
  /** Rows in his Brand workbook that feed it, where the Business AKPs are still empty. */
  brandFeed?: string
}

/** Our draft, to review. Order = how a business reads: outcome → buyer → offer → channel → plays → keep → grow → test → story. */
export const BUSINESS_18: BusinessDimDef[] = [
  { id: 'BD01', name: 'Business outcomes', purpose: 'What the company must reach: revenue per person, lifetime value, margin, payback.', source: 'his ReadMe', echoes: 'Campaign goals' },
  { id: 'BD02', name: 'Unit costs', purpose: 'What one person and one session cost us: acquisition, generation, audio.', source: 'ours' },
  { id: 'BD03', name: 'Health metrics', purpose: 'The numbers read every week: activation, retention, churn, trial-to-paid.', source: 'ours' },
  { id: 'BD04', name: 'Funnel stages', purpose: 'Visit → aha → felt better → upgrade → referral: where a person is.', source: 'his funnel' },
  { id: 'BD05', name: 'Buyer states', purpose: 'What the buyer feels before buying (sceptical → trusting): Buyer StateFlips.', source: 'his Brand workbook', echoes: 'Audience states', brandFeed: 'Audience Emotions & States' },
  { id: 'BD06', name: 'Levers & objections', purpose: 'The answer that moves a buyer past “too expensive”, “no time”, “AI voice”.', source: 'his ReadMe', echoes: 'Cognitive / emotional levers' },
  { id: 'BD07', name: 'Pricing & packaging', purpose: 'The plans: free tier, monthly, annual, family, student, seats, licences.', source: 'his ReadMe', echoes: 'Macro strategies' },
  { id: 'BD08', name: 'Offers & promotions', purpose: 'Short-term offers: intro month, win-back discount, gift card, credits.', source: 'his ReadMe', echoes: 'Tactical units' },
  { id: 'BD09', name: 'Channels', purpose: 'Where buyers come from: stores, creators, employers, insurers, clinics.', source: 'B2B2C report', echoes: 'Delivery ecosystems' },
  { id: 'BD10', name: 'Acquisition plays', purpose: 'Per channel: the visit, activation and aha play.', source: 'his funnel', echoes: 'Tactical units' },
  { id: 'BD11', name: 'Monetisation plays', purpose: 'Per channel: the upgrade and expansion play.', source: 'his funnel', echoes: 'Tactical units' },
  { id: 'BD12', name: 'Loyalty plays', purpose: 'Per channel: the retention, referral and win-back play.', source: 'his funnel', echoes: 'Tactical units' },
  { id: 'BD13', name: 'Retention habits', purpose: 'What brings a person back: reminders, streaks, widgets, content drops.', source: 'his ReadMe', echoes: 'Situational anchors' },
  { id: 'BD14', name: 'Save & win-back', purpose: 'What stops a cancel or brings a person back: pause, downgrade, renewal notice.', source: 'ours' },
  { id: 'BD15', name: 'Growth vectors', purpose: 'Growth that compounds: referral, sharing, friends, community, NPS.', source: 'his ReadMe', echoes: 'Long-term growth vectors' },
  { id: 'BD16', name: 'B2B product', purpose: 'What an organisation needs to buy: admin, reports, SSO, codes, billing.', source: 'B2B2C report' },
  { id: 'BD17', name: 'Experiments', purpose: 'The tests that tune price, trial, paywall and offers in real time.', source: 'his ReadMe', echoes: 'Real-time adaptive knobs' },
  { id: 'BD18', name: 'Business story & voice', purpose: 'How the company speaks to a buyer: story arc, voice, look.', source: 'his Brand workbook', echoes: 'Story arcs · voices · aesthetics', brandFeed: 'Narrative Frameworks' },
]

const PLAY_DIM: Record<string, string> = { VI: 'BD10', AC: 'BD10', AH: 'BD10', UP: 'BD11', EX: 'BD11', RE: 'BD12', RF: 'BD12', WB: 'BD12' }

/** Our draft mapping rule: every Business AKP → one of the 18 (first match wins). */
export function businessDimOf(a: Pick<Akp, 'id' | 'name' | 'layer'>): string {
  const play = /^BZ-CH\d{2}-([A-Z]{2})$/.exec(a.id)?.[1]
  if (play) return PLAY_DIM[play] ?? 'BD10'
  const nm = a.name.toLowerCase()
  switch (a.layer) {
    case 'B2B2C channel': return 'BD09'
    case 'Funnel stage': return 'BD04'
    case 'Objection handler': return 'BD06'
    case 'Experiment design': return 'BD17'
    case 'B2B feature': return 'BD16'
    case 'Unit economics metric':
      if (/referral|promoter/.test(nm)) return 'BD15'
      if (/lifetime|ltv|average revenue|margin|expansion|payback/.test(nm)) return 'BD01'
      if (/cost/.test(nm)) return 'BD02'
      return 'BD03'
    case 'Pricing':
      return /\boff\b|intro|win-back|gift|grace|pay what|coin|credit/.test(nm) ? 'BD08' : 'BD07'
    case 'Retention lever':
      if (/friend|community|share|live group/.test(nm)) return 'BD15'
      if (/pause|downgrade|renewal|survey|you-asked|surprise/.test(nm)) return 'BD14'
      return 'BD13'
    default: return 'BD17'
  }
}

export interface BusinessDim extends BusinessDimDef {
  count: number
  segments: { segment: BusinessModel; count: number }[]
  examples: string[]
  /** Rows of his Brand workbook that feed it (0 when none). */
  brandRows: number
  status: 'draft, to review'
}

export function business18(list: readonly Akp[] = baseAkps()): BusinessDim[] {
  const biz = list.filter((a) => a.family === 'business')
  return BUSINESS_18.map((d) => {
    const mine = biz.filter((a) => businessDimOf(a) === d.id)
    return {
      ...d,
      count: mine.length,
      segments: BUSINESS_MODELS.map((m) => ({ segment: m, count: mine.filter((a) => businessModel(a) === m).length })),
      examples: mine.slice(0, 3).map((a) => a.name),
      brandRows: d.brandFeed ? BRAND_WORKBOOK.find((w) => w.dimension === d.brandFeed)?.rows ?? 0 : 0,
      status: 'draft, to review',
    }
  })
}

/** His Figma Make prototype's own figures for Business (display only, his numbers, not ours). */
export const PROTOTYPE_BUSINESS = { akps: 1680, champions: 18 }

/* ============================================ 2b · Structure, like-for-like with 2.0 (U205) */

export type DiffMark = 'unchanged' | 'deeper' | 'added' | 'draft' | 'empty'
export interface Branch21 { name: string; count: number; detail?: string; mark: DiffMark }
export interface Tree21 { fn: TreeFunction; name: string; purpose: string; mark: 'unchanged' | 'deeper' | 'changed'; note: string; branches: Branch21[] }

/** 2.1's level chain: 2.0's four levels with Sub-branch added between Layer and AKP (Wellness only). */
export const LEVELS_21: { id: string; added: boolean }[] = [
  ...LEVELS.slice(0, 3).map((l) => ({ id: l.id, added: false })),
  { id: 'Sub-branch', added: true },
  { id: LEVELS[3].id, added: false },
]

/**
 * The AFTER side of the comparison, in the same frame as 2.0's structure (trees()):
 * same four trees in the same order, every count from the catalogue. Wellness keeps
 * its six branches (Person context stays under Analysis, as in 2.0) and gains layers
 * and sub-branches; Business's five branches become the 18 drafted dimensions.
 */
export function structure21(list: readonly Akp[] = baseAkps()) {
  const depth = wellnessDepth(list)
  const biz = business18(list)
  const out: Tree21[] = trees().map((t) => {
    if (t.fn === 'wellness') {
      return {
        fn: t.fn, name: t.name, purpose: t.purpose, mark: 'deeper', note: 'same branches, one level deeper',
        branches: t.branches.map((b) => {
          const d = depth.find((x) => x.name === b.name)
          const subs = d ? d.layers.reduce((s, l) => s + l.subs.length, 0) : 0
          const layers = d?.layers.length ?? 0
          return { name: b.name, count: b.count ?? 0, mark: 'deeper' as const, detail: `${layers} layer${layers === 1 ? '' : 's'} · ${subs} sub-branches` }
        }),
      }
    }
    if (t.fn === 'business') {
      return {
        fn: t.fn, name: t.name, purpose: t.purpose, mark: 'changed', note: `${t.branches.length} branches → ${biz.length} dimensions, our draft`,
        branches: biz.map((d) => ({ name: d.name, count: d.count, mark: d.count === 0 ? ('empty' as const) : ('draft' as const), detail: d.count === 0 ? `fed by ${d.brandRows} rows of your ${d.brandFeed}` : undefined })),
      }
    }
    return { fn: t.fn, name: t.name, purpose: t.purpose, mark: 'unchanged', note: 'unchanged', branches: t.branches.map((b) => ({ name: b.name, count: b.count ?? 0, mark: 'unchanged' as const })) }
  })
  const before = trees()
  const beforeDims = before.reduce((s, t) => s + t.branches.length, 0)
  const dims = out.reduce((s, t) => s + t.branches.length, 0)
  const bizBefore = before.find((t) => t.fn === 'business')!.branches.length
  return {
    trees: out,
    /** Same frame as structureHeadline(): levels, then dimensions in 4 trees. */
    headline: { big: String(LEVELS.length), small: `levels + sub-branches, ${dims} dimensions in ${out.length} knowledge trees` },
    sum: { beforeDims, bizBefore, bizAfter: biz.length, dims },
  }
}

/* ======================================================= 3 · How a session is built */

export interface BuildStage { id: string; name: string; what: string; filled: string }

export function sessionBuild() {
  const b = exampleBrief()
  const plan = sleepChapterPlan()[EXAMPLE_CHAPTER - 1]
  const lead = plan.drivers.find((d) => d.role === 'Leads')!
  const support = plan.drivers.find((d) => d.role === 'Supports')!
  const lines = briefLines(b)
  const line = (label: string) => lines.find((l) => l.label === label)?.text ?? ''
  const stages: BuildStage[] = [
    { id: 'meta', name: 'Meta', what: 'Person context + StateFlip + length', filled: `Sleep StateFlip, ${b.durationS / 60} min, chapter ${b.chapterNumber}; ${b.listener.context}` },
    { id: 'path', name: 'Path', what: 'Stage X/Y/Z from the last check-in score → linked Method/Technique AKPs in DOJO order', filled: `Score ${plan.before.toFixed(1)} → step ${b.step} (${b.causalLayer}); leads ${lead.name} (${lead.id}), supports ${support.name} (${support.id})` },
    { id: 'script', name: 'Script', what: 'A template with slots, filled by AKPs, written by an LLM', filled: line('Script') },
    { id: 'brief', name: 'Production Brief', what: 'One big prompt for every supplier', filled: `${b.briefVersion}, ${b.timeline.length} phases, $${b.cost.totalUsd.toFixed(4)} in all` },
    { id: 'media', name: 'Voice · Music · Image · Video', what: 'Each read from the brief by its own supplier', filled: [line('Voice'), line('Music'), line('Image'), line('Video')].join(' ') },
    { id: 'assembly', name: 'Assembly', what: 'Voice, music and images on one timeline, then the check-in', filled: `${b.timeline.map((s) => s.phase).join(' → ')}; check-in ${b.checkIn.when}` },
  ]
  /** The slots that make the prompt dynamic: refilled per person, per chapter. */
  const slots: { slot: string; from: string; value: string }[] = [
    { slot: '{stateflip}', from: 'the person’s goal', value: 'Sleep: restless nights → restful sleep' },
    { slot: '{chapter}', from: 'the plan', value: `${b.chapterNumber} of ${sleepChapterPlan().length}` },
    { slot: '{score}', from: 'the last check-in', value: `${plan.before.toFixed(1)} (expected ${plan.after.toFixed(1)} after)` },
    { slot: '{step}', from: 'score → X / Y / Z', value: `${b.step} · ${b.causalLayer}` },
    { slot: '{lead_akp}', from: 'Path, DOJO order', value: lead.name },
    { slot: '{support_akp}', from: 'Path', value: support.name },
    { slot: '{minutes}', from: 'preferences + time free today', value: `${b.durationS / 60}` },
    { slot: '{voice}', from: 'preferences (one voice per journey)', value: String(b.layers.voice.spec.persona) },
    { slot: '{when}', from: 'time of day', value: 'bedtime' },
  ]
  const video = list(baseAkps().filter((a) => { const u = universalOf(a); return u.uFunction === 'Wellness' && u.uDimension === 'Video' }))
  return { brief: b, plan, stages, slots, prompt: b.prompt, video, supplier: SUPPLIER_TEXT['video-generation'] }
}

const list = (vs: Akp[]) => ({ count: vs.length, examples: vs.slice(0, 3).map((a) => a.name) })

/* ===================================================== 4 · Defaults and answers */

/** From docs/OPEN-QUESTIONS.md's undecided items, each with our default. */
export const DEFAULTS: { id: string; text: string; short: string }[] = [
  { id: 'AKP-1', short: 'Marketing stays inside Brand (MK- ids)', text: 'We will keep Marketing inside Brand (MK- ids) unless you say otherwise.' },
  { id: 'AKP-4', short: 'PathAtlas frameworks sit under Method', text: 'We will keep PathAtlas frameworks under Method unless you say otherwise.' },
  { id: 'AKP-5', short: 'Techniques match frameworks by shared words', text: 'We will match techniques to frameworks by shared words unless you send the real links.' },
  { id: 'AKP-7', short: 'Foundation 1,000 recomputed over all 4,058, yours first', text: 'We will recompute the Foundation 1,000 over all 4,058 AKPs, your rows first, unless you say otherwise.' },
  { id: 'VOC-1', short: '“Phase” (Mood / Habit / Skill), not “layer”', text: 'We will say Phase (Mood / Habit / Skill) for a chapter’s stage instead of “layer” unless you say otherwise.' },
  { id: 'MED-1', short: 'Scripts at 105 words a minute', text: 'We will write scripts at 105 words a minute (the chapter prompt; the voice AKP says 110) unless you say otherwise.' },
  { id: 'MED-2', short: 'One voice per journey, changeable', text: 'We will give a person one voice for the whole journey, changeable by them, unless you say otherwise.' },
  { id: 'MED-3', short: 'Generated music, commercial licence', text: 'We will use generated music with a commercial licence unless you say otherwise.' },
  { id: 'MED-4', short: 'Wellness is audio + stills; video for Brand', text: 'We will make wellness audio + still images, and keep video for Brand only, unless you say otherwise.' },
  { id: 'BIZ-18', short: 'These 18 Business dimensions until yours arrive', text: 'We will use the 18 Business dimensions drafted here until you send your Figma Make list.' },
]

export const PAGE_PATH = '/admin/akp-proposal-2-1'

export function whatsappMessage(origin = 'https://aurelia') {
  return [
    'Proposal 2.1: what changes on top of 2.0.',
    'Wellness keeps its 6 branches and goes one level deeper (layers and sub-branches with real AKPs); Business’s 5 branches become 18 drafted dimensions until you send yours; Product, Brand and Analysis are unchanged.',
    'Below it: how a session is built (unchanged, for reference) and the defaults we follow unless you say otherwise.',
    `${origin}${PAGE_PATH}`,
  ].join('\n')
}
