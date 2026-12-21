import { resolve } from 'node:path'
const [root, have] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const A = await server.ssrLoadModule('/src/admin/data/akps.ts')
await server.close()
const CO = await import(resolve(root, 'docs/simulation/board/series-b/iteration1/coach.mjs'))
const ws = A.akps().filter((a) => /^WS-/.test(a.id))
const fams = {}; for (const a of A.akps()) fams[a.family] = (fams[a.family] ?? 0) + 1
console.log('families', JSON.stringify(fams), 'WS', ws.length, 'missing', ws.filter((a) => !CO.PLAIN_NAME[a.id]).length)
for (const a of ws.filter((a) => !CO.PLAIN_NAME[a.id])) console.log(`${a.id}\t${a.name}\t${(a.description ?? '').slice(0, 90)}`)
