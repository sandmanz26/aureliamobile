// DEV exploration only (dev seeds dev7-*, never used for a verdict): how much mood room is there under A-resp?
const SB = '/home/user/aureliamobile/.claude/worktrees/agent-ae0cb6308135e8fcf/docs/simulation/board/series-b'
await import(SB + '/hooks/register.mjs')
const { createServer } = await import('/home/user/aureliamobile/node_modules/vite/dist/node/index.js')
const root = '/home/user/aureliamobile/.claude/worktrees/agent-ae0cb6308135e8fcf'
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import(SB + '/iteration1/simulate.mjs')
const A = await import(SB + '/iteration4/arms.mjs')
const A2 = await import(SB + '/iteration5b/attempt2.mjs')
const { personMeasures } = await import(SB + '/measures.mjs')
const { makeChain, THIRD, OFF } = await import(SB + '/chain.mjs')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const POOLS = A.makePools({ E, akps, akp3ByLegacy, UNFIT })

function oracleArm(hooks, cands) {
  globalThis.__SIM_HOOKS__ = hooks
  try {
    E.setMode(THIRD)
    const choose = (P, plan, c) => {
      const list = cands(P, plan, c)
      const playbook = plan.leadAkps[c.lead]?.id ?? null
      if (list.length < 2) return { lead: c.lead, record: { cands: [], pick: playbook, playbook } }
      const best = list.reduce((a, b) => (E.respOf(P, b.id) > E.respOf(P, a.id) ? b : a))
      const record = { cands: [], pool: list.map((a) => a.id), pick: best.id, playbook }
      return best.leadKey ? { lead: best.leadKey, record } : { lead: best.name, akp: { id: best.id, name: best.name, family: best.family, dim: best.dim }, record }
    }
    const ps = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...E.run(P, plan, 'iter1', E.dataOf(P, b), { RESP_MOOD: E.RESP_MOOD, RESP_PLAY: E.RESP_PLAY, resp: E.respOf, learn: () => {}, choose }) } })
    E.setMode(OFF)
    return ps
  } finally { globalThis.__SIM_HOOKS__ = null }
}
const wide = (P, plan, c) => POOLS.poolFor(plan, c.layer).map((a) => ({ id: a.id, name: a.name, family: a.family, dim: a.dim }))
const N = Number(process.argv[2] ?? 20)
const acc = { base: [], oOwn: [], oWide: [], ctrl: [] }
for (let i = 1; i <= N; i++) {
  const seed = `dev7-${String(i).padStart(3, '0')}`
  E.setSeed(seed)
  const base = C.measure(C.arm(A2.ARM_HOOKS.attempt2(), true).ps)
  const oOwn = C.measure(oracleArm(A2.ARM_HOOKS.attempt2(), A.ownCands))
  const oWide = C.measure(oracleArm(A2.ARM_HOOKS.attempt2(), wide))
  acc.base.push(base); acc.oOwn.push(oOwn); acc.oWide.push(oWide)
}
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
for (const k of ['base', 'oOwn', 'oWide']) console.log(k, 'mood', mean(acc[k].map((m) => m.moodPerPerson)).toFixed(3), 'played', mean(acc[k].map((m) => m.played)).toFixed(1), 'care', mean(acc[k].map((m) => m.care)).toFixed(2), 'flip', mean(acc[k].map((m) => m.flip)).toFixed(2), 'leadResp', mean(acc[k].map((m) => m.leadResp)).toFixed(3), 'pool', mean(acc[k].map((m) => m.poolMean)).toFixed(2))
