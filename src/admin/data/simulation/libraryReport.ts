import REPORT_FILE from './seriesB-report.json'
import type { TrendStep } from './trend'
import type { Verdict } from './verdict'

/**
 * Simulation Board (J444): Coverage, Why and Headroom per run, read from the ONE export `seriesB-report.json` that the
 * simulation library writes (docs/simulation/board/series-b/lib/snapshot.mjs). The product owner: one data source for
 * everything, so the board, the progress summary and the PDF report cannot disagree; library.test.ts rebuilds the file
 * from the run files and fails on any difference. Nothing here computes a number; it only reads and labels.
 */

export interface CoachRow { id: string; title: string; label: string; on: boolean; fired: number; changed: boolean; seeds?: { field: string; n: number; fired: number } }
export interface Coverage {
  personas: { n: number; of: number; pct: number; library: number; pctLibrary: number; libraryLabel: string }
  needs: { shapes: number; goals: number; goalsOf: number; pctGoals: number; missing: string[]; stateflipsMissing: number; cells: number; cellsOf: number; pctCells: number; stateflips: number; stateflipsOf: number; pctStateflips: number }
  akps: {
    inRun: number; pctInRun: number; notInRun: number; used: number; pctUsed: number
    offered: number; leading: number; ofWellness: number; ofCatalogue: number
    offeredWellness: number; leadingWellness: number; offeredInCatalogue: number; leadingInCatalogue: number
    pctOfferedWellness: number; pctLeadingWellness: number; pctOfferedCatalogue: number; pctLeadingCatalogue: number
    perSeedLeading?: { min: number; max: number; seeds: number }
  }
  coach: { on: number; of: number; pct: number; firedOn: number; rows: CoachRow[] }
  sources: { connected: number; used: number; of: number; pctUsed: number; registry: number; pctRegistry: number; notYet: number; ids: string[] }
  actions: { of: number; reached: number }
  life: { tested: boolean; events: number; missedDays: number; nightShiftChapters: number; personWeeks: number; weeks: number; weeksWithEvent: number; pctWeeksWithEvent: number | null; missedPerWeek: number | null }
  seeds: { board: string; discovery: number; confirmation: number; reality: 'asIs' | 'assumed' | null; world: string[]; sensitivity: string | null }
}
export interface FiredReading { id: string; title: string; label: string; total: number; per: Record<string, number>; zeroFor: string[]; seeds?: { n: number; fired: number; mean: number }; acted?: { label: string; total: number; per: Record<string, number>; seeds: number | null } }
export interface WhyReadings {
  fired?: FiredReading[]
  canMove?: { reality: string; moodSame: number; n: number; identical: number; otherReality: string; otherIdentical: number | null; otherN: number }
  power?: { file: string; adopted: number; underpowered: boolean; used: number } | null
  went?: { id: string; label: string; better: number; worse: number; n: number; p: number; mean: number } | null
  perPractice?: { now: number; people: number; note: string } | null
  sensitivity?: { assumption: string; at: string; verdict: Verdict; mood: { better: number; worse: number; median: number; p: number } | null } | null
  confirmation?: { verdict: Verdict; n: number } | null
  mood?: { better: number; worse: number; same: number; n: number; median: number; p: number }
  retention?: { better: number; worse: number; same: number; n: number; median: number; p: number }
  safety?: { before: number | null; now: number | null; per: number }
}
export interface Why { baseline?: boolean; verdict?: Verdict; reality?: string; sentence: string; readings: WhyReadings }
export interface HeadroomMetric { id: 'mood' | 'fit' | 'retention' | 'costFlip'; label: string; now: number | null; ceiling: number | null; reachedPct?: number | null; remainingPct?: number | null; how?: string; notMeasured?: string; lowerIsBetter?: boolean }
export interface Headroom { baseline?: boolean; reality?: string; note: string; seeds?: { n: number; which: string } | null; metrics: HeadroomMetric[] }
export interface ReportRun {
  id: string; key: string; short: string; label: string; template: 'legacy' | 'attempt-vs-best'; baseline: string | null
  product: string[]; changed: string[]; world: string[]; different: string
  step: TrendStep | null
  coverage: Coverage; why: Why; headroom: Headroom
  /** J447: the run's formula manifest, summarised (the full file: docs/simulation/board/series-b/manifests/<key>.json). */
  manifest: ManifestSummary | null
}
export interface ManifestSummary { file: string; rule: string; p: number | null; seeds: number; confirmation: number | null; reality: string; coach: number; world: number; engine: string; runSha256: string }
export interface ReportFile { note: string; headroomNote: string; context?: { prototype: number; talkedOf: number; fromWorkbooks: number; reviewed: number; source: string }; costReport?: { planPerFlip: number; price: number; perFlipToday: number }; catalogue: { wellness: number; all: number; stateflips: number; sources: number }; coachModules: number; runs: ReportRun[] }

export const REPORT = REPORT_FILE as unknown as ReportFile
export const reportOf = (id: string) => REPORT.runs.find((r) => r.id === id)
/** A share as the board writes it: one decimal below 10%, whole above. */
export const pctText = (x: number | null | undefined) => (x === null || x === undefined ? '–' : `${x < 10 ? x.toFixed(1) : Math.round(x)}%`)
