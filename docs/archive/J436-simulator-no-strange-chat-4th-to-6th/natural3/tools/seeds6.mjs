// TEMPORARY (J436 reading aid, never committed): run Iteration 6th's arm under other seeds and write files the dump can read.
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const LV = await import('./lifeview.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const SIXTH = () => LV.combine(W.hooks({ wayback: true }), LV.hooks({ lifeView: true }))
const base = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration6.json'), 'utf8'))
const [out, ...seeds] = process.argv.slice(2)
for (const s of seeds) {
  E.setSeed(s)
  const ps = C.arm(SIXTH(), false).ps
  writeFileSync(resolve(out, `it6-${s}.json`), JSON.stringify({ ...base, personas: ps }))
  console.log('wrote', s)
}
E.setSeed('iter1')
