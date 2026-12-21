// The knowledge graph at 10×–100× (J454: "our data is in the thousands and there is a lot of it"; the business owner
// speaks of 10,087, about 50,000 and about 120,000 AKPs). A synthetic benchmark of today's v1 layout (graph.json: an array
// of node objects and edge triples, one file) against the proposed v2 layout (graph/SCALE.md): sharded by node type,
// columnar (one array per attribute, a string table), edges per type in CSR form (offsets + targets, int arrays), a
// provenance table per node and edge, a content hash per shard so a rebuild touches only what changed, and integrity
// checks that are one pass over nodes and edges. Measures build, serialised size, load (parse), memory, lookup and the
// incremental rebuild of one changed row. Synthetic and seeded: nothing here reads or changes the real graph.
//   node docs/simulation/board/series-b/lib/world/graph-scale.mjs --write   (writes graph/scale-bench.json)
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import os from 'node:os'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../../graph/scale-bench.json')
const TYPES = ['need', 'stateflip', 'practice', 'plan', 'stage', 'persona', 'source', 'coach', 'trigger', 'assumption']
const ETYPES = ['aims-for', 'served-by', 'reviewed-practice', 'leads-with']
const MODS = ['script', 'voice', 'music', 'image']
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

/** A seeded graph of n nodes shaped like ours: ~3% StateFlips, ~88% practices, the rest plans/stages/people; ~2 edges a node. */
export function synth(n, seed = 7) {
  let x = seed
  const rnd = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  const nodes = [], edges = []
  const nf = Math.max(5, Math.round(n * 0.03)), nNeed = 5, nPlan = Math.round(n * 0.01), nStage = nPlan * 3
  for (let i = 0; i < nNeed; i++) nodes.push({ id: `need:n${i}`, type: 'need', name: `Need ${i}` })
  for (let i = 0; i < nf; i++) nodes.push({ id: `SF-X-${i}`, type: 'stateflip', name: `Bad ${i} → good ${i}` })
  for (let i = 0; i < nPlan; i++) nodes.push({ id: `plan:p${i}`, type: 'plan', name: `Plan ${i}` })
  for (let i = 0; i < nStage; i++) nodes.push({ id: `plan:p${i / 3 | 0}#s${i % 3}`, type: 'stage', name: `Stage ${i}` })
  const np = n - nodes.length
  for (let i = 0; i < np; i++) nodes.push({ id: `WS-P${i}`, type: 'practice', name: `Practice ${i}`, modality: MODS[i % 4], layer: `L${i % 40}`, prov: { by: i % 3 ? 'ours' : 'workbook', at: '2026-12-21', reviewed: i % 50 === 0 } })
  for (let i = 0; i < nNeed; i++) edges.push([`need:n${i}`, 'aims-for', `SF-X-${i}`])
  for (let i = 0; i < np; i++) { const k = 1 + (rnd() * 2.5 | 0); for (let j = 0; j < k; j++) edges.push([`SF-X-${rnd() * nf | 0}`, 'served-by', `WS-P${i}`]) }
  for (let i = 0; i < nStage; i++) for (let j = 0; j < 3; j++) edges.push([`plan:p${i / 3 | 0}#s${i % 3}`, 'leads-with', `WS-P${rnd() * np | 0}`])
  for (let i = 0; i < nNeed * 20; i++) edges.push([`need:n${i % nNeed}`, 'reviewed-practice', `WS-P${rnd() * np | 0}`])
  return { nodes, edges }
}

/** v1: what graph.json does today (objects + triples + id-keyed index objects), in one file. */
export function buildV1({ nodes, edges }) {
  const idx = { practicesByFlip: {}, stageLeads: {} }
  for (const e of edges) { if (e[1] === 'served-by') (idx.practicesByFlip[e[0]] ??= []).push(e[2]); if (e[1] === 'leads-with') (idx.stageLeads[e[0]] ??= []).push(e[2]) }
  return JSON.stringify({ schema: 'v1', index: idx, nodes, edges })
}
export function loadV1(text) {
  const g = JSON.parse(text)
  const byId = new Map(g.nodes.map((n) => [n.id, n]))
  const byFlip = new Map(Object.entries(g.index.practicesByFlip))
  return { byId, out: (id) => byFlip.get(id) ?? [] }
}

/** v2: shards by node type, columns, a string table, CSR edges per type, a provenance table and a hash per shard. */
export function buildV2({ nodes, edges }, prevShards = null) {
  const order = new Map(), shards = {}
  for (const t of TYPES) shards[t] = { ids: [], name: [], attrs: {}, prov: [] }
  const provTable = [], provKey = new Map()
  const provOf = (p) => { if (!p) return -1; const k = `${p.by}|${p.at}|${p.reviewed ? 1 : 0}`; if (!provKey.has(k)) { provKey.set(k, provTable.length); provTable.push([p.by, p.at, p.reviewed ? 1 : 0]) } return provKey.get(k) }
  for (const nd of nodes) {
    const s = shards[nd.type]
    order.set(nd.id, [nd.type, s.ids.length])
    s.ids.push(nd.id); s.name.push(nd.name); s.prov.push(provOf(nd.prov))
    for (const k of ['modality', 'layer']) if (nd[k] !== undefined) (s.attrs[k] ??= []).push(nd[k])
  }
  // Global index: type offset + position, so an edge stores one int per end.
  const base = {}; let off = 0
  for (const t of TYPES) { base[t] = off; off += shards[t].ids.length }
  const gid = (id) => { const o = order.get(id); return o ? base[o[0]] + o[1] : -1 }
  const csr = {}
  for (const et of ETYPES) {
    const pairs = edges.filter((e) => e[1] === et).map((e) => [gid(e[0]), gid(e[2])]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const offsets = new Int32Array(off + 1), targets = new Int32Array(pairs.length)
    for (const [f] of pairs) offsets[f + 1]++
    for (let i = 0; i < off; i++) offsets[i + 1] += offsets[i]
    pairs.forEach(([, t], i) => { targets[i] = t })
    csr[et] = { offsets, targets }
  }
  const files = {}, hashes = {}, rebuilt = []
  for (const t of TYPES) { const body = JSON.stringify(shards[t]); hashes[`nodes/${t}`] = sha(body); if (!prevShards || prevShards.hashes[`nodes/${t}`] !== hashes[`nodes/${t}`]) { files[`nodes/${t}`] = body; rebuilt.push(`nodes/${t}`) } }
  for (const et of ETYPES) { const body = JSON.stringify({ o: Array.from(csr[et].offsets), t: Array.from(csr[et].targets) }); hashes[`edges/${et}`] = sha(body); if (!prevShards || prevShards.hashes[`edges/${et}`] !== hashes[`edges/${et}`]) { files[`edges/${et}`] = body; rebuilt.push(`edges/${et}`) } }
  files.prov = JSON.stringify(provTable)
  const manifest = { schema: 'aurelia.simulation.graph/2', version: sha(Object.values(hashes).join('')), base, hashes }
  return { manifest, files, hashes, rebuilt, csr, shards, base }
}
export function loadV2(files) {
  const shards = {}, base = {}
  let off = 0
  for (const t of TYPES) { shards[t] = JSON.parse(files[`nodes/${t}`]); base[t] = off; off += shards[t].ids.length }
  const pos = new Map()
  for (const t of TYPES) shards[t].ids.forEach((id, i) => pos.set(id, base[t] + i))
  const ids = TYPES.flatMap((t) => shards[t].ids)
  const csr = {}
  for (const et of ETYPES) { const r = JSON.parse(files[`edges/${et}`]); csr[et] = { o: Int32Array.from(r.o), t: Int32Array.from(r.t) } }
  const memo = new Map() // a neighbour list is decoded from CSR once, then the hot path is a Map get (as in v1)
  return { pos, ids, out: (id, et = 'served-by') => { const key = `${et}|${id}`; const hit = memo.get(key); if (hit) return hit; const i = pos.get(id); if (i === undefined) return []; const { o, t } = csr[et]; const r = []; for (let k = o[i]; k < o[i + 1]; k++) r.push(ids[t[k]]); memo.set(key, r); return r } }
}

/** Integrity in one pass each: duplicate ids, dangling edges, duplicate edges, nodes no edge touches. O(N + E). */
export function integrity({ nodes, edges }) {
  const ids = new Set(); let dupN = 0
  for (const n of nodes) { if (ids.has(n.id)) dupN++; ids.add(n.id) }
  const seen = new Set(), touched = new Set(); let dangling = 0, dupE = 0
  for (const e of edges) { const k = `${e[0]}|${e[1]}|${e[2]}`; if (seen.has(k)) dupE++; seen.add(k); if (!ids.has(e[0]) || !ids.has(e[2])) dangling++; touched.add(e[0]); touched.add(e[2]) }
  let orphans = 0; for (const n of nodes) if (!touched.has(n.id)) orphans++
  return { dupN, dupE, dangling, orphans }
}

const ms = (f) => { const t = performance.now(); const r = f(); return [performance.now() - t, r] }
const heap = () => { globalThis.gc?.(); return process.memoryUsage().heapUsed }
const r1 = (x) => Math.round(x * 10) / 10

export function bench(n, lookups = 100000) {
  const g = synth(n)
  const [tInt, integ] = ms(() => integrity(g))
  const [b1, t1] = ms(() => buildV1(g))
  let h0 = heap(); const [l1, G1] = ms(() => loadV1(t1)); const m1 = heap() - h0
  const flips = g.nodes.filter((x) => x.type === 'stateflip').map((x) => x.id)
  const [q1] = ms(() => { let s = 0; for (let i = 0; i < lookups; i++) s += G1.out(flips[i % flips.length]).length; return s })
  const [b2, V2] = ms(() => buildV2(g))
  const size2 = Object.values(V2.files).reduce((s, f) => s + f.length, 0)
  h0 = heap(); const [l2, G2] = ms(() => loadV2(V2.files)); const m2 = heap() - h0
  const [q2] = ms(() => { let s = 0; for (let i = 0; i < lookups; i++) s += G2.out(flips[i % flips.length]).length; return s })
  // Incremental: one practice renamed; only its shard's hash changes, so only that shard is rewritten.
  const p = g.nodes.find((x) => x.type === 'practice'); p.name += ' (renamed)'
  const [inc, V2b] = ms(() => buildV2(g, V2))
  const incWrite = Object.values(V2b.files).reduce((s, f) => s + f.length, 0)
  return { nodes: g.nodes.length, edges: g.edges.length, integrityMs: r1(tInt), integrity: integ,
    v1: { buildMs: r1(b1), bytes: t1.length, loadMs: r1(l1), heapMB: r1(m1 / 1048576), lookupUs: Math.round((q1 / lookups) * 1000 * 100) / 100 },
    v2: { buildMs: r1(b2), bytes: size2, shards: Object.keys(V2.hashes).length, loadMs: r1(l2), heapMB: r1(m2 / 1048576), lookupUs: Math.round((q2 / lookups) * 1000 * 100) / 100, incrementalMs: r1(inc), incrementalShards: V2b.rebuilt, incrementalBytes: incWrite } }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const sizes = [1902, 10087, 50000, 120000]
  const rows = sizes.map((n) => bench(n))
  const doc = { note: 'J454 synthetic scale benchmark; wall times on this machine, one process, warm cache; heap after a forced GC when node runs with --expose-gc. Seeded data shaped like graph.json (≈2 edges a node). v1 = graph.json today, v2 = the sharded columnar layout in graph/SCALE.md.', cores: os.cpus().length, node: process.version.split('.')[0], gc: Boolean(globalThis.gc), lookups: 100000, rows }
  for (const r of rows) console.log(`${r.nodes} nodes: v1 ${r.v1.bytes} B load ${r.v1.loadMs} ms heap ${r.v1.heapMB} MB · v2 ${r.v2.bytes} B load ${r.v2.loadMs} ms heap ${r.v2.heapMB} MB lookup ${r.v1.lookupUs}/${r.v2.lookupUs} µs · incremental ${r.v2.incrementalMs} ms (${r.v2.incrementalShards.join(', ')}) · integrity ${r.integrityMs} ms`)
  if (process.argv.includes('--write')) writeFileSync(OUT, `${JSON.stringify(doc, null, 1)}\n`)
}
