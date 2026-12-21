// The AKP graph, indexed once (J444, the product owner: "more AKPs, still fast and computable"). need (goal area) →
// StateFlip → practice, plus practice → layer and family, built in one pass over docs/akp/akps.json into Maps and
// adjacency lists, so a chapter never scans the catalogue: every lookup below is a Map get. Used by Coverage (the 943 and
// 3,106 denominators), the scale benchmarks (pools of 64, 152 and 943 practices) and any future catalogue-pool coach module.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT } from '../engine.mjs'
import { loadCatalogue, SNAPSHOT } from './catalogue-snapshot.mjs'

const split = (s) => String(s ?? '').split(/[\s,;|]+/).filter((x) => /^SF-/.test(x))
let cached = null
/**
 * J446: the graph can be built on the admin's catalogue (src/admin/data/akps.ts `akps()`, 4,058 AKPs, 1,680 wellness
 * strategies, the coverage denominators) by passing its records as `{ admin }`. The default stays the 3,106 export
 * because no run reads this graph (only the scale bench and its test), every export id is in the admin catalogue
 * (audit/mapping.json `graph`), and the admin list needs vite to load; a run that picks from the graph passes `admin`.
 */
const fromAdmin = (list) => ({
  akps: list.map((a) => ({ id: a.id, name: a.name, family: a.family, u_dimension: a.modality === '—' ? 'Script' : a.modality, layer: a.layer, function: a.fn, kind: a.kind, stateflips: a.flips.join(' ') })),
  stateflips: list.filter((a) => a.layer === 'StateFlip').map((a) => ({ id: a.flips[0], name: a.name })),
})
/** J452: the default is now the admin catalogue (4,058 / 1,680 / 125) from graph/admin-catalogue.json, read without vite
 *  (catalogue-snapshot.mjs, drift-checked). `akpGraph(EXPORT)` still builds the old 3,106 export for the J444 benchmark. */
export const EXPORT = resolve(ROOT, 'docs/akp/akps.json')
export function akpGraph(file = SNAPSHOT, { admin = null } = {}) {
  if (!admin && cached && cached.file === file) return cached
  const cacheable = !admin
  if (!admin && file === SNAPSHOT) admin = loadCatalogue(file).akps
  const cat = admin ? fromAdmin(admin) : JSON.parse(readFileSync(file, 'utf8'))
  const byId = new Map(), wellness = [], byFlip = new Map(), byArea = new Map(), byLayer = new Map(), byFamily = new Map()
  const push = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v) }
  for (const a of cat.akps) {
    byId.set(a.id, a)
    if (a.function !== 'wellness' || a.kind !== 'strategy') continue
    const node = { id: a.id, name: a.name, family: a.family, dim: a.u_dimension ?? 'Script', layer: a.layer, flips: split(a.stateflips) }
    wellness.push(node)
    for (const f of node.flips) { push(byFlip, f, node); push(byArea, f.split('-').slice(0, 2).join('-'), node) }
    push(byLayer, node.layer, node)
    push(byFamily, node.family, node)
  }
  const flips = new Map(cat.stateflips.map((s) => [s.id, s]))
  const g = {
    file, byId, wellness, byFlip, byArea, byLayer, byFamily, flips,
    total: cat.akps.length, wellnessTotal: wellness.length, stateflipsTotal: cat.stateflips.length,
    /** Practices serving a StateFlip, then its area, then any wellness strategy, up to k (stable order, no scan). */
    poolFor(flip, k) {
      const out = [], seen = new Set()
      const add = (xs) => { for (const x of xs ?? []) { if (out.length >= k) return; if (!seen.has(x.id)) { seen.add(x.id); out.push(x) } } }
      add(byFlip.get(flip)); add(byArea.get(flip.split('-').slice(0, 2).join('-'))); add(wellness)
      return out
    },
  }
  if (cacheable) cached = g
  return g
}
