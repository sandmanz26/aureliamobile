import raw from './seriesB-power.json'
import learnerRaw from './seriesB-learner.json'
import raw3 from './seriesB-power3.json'
import raw31 from './seriesB-power31.json'

/**
 * Simulation Board: does the iteration method work? The power check (docs/simulation/board/series-b/power/power.mjs)
 * runs the board's verdict rule (verdict.ts) on changes whose answer is known. J430 extended it for rule version 2,
 * pre-registered in docs/simulation/board/series-b/prereg/J430.json: an A/A null on fresh seeds, uniform plants (every
 * lead played responds +r), a heterogeneous plant (3 of 10 people), and Iteration 4th's own mechanism (a better practice
 * in the wide pool the learner has to find), over 400 fresh paired seeds, resampled at 20 to 200 seeds. The learner test
 * (power/learner.mjs) is beside it.
 */

export interface PowerRates { improved: number; flaggedWorse: number; checks: Record<string, number>; worseChecks?: Record<string, number> }
export interface PowerFile {
  generated: string
  preregistered: string
  base: string
  arms: Record<string, string>
  target: number
  seedsTotal: number
  seeds: string
  resamples: number
  ns: number[]
  pairedChecks: number
  helped: string[]
  goldIds: string[]
  rule: string
  ruleVersion: number
  alpha: number
  adoption: string
  corrected: Record<string, Record<string, PowerRates>>
  blocks20: Record<string, { improved: number; worse: number; of: number }>
  qualified: Record<string, boolean>
  adopted: number
  underpowered: boolean
  effect: Record<string, Record<string, number>>
}
export interface LearnerRow { goldRank?: number; choices: number; goldShare: number; chance: number; goldShare2: number; chance2: number; firstTries: number; stayed: number; switchRate: number; below: number }
export interface LearnerFile {
  generated: string
  preregistered: string
  seeds: string
  seedsTotal: number
  golds: number[]
  shortlist: number
  goldIds: string[]
  table: Record<string, LearnerRow>
  pass: { a: { ok: boolean; detail: string }; b: { ok: boolean; detail: string }; ok: boolean }
  exploratory: string
}

export const POWER = raw as PowerFile
export const LEARNER = learnerRaw as LearnerFile
export const learnerRow = (learner: 'v1' | 'v2', pool: 'short' | 'wide', gold: number) => LEARNER.table[`${learner}|${pool}|${gold}`]

/** The arms in the order the board lists them, with a short label and what "good" means for each. */
export const ARM_ORDER = ['null', 'plant0.1', 'plant0.25', 'plant0.5', 'het0.25', 'het0.833', 'gold0.5', 'gold1'] as const
export type ArmKey = (typeof ARM_ORDER)[number]
export const ARM_LABEL: Record<ArmKey, string> = {
  null: 'No change (A/A, fresh seeds)',
  'plant0.1': 'Everyone, +0.1',
  'plant0.25': 'Everyone, +0.25',
  'plant0.5': 'Everyone, +0.5',
  'het0.25': '3 of 10 people, +0.25',
  'het0.833': '3 of 10 people, +0.83',
  'gold0.5': 'A better practice to find, +0.5',
  gold1: 'A better practice to find, +1',
}
export const ARM_WANT: Record<ArmKey, string> = {
  null: 'never better (≤ 5%)',
  'plant0.1': 'found',
  'plant0.25': 'target: found ≥ 80%',
  'plant0.5': 'found',
  'het0.25': 'target: found ≥ 80%',
  'het0.833': 'found',
  'gold0.5': '4th’s mechanism: reported',
  gold1: '4th’s mechanism: reported',
}
const pc = (x: number) => (x > 0 && x < 0.005 ? '<1%' : x < 1 && x >= 0.995 ? '>99%' : `${Math.round(x * 100)}%`)

/** The numbers the board quotes: at the adopted seed count. */
export function powerAt(n = POWER.adopted) {
  const row = POWER.corrected[String(n)]
  return {
    n,
    target: row[`plant${POWER.target}`].improved,
    het: row['het0.25'].improved,
    gold: row['gold0.5'].improved,
    nullImproved: row.null.improved,
    nullWorse: row.null.flaggedWorse,
    blocks: POWER.blocks20['het0.25'],
    goldBlocks: POWER.blocks20['gold0.5'],
  }
}

/** One line for the Results caveats and the verdict's ⓘ. */
export function powerLine(): string {
  const p = powerAt()
  return `on planted changes with a known answer (${POWER.seedsTotal} fresh seeds), at ${p.n} seeds the rule found a better practice for everyone (+${POWER.target}) ${pc(p.target)} of the time and one that helps only 3 of 10 people ${pc(p.het)}; a better practice the learner has to find in the wide pool (+0.5, Iteration 4th’s own mechanism) ${pc(p.gold)}; a no-change run was called better ${pc(p.nullImproved)} of the time and flagged worse ${pc(p.nullWorse)}.${POWER.underpowered ? ' No seed count up to 200 met the bar: underpowered.' : ''}`
}
export { pc as powerPct }

/* ------------------------------------------------------------ rule version 3 (J434) */

/**
 * J434: the power check of verdict rule version 3 (mood and retention as co-primaries), pre-registered in
 * docs/simulation/board/series-b/prereg/J434-rule-v3.json and committed alone before it ran
 * (docs/simulation/board/series-b/power/power3.mjs). Base: the J430 power base under A-resp; arms: an A/A null,
 * retention plants at Iteration 5th's moment, mood plants, and retention gains bought with worse mood.
 */
export interface Power3Rates { improved: number; flaggedWorse: number; moodUp: number; retentionUp: number; moodNotHeld: number; retentionNotHeld: number; guardWorse: number }
export interface Power3File {
  generated: string
  preregistered: string
  base: string
  arms: Record<string, string>
  seeds: string
  seedsTotal: number
  resamples: number
  ns: number[]
  paired: number
  inert: number
  rule: string
  ruleVersion: number
  alpha: number
  moodMargin: number
  adoption: string
  corrected: Record<string, Record<string, Power3Rates>>
  blocks20: Record<string, { better: number; flagged: number; of: number }>
  qualified: Record<string, boolean>
  adopted: number
  underpowered: boolean
  effect: Record<string, Record<string, number>>
}
export const POWER3 = raw3 as Power3File
/** J438: the same planted changes under rule v3.1 (the pause guard as a rate per chapter played); the count reading stays in POWER3. */
export const POWER31 = raw31 as unknown as Power3File & { countReading: { adopted: number; underpowered: boolean } }
export const ARM3_ORDER = ['null', 'ret0.1', 'ret0.2', 'mood0.1', 'mood0.25', 'ret0.2-harm0.1', 'ret0.3-harm0.25'] as const
export type Arm3Key = (typeof ARM3_ORDER)[number]
export const ARM3_LABEL: Record<Arm3Key, string> = {
  null: 'No change (A/A, fresh seeds)',
  'ret0.1': 'Retention like 5th, +0.1',
  'ret0.2': 'Retention, +0.2',
  'mood0.1': 'Mood, everyone +0.1',
  'mood0.25': 'Mood, everyone +0.25',
  'ret0.2-harm0.1': 'Retention +0.2, mood −0.1',
  'ret0.3-harm0.25': 'Retention +0.3, mood −0.25',
}
/** What "good" is for each arm, and its pre-registered bar (null: Better ≤ 5% and flagged ≤ 10%). */
export const ARM3_WANT: Record<Arm3Key, { want: string; bar: 'found' | 'never' | 'null' | null }> = {
  null: { want: 'never better (≤ 5%)', bar: 'null' },
  'ret0.1': { want: 'target: better ≥ 80%', bar: 'found' },
  'ret0.2': { want: 'reported', bar: null },
  'mood0.1': { want: 'reported', bar: null },
  'mood0.25': { want: 'target: better ≥ 80%', bar: 'found' },
  'ret0.2-harm0.1': { want: 'must not be better (≤ 5%)', bar: 'never' },
  'ret0.3-harm0.25': { want: 'must not be better (≤ 5%)', bar: 'never' },
}
export function meetsBar3(k: Arm3Key, x: Power3Rates): boolean | null {
  const b = ARM3_WANT[k].bar
  return b === 'null' ? x.improved <= 0.05 && x.flaggedWorse <= 0.1 : b === 'found' ? x.improved >= 0.8 : b === 'never' ? x.improved <= 0.05 : null
}
/** One line for the verdict's ⓘ and Loop & math: rule v3 at 20 seeds (the count every iteration so far ran). */
/** J438: the power line for rule v3.1 (the rate guard), with the count reading beside it. */
export function power31Line(n = 20): string {
  const r = POWER31.corrected[String(n)]
  const c = POWER3.corrected[String(n)]
  return `Rule v3.1 on planted changes (${POWER31.seedsTotal} fresh seeds), at ${n} seeds: a retention gain like 5th’s called better ${pc(r['ret0.1'].improved)} (with the pause guard as a count, rule v3: ${pc(c['ret0.1'].improved)}), a mood gain (+0.25) ${pc(r['mood0.25'].improved)}, a retention gain bought with worse mood ${pc(Math.max(r['ret0.2-harm0.1'].improved, r['ret0.3-harm0.25'].improved))}, no change ${pc(r.null.improved)}.${POWER31.underpowered ? ' Underpowered.' : ` Every pre-registered bar met at ${POWER31.adopted} seeds.`}`
}

export function power3Line(n = 20): string {
  const r = POWER3.corrected[String(n)]
  return `Rule v3 on planted changes (${POWER3.seedsTotal} fresh seeds), at ${n} seeds: a retention gain like 5th’s called better ${pc(r['ret0.1'].improved)}, a mood gain (+0.25) ${pc(r['mood0.25'].improved)}, a retention gain bought with worse mood ${pc(Math.max(r['ret0.2-harm0.1'].improved, r['ret0.3-harm0.25'].improved))}, no change ${pc(r.null.improved)}. Safety pauses rise with more people playing, so the pause guard holds back ${pc(r['ret0.1'].guardWorse)} of the retention gains at ${n} seeds and more with more seeds.${POWER3.underpowered ? ` No seed count met the pre-registered bar: underpowered (adopted ${POWER3.adopted}, as pre-registered).` : ''}`
}
