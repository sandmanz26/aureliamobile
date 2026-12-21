import { readFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34'
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
await server.close()
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration4.json`, 'utf8'))
const W = Number(process.argv[2] ?? 3)
const texts = []
for (const p of d.personas) for (const c of p.chapters) for (const s of sim.thread(p, c)) if (s.k === 'user' && (s.kind === 'typed' || s.part) && /[a-z]/i.test(s.text) && !/→/.test(s.text)) texts.push({ p: p.id, t: s.text })
const wordsN = (t) => t.trim().split(/\s+/).length
const grams = (t) => { const s = ` ${t} `; const m = new Map(); for (let i = 0; i < s.length - 2; i++) { const g = s.slice(i, i + 3); m.set(g, (m.get(g) ?? 0) + 1) } return m }
const feat = (t) => { const m = grams(t); const add = (k, v) => m.set(k, v * W); add('§lower', /[A-Z]/.test(t) ? 0 : 1); add('§stop', /\.$/.test(t.trim()) ? 1 : 0); add('§len', Math.min(1, wordsN(t) / 20)); let n = 0; for (const v of m.values()) n += v * v; n = Math.sqrt(n) || 1; for (const [k, v] of m) m.set(k, v / n); return m }
const by = new Map(); for (const x of texts) { if (!by.has(x.p)) by.set(x.p, []); by.get(x.p).push({ ...x, f: feat(x.t) }) }
const el = [...by].filter(([, xs]) => xs.length >= 5); let ok = 0, n = 0; const conf = {}
for (const [k, xs] of el) for (const x of xs) { let best, bs = -1; for (const [k2, xs2] of el) { const c = new Map(); for (const y of xs2) if (y !== x) for (const [g, v] of y.f) c.set(g, (c.get(g) ?? 0) + v); let dot = 0, nn = 0; for (const v of c.values()) nn += v * v; for (const [g, v] of x.f) dot += v * (c.get(g) ?? 0); const s = dot / Math.sqrt(nn || 1); if (s > bs) { bs = s; best = k2 } } n++; if (best === k) ok++; else (conf[k] ??= []).push(`${x.t.slice(0, 30)}→${best}`) }
console.log(ok, n, ok / n); for (const [k, v] of Object.entries(conf)) console.log(k, v.length, v.slice(0, 8).join(' | '))
