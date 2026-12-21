// scratch dev experiment (not committed)
import '../hooks/register.mjs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const { makeArms } = await import('./attempts.mjs')
const { ARM_HOOKS: H5B } = await import('../iteration5b/attempt2.mjs')
const { THIRD, OFF, makeChain } = await import('../chain.mjs')
const { personMeasures } = await import('../measures.mjs')
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const PL3 = await server.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const r4 = (x) => Math.round(x * 10000) / 10000
const leadOf = PL.leadOf
function mkLearner(read) {
  return class extends PL3.PersonLearnerV3 {
    learn(person, chapters) {
      const c = chapters.at(-1); if (!c || !c.play.ok) return
      const e = c.log.find((x) => x.ui === 'rating' && x.checkin && !x.reply?.rule?.startsWith('merged'))
      const id = leadOf(c); if (!e || !id) return
      const y = read(e.checkin)
      const residual = r4(y - this.baseline(person))
      const sh = this.cell(this.shared, id), ow = this.cell(this.ownOf(person), id)
      sh.n++; sh.s = r4(sh.s + residual); ow.n++; ow.s = r4(ow.s + residual)
      const b = this.seen.get(person) ?? { n: 0, s: 0 }
      this.seen.set(person, { n: b.n + 1, s: b.s + y })
    }
  }
}
const felt = (k) => { const f = k.felt ?? k; return f.after - f.before }
const three = (k) => { const d = felt(k); return d >= 2 ? 2 : d === 1 ? 1 : 0 }

class AllObs extends PL3.PersonLearnerV3 {
  learn(person, chapters) {
    const c = chapters.at(-1); if (!c || !c.play.ok) return
    const id = leadOf(c); if (!id) return
    const e = c.log.find((x) => x.ui === 'rating' && x.checkin && !x.reply?.rule?.startsWith('merged'))
    const P = E.PERSONAS.find((x) => x.id === person)
    const y = e ? felt(e.checkin) : Math.round(P.lift + 1.5 * E.respOf(P, id) + (E.roll(`dev8obs|${person}|${c.n}`) - 0.5) * 3)
    const residual = r4(y - this.baseline(person))
    const sh = this.cell(this.shared, id), ow = this.cell(this.ownOf(person), id)
    sh.n++; sh.s = r4(sh.s + residual); ow.n++; ow.s = r4(ow.s + residual)
    const b = this.seen.get(person) ?? { n: 0, s: 0 }
    this.seen.set(person, { n: b.n + 1, s: b.s + y })
  }
}
class OracleShared extends PL3.PersonLearnerV3 {
  estimate(person, id) {
    const e = super.estimate(person, id)
    const sharedPart = 1.5 * 0.5 * (2 * E.roll(`resp|akp|${id}`) - 1)
    return { ...e, mean: r4(e.mean + sharedPart) }
  }
}
class Oracle extends PL3.PersonLearnerV3 {
  choose(person, layer, h, cands, u) {
    const P = E.PERSONAS.find((x) => x.id === person)
    let best = cands[0]; for (const c of cands) if (E.respOf(P, c.id) > E.respOf(P, best.id)) best = c
    return { pick: best.id, draws: cands.map((c) => ({ id: c.id, mean: 0, sd: 0, draw: 0 })), stayed: false, rule: 'oracle' }
  }
}
class Two extends PL3.PersonLearnerV3 { choose(person, layer, h, cands, u) { return super.choose(person, layer, h, cands.slice(0, 2), u) } }

const OWNIDS = [...new Set(Object.values(E.PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => a.id)))]
const resp = (await server0()).responsiveness
async function server0() { const sv = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' }); const m = await sv.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts'); await sv.close(); return m }
function warmRun(seed, cohorts, transfer = true, Lcls = PL3.PersonLearnerV3) {
  const L = new Lcls()
  E.setSeed(seed)
  const akp = Object.fromEntries(OWNIDS.map((id) => [id, E.roll(`resp|akp|${id}`)]))
  for (let k = 1; k <= cohorts; k++) {
    const sw = `${seed}~w${k}`
    E.setSeed(sw)
    const tag = `~w${k}`
    const W = { PersonLearner: function () { return { choose: (p, ...a) => L.choose(p + tag, ...a), learn: (p, ch) => L.learn(p + tag, ch) } } }
    const extra = transfer ? (P, id) => (id in akp ? resp(akp[id], E.roll(`resp|${P.id}|${id}`)) - E.respOf(P, id) : 0) : null
    globalThis.__SIM_HOOKS__ = H5B.attempt2()
    try { A.runArm2(E, W, THIRD, OFF, { salt: '', reality: true, cands: A.ownCands, extra }) } finally { globalThis.__SIM_HOOKS__ = null }
  }
  E.setSeed(seed)
  globalThis.__SIM_HOOKS__ = H5B.attempt2()
  try { return A.runArm2(E, { PersonLearner: function () { return L } }, THIRD, OFF, { salt: '', reality: true, cands: A.ownCands }).ps } finally { globalThis.__SIM_HOOKS__ = null }
}
const LV = JSON.parse(process.env.LV ?? '{}'); for (const k in LV) if (LV[k] === 'v3') LV[k] = PL3.PersonLearnerV3
const run = (L) => { globalThis.__SIM_HOOKS__ = H5B.attempt2(); try { return A.runArm2(E, { PersonLearner: L }, THIRD, OFF, { salt: '', reality: true, cands: A.ownCands }).ps } finally { globalThis.__SIM_HOOKS__ = null } }
const n = Number(process.argv[2] ?? 40), off = Number(process.argv[3] ?? 0); const rowsBy = {}
const acc = {}
for (let i = 1; i <= n; i++) {
  const s = `dev8-${String(i + off).padStart(3, '0')}`
  E.setSeed(s)
  for (const k of Object.keys(LV)) { const m = C.measure(Array.isArray(LV[k]) ? warmRun(s, ...LV[k]) : (E.setSeed(s), run(LV[k]))); (rowsBy[k] ??= []).push(m); const a = (acc[k] ??= { mood: 0, played: 0, lead: 0 }); a.mood += m.moodPerPerson; a.played += m.played; a.lead += m.leadResp; for (const f of ['choices','chosen','random','topShare','poolMean','tried','switchRate']) a[f]=(a[f]??0)+m[f] }
}
for (const [k, a] of Object.entries(acc)) console.log(k, (a.mood / n).toFixed(3), (a.played / n).toFixed(1), (a.lead / n).toFixed(3), ['choices','chosen','random','topShare','poolMean','tried','switchRate'].map(f=>f+' '+(a[f]/n).toFixed(3)).join(' '))

const sv2 = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await sv2.ssrLoadModule('/src/admin/data/simulation/verdict.ts'); await sv2.close()
const ks = Object.keys(LV)
for (const k of ks.slice(1)) { const j = V.judge31(rowsBy[ks[0]].map((m, i) => ({ first: m, second: rowsBy[k][i] }))); console.log(k, 'vs', ks[0], j.verdict, j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}`).join(' | ')) }
