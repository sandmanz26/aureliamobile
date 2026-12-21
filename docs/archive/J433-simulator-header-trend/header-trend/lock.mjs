import { createServer } from 'vite'
const root = process.argv[2]
const s = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const m = await s.ssrLoadModule('/src/demo/siteLock.ts'); await s.close()
process.stdout.write(String(m.SITE_PASSWORD ?? ''))
