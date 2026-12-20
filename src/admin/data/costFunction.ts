import { ANCHORS, DEFAULT_GOAL, MEASURED_2025, PRESETS, STAGES as COST_STAGES, chapterCost, measuredAverage, presetInputs, revenue as revenueOf, supplier, total, type Media, type Stage } from './costModel'
import { planFlip, sleepFlip } from './flipModel'

/**
 * The Cost report's cost function (U162, J216), on its own so that a page that is not a report (the Simulation Board,
 * J441) can reuse the same numbers without loading every report's data. `reportSummaries.ts` re-exports it unchanged;
 * the report reads it from there. Moved, not changed: `harmony.test.ts` and `reportSummaries.test.ts` still pin it.
 */

const pct = (x: number) => `${Math.round(x * 100)}%`

/** What kind of number each Cost report summary tile is (the tiles' badges; the Simulation Board labels its own the same). */
export const COST_TILE_BADGE = { chapter: 'estimate', flip: 'prediction', profit: 'scenario', when: 'scenario' } as const

/** The middle option of AI suppliers, the preset the Cost report prices with. */
export const BALANCED_PRESET = PRESETS.find((p) => p.id === 'balanced')!
const BALANCED = BALANCED_PRESET

export type CostSourceId = 'suppliers' | 'estimates' | 'model' | 'measured-2025' | 'spec'

export interface CostTerm {
  id: string
  label: string
  value: string
  source: CostSourceId
  /** Where in that source, in a few words. */
  from: string
  /** The business owner's plan for the same number, shown beside ours (U162). */
  plan?: string
  /** A result term (right column) rather than an input (middle). */
  result?: boolean
}

export interface CostFunction {
  terms: CostTerm[]
  chapter: number
  /** Chapters to good sleep for the middle person of the sleep group (the StateFlips model). */
  chapters: number
  /** Chapters played per person who starts, on average (the cost basis). */
  chaptersPlayed: number
  journey: number
  flip: number
  costPerFlip: number
  revenue: number
  profitPerFlip: number
  measuredPerSessionEur: number
  /** The business owner's plan for chapters, chance and cost per StateFlip at this stage. */
  plan: { chapters: number; chance: number; costPerFlip: number }
}

export const usd = (x: number) => (!isFinite(x) ? '—' : `${x < 0 ? '−' : ''}$${Math.abs(x) < 0.1 && x !== 0 ? Math.abs(x).toFixed(3) : Math.abs(x).toFixed(2)}`)

/**
 * The cost of helping one person sleep well at a stage (U162, J216): the cost
 * per chapter from the supplier catalogue (Balanced, 10 minutes), and the
 * chapters, chance and cost per StateFlip from the one StateFlips model
 * (flipModel.sleepFlip: the 90 people of the sleep group, each with their own
 * start, pace and chance). The plan's flat 42 chapters and 54% are shown
 * beside ours, never instead of them.
 */
export function costFunction(stage: Stage = 1): CostFunction {
  const inputs = presetInputs(BALANCED, 10)
  const media = chapterCost(inputs)
  const noCache = chapterCost({ ...inputs, cacheHit: 0 })
  const sf = sleepFlip(stage)
  const plan = planFlip(stage)
  const chapter = sf.costPerChapter
  const journey = chapter * sf.chaptersPlayed
  const revenue = revenueOf(DEFAULT_GOAL.anchor, sf.chapters / DEFAULT_GOAL.chaptersPerWeek, sf.chance)
  const profitPerFlip = (revenue - journey) / sf.chance
  const term = (m: Media): CostTerm => {
    const s = supplier(BALANCED.models[m])
    return { id: m, label: m === 'script' ? 'Script (written by AI)' : m === 'voice' ? 'Voice' : m === 'music' ? 'Music' : 'Picture', value: usd(media[m]), source: s.label === 'estimate' ? 'estimates' : 'suppliers', from: `${s.name}, ${s.date.split(' (')[0]}` }
  }
  const saving = total(noCache) - total(media)
  const terms: CostTerm[] = [
    ...(['script', 'voice', 'music', 'image'] as Media[]).map(term),
    { id: 'cache', label: 'Minus reused music and pictures', value: `−${usd(saving)}`, source: 'estimates', from: `${pct(BALANCED.cacheHit)} of music and pictures made once, used again` },
    { id: 'stage', label: 'Discount as the AI learns', value: `× ${COST_STAGES[stage].costFactor}`, source: 'spec', from: `Learning stage ${stage}, from the business owner’s plan` },
    { id: 'chapters', label: 'Chapters until sleep is good, middle person', value: `${sf.chapters}`, source: 'model', from: `${sf.people} people with bad sleep, each from their own start to 85 of 100`, plan: `${plan.chapters}, everyone from 25` },
    { id: 'played', label: 'Chapters played per person, on average', value: sf.chaptersPlayed.toFixed(1), source: 'model', from: 'People who stop early cost only what they played' },
    { id: 'flip', label: 'Chance it works', value: pct(sf.chance), source: 'model', from: `Average of the ${sf.people} people’s own chances: how often they listen, how ready, how bad, whether audio suits them`, plan: pct(plan.chance) },
    { id: 'price', label: 'Price', value: usd(revenue), source: 'spec', from: `${ANCHORS[DEFAULT_GOAL.anchor].label.replace(' (spec)', '')} × chance it works` },
    { id: 'fees', label: 'Fees', value: '$0 (not modelled)', source: 'estimates', from: 'App store, payment and coach fees not counted yet' },
    { id: 'r-chapter', label: 'Cost per chapter', value: usd(chapter), source: 'estimates', from: 'Script + voice + music + picture − reuse', result: true },
    { id: 'r-journey', label: 'Cost of the chapters one person plays', value: usd(journey), source: 'estimates', from: 'Chapters played × cost per chapter', result: true },
    { id: 'r-flip', label: 'Cost per person helped (per StateFlip)', value: usd(sf.costPerFlip), source: 'model', from: 'Chapters played × cost per chapter ÷ chance it works', plan: usd(plan.costPerFlip), result: true },
    { id: 'r-profit', label: 'Profit per person helped', value: usd(profitPerFlip), source: 'spec', from: 'Price − cost − fees, per person helped', result: true },
    { id: 'r-2025', label: 'Last year’s real bills, per session', value: `€${measuredAverage().toFixed(2)}`, source: 'measured-2025', from: `The ${MEASURED_2025.campaigns.length} biggest batches in the old system, video included`, result: true },
  ]
  return { terms, chapter, chapters: sf.chapters, chaptersPlayed: sf.chaptersPlayed, journey, flip: sf.chance, costPerFlip: sf.costPerFlip, revenue, profitPerFlip, measuredPerSessionEur: measuredAverage(), plan }
}

/** The first stage at which a flip makes money, or null. */
export function breakEvenStage(): Stage | null {
  return ([1, 2, 3] as Stage[]).find((s) => costFunction(s).profitPerFlip >= 0) ?? null
}
