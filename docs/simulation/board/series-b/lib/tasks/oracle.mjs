// The oracle arm of the headroom report (J444), one seed at a time on a worker: the config's product with a coach that
// always leads with the practice each person truly responds to best (A-resp's hidden response, which no real coach can
// see), the same candidates, hooks, mode and seed. It is a ceiling for the simulation's own assumptions; it never enters
// a verdict, a trend or a run file.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { ROOT } from '../engine.mjs'
import { resolveProduct, hooksOf } from '../products.mjs'
import { oracleLearner } from '../arms.mjs'
import { OFF } from '../../chain.mjs'

let pools = null
async function poolCands(L) {
  if (pools) return pools
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
  const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
  const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
  await server.close()
  const { poolFor } = L.A.makePools({ E: L.E, akps, akp3ByLegacy, UNFIT })
  pools = L.A.poolCands((P, plan, c) => poolFor(plan, c.layer))
  return pools
}
export async function prepare(L, args) { if (args.cands === 'pool') await poolCands(L) }
const pick = (m) => ({ moodPerPerson: m.moodPerPerson, leadResp: m.leadResp, played: m.played, flip: m.flip, care: m.care, drop: m.drop, usd: m.usd, endScore: m.endScore })

export function oracleSeed(L, { seed }, args) {
  const { E, A, C } = L
  const p = resolveProduct(...args.product)
  const hooks = hooksOf(p, L)
  const cands = args.cands === 'pool' ? pools : A.ownCands
  if (!cands) throw new Error('pools not prepared')
  E.setSeed(seed)
  const run = (reality) => {
    globalThis.__SIM_HOOKS__ = hooks()
    try { return A.runArm2(E, oracleLearner(E), p.mode, OFF, { salt: '', reality, cands }).ps } finally { globalThis.__SIM_HOOKS__ = null }
  }
  const out = { seed, assumed: pick(C.measure(run(true))) }
  if (args.asIs) out.asIs = pick(C.measure(run(false)))
  return out
}
