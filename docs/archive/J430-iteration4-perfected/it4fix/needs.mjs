import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
const root = process.cwd()
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const FN = await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts')
const UN = await server.ssrLoadModule('/src/admin/data/simulation/uiNeeds.ts')
await server.close()
for (const f of ['/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/it4fix/old-iteration4.json', 'src/admin/data/simulation/seriesB-iteration4.json']) {
  const d = JSON.parse(readFileSync(f, 'utf8'))
  console.log(f.slice(-30), 'features:', FN.featureNeeds(d).needs.map((n) => `${n.id} ${n.priority}${n.across ? ` (${n.across.seen}/${n.across.seeds})` : ''}`).join(', '))
  console.log('   ui:', UN.uiNeeds(d).needs.map((n) => `${n.id} ${n.priority} ${n.level}${n.across ? ` (${n.across.seen}/${n.across.seeds})` : ''}`).join(', '))
}
