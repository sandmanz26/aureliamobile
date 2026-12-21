// J440 agent: writes only the lock value to stdout, for a command-substitution argument; never echoed
const root = process.argv[2]
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const sv = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const m = await sv.ssrLoadModule('/src/demo/siteLock.ts'); await sv.close()
process.stdout.write(String(m.SITE_PASSWORD))
