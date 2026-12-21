import { resolve } from 'node:path'
const root = process.cwd()
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import(root + '/docs/simulation/board/series-b/iteration1/simulate.mjs')
const A = await import(root + '/docs/simulation/board/series-b/iteration4/arms.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
await server.close()
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
const P = A.makePools({ E, akps, akp3ByLegacy, UNFIT })
console.log('gold', P.GOLD.size)
E.setSeed('dev-smoke')
const t0 = Date.now()
const c = A.runArm2(E, PL, THIRD, OFF, { cands: A.ownCands, reality: true })
const w = A.runArm2(E, PL, THIRD, OFF, { cands: A.poolCands((Pp, pl, ch) => P.poolFor(pl, ch.layer)), reality: true })
console.log('ms', Date.now() - t0, 'chapters', c.ps.reduce((t, p) => t + p.chapters.length, 0), w.ps.reduce((t, p) => t + p.chapters.length, 0), 'stayed', w.ps.flatMap(p=>p.chapters).filter(x=>x.choice?.stayed).length, 'tried', w.L.tried().length)
