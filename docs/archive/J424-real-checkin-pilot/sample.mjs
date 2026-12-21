const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
import { readFileSync } from 'node:fs'
const root = process.cwd()
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const { turnsOf } = await import(root + '/docs/simulation/board/series-b/audit/naturalness.mjs')
const h = { thread: sim.thread, withBuilds: tt.withBuilds }
const per = Number(process.argv[2] ?? 16)
for (const n of [1, 2, 3, 4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
  const ts = turnsOf(d, h)
  const step = ts.length / per
  console.log(`##### Iteration ${n}: ${ts.length} turns, sampling ${per}`)
  for (let k = 0; k < per; k++) { const t = ts[Math.floor(k * step + step / 2)]; console.log(`[${n} ${t.p} ch${t.ch}] AI: ${t.ai.map((x) => `«${x}»`).join(' ')}  →  ${t.user ? `PERSON: ${t.user}` : '(no reply)'}`) }
}
