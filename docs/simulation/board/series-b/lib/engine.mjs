// The frozen engine and everything a template needs, loaded once per process or worker (J444). Import
// ../hooks/register.mjs BEFORE this file (the hook points are applied when the engine loads). Importing the engine
// re-checks Iteration 1st byte for byte (about 15 s), so a worker pays that once and then runs seed after seed.
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(here, '../../../../..')
export const SERIES = resolve(here, '..')

let loaded = null
export async function loadEngine() {
  if (loaded) return loaded
  globalThis.__SIM_ENGINE_ONLY__ = true
  const { ENGINE: E } = await import('../iteration1/simulate.mjs')
  const A = await import('../iteration4/arms.mjs')
  const W = await import('../iteration5/wayback.mjs')
  const A2 = await import('../iteration5b/attempt2.mjs')
  const LV = await import('../iteration6/lifeview.mjs')
  const { personMeasures } = await import('../measures.mjs')
  const CH = await import('../chain.mjs')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const ts = (p) => server.ssrLoadModule(`/src/admin/data/${p}`)
  const V = await ts('simulation/verdict.ts')
  const PL = await ts('simulation/personLearner.ts')
  const PL3 = await ts('simulation/personLearner3.ts')
  const LL = await ts('simulation/learningLoop.ts')
  const FN = await ts('simulation/featureNeeds.ts')
  const UN = await ts('simulation/uiNeeds.ts')
  const { assertNoDiagnosis } = await ts('signalRules.ts')
  await server.close()
  const C = CH.makeChain({ E, A, PL, personMeasures })
  loaded = { E, A, W, A2, LV, CH, C, V, PL, PL3, LL, FN, UN, assertNoDiagnosis, personMeasures }
  return loaded
}
