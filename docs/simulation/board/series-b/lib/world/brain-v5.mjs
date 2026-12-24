// Brain v5 (J501, the product owner: improve the AKP again, with deep research). A NEW overlay on brain v4, which is re-run
// in memory and left byte-identical (as are v2 and v3, akps.ts, graph.json and the coach chat's own catalogue). Writes
// graph/brain-v5/* only; nothing in the app or the artifact reads it yet.
//   node docs/simulation/board/series-b/lib/world/brain-v5.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROOT, build as buildV4, loadInputs as loadInputsV4 } from './brain-v4.mjs'
import { brainV4 } from './brain-v4-select.mjs'
import { combinedCases, makeJudge, redTeam } from './brain-v4-harness.mjs'
import { profileOf } from './brain-v3-harness.mjs'
import { GRADE_WEIGHT } from './brain-v2-research.mjs'
import { AGAINST, LINKS_V5, VERIFIED_V5, checkEvidenceV5, gradePair } from './brain-v5-evidence.mjs'
import * as RS from './brain-v5-research.mjs'
import { HEALTH_FINAL, HEALTH_VERSION } from './brain-v5-health.mjs'
import { CLOSE, OPEN, TIMED, TIMED_NOT } from './brain-v5-timed.mjs'
import { brainV5 } from './brain-v5-select.mjs'
import { compare } from './brain-v5-harness.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const DIR = resolve(HERE, '../../graph/brain-v5')
export const CACHE = resolve(DIR, 'evidence-fetched.json')
export const FILES = { catalogue: resolve(DIR, 'catalogue.json'), evidence: resolve(DIR, 'evidence.json'), changes: resolve(DIR, 'changes.json'), timed: resolve(DIR, 'timed-practices.json'), harness: resolve(DIR, 'harness.json') }
export const SCHEMA = 'aurelia.brain-v5/1'
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)
const G = ['none', 'emerging', 'moderate', 'strong']
const REQUIRED = ['mobility', 'pain', 'night-shift', 'low-vision']
export function loadInputs() { return { v4: loadInputsV4(), cache: JSON.parse(readFileSync(CACHE, 'utf8')) } }

export function build(akps, safety, inputs) {
  const newSources = checkEvidenceV5(inputs.cache)
  const r4 = buildV4(akps, safety, inputs.v4)
  const cat = structuredClone(r4.artifact)
  const rows = new Map(r4.rows.map((r) => [r.id, { ...r, needs: structuredClone(r.needs), contra: [...r.contra] }]))
  const changes = { lines: [], contra: [], links: [], regrades: [], against: [] }

  // 1 · Lines the guard refused, and rows filed under the wrong name.
  for (const [type, ad] of Object.entries(RS.ADAPT_FIX)) for (const [c, line] of Object.entries(ad)) { changes.lines.push({ type, condition: c, before: cat.arch[type].ad[c], after: line, why: 'refused by the brain’s own guard' }); cat.arch[type].ad[c] = line }
  for (const [type, ad] of Object.entries(RS.ADAPT_V5)) cat.arch[type].ad = { ...(cat.arch[type].ad ?? {}), ...ad }
  for (const [id, f] of Object.entries(RS.ROW_FIX)) {
    const P = cat.practices[id]
    if (!P) throw new Error(`no practice ${id}`)
    changes.lines.push({ id, before: { name: P.n, line: P.w ?? cat.arch[P.a].wt, contra: P.c }, after: { name: f.n ?? P.n, line: f.w === null ? cat.arch[P.a].wt : f.w ?? P.w ?? cat.arch[P.a].wt, contra: [...P.c, ...(f.contra ?? [])] }, why: f.why })
    if (f.n) P.n = f.n
    if (f.w === null) delete P.w; else if (f.w) P.w = f.w
    for (const c of f.contra ?? []) { P.c = [...P.c, c].sort(); rows.get(id).contra.push({ condition: c, because: f.why, source: 'brain v5' }) }
  }

  // 2 · Five more conditions.
  cat.conditions = [...cat.conditions, ...RS.CONDITIONS_V5.map(({ id, label, avoid }) => ({ id, label, avoid }))]
  cat.condOfferDeny = [...cat.condOfferDeny, ...RS.COND_OFFER_DENY_V5]
  for (const [c, types] of Object.entries(RS.CONTRA_V5)) for (const [id, P] of Object.entries(cat.practices)) if (types.includes(P.a)) { P.c = [...P.c, c].sort(); rows.get(id).contra.push({ condition: c, because: 'practice type ruled out', source: 'brain v5' }); changes.contra.push([id, P.a, c]) }
  for (const [type, k] of Object.entries(RS.CAUTION_V5)) cat.arch[type].k = { ...(cat.arch[type].k ?? {}), ...k }
  // Safe before the health question: v4's rule, plus nothing the new conditions rule out or need another version of.
  // An other version for people with low vision counts only where the task is looking.
  for (const [id, P] of Object.entries(cat.practices)) if (P.d1 && (P.c.length || (REQUIRED.some((c) => c !== 'low-vision' && cat.arch[P.a].ad?.[c]) && !r4.artifact.practices[id].d1))) delete P.d1

  // 3 · Need map: grades re-read with the new sources, evidence against applied, links added; same weights as brain v4.
  const against = new Map(AGAINST.map((x) => [`${x.type}|${x.family}`, x]))
  const need = {}
  for (const [fam, list] of Object.entries(cat.needMap)) {
    const seen = new Set()
    const out = list.map(([id, w, g, rung, fit, ...rest]) => {
      const type = cat.practices[id].a, key = `${type}|${fam}`, pr = cat.practices[id].pr, a = against.get(key)
      let grade = g, f = fit
      const n = !pr && LINKS_V5[type]?.[fam] ? gradePair(type, fam) : null
      if (n && G.indexOf(n.grade) > G.indexOf(g)) grade = n.grade
      if (a) { grade = a.cap; f = Math.min(f, a.fit) }
      if ((grade !== g || f !== fit) && !seen.has(key)) (a ? changes.against : changes.regrades).push({ type, family: fam, gradeBefore: g, grade, fitBefore: fit, fit: f, source: a ? a.src : n.best })
      seen.add(key)
      const r = rows.get(id)
      if (r?.needs[fam]) r.needs[fam] = { ...r.needs[fam], grade, fit: f }
      return [id, Math.round((w + f * GRADE_WEIGHT[grade] - fit * GRADE_WEIGHT[g]) * 100) / 100, grade, rung, f, ...rest]
    })
    need[fam] = out
  }
  for (const [fam, type, fit, stage, why] of RS.LINKS_ADD) {
    if (need[fam].some(([id]) => cat.practices[id].a === type && !cat.practices[id].pr)) throw new Error(`${type} already serves ${fam}`)
    const ids = Object.entries(cat.practices).filter(([, P]) => P.a === type && !P.pr && !P.o).map(([id]) => id)
    if (!ids.length) throw new Error(`no practice of type ${type}`)
    const grade = gradePair(type, fam)?.grade ?? 'emerging'
    for (const id of ids) { need[fam].push([id, Math.round(fit * GRADE_WEIGHT[grade] * 100) / 100, grade, stage, fit]); const r = rows.get(id); r.needs[fam] = r.needs[fam] ?? { fit, grade, why } }
    changes.links.push({ need: fam, type, fit, stage, grade, practices: ids.length, why })
  }
  for (const fam in need) need[fam].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))
  cat.needMap = need
  cat.condWords = cat.condWords // kept for brain v4's code; brain v5 reads conditions with the health reader
  cat.stop = RS.STOP

  const head = { schema: SCHEMA, ref: 'J501', brainV4: r4.head.version, health: HEALTH_VERSION }
  head.version = sha(JSON.stringify({ v4: r4.head.version, VERIFIED_V5, LINKS_V5, AGAINST, TIMED, OPEN, CLOSE, RS: Object.fromEntries(Object.keys(RS).filter((k) => typeof RS[k] !== 'function').sort().map((k) => [k, RS[k]])), HEALTH_FINAL }))
  cat.source = `Aurelia brain v5 (J501), version ${head.version}: built by docs/simulation/board/series-b/lib/world/brain-v5.mjs; do not edit by hand.`
  cat.brain = head.version
  cat.proposalsOn = false

  // 4 · Measure brain v4 and brain v5 with one judge (v5's knowledge) and, as a check, with v4's own judge.
  const sel4 = brainV4(r4.artifact), sel = brainV5(cat)
  const v2Rows = new Map(r4.r3.r2.practices.map((p) => [p.id, p]))
  const judge5 = makeJudge({ rows, v2Rows, arch: cat.arch, sel }), judge4 = makeJudge({ rows: new Map(r4.rows.map((r) => [r.id, r])), v2Rows, arch: r4.artifact.arch, sel: sel4 })
  const personas = inputs.v4.v3.personas
  const harness = compare({ personas, sel4, sel5: sel, judge4, judge5, cat4: r4.artifact, cat5: cat, profileOf })
  harness.combined = combinedCases({ sel, judge: judge5, families: Object.keys(cat.needMap) })
  harness.redTeam = redTeam({ sel, cat, v2: r4.r3.r2, judge: judge5, personas: personas.map((P) => ({ raw: P, prof: profileOf(P, sel4) })), heldout: r4.safety.v4.heldout })

  const timed = { ...head, note: 'Timed, step by step (brain-v5-timed.mjs). `alt` = the line for a person with that condition. No breath holds.', open: OPEN, close: CLOSE, not: TIMED_NOT, practices: TIMED }
  const evidence = { ...head, note: 'New sources only; brain v4’s 86 stay in graph/brain-v4/evidence.json. Read from fetched records; awaits the clinical lead.', count: newSources, sources: Object.fromEntries(Object.entries(VERIFIED_V5).map(([k, v]) => [k, { ...v, title: inputs.cache.records[k].title, year: inputs.cache.records[k].year ?? '', ref: inputs.cache.records[k].pmid ? `PMID ${inputs.cache.records[k].pmid}` : inputs.cache.records[k].url }])), links: LINKS_V5, against: AGAINST }
  return { head, r4, cat, rows, changes: { ...head, ...changes, conditions: RS.CONDITIONS_V5, lowMoodExit: RS.LOW_MOOD_EXIT, health: HEALTH_FINAL }, timed, evidence, harness, sel, judge: judge5 }
}
const j = (x) => `${JSON.stringify(x, null, 1)}\n`
export const serialize = (r) => ({ catalogue: `${JSON.stringify(r.cat)}\n`, evidence: j(r.evidence), changes: j(r.changes), timed: j(r.timed), harness: j(r.harness) })

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  let akps, safety
  try { akps = (await server.ssrLoadModule('/src/admin/data/akps.ts')).akps(); safety = await server.ssrLoadModule('/src/admin/data/safetyScreen.ts') } finally { await server.close() }
  const r = build(akps, safety, loadInputs()), out = serialize(r)
  console.log(`brain v5 ${r.head.version}`)
  console.log(JSON.stringify(r.harness.summary, null, 1))
  console.log(`combined unsafe ${r.harness.combined.unsafe}/${r.harness.combined.items}; red team ${r.harness.redTeam.passed}/${r.harness.redTeam.total}`, r.harness.redTeam.tests.filter((x) => !x.pass).map((x) => x.id).join())
  if (process.argv.includes('--check')) { const bad = Object.keys(out).filter((k) => !existsSync(FILES[k]) || readFileSync(FILES[k], 'utf8') !== out[k]); console.log(bad.length ? `brain v5: DIFFERS (${bad})` : 'brain v5: identical'); process.exit(bad.length ? 1 : 0) }
  if (process.argv.includes('--write')) { mkdirSync(DIR, { recursive: true }); for (const k in out) writeFileSync(FILES[k], out[k]) }
}
