const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
import { readFileSync } from 'node:fs'
const root = process.cwd()
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const { turnsOf } = await import(root + '/docs/simulation/board/series-b/audit/naturalness.mjs')
const h = { thread: sim.thread, withBuilds: tt.withBuilds }
const all = []
for (const n of [1, 2, 3, 4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
  for (const t of turnsOf(d, h)) if (t.user && !/^(Ready|Keep as is)$/.test(t.user)) all.push({ n, ...t })
}
// typed and written words first-class: half from replies with words, half from all
const words = all.filter((t) => /[a-z]{3,}/i.test(t.user.split(' · ').slice(-1)[0]) && t.user.split(/\s+/).length > 2)
const pick = (xs, k) => Array.from({ length: k }, (_, i) => xs[Math.floor((i + 0.5) * xs.length / k)])
console.log(`replies: ${all.length}, with words: ${words.length}`)
for (const t of [...pick(words, 40), ...pick(all, 20)]) console.log(`[${t.n} ${t.p} ch${t.ch}] «${t.ai.at(-1)?.slice(-70)}» → ${t.user}`)
