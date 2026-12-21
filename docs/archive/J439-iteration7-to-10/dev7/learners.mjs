// DEV exploration only (dev seeds dev7-*, never used for a verdict): learner variants under A-resp, on attempt 2's product.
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
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })

const layerOf = (c) => c.brain?.layer ?? null
// variants: { mode: 'ts'|'greedy'|'ts-half', minRun, stay }
function run(hooks, v) {
  globalThis.__SIM_HOOKS__ = hooks
  try {
    E.setMode(THIRD)
    const L = new PL.PersonLearner()
    const keys = (P, c) => (id) => [E.roll(`ts2|${P.id}|${c.n}|${id}|1`), E.roll(`ts2|${P.id}|${c.n}|${id}|2`)]
    const choose = (P, plan, c, chapters) => {
      const list = A.ownCands(P, plan, c)
      const playbook = plan.leadAkps[c.lead]?.id ?? null
      if (list.length < 2) return { lead: c.lead, record: { cands: [], pick: playbook, playbook } }
      let pick
      if (v.mode === 'base') pick = L.choose(P.id, c.layer, chapters, list, keys(P, c)).pick
      else {
        const same = chapters.filter((x) => x.play.ok && layerOf(x) === c.layer && PL.leadOf(x))
        const prev = same.at(-1)
        let kept = null
        if (prev && v.minRun) {
          const id = PL.leadOf(prev); let r = 0
          for (let i = same.length - 1; i >= 0 && PL.leadOf(same[i]) === id; i--) r++
          if (list.some((x) => x.id === id) && r < v.minRun) kept = id
        }
        if (kept) pick = kept
        else {
          const k = keys(P, c)
          const ds = list.map((x) => { const e = L.estimate(P.id, x.id); const [u1, u2] = k(x.id); const z = AW.normalFrom(u1, u2); return { id: x.id, s: v.mode === 'greedy' ? e.mean + 1e-6 * z : v.mode === 'ucb' ? e.mean + v.c * e.sd : e.mean + (v.scale ?? 1) * e.sd * z } })
          pick = ds.reduce((a, b) => (b.s > a.s ? b : a)).id
        }
      }
      const x = list.find((a) => a.id === pick)
      return { lead: x.leadKey, record: { cands: [], pool: list.map((a) => a.id), pick, playbook } }
    }
    const ps = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...E.run(P, plan, 'iter1', E.dataOf(P, b), { RESP_MOOD: E.RESP_MOOD, RESP_PLAY: E.RESP_PLAY, resp: E.respOf, learn: (Pp, chs) => L.learn(Pp.id, chs), choose }) } })
    E.setMode(OFF)
    return ps
  } finally { globalThis.__SIM_HOOKS__ = null }
}
const VARS = {
  base: { mode: 'base' },
  ucb0: { mode: 'ucb', c: 0, minRun: 0 },
  ucb025: { mode: 'ucb', c: 0.25, minRun: 0 },
  ucb05: { mode: 'ucb', c: 0.5, minRun: 0 },
  ucb1: { mode: 'ucb', c: 1, minRun: 0 },
  ucb05s2: { mode: 'ucb', c: 0.5, minRun: 2 },
  ucb05s3: { mode: 'ucb', c: 0.5, minRun: 3 },
}
const N = Number(process.argv[2] ?? 20)
const acc = Object.fromEntries(Object.keys(VARS).map((k) => [k, []]))
for (let i = 1; i <= N; i++) {
  E.setSeed(`dev7-${String(i + Number(process.argv[3] ?? 0)).padStart(3, '0')}`)
  for (const [k, v] of Object.entries(VARS)) acc[k].push(C.measure(run(A2.ARM_HOOKS.attempt2(), v)))
}
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
for (const k of Object.keys(VARS)) {
  const b = acc.base, m = acc[k]
  let bt = 0, wt = 0, pb = 0, pw = 0
  m.forEach((x, i) => { if (x.moodPerPerson > b[i].moodPerPerson) bt++; else if (x.moodPerPerson < b[i].moodPerPerson) wt++; if (x.played > b[i].played) pb++; else if (x.played < b[i].played) pw++ })
  console.log(k.padEnd(12), 'mood', mean(m.map((x) => x.moodPerPerson)).toFixed(3), `${bt}/${wt}`, 'played', mean(m.map((x) => x.played)).toFixed(1), `${pb}/${pw}`, 'care', mean(m.map((x) => x.care)).toFixed(2), 'leadResp', mean(m.map((x) => x.leadResp)).toFixed(3))
}
