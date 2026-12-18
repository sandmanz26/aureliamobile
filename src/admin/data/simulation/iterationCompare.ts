import { median, quantile, signTest } from './learning'

/**
 * Simulation Board (U310, J416): an iteration against its baseline. Iteration 2nd's file carries both arms the generator
 * ran (docs/simulation/board/series-b/iteration2/simulate.mjs): "as-is" (our persona rules, where no rule reads a card)
 * and "assumed" (ASSUMPTION A-card, set before looking, hidden from the brain), each with the baseline and the new
 * iteration, and the same four runs under 20 seeds. Attribution = new iteration − control, where the control is the
 * baseline under the same reality: only the one change differs. Pure; tested in iteration2.test.ts.
 */

export interface CompareMeasures {
  flip: number; care: number; drop: number; played: number
  insightsFired: number; insightsSeen: number; typedAsked: number; typedAnswered: number
  checkins: number; felt: number | null
  goal: number; uplift: number; usd: number; perDollar: number | null; brier: number; velocity: number
}
export interface PersonEnd { outcome: 'flip' | 'care' | 'drop'; ch: number; played: number; seen: number; fired: number }
export interface ComparePerson { id: string; name: string; first: PersonEnd; second: PersonEnd }
export interface CompareArm { first: CompareMeasures; second: CompareMeasures; people: ComparePerson[]; note: string }
export interface CompareSeedRow { seed: string; asIs: { first: CompareMeasures; second: CompareMeasures }; assumed: { first: CompareMeasures; second: CompareMeasures } }
export interface IterationRun {
  n: number
  /** Registry id of the iteration this one is compared with. */
  baseline: string
  change: string
  assumption: { id: string; CARD_NEW: number; CARD_REPEAT: number; set: string; note: string }
  asIs: CompareArm
  assumed: CompareArm
  seeds: { seeds: string[]; note: string; rows: CompareSeedRow[] }
  variant: { same: boolean; note: string }
}

export type Reality = 'asIs' | 'assumed'
export const REALITY_LABEL: Record<Reality, string> = { asIs: 'As our rules are', assumed: 'With assumption A-card' }

const r2 = (x: number) => Math.round(x * 100) / 100
const r3 = (x: number) => Math.round(x * 1000) / 1000
const pct = (x: number) => `${Math.round(x * 100)}%`
const sgn = (x: number, f: (v: number) => string = (v) => `${v}`) => (x > 0 ? `+${f(x)}` : x < 0 ? `−${f(-x)}` : '0')

export type CompareIcon = 'flip' | 'care' | 'drop' | 'play' | 'insight' | 'typed' | 'felt' | 'score' | 'uplift' | 'cost' | 'dollar' | 'brier'
export interface CompareRow {
  id: string
  label: string
  icon: CompareIcon
  get: (m: CompareMeasures) => number | null
  show: (x: number) => string
  /** The difference, formatted. */
  delta: (x: number) => string
  up: boolean
  /** No better or worse: a move here is reported, not judged (U310: a safety pause turning into a stop is not “better”). */
  neutral?: boolean
  tip: string
}

export const COMPARE_ROWS: CompareRow[] = [
  { id: 'flip', label: 'Reached the StateFlip', icon: 'flip', get: (m) => m.flip, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'People of 10 who played every chapter of their plan.' },
  { id: 'care', label: 'Paused for safety', icon: 'care', get: (m) => m.care, show: (x) => `${x}`, delta: (x) => sgn(x), up: false, neutral: true, tip: 'Not judged better or worse: fewer pauses can mean people stopped first. People the brain’s referral rule paused (three falling check-ins, or two very low).' },
  { id: 'drop', label: 'Stopped', icon: 'drop', get: (m) => m.drop, show: (x) => `${x}`, delta: (x) => sgn(x), up: false, tip: 'People who missed more than the tolerated days in a row.' },
  { id: 'played', label: 'Chapters played', icon: 'play', get: (m) => m.played, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Chapters played, all people together.' },
  { id: 'seen', label: 'Insights seen', icon: 'insight', get: (m) => m.insightsSeen, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Insights the brain made from data sources that reached a card the person saw.' },
  { id: 'typed', label: 'Typed answered', icon: 'typed', get: (m) => m.typedAnswered, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Typed questions answered (the playbook’s and the brain’s data asks).' },
  { id: 'felt', label: 'Feels better', icon: 'felt', get: (m) => m.felt, show: pct, delta: (x) => sgn(Math.round(x * 100), (v) => `${v} pts`), up: true, tip: 'Share of answered check-ins where mood after was higher than before.' },
  { id: 'goal', label: 'Goal score', icon: 'score', get: (m) => m.goal, show: (x) => sgn(r2(x)), delta: (x) => sgn(r2(x)), up: true, tip: 'Sum of every moment’s ± points against the brain’s forecast. A card is not a moment, so it scores nothing itself.' },
  { id: 'uplift', label: 'Mood uplift', icon: 'uplift', get: (m) => m.uplift, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Mood points gained on answered check-ins (after − before).' },
  { id: 'usd', label: 'AI cost', icon: 'cost', get: (m) => m.usd, show: (x) => `$${x.toFixed(2)}`, delta: (x) => sgn(r2(x), (v) => `$${v.toFixed(2)}`), up: false, tip: 'The cost model’s estimate for the chapters built (chat turns not priced, so a floor). A card adds no build.' },
  { id: 'perDollar', label: 'Uplift per $', icon: 'dollar', get: (m) => m.perDollar, show: (x) => x.toFixed(2), delta: (x) => sgn(r2(x), (v) => v.toFixed(2)), up: true, tip: 'Mood uplift for each dollar of AI compute.' },
  { id: 'brier', label: 'Prediction error', icon: 'brier', get: (m) => m.brier, show: (x) => x.toFixed(3), delta: (x) => sgn(r3(x), (v) => v.toFixed(3)), up: false, tip: 'Brier score of the brain’s forecasts (lower is better). The brain does not know about the cards.' },
]

export interface RowCompare { row: CompareRow; first: number | null; second: number | null; diff: number | null; good: boolean | null }
/** One reality, seed iter1: baseline (the control) against the new iteration, row by row. */
export function attribution(it: IterationRun, reality: Reality): RowCompare[] {
  const a = it[reality]
  return COMPARE_ROWS.map((row) => {
    const x = row.get(a.first), y = row.get(a.second)
    const diff = x === null || y === null ? null : r3(y - x)
    return { row, first: x, second: y, diff, good: diff === null || diff === 0 || row.neutral ? null : row.up ? diff > 0 : diff < 0 }
  })
}

export interface SeedDiff { better: number; worse: number; same: number; median: number; lo: number; hi: number; p: number; values: number[] }
/** Per seed, new iteration − control in one reality; better = in the row's good direction; two-sided sign test. */
export function seedDiff(it: IterationRun, reality: Reality, row: CompareRow): SeedDiff {
  const values = it.seeds.rows.map((r) => { const x = row.get(r[reality].first), y = row.get(r[reality].second); return x === null || y === null ? null : r3(y - x) }).filter((x): x is number => x !== null)
  const better = values.filter((d) => (row.up ? d > 0 : d < 0)).length
  const worse = values.filter((d) => (row.up ? d < 0 : d > 0)).length
  return { better, worse, same: values.length - better - worse, median: median(values), lo: quantile(values, 0.1), hi: quantile(values, 0.9), p: signTest(better, worse), values }
}

/** People whose end differs between the control and the new iteration in one reality (seed iter1). */
export const changedPeople = (it: IterationRun, reality: Reality) => it[reality].people.filter((p) => p.first.outcome !== p.second.outcome || p.first.ch !== p.second.ch)

/** Outcome counts as goal/safety/stopped, e.g. 2/4/4. */
export const outcomeText = (m: CompareMeasures) => `${m.flip}/${m.care}/${m.drop}`
