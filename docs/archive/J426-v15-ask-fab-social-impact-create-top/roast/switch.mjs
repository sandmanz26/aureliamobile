// Arm exposure and weight drift for Iteration 4th attempt 1 / 2 (research only).
import { resolve } from 'node:path'
const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
const root = process.cwd()
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import(root + '/docs/simulation/board/series-b/iteration1/simulate.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
await server.close()
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
const STAGE_LAYERS = { mood: ['Concepts', 'Techniques', 'Moods', 'Elements'], habit: ['Methods (habits)', 'Frameworks', 'PathAtlas methods'], skill: ['Skills', 'States', 'PathAtlas frameworks'] }
const EVIDENCE_RANK = { 'evidence-backed': 0, 'practice-based': 1, draft: 2 }, TIER_RANK = { core: 0, extended: 1 }
const catalogue = akps().filter((a) => a.family === 'script' && a.uFunction === 'Wellness')
const meta = (a) => { const r = akp3ByLegacy(a.id); return { id: a.id, name: a.name, family: a.family, dim: 'Script', tier: r?.tier ?? 'extended', evidence: r?.evidence ?? 'draft', chapters: r?.chapters ?? 0, flips: a.flips.length } }
const cache = new Map()
function poolFor(plan, layer) {
  const key = `${plan.key}|${layer}`; if (cache.has(key)) return cache.get(key)
  const area = plan.flip.split('-').slice(0, 2).join('-')
  const own = [...new Set(plan.chapters.filter((c) => c.layer === layer).map((c) => c.lead))].map((l) => plan.leadAkps[l]).filter(Boolean)
  const wide = catalogue.filter((a) => STAGE_LAYERS[layer].includes(a.layer) && a.flips.some((f) => f.startsWith(area)) && !UNFIT[plan.flip]?.[a.id] && (akp3ByLegacy(a.id)?.tier ?? 'extended') !== 'dormant')
  const seen = new Set()
  const out = [...own.map((x) => ({ ...meta(catalogue.find((a) => a.id === x.id) ?? { id: x.id, name: x.name, family: 'script', flips: [] }), own: true })), ...wide.map((a) => ({ ...meta(a), own: false }))].filter((x) => !seen.has(x.id) && seen.add(x.id))
  cache.set(key, out); return out
}
const byPrior = (a, b) => (b.own - a.own) || (EVIDENCE_RANK[a.evidence] - EVIDENCE_RANK[b.evidence]) || (TIER_RANK[a.tier] - TIER_RANK[b.tier]) || (b.chapters - a.chapters) || (a.flips - b.flips) || a.id.localeCompare(b.id)
let FIX = false
const pool = (P, plan, c) => { const all = poolFor(plan, c.layer); return FIX ? [...all].sort(byPrior).slice(0, 7) : all }
pool.label = 'x'
function arm(wide) {
  E.setMode(THIRD)
  const { L, run1 } = E.lab({ choose: true, reality: true, pool: wide ? pool : null })
  const ps = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...run1(P, plan, E.dataOf(P, b)) } })
  E.setMode(OFF)
  return { ps, L }
}
FIX = true
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)
const stats = (ps) => { const jumps = [], sw = []; let care = 0, early = []
  for (const p of ps) { const rs = p.chapters.filter((c) => c.play.ok && c.choice?.pick).map((c) => E.respOf(p, c.choice.pick)); const picks = p.chapters.filter((c) => c.play.ok && c.choice?.pick).map((c) => c.choice.pick)
    for (let i = 1; i < rs.length; i++) { jumps.push(Math.abs(rs[i] - rs[i - 1])); sw.push(picks[i] !== picks[i - 1] ? 1 : 0) }
    early.push(...rs.slice(0, 5))
    if (p.end.outcome === 'care') care++ }
  return { jump: avg(jumps), sw: avg(sw), care, early: avg(early) } }
const C = [], W = []
for (const seed of E.SEEDS) { E.setSeed(seed); C.push(stats(arm(false).ps)); W.push(stats(arm(true).ps)) }
for (const k of ['jump', 'sw', 'care', 'early']) console.log(k.padEnd(6), 'control', avg(C.map((x) => x[k])).toFixed(3), 'attempt2', avg(W.map((x) => x[k])).toFixed(3))
