const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
import { readFileSync } from 'node:fs'
const root = process.cwd()
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()
for (const n of [2, 3, 4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
  for (const r of ['asIs', 'assumed']) {
    const pairs = d.iteration.seeds.rows.map((x) => x[r])
    const j = V.judge(pairs)
    const jw = V.judge(pairs.map((p) => ({ first: { ...p.first, feltUplift: undefined }, second: { ...p.second, feltUplift: undefined } })))
    console.log(n, r, 'corrected', j.verdict, j.improved, j.checks.map((c) => `${c.id}:${c.ok ? 'ok' : c.worse ? 'WORSE' : '-'} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}`).join(' | '), '|| recorded uplift', jw.verdict)
    console.log('   groups', V.groupMarks(pairs).map((g) => `${g.id}:${g.mark} ${g.headline.t.better}/${g.headline.t.n} [${g.metrics.map((m) => m.id + ':' + m.mark).join(',')}]`).join(' '))
  }
}
