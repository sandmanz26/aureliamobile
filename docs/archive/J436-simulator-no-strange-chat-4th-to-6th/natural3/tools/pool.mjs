import { resolve } from 'node:path'
const root = process.argv[2]
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const A = await server.ssrLoadModule('/src/admin/data/akps.ts')
await server.close()
const ids = new Map()
for (const f of ['sleep', 'stress', 'anxiety', 'low-mood']) { let xs = []; try { xs = A.akpsForFlip(f) } catch (e) { console.error(f, e.message) } for (const a of xs) if (a.family === 'script') ids.set(a.id, a.name) }
console.log(ids.size)
for (const [k, v] of [...ids].sort()) console.log(`${k}\t${v}`)
