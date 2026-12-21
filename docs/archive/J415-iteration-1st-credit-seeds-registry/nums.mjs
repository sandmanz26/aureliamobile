const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
import { readFileSync } from 'node:fs'
const root = process.cwd()
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const L = await server.ssrLoadModule('/src/admin/data/simulation/learning.ts')
const LL = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
const d = JSON.parse(readFileSync(root + '/src/admin/data/simulation/seriesB-iteration1.json', 'utf8'))
const v = JSON.parse(readFileSync(root + '/src/admin/data/simulation/seriesB-iteration1-variant.json', 'utf8'))
const s = L.runStats(L.committedRun(d))
console.log('committed', JSON.stringify(s.velocity), s.density, s.uplift, s.usd)
for (const rule of ['lead-only', 'equal-split']) {
  const lr = LL.learnRun(d.personas, rule)
  console.log(rule, 'AKPs', L.rankRows(lr.akps.all(), 1).slice(0, 5).map((r) => `${r.name} ${r.weight} (${r.n})`).join('; '))
  console.log(rule, 'agents', L.rankRows(lr.agents.all(), 1).slice(0, 5).map((r) => `${r.name} ${r.weight} (${r.n})`).join('; '))
}
for (const arm of ['control', 'variant']) { const st = L.runStats(v[arm]); console.log(arm, JSON.stringify(st.outcomes), st.played, st.goal, st.uplift, st.usd, st.density.perDollar, st.velocity.goal) }
console.log('picks', L.pickStats(v.variant, v.assumption.table))
console.log('variant top', L.rankRows(L.toWeights(v.variant.weights.akps, 'akp')).slice(0, 3).map((r) => `${r.name} ${r.weight}`).join('; '))
const rows = v.seeds.rows
for (const [k, up] of [['flip', 1], ['uplift', 1], ['goal', 1], ['usd', 0], ['perDollar', 1], ['played', 1]]) {
  const b = (a) => { const x = L.seedBand(rows, a, (m) => m[k]); return `${x.median} [${x.lo}…${x.hi}]` }
  const p = L.paired(rows, 'variant', 'control', (m) => m[k], !!up)
  console.log(k, 'ctl', b('control'), 'var', b('variant'), 'eq', b('variantEqual'), 'var-ctl', JSON.stringify(p))
}
for (const k of ['topShare', 'randomTopShare', 'chosen', 'random', 'best']) { const b = (a) => { const x = L.seedBand(rows, a, (m) => m[k]); return `${x.median} [${x.lo}…${x.hi}]` }; console.log(k, 'var', b('variant'), 'eq', b('variantEqual')) }
console.log('beats', L.beatsRandom(rows, 'variant'), L.beatsRandom(rows, 'variantEqual'), 'lead vs eq chosen', L.paired(rows, 'variant', 'variantEqual', (m) => m.chosen), 'top', L.paired(rows, 'variant', 'variantEqual', (m) => m.topShare))
await server.close()
