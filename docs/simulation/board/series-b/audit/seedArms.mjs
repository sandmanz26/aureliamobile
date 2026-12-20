// J438: the arms every iteration's file shows, rebuilt seed by seed on the frozen engine, for the every-seed gate
// (./seeds.mjs) and for reading one seed's thread. Import it before anything else that loads the engine.
import '../hooks/register.mjs'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const LV = await import('../iteration6/lifeview.mjs')
const { makeChain, THIRD, OFF } = await import('../chain.mjs')
const { personMeasures } = await import('../measures.mjs')
const G = await import('./naturalness.mjs')
const PB = await import('./phrasebook.mjs')
const CO = await import('../iteration1/coach.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const PL3 = await server.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
const LL = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
export const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, clockAt: tt.clockAt, stampChapter: tl.stampChapter, routineOf: tl.routineOf }
const book = JSON.parse(readFileSync(resolve(here, 'phrasebook.json'), 'utf8'))
export const hn = { ...h, akpNames: [...new Set(akps().map((a) => a.name))], phrasebook: book, phrasebookExtract: (d) => PB.extract(d, { ...h, eventGist: CO.EVENT_GIST }) }
export const fileOf = (n) => resolve(root, `src/admin/data/simulation/seriesB-iteration${n}.json`)

/* ---------- each iteration's shown arm, built as its generator builds it ---------- */
export const runAll = (mode) => { E.setMode(mode); const ps = E.PERSONAS.map((P) => E.persona(P, true)); E.setMode(OFF); return ps }
const { poolFor } = A.makePools({ E, akps, akp3ByLegacy, UNFIT })
const widePool = (P, plan, c) => poolFor(plan, c.layer)
/** Extra iterations (J438 on) register here: { n, seeds(), arm(seed) }; see ../iteration5b/. */
export const ARMS = {
  1: () => runAll({ ...OFF }),
  2: () => runAll({ ...OFF, every: true }),
  3: () => runAll(THIRD),
  4: () => A.runArm2(E, PL, THIRD, OFF, { salt: '', reality: false, cands: A.poolCands(widePool) }).ps,
  5: () => C.arm(W.hooks({ wayback: true }), false).ps,
  6: () => C.arm(LV.combine(W.hooks({ wayback: true }), LV.hooks({ lifeView: true })), false).ps,
}
const extra = []
for (const f of ['../iteration5b/arms.mjs', '../iteration7/arms.mjs', '../iteration8/arms.mjs']) { try { const X = await import(f); for (const x of X.SEED_GATE ?? []) extra.push(x({ E, A, C, W, LV, PL, PL3, LL })) } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e } }
for (const x of extra) ARMS[x.n] = x.arm
/** Every seed an iteration shows or summarises: "iter1" (the board) and its own seeds (the verdict and the needs). */
export const seedsOf = (n) => {
  const d = JSON.parse(readFileSync(fileOf(n), 'utf8'))
  // J439: an iteration with a confirmation set (7th on) summarises those seeds too.
  const own = [...(d.iteration?.seeds?.seeds ?? E.SEEDS), ...(d.iteration?.confirmation?.seeds ?? [])]
  return ['iter1', ...own.filter((s) => s !== 'iter1')]
}

export { E, G, C }
