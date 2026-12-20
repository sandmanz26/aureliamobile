/**
 * AKP backend readiness (U233, J322): can the backend team consume the AKP
 * knowledge base as it stands? Every criterion is computed from the AKP 3.0
 * rows (akp3.ts), never from review status or evidence level: the business
 * owner does not review AKPs, so neither counts here. Review and evidence are
 * shown on the dashboard as a validation checklist, information only.
 *
 * Each criterion is a 0–100 score with what fails and the engineering step
 * that fixes it. The score is the plain mean of the criteria.
 */

import { UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS } from '../akpUniversal'
import { brokenRules } from '../../next/naming/nameRules'
import { flipBasis } from '../stateFlipDepth'
import { stateFlips } from '../stateFlips'
import { TIERS, TIER_REASON_TEXT, akp3, akp3Fingerprint, akp3Summary, type Akp3, type TierReason } from './akp3'

/**
 * What exists for the backend contract outside the rows. Change these the day
 * the artefact is added: an export of the AKP 3.0 rows as JSON, and a schema
 * (JSON Schema or Zod) that export is checked against.
 */
export const AKP_CONTRACT = {
  // U240: public/data/akp3.json (npm run build:akp-export) and public/data/akp3.schema.json, checked by exportContract.test.ts.
  jsonExport: true,
  jsonSchema: true,
} as const

/** The StateFlip count the core should cover. */
export const FLIPS_PLANNED = 125

export type CriterionId = 'schema' | 'ids' | 'naming' | 'orphans' | 'taxonomy' | 'duplicates' | 'coverage' | 'contract' | 'fingerprint' | 'chapters'

export interface Criterion {
  id: CriterionId
  label: string
  /** The figure as shown, e.g. "3,675 of 4,058". */
  value: string
  score: number
  /** How the score is computed. */
  how: string
  /** Rows (or items) still failing; 0 when it passes. */
  failing: number
  /** The engineering step that closes it, e.g. "Map 383 orphans". Empty when it passes. */
  lever: string
}

export interface AkpBackendReadiness {
  score: number
  criteria: Criterion[]
  /** The criteria that do not pass, biggest gain first. */
  levers: { id: CriterionId; title: string; points: number; line: string }[]
}

const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)))
const share = (n: number, d: number) => (d > 0 ? clamp((n / d) * 100) : 0)
const fmt = (n: number) => n.toLocaleString('en-US')
const of = (n: number, d: number) => `${fmt(n)} of ${fmt(d)}`

/** The fields every AKP record must carry for the backend. */
export const REQUIRED_FIELDS: (keyof Akp3)[] = ['id', 'name', 'legacyId', 'legacyUId', 'fn', 'dimension', 'layer', 'tier', 'why']
/** Functions whose AKPs also need the level below the dimension (Wellness sub-branch, Business code). */
const NEEDS_SUB = new Set(['Wellness', 'Business'])

const filled = (r: Akp3) => REQUIRED_FIELDS.every((k) => typeof r[k] === 'string' && (r[k] as string).trim() !== '')
const taxonomyOk = (r: Akp3) =>
  UNIVERSAL_FUNCTIONS.includes(r.fn) && UNIVERSAL_LAYERS.includes(r.layer) && TIERS.includes(r.tier) && r.why in TIER_REASON_TEXT && (!NEEDS_SUB.has(r.fn) || !!r.sub)

let CACHE: { rows: Akp3[]; out: AkpBackendReadiness } | undefined

/** Pure over the rows: the same AKP 3.0 gives the same result. */
export function akpBackendReadiness(rows: readonly Akp3[] = akp3(), contract: { jsonExport: boolean; jsonSchema: boolean } = AKP_CONTRACT): AkpBackendReadiness {
  if (CACHE && CACHE.rows === rows && contract === AKP_CONTRACT) return CACHE.out
  const n = rows.length

  const complete = rows.filter(filled).length
  const idCount = new Map<string, number>()
  for (const r of rows) idCount.set(r.id, (idCount.get(r.id) ?? 0) + 1)
  const uniqueIds = rows.filter((r) => idCount.get(r.id) === 1).length
  const named = rows.filter((r) => brokenRules(r.name).length === 0).length
  const orphanReasons: TierReason[] = ['orphan']
  const orphans = rows.filter((r) => orphanReasons.includes(r.why)).length
  const taxOk = rows.filter(taxonomyOk).length
  const nameKey = (r: Akp3) => `${r.fn}|${r.dimension}|${r.name.trim().toLowerCase()}`
  const nameCount = new Map<string, number>()
  for (const r of rows) nameCount.set(nameKey(r), (nameCount.get(nameKey(r)) ?? 0) + 1)
  const dupes = rows.filter((r) => nameCount.get(nameKey(r))! > 1).length

  const flips = stateFlips()
  const fingerprint = akp3Fingerprint(rows as Akp3[])
  const basis = flips.map((f) => flipBasis(f.id))
  const withTime = basis.filter((b) => b && b.medianChapters > 0).length
  const withPlan = basis.filter((b) => b?.hasChapterPlan).length
  const contractParts = Number(contract.jsonExport) + Number(contract.jsonSchema)

  const { kitReady, orphanMap: om } = akp3Summary()

  const criteria: Criterion[] = [
    { id: 'schema', label: 'Schema completeness', value: of(complete, n), score: share(complete, n), failing: n - complete, how: `Records with every required field filled (${REQUIRED_FIELDS.join(', ')}) ÷ all records.`, lever: n - complete ? `Fill the required fields on ${fmt(n - complete)} records` : '' },
    { id: 'ids', label: 'Unique stable ids', value: of(uniqueIds, n), score: share(uniqueIds, n), failing: n - uniqueIds, how: 'Records whose id appears once ÷ all records. The ids are pinned by a fingerprint test, so they cannot drift.', lever: n - uniqueIds ? `Give ${fmt(n - uniqueIds)} records a unique id` : '' },
    { id: 'naming', label: 'Naming rules', value: of(named, n), score: share(named, n), failing: n - named, how: 'Names that pass every naming rule (four words or fewer, no symbols, sentence case, no abbreviations) ÷ all records.', lever: n - named ? `Rename ${fmt(n - named)} records` : '' },
    { id: 'orphans', label: 'No orphans', value: om.found && om.found !== orphans ? `${fmt(orphans)} orphans (${fmt(om.mapped)} mapped, ${fmt(om.retired)} retired)` : `${fmt(orphans)} orphans`, score: share(n - orphans, n), failing: orphans, how: 'Records linked to a StateFlip, a sub-branch or another AKP, or retired on purpose, ÷ all records. An orphan has no link in or out and no decision yet; former orphans are mapped by meaning (with their score) or retired as dormant.', lever: orphans ? `Map ${fmt(orphans)} orphans to a StateFlip or sub-branch, or retire them` : '' },
    { id: 'taxonomy', label: 'Taxonomy integrity', value: of(taxOk, n), score: share(taxOk, n), failing: n - taxOk, how: 'Records whose function, layer, tier and tier reason are valid values, and Wellness and Business records with a sub-branch ÷ all records.', lever: n - taxOk ? `Fix the taxonomy on ${fmt(n - taxOk)} records` : '' },
    { id: 'duplicates', label: 'No duplicates', value: `${fmt(dupes)} duplicated`, score: share(n - dupes, n), failing: dupes, how: 'Records whose name is unique inside its function and dimension ÷ all records.', lever: dupes ? `Merge or rename ${fmt(dupes)} duplicated records` : '' },
    { id: 'coverage', label: 'Core covers every StateFlip', value: of(kitReady, FLIPS_PLANNED), score: share(kitReady, FLIPS_PLANNED), failing: FLIPS_PLANNED - kitReady, how: `StateFlips that find a script, voice, music and image AKP in the core ÷ the ${FLIPS_PLANNED} StateFlips.`, lever: FLIPS_PLANNED - kitReady ? `Cover ${fmt(FLIPS_PLANNED - kitReady)} StateFlips from the core` : '' },
    { id: 'contract', label: 'Exportable JSON contract', value: contractParts === 2 ? 'Export and schema' : contractParts === 1 ? (contract.jsonExport ? 'Export, no schema' : 'Schema, no export') : 'None yet', score: contractParts * 50, failing: 2 - contractParts, how: 'Half for a JSON export of the records, half for a schema the export is checked against.', lever: contractParts === 2 ? '' : !contract.jsonExport && !contract.jsonSchema ? 'Add a JSON export and its schema' : !contract.jsonSchema ? 'Add the export schema' : 'Add the JSON export' },
    { id: 'fingerprint', label: 'Version fingerprint', value: fingerprint ? 'Present, pinned by a test' : 'None', score: fingerprint ? 100 : 0, failing: fingerprint ? 0 : 1, how: 'A short hash of the id and name map, pinned by a test, so the backend can tell one release of the base from another.', lever: fingerprint ? '' : 'Add a version fingerprint' },
    { id: 'chapters', label: 'Chapter and time-model data', value: `${fmt(withTime)} time models, ${fmt(withPlan)} chapter plan${withPlan === 1 ? '' : 's'}`, score: clamp((share(withTime, FLIPS_PLANNED) + share(withPlan, FLIPS_PLANNED)) / 2), failing: FLIPS_PLANNED - withPlan, how: `Half for StateFlips with a time model (chapters, minutes), half for StateFlips whose chapters name their AKPs, each ÷ ${FLIPS_PLANNED}.`, lever: FLIPS_PLANNED - withPlan ? `Write chapter plans for ${fmt(FLIPS_PLANNED - withPlan)} StateFlips` : '' },
  ]
  const score = clamp(criteria.reduce((t, c) => t + c.score, 0) / criteria.length)
  const levers = criteria
    .filter((c) => c.score < 100)
    .map((c) => ({ id: c.id, title: c.lever, points: clamp(score + (100 - c.score) / criteria.length) - score, line: `${c.label} today: ${c.value.charAt(0).toLowerCase()}${c.value.slice(1)}.` }))
    .sort((a, b) => b.points - a.points || a.id.localeCompare(b.id))
  const out = { score, criteria, levers }
  if (contract === AKP_CONTRACT) CACHE = { rows: rows as Akp3[], out }
  return out
}
