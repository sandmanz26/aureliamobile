import { resolve } from 'node:path'
const root = process.cwd()
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()
const fs = await import('node:fs')
for (const n of [2, 3, 4]) {
  const d = JSON.parse(fs.readFileSync(`src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
  for (const R of ["asIs","assumed"]) { const j0 = V.judge(V.pairsOf(d.iteration, R)); console.log(n, R, j0.verdict, j0.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ""}`).join(" | ")) }
  const v = V.iterationVerdict(d.iteration)
  const j = v.judgement
  console.log(n, v.reality, j.verdict, j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | '), '| other', JSON.stringify(v.other), '| groups', v.groups.map((g) => `${g.id}:${g.mark}`).join(','))
}
