import { createServer } from '/home/user/aureliamobile/node_modules/vite/dist/node/index.js'
import { spawnSync } from 'node:child_process'
const root = process.cwd()
const server = await createServer({ root, configFile: `${root}/vite.config.ts`, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const lock = (await server.ssrLoadModule('/src/demo/siteLock.ts')).SITE_PASSWORD
await server.close()
const r = spawnSync(process.execPath, ['docs/simulation/board/series-b/audit/page-probe.mjs', process.argv[2], lock], { encoding: 'utf8', maxBuffer: 1 << 26 })
console.log(r.stdout.split('\n').slice(-6).join('\n'), r.stderr.slice(-1500), 'exit', r.status)
