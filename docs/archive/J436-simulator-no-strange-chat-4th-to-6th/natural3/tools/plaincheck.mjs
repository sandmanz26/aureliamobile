import { resolve } from 'node:path'
const [root] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const A = await server.ssrLoadModule('/src/admin/data/akps.ts')
await server.close()
const CO = await import(resolve(root, 'docs/simulation/board/series-b/iteration1/coach.mjs'))
const names = new Set(A.akps().map((a) => a.name.toLowerCase()))
for (const [id, l] of Object.entries(CO.PLAIN_NAME)) {
  const hits = [...names].filter((n) => n.length >= 4 && (l.toLowerCase() === n || (n.includes(' ') && l.toLowerCase().includes(n))))
  if (hits.length) console.log(id, l, '→', hits.join(' | '))
}
