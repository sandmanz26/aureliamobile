import { resolve } from 'node:path'
const [root, ids] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const A = await server.ssrLoadModule('/src/admin/data/akps.ts')
await server.close()
const all = A.akps()
for (const id of JSON.parse(ids)) { const a = all.find((x) => x.id === id); console.log(`${id}\t${a?.name}\t${(a?.description ?? '').slice(0, 110)}`) }
