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
  /** Iteration 3rd on (U311): insights held back as unchanged repeats, the mood people felt (the brain may read a band),
   *  how replies read, which cards were shown, check-in formats, the Insight agent's actions and its score. */
  insightsHeld?: number
  feltUplift?: number
  replies?: { late: number; deflect: number; aside: number; typos: number; told: number }
  eventChapters?: number
  known?: number
  cards?: Record<string, number>
  formats?: Record<string, number>
  actions?: Record<string, number>
  minutesCut?: number
  agentPoints?: number
  /** Iteration 4th on (U312): distinct lead AKPs played, the mean pool chosen from, and how the picks graded. */
  distinct?: number
  poolMean?: number
  chosen?: number
  random?: number
  topShare?: number
  randomTopShare?: number
  explored?: number
  firstTries?: number
  leadResp?: number
  /** J430 (verdict rule version 2): each person's mean felt change per counted check-in, averaged over people; the end
   *  outcome on one ordinal scale (StateFlip 2, stopped 1, safety pause 0), summed. */
  moodPerPerson?: number | null
  endScore?: number
  /** J430: L-v2's stay rule kept the lead (share of choices), and how often the lead changed between played chapters. */
  stayed?: number
  switchRate?: number
  /** J431 (Iteration 5th): chapters that reached a third day and were played then; way backs offered and played; chapters
   *  built twice (the way back's shorter version). The control has no way back. */
  thirdDays?: number
  thirdPlayed?: number
  wayBacks?: number
  wayBackPlayed?: number
  extraBuilds?: number
  /** J432 (Iteration 6th): life events the person told; chapters kept in view while one was still on (and played);
   *  end-of-event questions asked and answered. */
  toldEvents?: number
  keptChapters?: number
  keptPlayed?: number
  endAsked?: number
  endAnswered?: number
}
export interface PersonEnd { outcome: 'flip' | 'care' | 'drop'; ch: number; played: number; seen: number; fired: number }
export interface ComparePerson { id: string; name: string; first: PersonEnd; second: PersonEnd }
export interface CompareArm { first: CompareMeasures; second: CompareMeasures; people: ComparePerson[]; note: string }
export interface CompareSeedRow {
  seed: string
  asIs: { first: CompareMeasures; second: CompareMeasures }
  assumed: { first: CompareMeasures; second: CompareMeasures }
  /** U311: each change alone on top of the control, per reality. */
  ablation?: Record<Reality, Record<string, CompareMeasures>>
}
/** U311: a labelled assumption the run lives under (A-life, A-voice, A-resp…). */
export interface AssumptionNote { id: string; set: string; note: string; [k: string]: unknown }
export interface AgentScoreRow { action: string; n: number; points: number; plus: number; minus: number }
/** U312: the improvement test, written down before the run, and its verdict. */
export interface ImprovementTest { rule: string; written: string; checks: { id: string; label: string; ok: boolean; detail: string }[]; improved: boolean; reality: Reality }
export interface IterationRun {
  n: number
  /** J438: an attempt judged by a later rule than its n says (5th, attempt 2: rule v3.1, the rate guard). */
  rule?: { version: 3; careGuard: 'count' | 'rate'; attempt?: number }
  /** Registry id of the iteration this one is compared with. */
  baseline: string
  change: string
  /** The assumption of the second reality (A-card from 2nd; A-resp in 4th, which has no card numbers). */
  assumption: { id: string; CARD_NEW?: number; CARD_REPEAT?: number; set: string; note: string }
  asIs: CompareArm
  assumed: CompareArm
  seeds: { seeds: string[]; note: string; rows: CompareSeedRow[] }
  variant: { same: boolean; note: string }
  /** U311 on: reality names for this run, every assumption it lives under, and what it added. */
  realityLabels?: Record<Reality, string>
  assumptions?: AssumptionNote[]
  ablations?: { ids: string[]; note: string; asIs: Record<string, CompareMeasures>; assumed: Record<string, CompareMeasures> }
  insightAgent?: { rule: string; asIs: { rows: AgentScoreRow[]; total: number; n: number }; assumed: { rows: AgentScoreRow[]; total: number; n: number } }
  life?: Record<string, { type: string; what: string; label: string; from: number; to: number; play: number; mood: number; talk: number; cal: boolean }[]>
  secondCommitted?: { flip: number; care: number; drop: number; played: number; goal: number; uplift: number; note: string }
  safety?: { guarded: number; referralsKept: boolean; note: string }
  rules?: Record<string, unknown>
  /** U312: the reality the board opens on (4th: the assumed responsiveness, where a choice of AKP can matter). */
  defaultReality?: Reality
  improvement?: ImprovementTest
  /** U312: what the pool and the choosing were, for 4th, and what the learner did (the diagnosis). */
  pool?: { rows: { plan: string; stage: string; size: number; own: number; tiers: Record<string, number>; evidence: Record<string, number> }[]; distinct: number; catalogue: number; wellnessScript: number; rule: string; shortlist?: number; triesEach?: number; stageChapters?: number }
  diagnosis?: Record<'control' | 'fourth', Diagnosis>
  /** U313 (J420): Iteration 4th is one iteration with two attempts; the file is the final one, attempt 1 is kept here.
   *  J430: three entries, the re-run last and final. */
  attempts?: Attempt[]
  /** J430: the learner of the run shown. */
  learner?: { id: string; file: string; preregistered: string }
  /** J430: feature and UI needs over every seed of the run (featureNeeds.ts / uiNeeds.ts per seed, aggregated). */
  needsAcross?: { seeds: number; arm: string; feature: NeedAcross[]; ui: NeedAcross[] }
  /** J431: where the run was pre-registered. */
  preregistered?: string
  /** J431 (Iteration 5th): every way back of the run shown, the rule, and the mechanism's power check. */
  wayBack?: { minutes: number; fromAttempt: number; rule: string; rows: WayBackRow[]; power: { adopted: number; target: number; mechanism: { attempts: number; mean: number; withLift: number; note: string }; thirdDays: { perSeed: number; playedShare: number } } }
  /** J432 (Iteration 6th): every told life event of the run shown (both arms), the rule and the mechanism's power. */
  lifeView?: { minMinutes: number; rule: string; rows: LifeViewRow[]; control: LifeViewRow[]; power: { adopted: number; target: number; mechanism: { attempts: number; mean: number; withLift: number; note: string }; onTold: { perSeed: number } } }
}
/** J432: one told life event of the run shown, what happened while it was on and the question once it ended. */
export interface LifeViewRow { id: string; name: string; type: string; label: string; from: number; to: number; told: number; said: string; on: { ch: number; kept: boolean; minutes: number; played: boolean; line: string | null }[]; ask: { ch: number; q: string; a: string | null } | null }
export interface WayBackRow { id: string; name: string; ch: number; day: number; minutes: number; from: number; played: boolean; lift: number; p: number; was: number; text: string }
export interface Diagnosis { choices: number; chosen: number; random: number; topShare: number; randomTopShare: number; explored: number; firstTries: number; poolMean: number; tried: number; weights: number; settled: number; onePick: number; stayed?: number; switchRate?: number; below?: number }
export interface Attempt {
  n: number
  label: string
  change: string
  improvement: ImprovementTest
  /** The same test with the pre-registered correction (felt uplift): the board's verdict rule (verdict.ts). */
  corrected: { verdict: string; improved: boolean }
  final?: boolean
  diagnosis?: Record<'control' | 'fourth', Diagnosis>
  pool?: IterationRun['pool']
  assumed?: { first: CompareMeasures; second: CompareMeasures }
  fix?: string
  /** J430: the verdict of verdict rule version 2 on the same seeds (attempts 1 and 2: their 20 seeds; the re-run: its own). */
  rule2?: { verdict: string; improved: boolean; mood: TallyLite; end: TallyLite; played: TallyLite }
  /** J430: which learner chose the lead (L-v1 until the re-run, L-v2 in it) and over how many seeds. */
  learner?: string
  seeds?: number
  /** J430: what the attempt actually tested, when it differs from the iteration's question. */
  construct?: string
  /** J430: the re-run's verdict as our rules are (nothing reads the lead, so Same). */
  asIsVerdict?: string
}
export interface TallyLite { better: number; worse: number; median: number; p: number }
/** J430: one need's spread over every seed of a run (seen in k of N, mean reach and priority with 0 where absent). */
export interface NeedAcross { id: string; seen: number; reach: number; priority: number; rankMin: number | null; rankMedian: number | null; rankMax: number | null }

export type Reality = 'asIs' | 'assumed'
export const REALITY_LABEL: Record<Reality, string> = { asIs: 'As our rules are', assumed: 'With assumption A-card' }
/** The reality's name in this run (U311: an iteration may name its own). */
export const realityLabel = (it: IterationRun, r: Reality) => it.realityLabels?.[r] ?? REALITY_LABEL[r]
/** "2nd", "3rd", "4th". */
export const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`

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
  { id: 'seen', label: 'Insights seen', icon: 'insight', get: (m) => m.insightsSeen, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Insights the brain made from data sources that reached a card the person saw. From Iteration 3rd a repeat that has not changed is held on purpose (an insight once), so fewer seen against Iteration 2nd is by design, not insights lost.' },
  { id: 'typed', label: 'Typed questions answered', icon: 'typed', get: (m) => m.typedAnswered, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Typed questions answered (the playbook’s and the brain’s data asks).' },
  { id: 'felt', label: 'Feels better', icon: 'felt', get: (m) => m.felt, show: pct, delta: (x) => sgn(Math.round(x * 100), (v) => `${v} pts`), up: true, tip: 'Share of answered check-ins where mood after was higher than before.' },
  { id: 'goal', label: 'Goal score', icon: 'score', get: (m) => m.goal, show: (x) => sgn(r2(x)), delta: (x) => sgn(r2(x)), up: true, tip: 'Sum of every moment’s ± points against the brain’s forecast. A card is not a moment, so it scores nothing itself.' },
  { id: 'uplift', label: 'Mood uplift', icon: 'uplift', get: (m) => m.uplift, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'Mood points gained on answered check-ins (after − before), as the brain recorded them. From Iteration 3rd a face or a word is recorded as its band, so this is coarser there.' },
  { id: 'feltUplift', label: 'Felt uplift', icon: 'felt', get: (m) => m.feltUplift ?? null, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, tip: 'U311: the mood points people felt (hidden from the brain, which reads a band for a face or a word). Only measured from Iteration 3rd.' },
  { id: 'distinct', label: 'Different practices leading', icon: 'insight', get: (m) => m.distinct ?? null, show: (x) => `${x}`, delta: (x) => sgn(x), up: true, neutral: true, tip: 'U312: different lead practices in the chapters played. Iteration 4th’s change itself, so not judged.' },
  { id: 'chosen', label: 'Picks: hidden response', icon: 'felt', get: (m) => m.chosen ?? null, show: (x) => (x >= 0 ? `+${x.toFixed(2)}` : `−${Math.abs(x).toFixed(2)}`), delta: (x) => sgn(r2(x), (v) => v.toFixed(2)), up: true, tip: 'U312: the mean hidden responsiveness (A-resp, −1…+1) of the lead the learner picked, when it had a choice. Higher = it found what suits the person. The brain never reads it; only the board grades with it.' },
  { id: 'topShare', label: 'Picked the best', icon: 'score', get: (m) => m.topShare ?? null, show: pct, delta: (x) => sgn(Math.round(x * 100), (v) => `${v} pts`), up: true, tip: 'U312: share of choices where the pick was the candidate with the highest hidden response. Random picking gives 1 ÷ pool size, so a bigger pool lowers it by itself.' },
  { id: 'usd', label: 'AI cost (chapter builds only)', icon: 'cost', get: (m) => m.usd, show: (x) => `$${x.toFixed(2)}`, delta: (x) => sgn(r2(x), (v) => `$${v.toFixed(2)}`), up: false, tip: 'The cost model’s estimate for the chapters built (chat turns not priced, so a floor). A card adds no build.' },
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

/** U311: one change alone against the control, per seed (better / worse / same, median, sign test). */
export function ablationDiff(it: IterationRun, reality: Reality, id: string, row: CompareRow): SeedDiff | null {
  if (!it.seeds.rows.every((r) => r.ablation?.[reality]?.[id])) return null
  const values = it.seeds.rows.map((r) => { const x = row.get(r[reality].first), y = row.get(r.ablation![reality][id]); return x === null || y === null ? null : r3(y - x) }).filter((x): x is number => x !== null)
  const better = values.filter((d) => (row.up ? d > 0 : d < 0)).length
  const worse = values.filter((d) => (row.up ? d < 0 : d > 0)).length
  return { better, worse, same: values.length - better - worse, median: median(values), lo: quantile(values, 0.1), hi: quantile(values, 0.9), p: signTest(better, worse), values }
}

/** Outcome counts as goal/safety/stopped, e.g. 2/4/4. */
export const outcomeText = (m: CompareMeasures) => `${m.flip}/${m.care}/${m.drop}`
