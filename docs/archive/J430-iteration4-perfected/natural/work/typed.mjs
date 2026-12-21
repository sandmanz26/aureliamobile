import { readFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34'
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
await server.close()
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${process.argv[2]}.json`, 'utf8'))
for (const p of d.personas) { const xs = []; for (const c of p.chapters) for (const s of sim.thread(p, c)) if (s.k === 'user' && (s.kind === 'typed' || s.part)) xs.push(s.text); console.log(p.id, xs.length, JSON.stringify(xs).slice(0, 900)) }
