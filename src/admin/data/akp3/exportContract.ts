/**
 * The AKP 3.0 JSON export contract (U240): what the backend team consumes.
 *
 * One Zod schema per shape (a record, and the catalogue envelope around all
 * records), the JSON Schema generated from it, and the export itself, built
 * from the AKP 3.0 rows. `npm run build:akp-export` writes both files to
 * public/data/; exportContract.test.ts checks the committed files against a
 * fresh build, so a data change that is not re-exported fails the tests.
 *
 * Never import this module from a page: the export is a static file served
 * from /data/, not part of the app bundle.
 */

import { z } from 'zod'
import { MEDIA, UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS } from '../akpUniversal'
import { EVIDENCE, REVIEWS, TIERS, TIER_REASON_TEXT, akp3, akp3Fingerprint, akp3Summary, type Akp3, type TierReason } from './akp3'

/** Bump when the shape changes (not when the data does: the fingerprint says that). */
export const AKP3_EXPORT_VERSION = '3.0.0'
/** The date the committed export was generated. Fixed, so the export is deterministic; change it when you re-export changed data. */
export const AKP3_EXPORT_DATE = '2026-12-09'
export { AKP3_EXPORT_FILE, AKP3_SCHEMA_FILE } from './exportFiles'

const nonEmpty = z.string().min(1)
const REASONS = Object.keys(TIER_REASON_TEXT) as [TierReason, ...TierReason[]]

export const Akp3MappingSchema = z.object({
  kind: z.enum(['stateflip', 'sub-branch']),
  to: nonEmpty,
  label: nonEmpty,
  score: z.number().min(0).max(1),
  method: nonEmpty,
  mappedBy: z.literal('similarity'),
}).strict()

export const Akp3RecordSchema = z.object({
  id: nonEmpty.describe('AKP 3.0 id (naming v2), frozen'),
  name: nonEmpty.describe('AKP 3.0 name; passes every naming rule'),
  legacyId: nonEmpty.describe('The sheet id every other page uses'),
  legacyUId: nonEmpty.describe('The 2.1 universal id'),
  legacyName: nonEmpty.optional().describe('The 2.1 name, when 3.0 changed it'),
  fn: z.enum(UNIVERSAL_FUNCTIONS as [string, ...string[]]),
  group: z.literal('Marketing').optional(),
  dimension: nonEmpty,
  sub: nonEmpty.optional().describe('Wellness sub-branch or Business dimension code'),
  layer: z.enum(UNIVERSAL_LAYERS as [string, ...string[]]),
  media: z.enum(MEDIA as [string, ...string[]]).optional(),
  tier: z.enum(TIERS as [string, ...string[]]),
  why: z.enum(REASONS).describe('Why the record is in its tier'),
  evidence: z.enum(EVIDENCE as [string, ...string[]]),
  review: z.enum(REVIEWS as [string, ...string[]]),
  flips: z.number().int().min(0).describe('StateFlips served'),
  chapters: z.number().int().min(0).describe('Planned chapters it is in'),
  mapping: Akp3MappingSchema.optional().describe('A former orphan: its closest StateFlip or sub-branch by meaning'),
}).strict()

export const Akp3CatalogueSchema = z.object({
  version: z.literal(AKP3_EXPORT_VERSION),
  fingerprint: z.string().regex(/^[0-9a-f]{8}$/),
  generated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  counts: z.object({
    total: z.number().int(),
    tiers: z.record(z.enum(TIERS as [string, ...string[]]), z.number().int()),
    reasons: z.record(z.enum(REASONS), z.number().int()),
    functions: z.record(z.enum(UNIVERSAL_FUNCTIONS as [string, ...string[]]), z.number().int()),
  }).strict(),
  records: z.array(Akp3RecordSchema),
}).strict()

export type Akp3Record = z.infer<typeof Akp3RecordSchema>
export type Akp3Catalogue = z.infer<typeof Akp3CatalogueSchema>

/** One record, fields in a fixed order; the 3.0 working flags (idChanged, nameFixed) are left out. */
export function toRecord(r: Akp3): Akp3Record {
  return {
    id: r.id,
    name: r.name,
    legacyId: r.legacyId,
    legacyUId: r.legacyUId,
    ...(r.legacyName ? { legacyName: r.legacyName } : {}),
    fn: r.fn,
    ...(r.group ? { group: r.group } : {}),
    dimension: r.dimension,
    ...(r.sub ? { sub: r.sub } : {}),
    layer: r.layer,
    ...(r.media ? { media: r.media } : {}),
    tier: r.tier,
    why: r.why,
    evidence: r.evidence,
    review: r.review,
    flips: r.flips,
    chapters: r.chapters,
    ...(r.mapping ? { mapping: { ...r.mapping } } : {}),
  }
}

/** The whole export: deterministic, catalogue order. */
export function akp3Export(rows: readonly Akp3[] = akp3()): Akp3Catalogue {
  const s = akp3Summary()
  return {
    version: AKP3_EXPORT_VERSION,
    fingerprint: akp3Fingerprint(rows),
    generated: AKP3_EXPORT_DATE,
    counts: {
      total: rows.length,
      tiers: { ...s.byTier },
      reasons: { ...s.byReason },
      functions: Object.fromEntries(s.byFunction.map((f) => [f.fn, f.total])),
    },
    records: rows.map(toRecord),
  }
}

/** The JSON Schema (draft 2020-12) of the catalogue, with the record schema under $defs. */
export function akp3JsonSchema(): Record<string, unknown> {
  const schema = z.toJSONSchema(Akp3CatalogueSchema, { target: 'draft-2020-12' }) as Record<string, unknown>
  return { ...schema, title: 'Aurelia AKP 3.0 catalogue', $defs: { record: z.toJSONSchema(Akp3RecordSchema, { target: 'draft-2020-12' }) } }
}

/** The two files exactly as committed: the export compact (one line, smaller), the schema indented, each with a trailing newline. */
export function exportFiles(): { 'akp3.json': string; 'akp3.schema.json': string } {
  return {
    'akp3.json': `${JSON.stringify(akp3Export())}\n`,
    'akp3.schema.json': `${JSON.stringify(akp3JsonSchema(), null, 2)}\n`,
  }
}
