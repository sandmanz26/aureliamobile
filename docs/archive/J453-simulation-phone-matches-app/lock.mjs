import { resolve } from 'node:path'
const root = process.argv[2]
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const s = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
process.stdout.write((await s.ssrLoadModule('/src/demo/siteLock.ts')).SITE_PASSWORD); await s.close()
