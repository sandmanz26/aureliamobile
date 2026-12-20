/**
 * Admin → AI brain → API Hub (U196, J269; A48 + A47). Pure data, no React.
 *
 * The API Hub is the Cost report's supplier catalogue (`costModel.ts`
 * SUPPLIERS, never a second copy) seen per task, plus two tasks the cost
 * model does not price (analysis, embeddings). The AI-model tournament (A47)
 * is a simulation on top: every quality score is an ASSUMPTION, every price
 * is a LIST PRICE from the catalogue, every result is COMPUTED with the
 * existing cost model (`chapterCost`, `costPerFlipAt`). A real tournament
 * needs the backend and real users.
 *
 * Nothing calls any supplier's API yet: "in use" means "the cost model's
 * default (Balanced preset)", not a live integration.
 */
import {
  MEDIA,
  PRESETS,
  SUPPLIERS,
  chapterCost,
  presetInputs,
  total,
  type Media,
  type MediaCost,
  type Supplier,
} from './costModel'
import { MODEL_MINUTES, costPerFlipAt } from './chapters'
import { mediaFramework, type ProducedMedia } from './mediaFrameworks'

/** How a hand-entered or derived figure was made. */
export type FigureLabel = 'list-price' | 'assumption' | 'computed'
export const FIGURE_LABEL_TEXT: Record<FigureLabel, string> = {
  'list-price': 'List price',
  assumption: 'Assumption',
  computed: 'Computed',
}

export type Task = Media | 'analysis' | 'embeddings'
export const TASKS: Task[] = [...MEDIA, 'analysis', 'embeddings']
export const TASK_LABEL: Record<Task, string> = {
  script: 'Script (LLM)',
  voice: 'Voice (TTS)',
  music: 'Music',
  image: 'Image',
  video: 'Video',
  analysis: 'Analysis (LLM)',
  embeddings: 'Embeddings',
}

export type Fn = 'wellness' | 'brand' | 'product' | 'business' | 'analysis'
export const FUNCTIONS: Fn[] = ['wellness', 'brand', 'product', 'business', 'analysis']
export const FUNCTION_LABEL: Record<Fn, string> = { wellness: 'Wellness', brand: 'Brand', product: 'Product', business: 'Business', analysis: 'Analysis' }

/** What each task does for each function (our plan; nothing is live). Empty = not used. */
export const TASK_USAGE: Record<Task, Partial<Record<Fn, string>>> = {
  script: {
    wellness: 'Writes every chapter script from the Production Brief',
    brand: 'Ad and post copy from Brand AKPs',
    product: 'Onboarding and in-app copy variants',
    business: 'Buyer-agent role-play (the iteration engine)',
  },
  voice: { wellness: 'Speaks every chapter', brand: 'Voice-overs for ads and reels' },
  music: { wellness: 'Bed under each chapter', brand: 'Ad and reel soundtrack' },
  image: { wellness: 'Chapter cover', brand: 'Ad and post visuals', product: 'Session cards in the app' },
  video: { brand: 'Short ads and reels (off in the MVP for chapters)' },
  analysis: {
    wellness: 'Reads check-ins: did the state move?',
    brand: 'Brand awareness across organic channels (mentions, share of voice, search interest) and marketing performance: CAC, LTV and LTV:CAC per channel',
    product: 'Clusters feedback and funnel drop-offs',
    business: 'Summarises buyer-agent runs; CAC and LTV by segment',
    analysis: 'The AI judge of the tournament; report summaries',
  },
  embeddings: { wellness: 'Finds the right AKPs for a person (retrieval)', brand: 'Groups organic mentions and comments by theme', analysis: 'Groups similar check-ins and feedback' },
}

export type Status = 'in-use' | 'candidate' | 'not-integrated'
export const STATUS_TEXT: Record<Status, string> = {
  'in-use': 'Planned default · not connected',
  candidate: 'Candidate',
  'not-integrated': 'Not integrated',
}
export const STATUS_NOTE = 'No supplier API is called yet: "planned default" means the cost model uses it for its estimates ("Balanced", the middle of the Cost report’s price options); nothing is connected, "candidate" that it is priced in the catalogue, "not integrated" that it is listed only.'

const BALANCED = PRESETS.find((p) => p.id === 'balanced')!

/** An integration checklist per vendor. Every line is to be confirmed when we sign up (assumption from the vendor's public pages). */
export interface Checklist {
  apiKey: string
  rateLimits: string
  licence: string
}
export const VENDOR_CHECKLIST: Record<string, Checklist> = {
  Anthropic: { apiKey: 'Console API key (per workspace)', rateLimits: 'Per-tier tokens and requests a minute; rises with spend', licence: 'Commercial use under the API terms; no training on API data by default' },
  OpenAI: { apiKey: 'Platform API key (per project)', rateLimits: 'Per-tier limits per model', licence: 'Commercial use; TTS output must be disclosed as AI voice' },
  ElevenLabs: { apiKey: 'xi-api-key on a paid plan', rateLimits: 'Concurrent requests capped by plan', licence: 'Commercial use on paid plans; cloning a real voice needs that person’s consent' },
  Google: { apiKey: 'Cloud project + service account, or AI Studio key', rateLimits: 'Per-project quotas; raise by request', licence: 'Commercial use on the paid tier; enterprise data terms' },
  'Stability AI': { apiKey: 'Platform API key, prepaid credits', rateLimits: 'Requests a 10 s window per key', licence: 'Commercial use on a paid membership; trained on licensed music' },
  'Black Forest Labs': { apiKey: 'BFL API key, prepaid credits', rateLimits: 'Concurrent tasks per key', licence: 'API output usable commercially; the open [dev] weights have a different licence' },
  'Stock library': { apiKey: 'None (files bought once)', rateLimits: 'None', licence: 'Read the library licence: app distribution, streaming and per-seat terms' },
  '—': { apiKey: 'None', rateLimits: 'None', licence: 'None' },
}

/** Suppliers the cost model does not price (analysis, embeddings). List prices, not re-read today. */
export interface ExtraSupplier {
  id: string
  task: 'analysis' | 'embeddings'
  name: string
  vendor: string
  price: string
  date: string
  sourceUrl: string
  /** The catalogue supplier this reuses, if any. */
  reuses?: string
}
export const EXTRA_SUPPLIERS: ExtraSupplier[] = [
  { id: 'analysis-haiku', task: 'analysis', name: 'Claude Haiku 5.5', vendor: 'Anthropic', price: '$0.10 in / $0.50 out per million tokens', date: 'Nov 2026 (wiki research notes)', sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing', reuses: 'haiku-5.5' },
  { id: 'analysis-sonnet', task: 'analysis', name: 'Claude Sonnet 5 (AI judge)', vendor: 'Anthropic', price: '$2 in / $10 out per million tokens', date: 'Nov 2026 (wiki research notes)', sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing', reuses: 'sonnet-5' },
  { id: 'emb-openai-small', task: 'embeddings', name: 'OpenAI text-embedding-3-small', vendor: 'OpenAI', price: '$0.02 per million tokens', date: 'last known list price, not re-read 4 Dec 2026', sourceUrl: 'https://developers.openai.com/api/docs/pricing' },
  { id: 'emb-google', task: 'embeddings', name: 'Google Gemini embedding', vendor: 'Google', price: 'about $0.15 per million tokens', date: 'last known list price, not re-read 4 Dec 2026', sourceUrl: 'https://aistudio.google.com/docs/pricing' },
]

/** One row of the hub: a supplier for one task. */
export interface HubEntry {
  id: string
  task: Task
  name: string
  vendor: string
  price: string
  /** company-price → list price; the catalogue's estimates stay estimates. */
  priceLabel: 'list price' | 'estimate'
  date: string
  sourceUrl: string
  status: Status
  /** The media-framework step that calls this supplier, or the Script cascade. */
  step: { label: string; to: string }
  checklist: Checklist
  pros: string[]
  cons: string[]
}

/** The step in our pipeline a task's supplier serves. */
export function pipelineStep(task: Task): { label: string; to: string } {
  if (task === 'script') return { label: 'Script cascade, step 16 (the script)', to: '/admin/session-builder' }
  if (task === 'analysis') return { label: 'Check-in → Learn (pipeline end)', to: '/admin/session-builder' }
  if (task === 'embeddings') return { label: 'AKPs → Production Brief (retrieval)', to: '/admin/session-builder' }
  const f = mediaFramework(task as ProducedMedia)
  const s = f.steps.find((x) => x.callsSupplier) ?? f.steps[0]
  return { label: `${f.title} step ${s.n}: ${s.name}`, to: '/admin/session-builder' }
}

function statusOf(s: Supplier): Status {
  if (s.id === 'none-video') return 'not-integrated'
  return BALANCED.models[s.media] === s.id ? 'in-use' : 'candidate'
}

export function hubEntries(): HubEntry[] {
  const fromCatalogue: HubEntry[] = SUPPLIERS.map((s) => ({
    id: s.id, task: s.media, name: s.name, vendor: s.vendor, price: s.price,
    priceLabel: s.label === 'company-price' ? 'list price' : 'estimate',
    date: s.date, sourceUrl: s.sourceUrl, status: statusOf(s), step: pipelineStep(s.media),
    checklist: VENDOR_CHECKLIST[s.vendor] ?? VENDOR_CHECKLIST['—'], pros: s.pros, cons: s.cons,
  }))
  const extra: HubEntry[] = EXTRA_SUPPLIERS.map((e) => ({
    id: e.id, task: e.task, name: e.name, vendor: e.vendor, price: e.price, priceLabel: 'list price',
    date: e.date, sourceUrl: e.sourceUrl, status: e.reuses ? 'candidate' : 'not-integrated', step: pipelineStep(e.task),
    checklist: VENDOR_CHECKLIST[e.vendor], pros: [], cons: [],
  }))
  return [...fromCatalogue, ...extra]
}

export function hubSummary() {
  const e = hubEntries()
  return {
    suppliers: e.length,
    vendors: new Set(e.filter((x) => x.vendor !== '—').map((x) => x.vendor)).size,
    tasks: TASKS.length,
    inUse: e.filter((x) => x.status === 'in-use').length,
    candidates: e.filter((x) => x.status === 'candidate').length,
    notIntegrated: e.filter((x) => x.status === 'not-integrated').length,
  }
}

/* ============================================== The AI-model tournament (A47) */

/** Quality signals and their weights inside the quality score (assumption). */
export const QUALITY_SIGNALS: { id: string; name: string; weight: number; how: string }[] = [
  { id: 'completion', name: 'Completion rate', weight: 0.3, how: 'Share of chapters played to the end' },
  { id: 'uplift', name: 'Check-in uplift', weight: 0.35, how: 'Score after − score before, at the next check-in' },
  { id: 'rating', name: 'Rating', weight: 0.15, how: 'The person’s thumbs or stars on the chapter' },
  { id: 'judge', name: 'AI judge', weight: 0.2, how: 'A second model scores against the script and safety rules' },
]

/**
 * Assumed quality per supplier, 0–100: our prior of how the four signals
 * would come out, from tier and public reputation. ASSUMPTION; replaced by
 * measured signals once real users play chapters.
 */
export const ASSUMED_QUALITY: Record<string, number> = {
  'haiku-5.5': 62, 'sonnet-5': 80, 'opus-5.5': 88,
  'tts-1': 55, 'tts-1-hd': 62, 'eleven-flash': 76, 'eleven-v3': 90, 'google-chirp': 72,
  'music-library': 60, 'stable-audio': 68, 'eleven-music': 78,
  'flux-dev': 66, 'flux-pro': 78, 'nano-banana-2': 76, 'nano-banana-pro': 86, 'gpt-image-2': 77,
  'none-video': 40, 'omni-video': 60,
}

/** The spec's reward and prune rule (spec PDF p.5, as the foundation audit read it). */
export const SPEC_RULE = 'Spec (p.5): reward weights wu 10 (uplift), wp 4 (progress), wk 1.5 (cost); prune an arm when its report rate is above 8% or its gap to the leader above 0.35.'

export const TOURNAMENT_MEDIA: Media[] = MEDIA

/** Cost of one media in a 10-minute chapter with the Balanced personalisation and cache (COMPUTED). */
export function mediaCostWith(media: Media, supplierId: string, minutes = MODEL_MINUTES): number {
  const inputs = presetInputs(BALANCED, minutes)
  return chapterCost({ ...inputs, models: { ...inputs.models, [media]: supplierId } })[media]
}

export interface Arm {
  id: string
  name: string
  quality: number
  cost: number
  /** 0–1: cheapest arm = 1. */
  costScore: number
  /** 0–100. */
  score: number
}

/** A cent added to every cost so a free arm does not make every paid one score 0 (assumption). */
export const COST_FLOOR = 0.01

/** Score = w × quality + (1 − w) × cost score, where cost score = (cheapest + 1¢) ÷ (this arm's cost + 1¢). */
export function arms(media: Media, qualityWeight: number): Arm[] {
  const list = SUPPLIERS.filter((s) => s.media === media)
  const costs = list.map((s) => mediaCostWith(media, s.id))
  const cheapest = Math.min(...costs)
  return list
    .map((s, i) => {
      const cost = costs[i]
      const costScore = (cheapest + COST_FLOOR) / (cost + COST_FLOOR)
      const quality = ASSUMED_QUALITY[s.id] ?? 50
      return { id: s.id, name: s.name, quality, cost, costScore, score: qualityWeight * quality + (1 - qualityWeight) * costScore * 100 }
    })
    .sort((a, b) => b.score - a.score)
}

export function champions(qualityWeight: number): Record<Media, string> {
  const out = {} as Record<Media, string>
  for (const m of MEDIA) out[m] = arms(m, qualityWeight)[0].id
  return out
}

export interface TournamentEffect {
  champions: Record<Media, string>
  champion: MediaCost
  balanced: MediaCost
  perChapter: number
  balancedPerChapter: number
  perFlip: number
  balancedPerFlip: number
}

/** The champion set against the Balanced preset: per 10-minute chapter, and per StateFlip with the sleep model (COMPUTED). */
export function tournamentEffect(qualityWeight: number, minutes = MODEL_MINUTES): TournamentEffect {
  const ch = champions(qualityWeight)
  const base = presetInputs(BALANCED, minutes)
  const champion = chapterCost({ ...base, models: ch })
  const balanced = chapterCost(base)
  const perChapter = total(champion)
  const balancedPerChapter = total(balanced)
  return {
    champions: ch, champion, balanced, perChapter, balancedPerChapter,
    perFlip: costPerFlipAt(perChapter), balancedPerFlip: costPerFlipAt(balancedPerChapter),
  }
}

export const DEFAULT_QUALITY_WEIGHT = 0.7

export const TOURNAMENT_LIMITS = [
  'A real tournament needs the backend (to call the suppliers and log every chapter) and real users (to produce completion, check-in uplift and ratings). Neither exists yet.',
  'Quality scores here are our assumption; the four signals are not measured.',
  'Prices are the catalogue’s list prices; usage is the cost model’s 10-minute Balanced chapter.',
  'The AI judge would be a model scoring other models’ output: useful early, but it must be checked against people.',
]
