import { readFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34'
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const G = await import(root + '/docs/simulation/board/series-b/audit/naturalness.mjs')
const n = process.argv[2]
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
const ts = G.turnsOf(d, { thread: sim.thread, withBuilds: tt.withBuilds })
const step = Math.floor(ts.length / 32)
for (let i = 3; i < ts.length && i < 32 * step; i += step) { const t = ts[i]; console.log(`${t.p} ch${t.ch}: A: ${t.ai.join(' / ')}\n      P: ${t.user ?? '—'}`) }
