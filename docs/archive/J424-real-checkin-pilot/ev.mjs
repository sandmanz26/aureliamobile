const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
import { readFileSync } from 'node:fs'
globalThis.readFileSync = readFileSync
const root = process.cwd()
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const M = {}
for (const f of ['simulation', 'toThread', 'seriesB', 'timeline', 'featureNeeds', 'sessionScore', 'predictionLoop', 'verdict', 'nextIteration', 'iterationCompare', 'learning', 'iterationValues']) M[f] = await server.ssrLoadModule(`/src/admin/data/simulation/${f}.ts`)
await server.close()
const D = (n) => JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
globalThis.M = M; globalThis.D = D
const out = await eval(process.argv[2])
console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1))
