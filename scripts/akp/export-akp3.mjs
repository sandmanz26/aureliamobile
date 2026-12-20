// Writes the AKP 3.0 export and its JSON Schema to public/data/ (U240).
// Deterministic: the same catalogue always writes the same bytes.
// Loads the TypeScript data modules through Vite's SSR loader, so the
// numbers come from the one model and nothing is typed in here.
//
//   npm run build:akp-export
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { exportFiles } = await server.ssrLoadModule('/src/admin/data/akp3/exportContract.ts')
  const out = resolve(root, 'public/data')
  mkdirSync(out, { recursive: true })
  for (const [name, text] of Object.entries(exportFiles())) {
    writeFileSync(resolve(out, name), text)
    console.log(`wrote public/data/${name} (${(Buffer.byteLength(text) / 1024).toFixed(0)} kB)`)
  }
} finally {
  await server.close()
}
