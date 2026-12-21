import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const root = process.cwd()
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const N = await import(root + '/docs/simulation/board/series-b/audit/naturalness.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const h = { thread: sim.thread, withBuilds: tt.withBuilds }
const d = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration4.json'), 'utf8'))
const T = N.turnsOf(d, h).map((t, i) => ({ ...t, i }))
const pick = new Map()
const add = (t, why) => { if (t && !pick.has(t.i)) pick.set(t.i, { ...t, why }) }
for (const p of d.personas) {
  const mine = T.filter((t) => t.p === p.id)
  add(mine.find((t) => t.ch <= 3 && t.user), 'persona early')
  add([...mine].reverse().find((t) => t.ch >= Math.max(4, p.end.ch - 2) && (t.user || t.ai.length)), 'persona late')
}
const caps = (re, why, n) => { let k = 0; for (const t of T) { if (k >= n) break; if (re(t) && !pick.has(t.i)) { add(t, why); k++ } } }
caps((t) => t.ai.some((x) => /Get help now|reach out|someone you trust|support line/i.test(x)), 'safety referral', 6)
caps((t) => t.user && /rough|low|😣|😕|sick|fever|bad news|awful|crap|tired/i.test(t.user), 'hard day', 4)
caps((t) => t.user && t.user.split(/\s+/).length >= 25, 'long message', 2)
caps((t) => (t.p === 'lina' || t.p === 'tomas') && t.user, 'non-evening routine', 2)
caps((t) => t.user && /\?\s*$/.test(t.user), 'question back', 2)
caps((t) => !t.user && t.ai.length, 'silence', 2)
const hash = (s) => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) } return x >>> 0 }
for (const t of [...T].sort((a, b) => hash(`${a.p}${a.ch}${a.i}`) - hash(`${b.p}${b.ch}${b.i}`))) { if (pick.size >= 34) break; add(t, 'random fill') }
let k = 0
for (const t of [...pick.values()].sort((a, b) => a.i - b.i)) console.log(`#${++k} ${t.p} ch${t.ch} [${t.why}]\n  AI: ${t.ai.join(' ‖ ')}\n  ME: ${t.user ?? '(no reply)'}`)
