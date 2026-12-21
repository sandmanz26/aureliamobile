// Graph benchmark, before → after (J452). Before: the export graph (akp-graph.mjs over docs/akp/akps.json, 2.7 MB) and the
// admin catalogue through vite (what audit/mapping.mjs started for every read). After: graph/graph.json through loadGraph.
// Per-choice lookup: a stage's pool of named practices. Timings depend on the machine; the file records the cores.
//   node docs/simulation/board/series-b/lib/world/graph-bench.mjs [--write]
import { cpus } from 'node:os'
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { akpGraph } from './akp-graph.mjs'
import { loadGraph, GRAPH } from './graph.mjs'
import { adminViaVite, loadCatalogue } from './catalogue-snapshot.mjs'
import { PLAIN_NAME } from '../../iteration1/coach.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ms = (f) => { const t = performance.now(); const r = f(); return [Math.round((performance.now() - t) * 10) / 10, r] }
const N = 100000
const NEEDS = { sleep: 'SF-PHY-01', stress: 'SF-EMO-11', anxiety: 'SF-EMO-02', 'low-mood': 'SF-EMO-01', fog: 'SF-MEN-04' }

const [exportMs, ge] = ms(() => akpGraph(resolve(HERE, '../../../../../akp/akps.json')))
const t0 = performance.now(); const admin = await adminViaVite(); const viteMs = Math.round(performance.now() - t0)
const [adminGraphMs] = ms(() => akpGraph(undefined, { admin }))
const [snapMs] = ms(() => loadCatalogue())
const [graphMs, g] = ms(() => loadGraph(GRAPH))
const keys = Object.keys(NEEDS)
// Before: the export graph's pool for the need's StateFlip, then a plain-name filter (what a run would have to do).
const [beforeLookMs] = ms(() => { let s = 0; for (let i = 0; i < N; i++) { const n = keys[i % 5]; s += ge.poolFor(NEEDS[n], 40).filter((a) => PLAIN_NAME[a.id]).slice(0, 4).length } return s })
const [afterLookMs] = ms(() => { let s = 0; for (let i = 0; i < N; i++) s += g.poolForNeed(keys[i % 5], 4).length; return s })
const out = {
  note: 'J452 graph benchmark; wall times on this machine, one process, warm file cache.', cores: cpus().length, lookups: N,
  build: { before: { exportGraphMs: exportMs, adminViaViteMs: viteMs, adminGraphMs }, after: { snapshotMs: snapMs, graphMs } },
  perChoiceUs: { before: Math.round((beforeLookMs / N) * 1e4) / 10, after: Math.round((afterLookMs / N) * 1e4) / 10 },
  graph: { version: g.version, nodes: g.counts.nodes, edges: g.counts.edges, checks: `${g.integrity.passed}/${g.integrity.of}` },
}
console.log(JSON.stringify(out, null, 1))
if (process.argv.includes('--write')) writeFileSync(resolve(HERE, '../../graph/bench.json'), `${JSON.stringify(out, null, 1)}\n`)
