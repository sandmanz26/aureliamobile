import { readFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34'
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${process.argv[2]}.json`, 'utf8'))
const NAMES = ['Maya', 'Tomás', 'Siti', 'Ken', 'Lina', 'Arjun', 'Sofia', 'Budi', 'Grace', 'Hana']
const templateOf = (s) => s.toLowerCase().replace(/\d+/g, 'N').replace(new RegExp(`\\b(${NAMES.join('|').toLowerCase()})\\b`, 'g'), 'NAME').replace(/\b(tonight|this evening|this afternoon|this morning|today|evening|afternoon|morning)(’s|'s)?\b/g, 'WHEN').replace(/\b(wind-down|reset|breather|session|chapter)s?\b/g, 'NOUN').replace(/\s+/g, ' ').trim()
const m = new Map(); const pp = new Map(); let n = 0; const bw = {}
for (const p of d.personas) for (const c of p.chapters) for (const s of tt.withBuilds(c, sim.thread(p, c))) if (s.k === 'ai' || s.k === 'steer') { const t = s.k === 'ai' ? s.e.text : s.text; (bw[p.id] ??= []).push(t); for (const x of t.split(/(?<=[.?!:])\s+/).filter((y) => /[a-z]/i.test(y))) { n++; const k = templateOf(x); m.set(k, (m.get(k) ?? 0) + 1); if (!pp.has(k)) pp.set(k, new Set()); pp.get(k).add(p.id) } }
console.log('sentences', n, 'templates', m.size)
for (const [k, v] of [...m].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(v, pp.get(k).size, k)
if (process.argv[3]) for (const t of bw[process.argv[3]]) console.log('  >', t)
