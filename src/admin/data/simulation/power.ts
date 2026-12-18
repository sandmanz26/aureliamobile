import raw from './seriesB-power.json'

/**
 * Simulation Board (U313, J420): does the iteration method work? The power check
 * (docs/simulation/board/series-b/power/power.mjs, pre-registered in docs/requests/J420-…md) ran the board's verdict
 * rule (verdict.ts) on changes whose answer is known: an A/A null (same product, different luck) and planted positives
 * (every lead played responds +r better, r = 0.1 / 0.25 / 0.5), over 400 paired seeds, resampled at 20 to 200 seeds.
 */

export interface PowerRates { improved: number; flaggedWorse: number; checks: Record<string, number>; worseChecks?: Record<string, number> }
export interface PowerFile {
  generated: string
  preregistered: string
  base: string
  arms: Record<string, string>
  target: number
  seedsTotal: number
  resamples: number
  ns: number[]
  pairedChecks: number
  rule: string
  guards: string[]
  asWritten: Record<string, Record<string, PowerRates>>
  corrected: Record<string, Record<string, PowerRates>>
  blocks20: Record<string, { improved: number; of: number }>
  blocks20c: Record<string, { improved: number; of: number }>
  adopted: number | null
  effect: Record<string, Record<string, number>>
}

export const POWER = raw as PowerFile
export const PLANT_KEYS = Object.keys(POWER.arms).filter((k) => k.startsWith('plant'))
export const plantR = (k: string) => Number(k.replace('plant', ''))
const pc = (x: number) => `${Math.round(x * 100)}%`

/** The numbers the board quotes: at the adopted seed count. */
export function powerAt(n = POWER.adopted ?? 20) {
  const row = POWER.corrected[String(n)]
  return {
    n,
    target: row[`plant${POWER.target}`].improved,
    small: row[`plant${Math.min(...PLANT_KEYS.map(plantR))}`].improved,
    nullImproved: row.null.improved,
    nullWorse: row.null.flaggedWorse,
    blocks: POWER.blocks20c[`plant${POWER.target}`],
  }
}

/** One line for the Results caveats and the verdict's ⓘ. */
export function powerLine(): string {
  const p = powerAt()
  return `on planted changes with a known answer, at ${p.n} seeds the rule found a truly better practice (+${POWER.target} response) ${pc(p.target)} of the time (${p.blocks.improved} of ${p.blocks.of} separate blocks of 20 seeds), a small one (+${Math.min(...PLANT_KEYS.map(plantR))}) ${pc(p.small)}, and called a no-change run better ${pc(p.nullImproved)} of the time (worse ${pc(p.nullWorse)}).`
}
