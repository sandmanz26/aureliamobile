// Aurelia's brain as data: the compact catalogue the coach chat artifact reads.
//
// Three versions, each a generated file this module never edits:
//   v2 (J468)  docs/prototypes/coach-chat-artifact/brain-v2/catalogue.json  (the kept copy; the shape the tools read)
//   v3 (J471)  docs/prototypes/coach-chat-artifact/brain-v3/catalogue.json  (the kept copy, since J472)
//   v4 (J472)  docs/prototypes/coach-chat-artifact/catalogue.json           (the live artifact)
// v3 and v4 share a richer shape (needMap rows with a ladder rung, minute ranges, a practice-type table with plain,
// literal and adapted lines, 15 conditions, the safety screen's data; v4 adds the fit, builds-on, the day-one flag, the
// proposed practices and the crisis scorer). `loadBrain` validates that shape; `toToolsCatalogue` turns it into the v2
// shape the brain tools in tools.ts read, so BRAIN_VERSION=v3 or v4 runs today. That adapter keeps only the seven
// conditions the contract knows (CONDITIONS), so the eight brain-only conditions (mobility, pain, postnatal, …) and the
// day-one gate stay with the brain's own selector (lib/world/brain-v4-select.mjs) until the contract adopts them.
//
// The parse is the guard: a catalogue that does not match the shape is refused at load time, so a broken export cannot
// reach a person.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { z } from 'zod'
import { CONDITIONS, type Condition } from '../contracts/common.js'

export const BRAIN_PATHS = {
  v2: 'docs/prototypes/coach-chat-artifact/brain-v2/catalogue.json',
  v3: 'docs/prototypes/coach-chat-artifact/brain-v3/catalogue.json',
  v4: 'docs/prototypes/coach-chat-artifact/catalogue.json',
} as const
export type BrainVersion = keyof typeof BRAIN_PATHS

const evidence = z.enum(['strong', 'moderate', 'emerging'])

export const catalogueSchema = z.object({
  source: z.string(),
  brain: z.string(),
  conditions: z.array(z.object({ id: z.enum(CONDITIONS), label: z.string(), avoid: z.string() })),
  families: z.array(z.object({ id: z.string(), label: z.string(), refer: z.string() })),
  stateflips: z.array(z.object({ id: z.string(), goal: z.string(), name: z.string(), family: z.string() })),
  /** Practice id → compact row: n name, w what, m minutes, e evidence, a type, c ruled out by, t best time, x caution. */
  practices: z.record(
    z.string(),
    z.object({
      n: z.string(),
      w: z.string(),
      m: z.number().int().min(1).max(30),
      e: evidence,
      a: z.string(),
      c: z.array(z.enum(CONDITIONS)),
      t: z.string(),
      x: z.string().optional(),
    }),
  ),
  /** Need family → [practiceId, weight, evidence], best first. */
  needMap: z.record(z.string(), z.array(z.tuple([z.string(), z.number(), evidence]))),
})
export type Catalogue = z.infer<typeof catalogueSchema>

/** The v3 / v4 shape (brain-v3.mjs, brain-v4.mjs). Fields v4 added are optional so v3 parses too. */
const grade = z.enum(['strong', 'moderate', 'emerging', 'none'])
export const richCatalogueSchema = z.object({
  source: z.string(),
  brain: z.string(),
  safetyVersion: z.string(),
  proposalsOn: z.boolean().optional(),
  healthQuestion: z.string().optional(),
  conditions: z.array(z.object({ id: z.string(), label: z.string(), avoid: z.string() })).min(7),
  families: z.array(z.object({ id: z.string(), label: z.string(), refer: z.string() }).passthrough()),
  variants: z.array(z.tuple([z.string(), z.array(z.string()), z.string()])),
  stateflips: z.array(z.object({ id: z.string(), goal: z.string(), name: z.string(), family: z.string() })),
  /** Practice type → mechanism, posture, effort, writing, the plain line (s), the v4 line (wt), literal steps (l), adapted lines (ad), cautions (k). */
  arch: z.record(z.string(), z.object({ m: z.string(), p: z.string(), e: z.number(), w: z.number(), s: z.string(), wt: z.string().optional(), l: z.string().optional(), nm: z.string().optional(), ad: z.record(z.string(), z.string()).optional(), k: z.record(z.string(), z.string()) })),
  /** Practice id → n name, w own line, m minutes, r [min, max], a type, c ruled out by, t best time, x caution, o faith only, pr proposed, d1 safe on day one. */
  practices: z.record(z.string(), z.object({ n: z.string(), w: z.string().optional(), m: z.number().int().min(1).max(60), r: z.tuple([z.number(), z.number()]), a: z.string(), c: z.array(z.string()), t: z.string(), x: z.string().optional(), o: z.number().optional(), pr: z.number().optional(), d1: z.number().optional() })),
  /** Family → [id, weight, grade, rung] (v3) or [id, weight, grade, rung, fit, buildsOn?] (v4), best first. */
  needMap: z.record(z.string(), z.array(z.tuple([z.string(), z.number(), grade, z.number().int().min(1).max(3)]).rest(z.unknown()))),
  ifFlat: z.record(z.string(), z.array(z.string())),
  safety: z.object({ v: z.string(), figures: z.string(), patterns: z.array(z.tuple([z.string(), z.string(), z.string()])), check: z.string(), yes: z.string(), scorer: z.object({ cues: z.array(z.tuple([z.string(), z.string(), z.number(), z.string()])), thresholds: z.object({ crisis: z.number(), check: z.number() }) }).passthrough().optional() }),
}).passthrough()
export type RichCatalogue = z.infer<typeof richCatalogueSchema>

/** Pure: validate a v3 or v4 catalogue object. */
export function parseRichCatalogue(raw: unknown): RichCatalogue {
  return richCatalogueSchema.parse(raw)
}

const APP_CONDITIONS = new Set<string>(CONDITIONS)
const EVIDENCE_ORDER = ['strong', 'moderate', 'emerging'] as const

/**
 * Pure: the v3/v4 catalogue in the v2 shape the tools read. Each practice takes its best grade over the need lists it
 * appears in; its contraindications keep the seven contract conditions; proposed practices (v4) are left out unless
 * `proposals` is true; the v4 line for everyone replaces the old one when the row has no line of its own.
 */
export function toToolsCatalogue(rich: RichCatalogue, opts: { proposals?: boolean } = {}): Catalogue {
  const best: Record<string, (typeof EVIDENCE_ORDER)[number]> = {}
  const needMap: Catalogue['needMap'] = {}
  for (const [fam, rows] of Object.entries(rich.needMap)) {
    needMap[fam] = []
    for (const [id, w, g] of rows) {
      const p = rich.practices[id]
      if (!p || (p.pr && !opts.proposals)) continue
      const e = g === 'none' ? 'emerging' : g
      if (!best[id] || EVIDENCE_ORDER.indexOf(e) < EVIDENCE_ORDER.indexOf(best[id])) best[id] = e
      needMap[fam].push([id, w, e])
    }
  }
  const practices: Catalogue['practices'] = {}
  for (const [id, p] of Object.entries(rich.practices)) {
    if (!best[id]) continue
    const A = rich.arch[p.a]
    practices[id] = { n: p.n, w: p.w ?? A?.wt ?? A?.s ?? p.n, m: Math.max(1, Math.min(30, p.m)), e: best[id], a: p.a, c: p.c.filter((c): c is Condition => APP_CONDITIONS.has(c)), t: p.t, ...(p.x ? { x: p.x } : {}) }
  }
  return parseCatalogue({
    source: rich.source,
    brain: rich.brain,
    conditions: rich.conditions.filter((c) => APP_CONDITIONS.has(c.id)),
    families: rich.families.map((f) => ({ id: f.id, label: f.label, refer: f.refer })),
    stateflips: rich.stateflips,
    practices,
    needMap,
  })
}

/** Read a brain: the parsed rich catalogue (v3, v4) and the tools' view of it; v2 has only the tools' view. */
export function loadBrain(version: BrainVersion = (process.env.BRAIN_VERSION as BrainVersion) || 'v2', root = process.cwd()): { version: BrainVersion; rich: RichCatalogue | null; tools: Catalogue } {
  const path = BRAIN_PATHS[version]
  if (!path) throw new Error(`Unknown brain version "${String(version)}"; use v2, v3 or v4.`)
  let text: string
  try {
    text = readFileSync(resolve(root, path), 'utf8')
  } catch {
    throw new Error(`Brain ${version} catalogue not found at ${path}. Use BRAIN_VERSION=v2 until it is built.`)
  }
  const raw = JSON.parse(text)
  if (version === 'v2') return { version, rich: null, tools: parseCatalogue(raw) }
  const rich = parseRichCatalogue(raw)
  return { version, rich, tools: toToolsCatalogue(rich) }
}

/** Pure: validate an already-read catalogue object. */
export function parseCatalogue(raw: unknown): Catalogue {
  return catalogueSchema.parse(raw)
}

/** Read the catalogue for one brain version from the repository root, in the shape the tools read. */
export function loadCatalogue(version: BrainVersion = (process.env.BRAIN_VERSION as BrainVersion) || 'v2', root = process.cwd()): Catalogue {
  return loadBrain(version, root).tools
}
