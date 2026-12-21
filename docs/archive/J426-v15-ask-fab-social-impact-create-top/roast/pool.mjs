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
const allIds = new Set()
for (const k of Object.keys(E.PLANS)) for (const l of Object.keys(STAGE_LAYERS)) if (E.PLANS[k].chapters.some((c) => c.layer === l)) for (const x of poolFor(E.PLANS[k], l)) allIds.add(x.id)
// only the plans used by personas
const usedIds = new Set(); const poolSizes = []
for (const P of E.PERSONAS) { const plan = E.PLANS[E.shapeKey(E.BAD_STATES[P.id])]; for (const l of Object.keys(STAGE_LAYERS)) if (plan.chapters.some((c) => c.layer === l)) { const pl = poolFor(plan, l); poolSizes.push(`${P.id}:${l}:${pl.length}`); pl.forEach((x) => usedIds.add(x.id)) } }
console.log('distinct ids in personas\' pools', usedIds.size)
console.log('pool sizes', poolSizes.join(' '))
for (const fix of [false, true]) {
  FIX = fix
  const tries = new Map(); let choices = 0
  const wByN = {}; let totalW = 0, below = 0, tried = 0
  const perSeedTried = [], perSeedFrac = []
  let leadRespCtrlSum = 0, leadRespWideSum = 0, leadRespVarC = [], leadRespVarW = []
  for (const seed of E.SEEDS) {
    E.setSeed(seed)
    const { ps, L } = arm(true)
    const c = arm(false)
    const seen = new Set()
    for (const p of ps) for (const ch of p.chapters) { const x = ch.choice; if (!x?.pick) continue; choices++; tries.set(x.pick, (tries.get(x.pick) ?? 0) + 1); seen.add(x.pick); if (ch.play.ok) leadRespVarW.push(E.respOf(p, x.pick)) }
    for (const p of c.ps) for (const ch of p.chapters) { const x = ch.choice; if (!x?.pick) continue; if (ch.play.ok) leadRespVarC.push(E.respOf(p, x.pick)) }
    perSeedTried.push(seen.size)
    for (const w of L.akps.all()) { if (w.n === 0) continue; const m = AW.mean(w); const b = Math.min(w.n, 6); (wByN[b] ??= []).push(m); totalW++; if (m < 0.5) below++ }
  }
  const counts = [...usedIds].map((id) => tries.get(id) ?? 0)
  const never = counts.filter((n) => n === 0).length
  const hist = { 0: 0, '1-2': 0, '3-9': 0, '10-49': 0, '50+': 0 }
  for (const n of counts) hist[n === 0 ? 0 : n <= 2 ? '1-2' : n <= 9 ? '3-9' : n <= 49 ? '10-49' : '50+']++
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
  const sdv = (a) => { const m = avg(a); return Math.sqrt(avg(a.map((x) => (x - m) ** 2))) }
  console.log(`\n=== ${fix ? 'attempt 2 (shortlist 7)' : 'attempt 1 (wide pool)'} · 20 seeds, A-resp`)
  console.log('choices total', choices, 'per seed', choices / 20, '| distinct picked per seed median', perSeedTried.sort((a, b) => a - b)[10])
  console.log('of', usedIds.size, 'ids in pools: never tried in any of 20 seeds', never, '| tries histogram (summed over 20 seeds)', JSON.stringify(hist))
  console.log('weights with ≥1 update', totalW, 'share with mean < 0.5', (below / totalW).toFixed(3))
  console.log('mean weight by n updates (capped 6):', Object.entries(wByN).map(([n, xs]) => `n=${n}: ${avg(xs).toFixed(3)} (${xs.length})`).join(' | '))
  console.log('played-lead response: control mean', avg(leadRespVarC).toFixed(3), 'sd', sdv(leadRespVarC).toFixed(3), '| wide mean', avg(leadRespVarW).toFixed(3), 'sd', sdv(leadRespVarW).toFixed(3))
  console.log('share of played leads with r < -0.4: control', (leadRespVarC.filter((r) => r < -0.4).length / leadRespVarC.length).toFixed(3), 'wide', (leadRespVarW.filter((r) => r < -0.4).length / leadRespVarW.length).toFixed(3))
}
// Seed independence: hidden response tables across seeds
const tab = (s) => { E.setSeed(s); return E.PERSONAS.flatMap((P) => [...usedIds].slice(0, 40).map((id) => E.respOf(P, id))) }
const a = tab('iter1'), b = tab('seed-02')
const cor = (x, y) => { const mx = x.reduce((p, q) => p + q) / x.length, my = y.reduce((p, q) => p + q) / y.length; let s = 0, sx = 0, sy = 0; for (let i = 0; i < x.length; i++) { s += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2 } return s / Math.sqrt(sx * sy) }
console.log('\ncorr of hidden response tables iter1 vs seed-02', cor(a, b).toFixed(3))
