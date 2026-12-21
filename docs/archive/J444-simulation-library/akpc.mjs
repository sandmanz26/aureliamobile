import { createServer } from 'vite'
const s = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const m = await s.ssrLoadModule('/src/admin/data/akps.ts'); await s.close()
const a = m.akps()
const c = (f) => { const o = {}; for (const x of a) { const k = f(x); o[k] = (o[k] ?? 0) + 1 } return o }
console.log(a.length, Object.keys(a[0]))
console.log(c((x) => `${x.uFunction}|${x.kind ?? x.type ?? ''}`))
console.log(c((x) => x.family))
