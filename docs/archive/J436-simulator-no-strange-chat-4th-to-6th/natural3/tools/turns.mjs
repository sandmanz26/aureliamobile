import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [root, file, spec] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const N = await import(resolve(root, 'docs/simulation/board/series-b/audit/naturalness.mjs'))
const d = JSON.parse(readFileSync(file, 'utf8'))
const want = Object.fromEntries(spec.split(';').map((x) => { const [p, r] = x.split('='); const [a, b] = r.split('-').map(Number); return [p, [a, b ?? a]] }))
const t = N.turnsOf(d, { thread: sim.thread, withBuilds: tt.withBuilds }).filter((x) => want[x.p] && x.ch >= want[x.p][0] && x.ch <= want[x.p][1])
const by = {}; for (const x of t) by[x.p] = (by[x.p] ?? 0) + 1
console.log(t.length, JSON.stringify(by))
