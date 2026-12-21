import '../hooks/register.mjs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const { makeArms } = await import('./attempts.mjs')
const { makeChain } = await import('../chain.mjs')
const { personMeasures } = await import('../measures.mjs')
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..')
const sv = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const PL = await sv.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const PL3 = await sv.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
const LL = await sv.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
await sv.close()
const C = makeChain({ E, A, PL, personMeasures })
const M = makeArms({ E, A, PL, PL3, LL })
const OUT = (ps) => JSON.stringify(ps.map((p) => [p.end, p.chapters.map((c) => [c.n, c.play.ok, c.play.attempts.map((x) => x.day), c.log.filter((e) => e.checkin).map((e) => e.checkin.felt ?? [e.checkin.before, e.checkin.after])])]))
const t = Date.now()
for (const s of ['smk-1', 'smk-2', 'smk-3']) {
  E.setSeed(s)
  const b0 = M.base(false), t0 = M.attempt(1, false), bA = M.base(true), tA = M.attempt(1, true), z = M.attempt(1, true, { transfer: false })
  C.assertPaired(bA, tA, s)
  const m = (ps) => { const x = C.measure(ps); return `${x.moodPerPerson} ${x.played} ${x.leadResp}` }
  console.log(s, 'null', OUT(b0) === OUT(t0), 'base', m(bA), 'att', m(tA), 'zero', m(z))
}
console.log('ms', Date.now() - t)
