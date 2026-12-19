import raw from './seriesB-power.json'
import learnerRaw from './seriesB-learner.json'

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
