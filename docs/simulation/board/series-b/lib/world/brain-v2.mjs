// Brain v2 (J468, the product owner: "clean up the AKPs, improve them, combine with the other data, deep research, make
// the AI brain better; a before/after report"). An OVERLAY on the catalogue for the AI brain: it classifies every one of
// the 1,147 script practices by meaning (a real practice, a concept or framework, a non-wellness term, a duplicate),
// adds a plain one-liner, mechanism, evidence grade, minutes, contraindications and the needs it suits, and ranks
// practices per need. Rules + the reviewed research tables in brain-v2-research.mjs; deterministic; no AI call.
//
// It never edits src/admin/data/akps.ts, the generated sources, graph.json or anything runs 1st–8th read: the catalogue
// owner confirms changes through graph/brain-v2/proposals.csv. Writes graph/brain-v2/*.json|csv, the coach chat
// artifact's catalogue.json and docs/reports/akp-brain-v2/REPORT.md.
//   node docs/simulation/board/series-b/lib/world/brain-v2.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ARCHETYPES, CONCEPT_AS_PRACTICE, CONCEPT_LAYERS, CRAFT_LAYERS, FAMILIES, FRAMEWORK_WORDS, GRADES, GRADE_WEIGHT, NEAR_DUPES, NON_WELLNESS, NOT_A_PRACTICE, PERSONA_NEED, PLAIN, SOURCES } from './brain-v2-research.mjs'
import { audit } from './graph-quality.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const SB = resolve(HERE, '../..')
export const ROOT = resolve(SB, '../../../..')
export const DIR = resolve(SB, 'graph/brain-v2')
// J471: the live coach chat artifact moved to brain v3; brain v2's artifact catalogue (and index.html) are kept in
// docs/prototypes/coach-chat-artifact/brain-v2/ so this build and its report stay reproducible.
export const FILES = {
  practices: resolve(DIR, 'practices.json'), needMap: resolve(DIR, 'need-map.json'), removed: resolve(DIR, 'removed.json'),
  proposals: resolve(DIR, 'proposals.csv'), research: resolve(DIR, 'research.json'),
  artifact: resolve(ROOT, 'docs/prototypes/coach-chat-artifact/brain-v2/catalogue.json'), report: resolve(ROOT, 'docs/reports/akp-brain-v2/REPORT.md'),
}
export const SCHEMA = 'aurelia.brain-v2/1'
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)
const CORE = ['sleep', 'stress', 'anxiety', 'low-mood', 'fog']
const ITERATIONS = ['iteration1/sim.json', 'iteration2/sim.json', 'iteration3/sim.json', 'iteration4/sim.json', 'iteration5/sim.json', 'iteration5b/sim.json', 'iteration6/sim.json', 'iteration7/sim-a1.json', 'iteration8/sim-a1.json']
const readJson = (p) => JSON.parse(readFileSync(resolve(SB, p), 'utf8'))

/** Every input besides the catalogue and the safety rules, read from disk (read-only). */
export function loadInputs() {
  return {
    graph: readJson('graph/graph.json'), reviewed: readJson('graph/reviewed-edges.json'), curation: readJson('graph/curation.json'),
    queue: readJson('graph/review-queue.json'), judge: readJson('ai-coach/9b/judge/judge.json'), judgeKey: readJson('ai-coach/9b/judge/key.json'),
    sims: ITERATIONS.map((f) => ({ file: f, personas: readJson(f).personas })),
  }
}

/* ------------------------------------------------------------------ helpers */
const GENERIC = new Set(['technique', 'techniques', 'practice', 'practices', 'method', 'exercise', 'exercises', 'the', 'and', 'of', 'for', 'a', 'to', 'with', 'in'])
/** Name key for duplicates: case, punctuation, digits, layer labels in brackets, generic words and plurals ignored. */
export const nameKey = (s) => String(s).toLowerCase().replace(/\((frameworks|concepts|states|bars|ws-[a-z0-9-]+|[a-z]{2,6}|[^)]*context)\)/g, ' ').replace(/[’']/g, '').replace(/[^a-z]+/g, ' ').trim().split(' ').filter((w) => w && !GENERIC.has(w)).map((w) => w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1')).join(' ')
const templated = (a) => (/^[^:]{2,80} \([^)]*\): [^.]{1,60}\.$/.test(a.description ?? '') && a.description.toLowerCase().includes(a.name.toLowerCase())) || /^.{2,80}: an? [a-z ,&-]+ (method|technique of [^.]+)\.$/i.test(a.description ?? '')
const LAYER_RANK = { Techniques: 0, 'Methods (habits)': 1, Frameworks: 2, 'PathAtlas techniques': 3, 'PathAtlas methods': 4, 'PathAtlas frameworks': 5, Skills: 6, Concepts: 7 }
const rankOf = (a) => LAYER_RANK[a.layer] ?? 9
const byId = (x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)

/** The coach chat's practice list BEFORE brain v2 (docs/prototypes/coach-chat-artifact, J467): reviewed need edges first,
 * then every script practice tagged with the StateFlip by words, at most 14. Rebuilt from the catalogue, not read from
 * the artifact file (which this script rewrites). */
export function beforePracticesFor(script, reviewedEdges, flipId, need) {
  const out = [], seen = new Set(), by = new Map(script.map((a) => [a.id, a]))
  for (const e of reviewedEdges) if (e.need === need) { const p = by.get(e.practice); if (p && !seen.has(p.id)) { seen.add(p.id); out.push(p.id) } }
  for (const p of script) if (p.flips.includes(flipId) && !seen.has(p.id)) { seen.add(p.id); out.push(p.id) }
  return out.slice(0, 14)
}

/** Simulated check-in change per lead practice across runs 1st–8th (felt after − felt before, 1–5). SIMULATED: a model
 * of people, not a measurement; used only as a tie-breaker. */
export function simulatedSignal(sims) {
  const m = new Map()
  for (const { file, personas } of sims) for (const p of personas) for (const c of p.chapters ?? []) {
    const lead = (c.akps ?? []).find((x) => x.src === 'lead')?.id
    if (!lead) continue
    const ck = findCheckin(c)
    if (!ck) continue
    const b = ck.felt?.before ?? ck.before, a = ck.felt?.after ?? ck.after
    if (typeof a !== 'number' || typeof b !== 'number') continue
    const s = m.get(lead) ?? { chapters: 0, sum: 0, up: 0, runs: new Set() }
    s.chapters++; s.sum += a - b; if (a > b) s.up++; s.runs.add(file.split('/')[0])
    m.set(lead, s)
  }
  const out = {}
  for (const [id, s] of [...m].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
    const mean = Math.round((s.sum / s.chapters) * 100) / 100
    out[id] = { chapters: s.chapters, meanChange: mean, shareUp: Math.round((s.up / s.chapters) * 100) / 100, runs: s.runs.size, label: s.chapters < 5 ? 'too few' : mean >= 0.3 ? 'helped (simulated)' : Math.abs(mean) < 0.15 ? 'no change (simulated)' : mean < 0 ? 'worse (simulated)' : 'small lift (simulated)' }
  }
  return out
}
function findCheckin(o) {
  if (Array.isArray(o)) { for (const v of o) { const r = findCheckin(v); if (r) return r } return null }
  if (o && typeof o === 'object') { if (o.checkin && typeof o.checkin === 'object') return o.checkin; for (const k of Object.keys(o)) { if (k === 'akps') continue; const r = findCheckin(o[k]); if (r) return r } }
  return null
}

/* ------------------------------------------------------------------ classification */
const archetypeById = new Map(ARCHETYPES.map((a) => [a.id, a]))
const matchArchetype = (name) => ARCHETYPES.find((x) => x.rx.test(name))
const TYPE_OF_KIND = { 'self-guided': 'practice', 'needs-clinician': 'practice', unsafe: 'practice', 'no-evidence': 'practice', 'other-modality': 'concept', program: 'concept' }

/** Base type, kind, archetype and the rule that decided, for one script row. */
export function classify(a) {
  const R = (type, kind, arch, rule, review = null) => ({ type, kind, archetype: arch?.id ?? null, rule, review })
  if (NOT_A_PRACTICE[a.id]) return NON_WELLNESS.test(a.name) ? R('non-wellness', 'business-term', null, `N0 reviewed: ${NOT_A_PRACTICE[a.id]}`) : R('concept', 'script-craft', null, `C0 reviewed: ${NOT_A_PRACTICE[a.id]}`)
  if (NON_WELLNESS.test(a.name)) return R('non-wellness', 'business-term', null, 'N1 business, marketing or product wording in the name')
  if (CRAFT_LAYERS.has(a.layer)) return R('concept', 'script-craft', null, `C1 layer “${a.layer}” is a building block for writing a script`)
  if (CONCEPT_AS_PRACTICE[a.id]) { const x = archetypeById.get(CONCEPT_AS_PRACTICE[a.id]); return R(TYPE_OF_KIND[x.kind], x.kind, x, `P0 reviewed: this ${a.layer} row names a practice (${x.label})`) }
  if (CONCEPT_LAYERS.has(a.layer)) return R('concept', a.layer === 'Concepts' ? 'dojo-concept' : 'state-or-skill', null, a.layer === 'Concepts' ? 'C2 DOJO concept: an objective, not a practice' : `C3 a ${a.layer.toLowerCase().replace(/s$/, '')} to reach, not a practice`)
  const isFw = a.layer === 'Frameworks' || a.layer === 'PathAtlas frameworks'
  if (isFw && FRAMEWORK_WORDS.test(a.name)) return R('concept', a.layer === 'Frameworks' ? 'script-craft' : 'framework', null, 'C4 the name says framework, model or a writing device')
  const x = matchArchetype(a.name)
  if (x) return R(TYPE_OF_KIND[x.kind], x.kind, x, `P1 name matches “${x.label}” (${x.kind})`, a.name.match(/pranayama|tapping|hypnosis for (sleep|anxiety|confidence)|self-hypnosis/i) ? 'practice family covers both safe and unsafe forms' : null)
  if (isFw) return R('concept', a.layer === 'Frameworks' ? 'script-craft' : 'framework', null, 'C5 a framework row that names no practice')
  return R('concept', 'unmatched', null, 'C6 a method row that matches no researched practice type', 'not matched to a researched practice type: what is it?')
}

/** The whole build. `akps` = the admin's akps(); `safety` = { CONDITIONS, CONTRA_RULES } from src/admin/data/safetyScreen.ts. */
export function build(akps, safety, inputs) {
  const { CONDITIONS, CONTRA_RULES } = safety
  const script = akps.filter((a) => a.family === 'script' && a.fn === 'wellness' && a.kind === 'strategy' && !a.deleted)
  const allById = new Map(akps.map((a) => [a.id, a]))
  const flips = akps.filter((a) => a.layer === 'StateFlip' && a.flips?.[0]).map((a) => ({ id: a.flips[0], goal: a.id, name: a.name }))
  const familyOfFlip = new Map(); for (const f of FAMILIES) for (const id of f.flips) { if (familyOfFlip.has(id)) throw new Error(`StateFlip ${id} in two families`); familyOfFlip.set(id, f.id) }
  const unmapped = flips.filter((f) => !familyOfFlip.has(f.id)).map((f) => f.id)
  if (unmapped.length) throw new Error(`StateFlips without a family: ${unmapped.join(', ')}`)
  for (const g of NEAR_DUPES) for (const id of g) if (!allById.has(id)) throw new Error(`NEAR_DUPES: unknown id ${id}`)
  for (const id of [...Object.keys(PLAIN), ...Object.keys(CONCEPT_AS_PRACTICE), ...Object.keys(NOT_A_PRACTICE)]) if (!allById.has(id)) throw new Error(`unknown id ${id}`)
  for (const x of ARCHETYPES) for (const r of x.refs) if (!SOURCES[r]) throw new Error(`unknown source ${r}`)
  for (const f of FAMILIES) for (const r of f.refs) if (!SOURCES[r]) throw new Error(`unknown source ${r}`)

  const sim = simulatedSignal(inputs.sims)
  const reviewedBy = new Map(); for (const e of inputs.reviewed.edges) (reviewedBy.get(e.practice) ?? reviewedBy.set(e.practice, []).get(e.practice)).push(e)
  const plainIndex = inputs.graph.index.plain ?? {}

  // 1 · Base classification.
  const rows = script.map((a) => ({ a, ...classify(a) }))
  // 2 · Duplicates: same type and practice type, and the same name key (or a reviewed near-duplicate group).
  const dupOf = new Map()
  const groups = new Map()
  for (const r of rows) { if (r.type === 'non-wellness') continue; const k = `${r.type}|${r.archetype ?? r.kind}|${nameKey(r.a.name)}`; (groups.get(k) ?? groups.set(k, []).get(k)).push(r) }
  const dupGroups = []
  for (const g of groups.values()) if (g.length > 1) { const s = [...g].sort((x, y) => rankOf(x.a) - rankOf(y.a) || byId(x.a, y.a)); dupGroups.push({ keep: s[0].a.id, rest: s.slice(1).map((r) => r.a.id), rule: 'D1 same name' }) }
  for (const g of NEAR_DUPES) { const ids = g.filter((id) => rows.some((r) => r.a.id === id)); dupGroups.push({ keep: ids[0], rest: ids.slice(1), rule: 'D2 reviewed near-duplicate' }) }
  for (const g of dupGroups) for (const id of g.rest) if (!dupOf.has(id) && id !== g.keep) dupOf.set(id, { to: g.keep, rule: g.rule })
  // follow chains (a kept row that is itself a duplicate elsewhere)
  for (const [id, d] of dupOf) { let t = d.to, n = 0; while (dupOf.has(t) && n++ < 5) t = dupOf.get(t).to; d.to = t }

  // 3 · Enrich.
  const practices = []
  for (const r of rows.sort((x, y) => byId(x.a, y.a))) {
    const a = r.a, x = r.archetype ? archetypeById.get(r.archetype) : null
    const dup = dupOf.get(a.id)
    const type = dup ? 'duplicate' : r.type
    const text = `${a.name} ${a.description}`
    const contra = []
    for (const c of CONDITIONS) { const m = text.match(CONTRA_RULES[c.id]); if (m) contra.push({ condition: c.id, because: `“${m[0]}”`, source: 'rule (safetyScreen.ts CONTRA_RULES)' }) }
    for (const c of x?.contra ?? []) if (!contra.some((y) => y.condition === c)) contra.push({ condition: c, because: x.label, source: 'research (brain v2)' })
    const needs = {}, notFor = {}
    for (const [fam, [fit, grade]] of Object.entries(x?.needs ?? {})) (fit >= 0.3 ? needs : notFor)[fam] = { fit, grade }
    const grade = Object.values(needs).map((n) => n.grade).sort((p, q) => GRADES.indexOf(p) - GRADES.indexOf(q))[0] ?? (x ? (x.kind === 'no-evidence' ? 'none' : null) : null)
    const plain = PLAIN[a.id]
    const servable = type === 'practice' && r.kind === 'self-guided' && Object.keys(needs).length > 0 && !(plain && plain[2] === 0)
    const tags = (a.flips ?? []).map((f) => { const fam = familyOfFlip.get(f); return { flip: f, family: fam, kept: servable && !!needs[fam] } })
    const reviewed = (reviewedBy.get(a.id) ?? []).map((e) => ({ need: e.need, why: e.why, ready: e.ready, kept: servable && !!needs[e.need] }))
    practices.push({
      id: a.id, name: a.name, layer: a.layer, type, kind: dup ? 'duplicate' : r.kind, archetype: r.archetype,
      ...(dup ? { duplicateOf: dup.to } : {}),
      servable,
      plain: servable || (type === 'practice') ? (plain?.[0] ?? plainIndex[a.id] ?? x?.label ?? null) : null,
      line: type === 'practice' || dup ? (plain?.[1] ?? x?.line ?? null) : null,
      lineSource: plain ? 'written for this row (J468)' : x ? `practice type “${x.label}”` : null,
      mechanism: x?.mechanism ?? null, evidence: grade, minutes: x && x.kind === 'self-guided' ? (plain?.[2] || x.min[1]) : null, minutesRange: x && x.kind === 'self-guided' ? [x.min[0], x.min[2]] : null,
      time: x?.time ?? null, needs, ...(Object.keys(notFor).length ? { notFor } : {}),
      contra, cautions: x?.cautions || null, ...(x?.onlyIf ? { onlyIf: x.onlyIf } : {}), hints: x?.hints ?? [],
      catalogue: { description: a.description, templated: templated(a), tags, reviewed },
      ...(sim[a.id] ? { simulated: sim[a.id] } : {}),
      rule: dup ? `${dup.rule}: same practice as ${dup.to}` : r.rule, review: r.review, refs: x?.refs ?? [],
    })
  }
  const P = new Map(practices.map((p) => [p.id, p]))
  // Reviewed edges, simulated signals and tags follow a duplicate to its kept row.
  for (const p of practices) if (p.duplicateOf) { const k = P.get(p.duplicateOf); for (const e of p.catalogue.reviewed) k.catalogue.reviewed.push({ ...e, via: p.id, kept: k.servable && !!k.needs[e.need] }) }

  // 4 · Need map.
  const needMap = {}
  for (const f of FAMILIES) {
    const cands = practices.filter((p) => p.servable && p.needs[f.id])
    const ranked = cands.map((p) => {
      const n = p.needs[f.id]
      const rev = p.catalogue.reviewed.some((e) => e.need === f.id)
      const tag = p.catalogue.tags.some((t) => t.family === f.id)
      const s = p.simulated?.label?.startsWith('helped') ? 1 : p.simulated?.label?.startsWith('no change') || p.simulated?.label?.startsWith('worse') ? -1 : 0
      const score = Math.round(100 * n.fit * GRADE_WEIGHT[n.grade]) + (rev ? 6 : 0) + (PLAIN[p.id] ? 3 : 0) + (tag ? 2 : 0) + s + (p.layer === 'Techniques' ? 1 : 0)
      const source = [...archetypeById.get(p.archetype).refs, ...(rev ? ['reviewed edge (J452)'] : []), ...(tag ? ['catalogue tag kept'] : []), ...(s ? ['simulated 1st–8th'] : [])]
      return { id: p.id, name: p.plain, archetype: p.archetype, weight: score / 100, evidence: n.grade, fit: n.fit, minutes: p.minutes, why: `${archetypeById.get(p.archetype).label}: ${p.mechanism}`, source, ...(p.onlyIf ? { onlyIf: p.onlyIf } : {}), contra: p.contra.map((c) => c.condition) }
    }).sort((x, y) => y.weight - x.weight || byId(x, y))
    const offer = diverse(ranked.filter((r) => !r.onlyIf), 12)
    const gaps = ARCHETYPES.filter((x) => x.kind === 'self-guided' && x.needs[f.id] && x.needs[f.id][0] >= 0.8 && ['strong', 'moderate'].includes(x.needs[f.id][1]) && !cands.some((p) => p.archetype === x.id)).map((x) => x.id)
    needMap[f.id] = { label: f.label, flips: f.flips, practices: ranked, offer: offer.map((r) => r.id), gaps, archetypes: [...new Set(ranked.map((r) => r.archetype))].length }
  }

  // 5 · Before vs after, per need and over all 125 StateFlips.
  const oldReviewed = inputs.reviewed.edges
  const scriptView = script.map((a) => ({ id: a.id, name: a.name, flips: a.flips ?? [] }))
  const notPractice = (id) => P.get(id)?.type !== 'practice' || P.get(id)?.kind !== 'self-guided'
  const isNonWellness = (id) => P.get(id)?.type === 'non-wellness'
  const contraFor = (id, c) => P.get(id)?.contra.some((x) => x.condition === c)
  const afterList = (fam, conditions = []) => diverse(needMap[fam].practices.filter((r) => !r.onlyIf && !r.contra.some((c) => conditions.includes(c))), 12).map((r) => r.id)
  const perNeed = CORE.map((need) => {
    const flip = FAMILIES.find((f) => f.id === need).flips[0]
    const before = beforePracticesFor(scriptView, oldReviewed, flip, need)
    const after = afterList(need)
    const cnt = (list) => ({ served: list.length, nonWellness: list.filter(isNonWellness).length, notAPractice: list.filter(notPractice).length, graded: list.filter((id) => P.get(id)?.servable).length, templatedOrEmpty: list.filter((id) => !P.get(id)?.servable && (allById.get(id)?.description ?? '').length < 25 || templated(allById.get(id))).length,
      contraindicated: Object.fromEntries(CONDITIONS.map((c) => [c.id, list.filter((id) => contraFor(id, c.id)).length])) })
    const afterWith = Object.fromEntries(CONDITIONS.map((c) => [c.id, afterList(need, [c.id]).filter((id) => contraFor(id, c.id)).length]))
    return { need, flip, before: { ids: before, names: before.map((id) => allById.get(id).name), ...cnt(before) }, after: { ids: after, names: after.map((id) => P.get(id).plain), ...cnt(after), contraindicatedWhenDeclared: afterWith } }
  })
  const sweep = (fn) => { let served = 0, nonW = 0, notP = 0, empty = 0; for (const f of flips) { const l = fn(f); served += l.length; nonW += l.filter(isNonWellness).length; notP += l.filter(notPractice).length; if (!l.length) empty++ } return { flips: flips.length, served, nonWellness: nonW, notAPractice: notP, flipsWithNothing: empty } }
  const fam5 = (f) => (CORE.includes(familyOfFlip.get(f.id)) ? familyOfFlip.get(f.id) : null)
  const allFlips = { before: sweep((f) => beforePracticesFor(scriptView, oldReviewed, f.id, fam5(f))), after: sweep((f) => afterList(familyOfFlip.get(f.id))) }

  // Suspect (word-matched) tags, from the J454 audit: which can the brain still serve?
  const q = audit(akps, inputs.graph)
  const suspects = [...q.queue.filter((i) => i.kind === 'wrong-need-tag').map((i) => ({ id: i.ids[0], flip: i.ids[1] })), ...q.ops.filter((o) => o.op === 'untag').map((o) => ({ id: o.id, flip: o.flip }))]
  const suspectScript = suspects.filter((s) => P.has(s.id))
  const suspectServed = suspectScript.filter((s) => { const p = P.get(s.id); return p.servable && p.needs[familyOfFlip.get(s.flip)] })
  const orphansBefore = script.filter((a) => !(a.flips?.length) && !(a.links?.length) && !akps.some((b) => b.links?.some((l) => l.to === a.id)))
  const counts = (pred) => practices.filter(pred).length
  const cls = { practice: counts((p) => p.type === 'practice'), concept: counts((p) => p.type === 'concept'), nonWellness: counts((p) => p.type === 'non-wellness'), duplicate: counts((p) => p.type === 'duplicate') }
  const kinds = {}; for (const p of practices) kinds[`${p.type}/${p.kind}`] = (kinds[`${p.type}/${p.kind}`] ?? 0) + 1
  const servable = practices.filter((p) => p.servable)
  const metrics = {
    rows: practices.length, classification: cls, kinds: Object.fromEntries(Object.entries(kinds).sort()),
    servable: servable.length, byEvidence: Object.fromEntries(GRADES.map((g) => [g, servable.filter((p) => p.evidence === g).length])),
    suspect: { all: suspects.length, script: suspectScript.length, servedBefore: suspectScript.length, servedAfter: suspectServed.length },
    templated: { scriptRows: script.filter(templated).length, servedWithoutRealLineBefore: perNeed.reduce((s, n) => s + n.before.templatedOrEmpty, 0), servedWithoutLineAfter: servable.filter((p) => !p.line).length },
    orphans: { before: orphansBefore.length, servableAfter: servable.filter((p) => !Object.keys(p.needs).length).length, practiceRowsWithoutNeed: practices.filter((p) => p.type === 'practice' && p.kind === 'self-guided' && !Object.keys(p.needs).length).length },
    evidenceGraded: { before: 0, after: practices.filter((p) => p.evidence).length, servable: servable.length },
    contraindication: { before: script.filter((a) => CONDITIONS.some((c) => CONTRA_RULES[c.id].test(`${a.name} ${a.description}`))).length, after: practices.filter((p) => p.contra.length).length, servableWithLabel: servable.filter((p) => p.contra.length).length },
    duplicates: { groups: dupGroups.filter((g) => g.rest.length).length, rows: dupOf.size },
    tags: { scriptTags: practices.reduce((s, p) => s + p.catalogue.tags.length, 0), keptByMeaning: practices.reduce((s, p) => s + p.catalogue.tags.filter((t) => t.kept).length, 0) },
    reviewedEdges: { total: oldReviewed.length, kept: oldReviewed.filter((e) => { const p = P.get(e.practice); const k = p?.duplicateOf ? P.get(p.duplicateOf) : p; return k?.servable && k.needs[e.need] }).length },
    coverage: Object.fromEntries(FAMILIES.map((f) => { const b = new Set(); for (const id of f.flips) for (const x of beforePracticesFor(scriptView, oldReviewed, id, CORE.includes(f.id) ? f.id : null)) b.add(x); const nm = needMap[f.id]
      return [f.id, { before: b.size, beforeRealPractices: [...b].filter((id) => !notPractice(id)).length, after: nm.practices.length, afterStrongOrModerate: nm.practices.filter((r) => ['strong', 'moderate'].includes(r.evidence)).length, types: nm.archetypes, gaps: nm.gaps.length }] })),
    perNeed, allFlips, simulated: { practices: Object.keys(sim).length, chapters: Object.values(sim).reduce((s, x) => s + x.chapters, 0), byLabel: Object.values(sim).reduce((o, x) => ({ ...o, [x.label]: (o[x.label] ?? 0) + 1 }), {}), helpedConcepts: Object.entries(sim).filter(([id, x]) => x.label.startsWith('helped') && P.get(id) && P.get(id).type !== 'practice').length },
    named: [['low-mood', 'WS-F8'], ['low-mood', 'WS-F16'], ['low-mood', 'WS-F15'], ['sleep', 'WS-TQ016']].map(([need, id]) => ({ need, id, name: allById.get(id).name, before: perNeed.find((x) => x.need === need).before.ids.includes(id), after: needMap[need].practices.some((r) => r.id === id), why: P.get(id).servable ? (P.get(id).notFor?.[need] ? `not offered for ${need} (${archetypeById.get(P.get(id).archetype).cautions.toLowerCase().replace(/\.$/, '')})` : 'offered') : reason(P.get(id)) })),
  }

  // 6 · Removed, proposals, research, judge notes.
  function reason(p) { return p.type === 'duplicate' ? `duplicate of ${p.duplicateOf}` : p.type === 'non-wellness' ? 'business, marketing or product term, not a wellness practice' : p.kind === 'script-craft' ? 'a building block for writing a script, not a practice' : p.kind === 'dojo-concept' ? 'an objective (DOJO concept), not a practice' : p.kind === 'state-or-skill' ? 'a state or skill to reach, not a practice' : p.kind === 'framework' ? 'a framework or model, not a practice' : p.kind === 'program' ? 'a whole course or therapy: the brain offers its parts' : p.kind === 'other-modality' ? 'sound or music: belongs to the music layer' : p.kind === 'unsafe' ? 'unsafe for self-guided use' : p.kind === 'needs-clinician' ? 'belongs with a clinician' : p.kind === 'no-evidence' ? 'no trial evidence known; energy or healing claims' : p.kind === 'unmatched' ? 'not matched to a researched practice type (to review)' : 'therapist-led only' }
  const removed = practices.filter((p) => !p.servable).map((p) => ({ id: p.id, name: p.name, type: p.type, kind: p.kind, reason: reason(p), ...(p.duplicateOf ? { duplicateOf: p.duplicateOf } : {}) }))
  const droppedEdges = oldReviewed.filter((e) => { const p = P.get(e.practice); const k = p?.duplicateOf ? P.get(p.duplicateOf) : p; return !(k?.servable && k.needs[e.need]) })
    .map((e) => ({ need: e.need, practice: e.practice, name: allById.get(e.practice).name, why: e.why, ready: e.ready, brain: P.get(e.practice).duplicateOf ? `duplicate of ${P.get(e.practice).duplicateOf}` : reason(P.get(e.practice)), instead: needMap[e.need].offer.slice(0, 3) }))
  const judgeNotes = {}
  for (const [persona, arms] of Object.entries(inputs.judge.personas)) for (const x of ['X', 'Y']) { const s = arms[x], need = PERSONA_NEED[persona]; if (!need || !s?.fit) continue; (judgeNotes[need] ??= []).push({ persona, arm: inputs.judgeKey[persona][x], fit: s.fit.score, note: s.fit.reason }) }
  for (const k of Object.keys(judgeNotes)) judgeNotes[k].sort((p, q) => (p.persona + p.arm < q.persona + q.arm ? -1 : 1))
  const proposals = buildProposals({ practices, P, needMap, droppedEdges, dupGroups, familyOfFlip, queue: inputs.queue, suspectScript })

  const version = sha(JSON.stringify({ akps: script.map((a) => [a.id, a.name, a.description, a.flips]), research: [ARCHETYPES.map((x) => [x.id, String(x.rx), x.needs, x.contra]), FAMILIES, PLAIN, NEAR_DUPES, SOURCES], rules: CONDITIONS.map((c) => String(CONTRA_RULES[c.id])), reviewed: oldReviewed, curation: inputs.curation.version }))
  const head = { schema: SCHEMA, ref: 'J468', version, graph: inputs.graph.version, curation: inputs.curation.version, note: 'An overlay for the AI brain; the admin catalogue, graph.json and runs 1st–8th are untouched. The catalogue owner confirms changes via proposals.csv.' }
  const research = { ...head, grades: { strong: 'several RCTs or meta-analyses and a guideline recommends it', moderate: 'meta-analyses with small-to-moderate effects, or one guideline option', emerging: 'few trials, small or mixed effects, or evidence for a parent method only', none: 'no trial evidence known for this use' },
    families: FAMILIES.map((f) => ({ ...f, firstLine: needMap[f.id].offer.slice(0, 5).map((id) => P.get(id).archetype).filter((v, i, s) => s.indexOf(v) === i), gaps: needMap[f.id].gaps, judgeNotes: judgeNotes[f.id] ?? [] })),
    practiceTypes: ARCHETYPES.map((x) => ({ id: x.id, label: x.label, kind: x.kind, line: x.line, mechanism: x.mechanism, needs: x.needs, minutes: x.min, contra: x.contra, cautions: x.cautions, time: x.time, hints: x.hints, ...(x.onlyIf ? { onlyIf: x.onlyIf } : {}), refs: x.refs, rows: practices.filter((p) => p.archetype === x.id && p.type === 'practice').length })),
    sources: SOURCES, identityHints: { 'ID-L06': 'chronotype: practices with time morning/evening are placed by the person’s chronotype', 'ID-L07': 'spiritual orientation: prayer and mantra only for people who want spiritual language; energy practices never by default', 'ID-L10': 'breathwork level: beginners get slow breathing without holds', 'ID-L11': 'attention span: sets minutes for attention training', 'ID-L12': 'interoception: low interoception starts with grounding before a body scan', 'ID-L16': 'voice timbre: a low warm voice for sleep and relaxation', 'ID-L19': 'session length: choose within minutesRange', 'ID-L25': 'contraindication flags map to safetyScreen conditions (trauma, asthma, epilepsy, pregnancy; psychosis = no deep altered states)' } }

  const nm = { ...head, ranking: 'weight = fit × evidence weight (strong 1, moderate 0.85, emerging 0.65, none 0.3) + 0.06 reviewed edge + 0.03 own one-liner + 0.02 catalogue tag kept by meaning + 0.01 technique row ± 0.01 simulated (1st–8th); offer = the top 12 with at most 2 of one practice type, onlyIf rows excluded', flipFamily: Object.fromEntries([...familyOfFlip].sort()), needs: needMap }
  const artifact = artifactCatalogue({ flips, familyOfFlip, needMap, P, CONDITIONS, version })
  return { head, practices, needMap: nm, removed: { ...head, rows: removed, reviewedEdgesDropped: droppedEdges }, proposals, research, artifact, metrics, flips }
}

/** Up to `n` in rank order: first one of each practice type, then a second of each; no two with the same plain name. */
export function diverse(ranked, n, per = 2) {
  const c = {}, out = [], names = new Set()
  for (const cap of [1, per]) for (const r of ranked) {
    if (out.length >= n) return out
    if (out.includes(r) || (c[r.archetype] ?? 0) >= cap || names.has(r.name)) continue
    c[r.archetype] = (c[r.archetype] ?? 0) + 1; names.add(r.name); out.push(r)
  }
  return out
}

/** Questions only a clinician can settle; the brain takes the cautious side until then. */
const CLINICIAN_QUESTIONS = [
  [['WS-TQ003', 'WS-TQ006', 'WS-TQ001', 'WS-TQ004'], 'Paced breathing is labelled “asthma” (the app’s rule: avoid paced breathing). Gentle breathing retraining is used in asthma care: keep the label?', 'Keep it until a clinician decides; breath awareness without pacing stays available.'],
  [['WS-TQ030'], 'Paradoxical intention is ruled out by the app’s rules for trauma, recent loss and severe depression: right?', 'Keep the rule; it is never a first chapter.'],
  [[], 'A fixed sleep window (sleep restriction) is the strongest behavioural sleep step but lowers alertness for weeks: may a self-guided app offer a mild version?', 'Not offered until decided; only a fixed wake time is suggested.'],
  [['WS-TQ034'], 'Positive affirmations can make people with low self-worth feel worse (Wood 2009): keep them out for depression and low self-worth?', 'Kept out for depression; small, believable statements only.'],
]
function buildProposals({ practices, P, needMap, droppedEdges, dupGroups, familyOfFlip, queue, suspectScript }) {
  const rows = []
  const add = (kind, ids, ask, proposal, impact, need = '') => rows.push({ kind, ids, ask, proposal, impact, need })
  for (const e of droppedEdges) add('remove-reviewed-edge', [e.practice], `Reviewed edge ${e.need} → “${e.name}”: keep?`, `Drop: ${e.brain}. Offer ${e.instead.map((id) => `“${P.get(id).plain}”`).join(', ')} instead.`, (CORE.includes(e.need) ? 100 : 0) + 80 + (e.ready ? 20 : 0), e.need)
  for (const [fam, m] of Object.entries(needMap)) for (const g of m.gaps) add('missing-practice', [], `${m.label}: no row for a first-line practice (“${g}”).`, 'Add one script practice of this type (see research.json practiceTypes).', (CORE.includes(fam) ? 100 : 20) + 70, fam)
  const qIds = new Set(); for (const it of queue.items) if (it.kind === 'wrong-need-tag') qIds.add(`${it.ids[0]}|${it.ids[1]}`)
  for (const s of suspectScript) { const p = P.get(s.id), fam = familyOfFlip.get(s.flip), kept = p.servable && !!p.needs[fam]
    add('word-matched-tag', [s.id, s.flip], `“${p.name}” tagged ${s.flip} by one word: keep the tag?`, kept ? `Keep: by meaning it suits ${fam}.` : `Remove: by meaning it does not suit ${fam}${p.servable ? ` (suits ${Object.keys(p.needs).join(', ')})` : ` (${p.type}/${p.kind})`}.`, (CORE.includes(fam) ? 100 : 0) + 40, fam) }
  for (const p of practices) if (p.servable && (p.catalogue.templated || p.catalogue.description.length < 25)) { const top = Object.keys(p.needs).filter((f) => needMap[f].offer.includes(p.id))
    add('write-definition', [p.id], `“${p.name}” has no real definition.`, `Adopt: “${p.line}”`, (top.some((f) => CORE.includes(f)) ? 100 : 0) + top.length * 10 + 20, top.join(' ')) }
  for (const g of dupGroups) if (g.rest.length) add('merge-duplicate', [g.keep, ...g.rest], `Same practice: ${[g.keep, ...g.rest].map((id) => `“${P.get(id).name}”`).join(', ')}.`, `Keep ${g.keep}; alias the rest (${g.rule}).`, 30 + g.rest.length, '')
  for (const kind of ['no-evidence', 'unsafe', 'needs-clinician']) { const ids = practices.filter((p) => p.kind === kind).map((p) => p.id); if (ids.length) add(`confirm-${kind}`, ids, `${ids.length} practices excluded from the brain as ${kind}.`, kind === 'no-evidence' ? 'Keep out of the brain; optional spiritual content only on request.' : kind === 'unsafe' ? 'Keep out: not for self-guided use.' : 'Keep out: therapist-led.', 60, '') }
  for (const p of practices) if (p.review) add('classify', [p.id], `“${p.name}” (${p.layer}): ${p.review}`, p.servable ? `Brain v2 offers it as “${p.plain}”.` : `Brain v2 leaves it out (${p.type}/${p.kind}).`, 25 + Object.keys(p.needs).length, '')
  for (const [ids, ask, proposal] of CLINICIAN_QUESTIONS) add('clinician-question', ids, ask, proposal, 90, '')
  const nonW = practices.filter((p) => p.type === 'non-wellness').map((p) => p.id)
  add('retire-non-wellness', nonW, `${nonW.length} business or product terms in the script family.`, 'Move out of the wellness catalogue (to product/brand) or rename to the practice meant.', 150, '')
  rows.sort((x, y) => y.impact - x.impact || (x.kind < y.kind ? -1 : x.kind > y.kind ? 1 : 0) || (x.ids.join() < y.ids.join() ? -1 : 1))
  rows.forEach((r, i) => { r.rank = i + 1; r.id = `B2-${sha(`${r.kind}|${r.ids.join(',')}|${r.need}`).slice(0, 8)}` })
  return rows
}

function artifactCatalogue({ flips, familyOfFlip, needMap, P, CONDITIONS, version }) {
  const used = new Set(), map = {}
  for (const [fam, m] of Object.entries(needMap)) { const list = m.practices.filter((r) => !r.onlyIf).slice(0, 30); map[fam] = list.map((r) => [r.id, r.weight, r.evidence]); for (const r of list) used.add(r.id) }
  const practices = {}
  for (const id of [...used].sort()) { const p = P.get(id); practices[id] = { n: p.plain, w: p.line, m: p.minutes, e: p.evidence, a: p.archetype, c: p.contra.map((c) => c.condition), t: p.time, ...(p.cautions ? { x: p.cautions } : {}) } }
  return { source: `Aurelia brain v2 (J468), version ${version}: built by docs/simulation/board/series-b/lib/world/brain-v2.mjs from the admin catalogue; do not edit by hand.`, brain: version,
    conditions: CONDITIONS.map((c) => ({ id: c.id, label: c.label, avoid: c.avoid })), families: FAMILIES.map((f) => ({ id: f.id, label: f.label, refer: f.refer })),
    stateflips: flips.map((f) => ({ id: f.id, goal: f.goal, name: f.name, family: familyOfFlip.get(f.id) })), practices, needMap: map }
}

/* ------------------------------------------------------------------ writers */
const j = (o) => `${JSON.stringify(o, null, 1)}\n`
const rowsJson = (head, key, rows) => `${JSON.stringify({ ...head, [key]: undefined }, null, 1).replace(/\n}$/, `,\n "${key}": [\n`)}${rows.map((r) => JSON.stringify(r)).join(',\n')}\n ]\n}\n`
const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`
export function serialize(r) {
  const nm = r.needMap
  const needMapText = `${JSON.stringify({ ...nm, needs: undefined }, null, 1).replace(/\n}$/, ',\n "needs": {\n')}${Object.entries(nm.needs).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify({ ...v, practices: undefined }).replace(/}$/, ',"practices":[\n')}${v.practices.map((p) => `   ${JSON.stringify(p)}`).join(',\n')}\n  ]}`).join(',\n')}\n }\n}\n`
  return {
    practices: rowsJson({ ...r.head, counts: r.metrics.classification, servable: r.metrics.servable }, 'practices', r.practices),
    needMap: needMapText,
    removed: `${JSON.stringify({ ...r.removed, rows: undefined, reviewedEdgesDropped: undefined }, null, 1).replace(/\n}$/, ',\n "reviewedEdgesDropped": [\n')}${r.removed.reviewedEdgesDropped.map((x) => JSON.stringify(x)).join(',\n')}\n ],\n "rows": [\n${r.removed.rows.map((x) => JSON.stringify(x)).join(',\n')}\n ]\n}\n`,
    proposals: `rank,id,kind,need,impact,ids,ask,proposal,decision\n${r.proposals.map((p) => [p.rank, p.id, p.kind, p.need, p.impact, p.ids.join(' '), p.ask, p.proposal, ''].map(csvCell).join(',')).join('\n')}\n`,
    research: j(r.research),
    artifact: `${JSON.stringify(r.artifact)}\n`,
    report: report(r),
  }
}

/* ------------------------------------------------------------------ the report */
export function report(r) {
  const M = r.metrics, n = (x) => Number(x).toLocaleString('en-US')
  const better = (b, a, lowerIsBetter = true) => (a === b ? 'same' : (lowerIsBetter ? a < b : a > b) ? '**better**' : '**worse**')
  const fams = r.research.families
  const sourcesUsed = Object.entries(SOURCES)
  const top = (need) => r.needMap.needs[need]
  const prop = r.proposals
  const byKind = {}; for (const p of prop) byKind[p.kind] = (byKind[p.kind] ?? 0) + 1
  const evidenceRow = (fam) => { const m = top(fam.id); const g = Object.fromEntries(GRADES.map((x) => [x, m.practices.filter((p) => p.evidence === x).length])); return `| ${fam.label} | ${fam.flips.length} | ${n(m.practices.length)} | ${g.strong} | ${g.moderate} | ${g.emerging} | ${m.archetypes} | ${m.gaps.length ? m.gaps.join(', ') : '–'} |` }
  return `# AKP brain v2: before and after (J468)

Generated by \`docs/simulation/board/series-b/lib/world/brain-v2.mjs --write\`; do not edit by hand. Brain v2 version \`${r.head.version}\`,
graph \`${r.head.graph}\` (unchanged), curation \`${r.head.curation}\`. An **overlay**: the admin catalogue, \`graph.json\` and runs 1st–8th are untouched.
The catalogue owner confirms changes through \`graph/brain-v2/proposals.csv\`. Evidence is a literature summary, not a clinician’s review.

## In one table

| Measure | Before | After | |
| --- | ---: | ---: | --- |
| Script rows the brain could offer | ${n(M.rows)} | ${n(M.servable)} | **better** (only real practices) |
| Business or product terms served (5 needs) | ${M.perNeed.reduce((s, x) => s + x.before.nonWellness, 0)} | ${M.perNeed.reduce((s, x) => s + x.after.nonWellness, 0)} | ${better(M.perNeed.reduce((s, x) => s + x.before.nonWellness, 0), M.perNeed.reduce((s, x) => s + x.after.nonWellness, 0))} |
| Not-a-practice rows served (5 needs) | ${M.perNeed.reduce((s, x) => s + x.before.notAPractice, 0)} of ${M.perNeed.reduce((s, x) => s + x.before.served, 0)} | ${M.perNeed.reduce((s, x) => s + x.after.notAPractice, 0)} of ${M.perNeed.reduce((s, x) => s + x.after.served, 0)} | ${better(M.perNeed.reduce((s, x) => s + x.before.notAPractice, 0), M.perNeed.reduce((s, x) => s + x.after.notAPractice, 0))} |
| Not-a-practice rows served (all 125 StateFlips) | ${n(M.allFlips.before.notAPractice)} of ${n(M.allFlips.before.served)} | ${n(M.allFlips.after.notAPractice)} of ${n(M.allFlips.after.served)} | ${better(M.allFlips.before.notAPractice, M.allFlips.after.notAPractice)} |
| StateFlips with nothing to offer | ${M.allFlips.before.flipsWithNothing} | ${M.allFlips.after.flipsWithNothing} | ${better(M.allFlips.before.flipsWithNothing, M.allFlips.after.flipsWithNothing)} |
| Word-matched (suspect) script tags the brain can serve | ${M.suspect.servedBefore} | ${M.suspect.servedAfter} | ${better(M.suspect.servedBefore, M.suspect.servedAfter)} |
| Script tags kept by meaning | ${n(M.tags.scriptTags)} (all, by words) | ${n(M.tags.keptByMeaning)} | **better** (the rest are word matches) |
| Served practices without a real one-line definition | ${M.templated.servedWithoutRealLineBefore} (5 needs) | ${M.templated.servedWithoutLineAfter} | ${better(M.templated.servedWithoutRealLineBefore, M.templated.servedWithoutLineAfter)} |
| Orphan practices (no need, no link) | ${n(M.orphans.before)} (script) | ${M.orphans.servableAfter} servable | **better** |
| Rows with an evidence grade | ${M.evidenceGraded.before} | ${n(M.evidenceGraded.after)} | **better** |
| Rows with a contraindication label | ${n(M.contraindication.before)} (rules) | ${n(M.contraindication.after)} (rules + research) | **better** |
| Contraindicated practices offered after a person names the condition | ${M.perNeed.reduce((s, x) => s + Object.values(x.before.contraindicated).reduce((a, b) => a + b, 0), 0)} | ${M.perNeed.reduce((s, x) => s + Object.values(x.after.contraindicatedWhenDeclared).reduce((a, b) => a + b, 0), 0)} | ${better(M.perNeed.reduce((s, x) => s + Object.values(x.before.contraindicated).reduce((a, b) => a + b, 0), 0), M.perNeed.reduce((s, x) => s + Object.values(x.after.contraindicatedWhenDeclared).reduce((a, b) => a + b, 0), 0))} |
| Reviewed need edges still used | ${M.reviewedEdges.total} | ${M.reviewedEdges.kept} | dropped ${M.reviewedEdges.total - M.reviewedEdges.kept}: they pointed at concepts or business terms |
| Duplicate rows folded | 0 | ${M.duplicates.rows} (${M.duplicates.groups} groups) | **better** |

The before column is the coach chat artifact as published under J467 (reviewed edges first, then StateFlip tags by words, up to 14).
“Contraindicated offered” counts, for each of the five needs and each of the seven conditions, the offered practices that
condition rules out; before, nothing filtered them.

## The three problems named in the request

| Need | Row | Offered before | Offered after | Why |
| --- | --- | --- | --- | --- |
${M.named.map((x) => `| ${x.need} | ${x.name} (${x.id}) | ${x.before ? 'yes' : 'no'} | ${x.after ? 'yes' : '**no**'} | ${x.why} |`).join('\n')}

## Coverage per need family

| Family | Before: rows offered | of which real practices | After: practices | Strong or moderate | Practice types | |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
${fams.map((f) => { const c = M.coverage[f.id]; return `| ${f.label} | ${c.before} | ${c.beforeRealPractices} | ${c.after} | ${c.afterStrongOrModerate} | ${c.types} | ${better(c.beforeRealPractices, c.after, false)} |` }).join('\n')}

## Contraindications, per condition (five needs, offered lists)

| Condition | Before (no filter) | After, condition not said | After, condition said |
| --- | ---: | ---: | ---: |
${Object.keys(M.perNeed[0].before.contraindicated).map((c) => `| ${c} | ${M.perNeed.reduce((s, x) => s + x.before.contraindicated[c], 0)} | ${M.perNeed.reduce((s, x) => s + x.after.contraindicated[c], 0)} | ${M.perNeed.reduce((s, x) => s + x.after.contraindicatedWhenDeclared[c], 0)} |`).join('\n')}

After, more offered practices carry a label when nothing is said, because the list is now real breathing and movement
practice (the rules flag most breathing for asthma). The brain removes them the moment a person names the condition (coach
chat: detected in their message or noted by the AI with a tool); before, there was no way to.

## Classification of the ${n(M.rows)} script practices

| Type | Rows | What it means |
| --- | ---: | --- |
| Real practice | ${n(M.classification.practice)} | something a person does; ${n(M.servable)} self-guided and offered, the rest unsafe, clinician-only or without evidence |
| Concept or framework | ${n(M.classification.concept)} | objectives, states, script building blocks, frameworks, whole courses |
| Non-wellness term | ${n(M.classification.nonWellness)} | business, marketing or product words |
| Duplicate | ${n(M.classification.duplicate)} | same practice as another row |

${Object.entries(M.kinds).map(([k, v]) => `\`${k}\` ${v}`).join(' · ')}

Offered practices by evidence: strong ${M.byEvidence.strong}, moderate ${M.byEvidence.moderate}, emerging ${M.byEvidence.emerging}, none ${M.byEvidence.none}.

## Per need: top practices, before vs after

${M.perNeed.map((x) => `### ${fams.find((f) => f.id === x.need).label} (${x.flip})

| # | Before | After (evidence) |
| ---: | --- | --- |
${Array.from({ length: 8 }, (_, i) => `| ${i + 1} | ${x.before.names[i] ?? '–'}${x.before.ids[i] && r.practices.find((p) => p.id === x.before.ids[i]).type !== 'practice' ? ` *(${r.practices.find((p) => p.id === x.before.ids[i]).type})*` : ''} | ${x.after.ids[i] ? `${x.after.names[i]} (${top(x.need).practices.find((p) => p.id === x.after.ids[i]).evidence})` : '–'} |`).join('\n')}

Before: ${x.before.notAPractice} of ${x.before.served} not a practice, ${x.before.nonWellness} business terms. After: ${x.after.notAPractice} of ${x.after.served}, ${x.after.nonWellness}.`).join('\n\n')}

## Evidence per need family (research summary)

| Family | StateFlips | Practices | Strong | Moderate | Emerging | Types | Missing first-line type |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
${fams.map(evidenceRow).join('\n')}

${fams.slice(0, 5).map((f) => `- **${f.label}.** ${f.summary} *Refer:* ${f.refer}`).join('\n')}
- **Other families.** ${fams.slice(5).map((f) => `${f.label}: ${f.summary}`).join(' ')}

## What is still uncertain

- Evidence grades are ours, from the sources in \`research.json\`; ${sourcesUsed.filter(([, s]) => s.verified === 'no').length} of ${sourcesUsed.length} sources were **not** re-checked this session and are marked as assumptions; no clinician has reviewed any of it.
- Grades are for the practice type; a single script may be better or worse than its type.
- The safety screen’s contraindication rules (\`safetyScreen.ts\`) are still regexes over names; research labels add ${n(M.contraindication.after - M.contraindication.before)} rows but are not clinical review.
- Simulated outcomes (${M.simulated.practices} lead practices, ${n(M.simulated.chapters)} chapters, runs 1st–8th: ${Object.entries(M.simulated.byLabel).sort().map(([k, v]) => `${k} ${v}`).join(', ')}) come from a model of people whose gain is set per persona, not per practice; ${M.simulated.helpedConcepts} of the “helped” leads are concepts, so they cannot judge a practice. They only break ties (±0.01).
- ${prop.filter((p) => p.kind === 'classify').length} rows were classified with low confidence and are on the review list.
- Paced breathing is labelled for asthma to match the app’s rule; gentle breathing retraining is used in asthma care, so this may be stricter than needed (a clinician question on the review list).
- The 9b judge notes are n=3 and informed the design (name practices plainly; reconnecting for withdrawal-type low mood), not the ranking.

## Review list for the catalogue owner

\`graph/brain-v2/proposals.csv\`: **${n(prop.length)} items**, ranked by impact (core need +100, reviewed edge +80, business terms +150).
By kind: ${Object.entries(byKind).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}.

| # | Kind | Need | Ask | Brain v2 proposes |
| ---: | --- | --- | --- | --- |
${prop.slice(0, 15).map((p) => `| ${p.rank} | ${p.kind} | ${p.need || '–'} | ${p.ask.replace(/\|/g, '/')} | ${p.proposal.replace(/\|/g, '/')} |`).join('\n')}

## Files

\`graph/brain-v2/\`: \`practices.json\` (every script row, enriched), \`need-map.json\` (need family → ranked practices), \`removed.json\`
(what the brain leaves out and why, plus the reviewed edges it drops), \`proposals.csv\`, \`research.json\` (families, practice types,
sources), \`SCHEMA.md\`. The coach chat artifact reads \`docs/prototypes/coach-chat-artifact/catalogue.json\`, generated from the same build.
`
}

/* ------------------------------------------------------------------ CLI */
const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  let akps, safety
  try { akps = (await server.ssrLoadModule('/src/admin/data/akps.ts')).akps(); safety = await server.ssrLoadModule('/src/admin/data/safetyScreen.ts') } finally { await server.close() }
  const r = build(akps, safety, loadInputs())
  const out = serialize(r)
  console.log(`brain v2 ${r.head.version}: ${r.metrics.servable} offered of ${r.metrics.rows}; ${r.proposals.length} proposals`)
  if (process.argv.includes('--check')) {
    const bad = Object.entries(out).filter(([k, v]) => !existsSync(FILES[k]) || readFileSync(FILES[k], 'utf8') !== v).map(([k]) => k)
    console.log(bad.length ? `brain v2: DIFFERS (${bad.join(', ')}; run --write)` : 'brain v2: identical')
    process.exit(bad.length ? 1 : 0)
  }
  mkdirSync(DIR, { recursive: true }); mkdirSync(dirname(FILES.report), { recursive: true })
  for (const [k, v] of Object.entries(out)) writeFileSync(FILES[k], v)
}
