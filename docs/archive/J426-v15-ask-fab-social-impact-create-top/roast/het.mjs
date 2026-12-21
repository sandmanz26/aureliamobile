// Heterogeneous planted effect power check (research only, not committed).
import { resolve } from 'node:path'
const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
const root = process.cwd()
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import(root + '/docs/simulation/board/series-b/iteration1/simulate.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
let cur = ''
function arm(opts, helped = null, r = 0) {
  E.setMode(THIRD)
  const o = { ...opts }
  if (helped) o.plant = { valueOf: () => (helped.has(cur) ? r : 0) }
  const { run1 } = E.lab({ choose: true, reality: true, ...o })
  const ps = E.PERSONAS.map((P) => { cur = P.id; const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...run1(P, plan, E.dataOf(P, b)) } })
  E.setMode(OFF)
  return ps
}
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let felt = 0
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged') && c.play.ok) { const f = e.checkin.felt ?? e.checkin; felt += f.after - f.before }
  return { flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, brier: s.brier }
}
const N = +(process.argv[2] ?? 60)
const ids = E.PERSONAS.map((P) => P.id)
const helped = new Set(ids.slice(0, 3))
console.error('personas', ids.join(','), 'helped', [...helped].join(','))
const ARMS = { het025: [helped, 0.25], het083: [helped, 0.833], uni025: [new Set(ids), 0.25], nul: null }
const rows = []
const t0 = Date.now()
for (let i = 0; i < N; i++) {
  const seed = `het-${String(i + 1).padStart(3, '0')}`
  E.setSeed(seed)
  const row = { base: measure(arm({})) }
  for (const [k, v] of Object.entries(ARMS)) row[k] = v ? measure(arm({}, v[0], v[1])) : measure(arm({ salt: '~aa' }))
  rows.push(row)
  if (i === 0) console.error('one seed ms', Date.now() - t0)
}
const out = {}
for (const k of Object.keys(ARMS)) {
  const pairs = rows.map((r) => ({ first: r.base, second: r[k] }))
  const blocks = []
  for (let s = 0; s + 20 <= pairs.length; s += 20) { const j = V.judge(pairs.slice(s, s + 20)); blocks.push(j.verdict) }
  const med = (f) => { const xs = rows.map((r) => r[k][f] - r.base[f]).sort((a, b) => a - b); return xs[xs.length >> 1] }
  // bootstrap 1000 resamples of 20
  let st = 12345; const rnd = () => { st = (st * 1103515245 + 12345) % 2147483648; return st / 2147483648 }
  let imp = 0, wor = 0; const B = 1000
  for (let b = 0; b < B; b++) { const idx = Array.from({ length: 20 }, () => Math.floor(rnd() * pairs.length)); const j = V.judge(idx.map((i) => pairs[i])); if (j.improved) imp++; if (j.verdict === 'worse' || j.verdict === 'mixed') wor++ }
  out[k] = { blocks20: blocks.join(' '), boot20improved: imp / B, boot20worse: wor / B, medDfelt: med('feltUplift'), medDgoal: med('goal'), medDflip: med('flip') }
}
console.log(JSON.stringify({ N, out }, null, 1))
