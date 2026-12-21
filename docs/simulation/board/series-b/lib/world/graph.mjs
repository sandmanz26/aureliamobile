// The simulation's knowledge graph, normalised (J452, the product owner: "make sure the graph information we have is very
// tidy, because the goal is to speed up the simulation"). One generated file, series-b/graph/graph.json, holds every
// structure a run reads, as typed nodes and typed edges with ids, a version, integrity checks and the hot-path indexes
// precomputed, so a run, an audit or the board reads one file and never starts vite or scans the catalogue:
//
//   need ─aims-for→ stateflip ─served-by→ practice ─has-plain-name→ (attribute)      the catalogue (admin, 4,058 / 1,680)
//   plan ─for-need→ need;  plan ─has-stage→ stage ─leads-with→ practice              the plans every run uses
//   persona ─has-need→ need (severity, trigger) ;  persona ─follows→ plan ;  persona ─connects→ source
//   coach module ─fires-on→ trigger ;  coach module ─assumes→ assumption
//   need ─reviewed-practice→ practice                                                 reviewed edges (graph/reviewed-edges.json)
//
// Sources: graph/admin-catalogue.json (catalogue-snapshot.mjs, drift-checked against src/admin/data/akps.ts), the newest
// committed run file's plans and people, iteration1/coach.mjs PLAIN_NAME, the coach and world registries, and the
// reviewed edges. Read-only for every run: no run reads it yet, so nothing an existing run produced can move.
//   node docs/simulation/board/series-b/lib/world/graph.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCatalogue, ROOT } from './catalogue-snapshot.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const GRAPH = resolve(HERE, '../../graph/graph.json')
export const HEALTH = resolve(HERE, '../../graph/health.json')
export const REVIEWED = resolve(HERE, '../../graph/reviewed-edges.json')
export const SCHEMA = 'aurelia.simulation.graph/1'
const SIM = resolve(ROOT, 'src/admin/data/simulation')
const RUN_FILES = ['iteration1', 'iteration2', 'iteration3', 'iteration4', 'iteration5', 'iteration5b', 'iteration6', 'iteration7a1', 'iteration8a1']
export const NODE_TYPES = ['need', 'stateflip', 'practice', 'plan', 'stage', 'persona', 'source', 'coach', 'trigger', 'assumption']
export const EDGE_TYPES = ['aims-for', 'served-by', 'reviewed-practice', 'for-need', 'has-stage', 'leads-with', 'has-need', 'follows', 'connects', 'fires-on', 'assumes']
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

export async function buildGraph() {
  const cat = loadCatalogue()
  const { PLAIN_NAME } = await import('../../iteration1/coach.mjs')
  const { COACH } = await import('../coach/index.mjs')
  const { WORLD } = await import('./index.mjs')
  const needsMod = Object.values(WORLD).find((w) => w.id === 'needs')
  const reviewed = JSON.parse(readFileSync(REVIEWED, 'utf8'))
  const nodes = new Map(), edges = [], seenEdge = new Set(), dup = { nodes: [], edges: [] }, unresolved = new Set()
  const node = (id, type, props = {}) => { if (nodes.has(id)) { if (nodes.get(id).type !== type) dup.nodes.push(id); return } nodes.set(id, { id, type, ...props }) }
  const edge = (from, type, to, props) => { const k = `${from}|${type}|${to}`; if (seenEdge.has(k)) return; seenEdge.add(k); edges.push(props ? [from, type, to, props] : [from, type, to]) }

  // Catalogue: StateFlips and wellness strategies (the practices a chapter can lead with or carry).
  for (const a of cat.akps) if (a.layer === 'StateFlip' && a.flips[0]) node(a.flips[0], 'stateflip', { name: a.name, akp: a.id })
  for (const a of cat.akps) {
    if (a.fn !== 'wellness' || a.kind !== 'strategy') continue
    node(a.id, 'practice', { name: a.name, family: a.family, layer: a.layer, modality: a.modality, ...(PLAIN_NAME[a.id] ? { plain: PLAIN_NAME[a.id] } : {}) })
    for (const f of a.flips) edge(f, 'served-by', a.id)
  }
  // Needs.
  for (const [need, flip] of Object.entries(needsMod.needs)) { node(`need:${need}`, 'need', { name: need, severities: needsMod.severities }); edge(`need:${need}`, 'aims-for', flip) }
  for (const r of reviewed.edges) edge(`need:${r.need}`, 'reviewed-practice', r.practice, { by: reviewed.by, ref: reviewed.ref })
  // Plans and people, from the committed runs (newest wins for a plan key; every person once).
  for (const f of RUN_FILES) {
    const d = JSON.parse(readFileSync(resolve(SIM, `seriesB-${f}.json`), 'utf8'))
    for (const [key, p] of Object.entries(d.plans ?? {})) {
      const id = `plan:${key}`
      if (!nodes.has(id)) node(id, 'plan', { key, title: p.title, severity: p.severity, trigger: p.trigger, chapters: p.planChapters, stages: p.planStages })
      edge(id, 'for-need', `need:${p.goal}`)
      for (const [layer, names] of Object.entries(p.leadsByLayer ?? {})) {
        const sid = `${id}#${layer}`
        node(sid, 'stage', { plan: key, layer, upTo: p.planStages?.[layer] ?? null })
        edge(id, 'has-stage', sid)
        // A plan names its leads in words; leadAkps keys them in the catalogue's case ("Respiratory awareness" vs
        // "Respiratory Awareness"), so the match ignores case; a name that still resolves to nothing is an integrity failure.
        const lk = new Map(Object.entries(p.leadAkps ?? {}).map(([k, v]) => [k.toLowerCase(), v]))
        for (const nm of names) { const a = lk.get(nm.toLowerCase()); if (a) edge(sid, 'leads-with', a.id); else unresolved.add(`${key} ${layer}: ${nm}`) }
      }
    }
    for (const p of d.personas ?? []) {
      const pid = `persona:${p.id}`
      node(pid, 'persona', { name: p.name, age: p.age })
      if (p.plan?.key) { const [need, severity, trigger] = p.plan.key.split('|'); edge(pid, 'has-need', `need:${need}`, { severity, trigger }); edge(pid, 'follows', `plan:${p.plan.key}`) }
      for (const s of p.sources ?? []) { node(`source:${s}`, 'source', { name: s }); edge(pid, 'connects', `source:${s}`) }
    }
  }
  // Coach modules: what each fires on and the world assumption it acts through.
  for (const m of Object.values(COACH)) {
    node(`coach:${m.id}`, 'coach', { title: m.title, coachKind: m.coachKind, since: m.since })
    const t = `trigger:${m.firedLabel ?? m.coachKind}`
    node(t, 'trigger', { label: m.firedLabel ?? m.coachKind })
    edge(`coach:${m.id}`, 'fires-on', t)
    if (m.assumption) { node(`assumption:${m.assumption}`, 'assumption', { label: m.assumption }); edge(`coach:${m.id}`, 'assumes', `assumption:${m.assumption}`) }
  }
  return finish([...nodes.values()], edges, dup, cat, [...unresolved].sort())
}

/** Integrity checks and the precomputed indexes. */
export function finish(nodeList, edges, dup, cat, unresolved = []) {
  nodeList.sort((a, b) => (a.type === b.type ? (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) : NODE_TYPES.indexOf(a.type) - NODE_TYPES.indexOf(b.type)))
  edges.sort((a, b) => (`${a[0]}|${a[1]}|${a[2]}` < `${b[0]}|${b[1]}|${b[2]}` ? -1 : 1))
  const byId = new Map(nodeList.map((n) => [n.id, n]))
  const touched = new Set(edges.flatMap((e) => [e[0], e[2]]))
  const out = (id, type) => edges.filter((e) => e[0] === id && e[1] === type).map((e) => e[2])
  const dangling = edges.filter((e) => !byId.has(e[0]) || !byId.has(e[2])).map((e) => e.slice(0, 3).join(' '))
  // A practice the catalogue does not tag with any StateFlip is a catalogue row, not a graph defect: counted, not an orphan.
  const untagged = nodeList.filter((n) => n.type === 'practice' && !touched.has(n.id)).length
  const orphans = nodeList.filter((n) => n.type !== 'practice' && !touched.has(n.id)).map((n) => n.id)
  const badType = edges.filter((e) => !EDGE_TYPES.includes(e[1])).length + nodeList.filter((n) => !NODE_TYPES.includes(n.type)).length
  // Every practice a plan leads with is reachable from the plan's need: need → stateflip → practice (catalogue), or a
  // reviewed edge need → practice. Exceptions are listed, never hidden: they are the mapping defects the 9th fixes.
  const reach = { checked: 0, viaCatalogue: 0, viaReviewed: 0, unreachable: [] }
  for (const p of nodeList.filter((n) => n.type === 'plan')) {
    const need = out(p.id, 'for-need')[0]
    const flip = out(need, 'aims-for')[0]
    const viaCat = new Set(out(flip, 'served-by')), viaRev = new Set(out(need, 'reviewed-practice'))
    for (const s of out(p.id, 'has-stage')) for (const a of out(s, 'leads-with')) {
      reach.checked++
      if (viaCat.has(a)) reach.viaCatalogue++
      else if (viaRev.has(a)) reach.viaReviewed++
      else reach.unreachable.push(`${p.key} → ${a}`)
    }
  }
  const leadsNoPlain = [...new Set(edges.filter((e) => e[1] === 'leads-with' && !byId.get(e[2])?.plain).map((e) => e[2]))]
  const checks = {
    noDuplicateNode: dup.nodes.length === 0, noDuplicateEdge: dup.edges.length === 0, noDanglingEdge: dangling.length === 0,
    noOrphan: orphans.length === 0, typedOnly: badType === 0, everyLeadHasPlainName: leadsNoPlain.length === 0,
    everyPlanPracticeReachable: reach.unreachable.length === 0, everyLeadNameResolves: unresolved.length === 0,
  }
  // Hot-path indexes (ids only; a run turns them into Maps once).
  const idx = { practicesByFlip: {}, practicesByNeed: {}, stageLeads: {}, planOfPersona: {}, plain: {} }
  for (const e of edges) {
    if (e[1] === 'served-by') (idx.practicesByFlip[e[0]] ??= []).push(e[2])
    if (e[1] === 'leads-with') (idx.stageLeads[e[0]] ??= []).push(e[2])
    if (e[1] === 'follows') idx.planOfPersona[e[0]] = e[2]
  }
  for (const n of nodeList.filter((x) => x.type === 'need')) {
    const flip = out(n.id, 'aims-for')[0]
    const named = (ids) => ids.filter((id) => byId.get(id)?.plain)
    const cat2 = idx.practicesByFlip[flip] ?? [], rev = out(n.id, 'reviewed-practice')
    idx.practicesByNeed[n.id] = { flip, catalogue: cat2, catalogueNamed: named(cat2), reviewed: rev, reviewedNamed: named(rev) }
  }
  for (const n of nodeList) if (n.plain) idx.plain[n.id] = n.plain
  const counts = { nodes: nodeList.length, edges: edges.length, byNodeType: Object.fromEntries(NODE_TYPES.map((t) => [t, nodeList.filter((n) => n.type === t).length])), byEdgeType: Object.fromEntries(EDGE_TYPES.map((t) => [t, edges.filter((e) => e[1] === t).length])) }
  const body = JSON.stringify({ nodes: nodeList, edges })
  return {
    schema: SCHEMA, version: sha(body), catalogue: { source: cat.source, sha256: cat.sha256, total: cat.total, wellness: cat.wellness },
    counts, integrity: { checks, passed: Object.values(checks).filter(Boolean).length, of: Object.keys(checks).length, orphans, dangling, duplicates: dup, unresolvedLeadNames: unresolved, untaggedPractices: untagged, leadsNoPlain, reach },
    index: idx, nodes: nodeList, edges,
  }
}

/** The few numbers the board's Data used tab shows (a small file so the page never bundles the graph). */
export const healthJson = (g) => `${JSON.stringify({ version: g.version, nodes: g.counts.nodes, edges: g.counts.edges, passed: g.integrity.passed, of: g.integrity.of, catalogue: g.catalogue.total, wellness: g.catalogue.wellness, viaReviewed: g.integrity.reach.viaReviewed, checkedLeads: g.integrity.reach.checked }, null, 1)}\n`
export const graphJson = (g) => `${JSON.stringify(g, null, 0).replace(/\},\{"id"/g, '},\n{"id"').replace(/\],\["/g, '],\n["')}\n`

let cached = null
/**
 * The graph without vite or a catalogue scan: one JSON parse, then Maps built from the precomputed indexes. The hot path
 * (a choice's pool, a practice's plain name, a person's plan) is a Map get.
 */
export function loadGraph(file = GRAPH) {
  if (cached && cached.file === file) return cached
  const g = JSON.parse(readFileSync(file, 'utf8'))
  const byId = new Map(g.nodes.map((n) => [n.id, n]))
  const byFlip = new Map(Object.entries(g.index.practicesByFlip))
  const byNeed = new Map(Object.entries(g.index.practicesByNeed))
  const stageLeads = new Map(Object.entries(g.index.stageLeads))
  const plain = new Map(Object.entries(g.index.plain))
  cached = {
    file, version: g.version, counts: g.counts, integrity: g.integrity, byId, byFlip, byNeed, stageLeads, plain,
    /** Named practices for a need: reviewed edges first, then the catalogue's StateFlip edges, up to k (stable, no scan). */
    poolForNeed(need, k) {
      const n = byNeed.get(`need:${need}`); if (!n) return []
      const out = [], seen = new Set()
      for (const id of [...n.reviewedNamed, ...n.catalogueNamed]) { if (out.length >= k) break; if (!seen.has(id)) { seen.add(id); out.push(id) } }
      return out
    },
  }
  return cached
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const t0 = performance.now()
  const out = graphJson(await buildGraph())
  const ms = Math.round(performance.now() - t0)
  const g = JSON.parse(out)
  console.log(`graph ${g.version}: ${g.counts.nodes} nodes, ${g.counts.edges} edges, checks ${g.integrity.passed}/${g.integrity.of} (${ms} ms)`)
  if (g.integrity.reach.unreachable.length) console.log('unreachable:', g.integrity.reach.unreachable.join('; '))
  if (process.argv.includes('--check')) {
    const same = existsSync(GRAPH) && readFileSync(GRAPH, 'utf8') === out && existsSync(HEALTH) && readFileSync(HEALTH, 'utf8') === healthJson(g)
    console.log(same ? 'graph: identical' : 'graph: DIFFERS (run --write)')
    process.exit(same && g.integrity.passed === g.integrity.of ? 0 : 1)
  }
  writeFileSync(GRAPH, out)
  writeFileSync(HEALTH, healthJson(g))
}
