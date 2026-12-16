// Writes the v14 journey prototype's scenario graph to public/proto/ (U290).
// Deterministic: the same graph and the same AI brain always write the same
// bytes, and scenarioGraph.test.ts fails when the file is behind the source.
// Loads the TypeScript module through Vite's SSR loader, so every chapter
// count comes from the brain and nothing is typed in here.
//
//   npm run build:proto-graph
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { scenarioGraphJson } = await server.ssrLoadModule('/src/v14/proto/scenarioGraph.ts')
  const out = resolve(root, 'public/proto')
  mkdirSync(out, { recursive: true })
  const text = scenarioGraphJson()
  writeFileSync(resolve(out, 'scenario-graph.json'), text)
  console.log(`wrote public/proto/scenario-graph.json (${(Buffer.byteLength(text) / 1024).toFixed(0)} kB)`)
} finally {
  await server.close()
}
