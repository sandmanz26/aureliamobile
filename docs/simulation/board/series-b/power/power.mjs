// Simulation board: does the iteration method work? (J420 / U313). A power check of the board's "improved" rule on
// changes whose answer we know, pre-registered in docs/requests/J420-simulator-verdict-power-responsive.md before this
// file was first run.
//
// Base: Iteration 3rd's product and reality (life events, how people answer, the five changes), the lead AKP chosen by
// the learning loop among the plan's own leads, under A-resp (Iteration 4th's control arm). Arms, each paired with the
// base on the same seed (same rolls, life events and hidden responses; only the arm differs):
//   null      the same arm with an independent stream of Thompson draws (salt): same product, different luck
//   plant r   every lead the arm plays responds +r better (A-resp units: +1.5 × r mood lift, +0.08 × r next play)
// Detection rate at N seeds = share of RESAMPLES resamples of N seeds (with replacement, fixed PRNG) for which the
// rule (src/admin/data/simulation/verdict.ts `judge`) says improved; for N = 20 also the disjoint blocks of 20.
// Adoption (pre-registered): the smallest N of 20, 50, 100 detecting r = 0.25 in ≥ 80% with the null called improved in
// ≤ 10%; a check blind to r = 0.5 (< 50% at 100 seeds) becomes a guard.
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/power/power.mjs           (writes power.json and the src copy)
//   node docs/simulation/board/series-b/power/power.mjs --check   (reruns and compares byte for byte)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const { lifeOf } = await import('../iteration3/life.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-power.json')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()

export const SEEDS_TOTAL = 400
export const RESAMPLES = 2000
export const NS = [20, 50, 100, 200]
export const PLANTS = [0.1, 0.25, 0.5]
export const TARGET = 0.25
const r3 = (x) => Math.round(x * 1000) / 1000
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }

function arm(opts) {
  E.setMode(THIRD)
  const { run1 } = E.lab({ choose: true, reality: true, ...opts })
  const ps = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...run1(P, plan, E.dataOf(P, b)) } })
  E.setMode(OFF)
  return ps
}
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let felt = 0
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged') && c.play.ok) { const f = e.checkin.felt ?? e.checkin; felt += f.after - f.before }
  return { flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, brier: s.brier }
}
const lifeTable = () => E.PERSONAS.map((P) => lifeOf(P.id, (k) => E.roll(k)))
const respTable = () => E.PERSONAS.map((P) => Object.values(E.PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => E.respOf(P, a.id))))
const firstBefore = (p) => { const e = p.chapters[0]?.log.find((x) => x.ui === 'rating' && x.checkin); return e ? (e.checkin.felt ?? e.checkin).before : null }

/* ---------- the runs: 400 seeds × (base, null, three plants) ---------- */
const seeds = Array.from({ length: SEEDS_TOTAL }, (_, i) => `power-${String(i + 1).padStart(3, '0')}`)
const ARMS = { null: { salt: '~aa' }, ...Object.fromEntries(PLANTS.map((r) => [`plant${r}`, { plant: r }])) }
const rows = []
let pairedChecks = 0
for (const seed of seeds) {
  E.setSeed(seed)
  const base = arm({})
  const row = { seed, base: measure(base), life: JSON.stringify(lifeTable()), resp: JSON.stringify(respTable()) }
  for (const [k, o] of Object.entries(ARMS)) {
    const ps = arm(o)
    // Paired: the same people on the same days with the same life events (A-life is drawn from the seed in run()).
    // Checked: every person's life events and hidden responses are the base's, and the first chapter's mood before
    // (drawn before any choice can differ) is the same.
    if (JSON.stringify(lifeTable()) !== row.life || JSON.stringify(respTable()) !== row.resp) throw new Error(`not paired: ${seed} ${k}`)
    for (let i = 0; i < ps.length; i++) if (firstBefore(ps[i]) !== firstBefore(base[i])) throw new Error(`not paired: ${seed} ${k} ${ps[i].id}`)
    pairedChecks++
    row[k] = measure(ps)
  }
  rows.push(row)
}
E.setSeed('iter1')
for (const r of rows) { delete r.life; delete r.resp }

/* ---------- resampling (deterministic) ---------- */
let state = 0x9e3779b9
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pairsFor = (k, idx) => idx.map((i) => ({ first: rows[i].base, second: rows[i][k] }))
const CHECKS = ['goal', 'uplift', 'flip', 'care']
function rates(k, n, guards = []) {
  let improved = 0, worse = 0
  const per = Object.fromEntries(CHECKS.map((c) => [c, 0])), perW = Object.fromEntries(CHECKS.map((c) => [c, 0]))
  for (let b = 0; b < RESAMPLES; b++) {
    const idx = Array.from({ length: n }, () => Math.floor(rnd() * rows.length))
    const j = V.judge(pairsFor(k, idx), guards)
    if (j.improved) improved++
    if (j.verdict === 'worse' || j.verdict === 'mixed') worse++
    for (const c of j.checks) { if (c.ok) per[c.id]++; if (c.worse) perW[c.id]++ }
  }
  return { improved: r3(improved / RESAMPLES), flaggedWorse: r3(worse / RESAMPLES), checks: Object.fromEntries(CHECKS.map((c) => [c, r3(per[c] / RESAMPLES)])), worseChecks: Object.fromEntries(CHECKS.map((c) => [c, r3(perW[c] / RESAMPLES)])) }
}
const blocks = (k, n, guards = []) => { const out = []; for (let s = 0; s + n <= rows.length; s += n) out.push(V.judge(pairsFor(k, Array.from({ length: n }, (_, i) => s + i)), guards).improved); return { improved: out.filter(Boolean).length, of: out.length } }

const armKeys = Object.keys(ARMS)
const asWritten = Object.fromEntries(NS.map((n) => [n, Object.fromEntries(armKeys.map((k) => [k, rates(k, n)]))]))
const blocks20 = Object.fromEntries(armKeys.map((k) => [k, blocks(k, 20)]))

/* ---------- validity of each check (pre-registered): blind to the large plant at 100 seeds → a guard ---------- */
const big = asWritten[100][`plant${PLANTS.at(-1)}`].checks
const guards = ['goal', 'uplift'].filter((c) => big[c] < 0.5)
const corrected = guards.length ? Object.fromEntries(NS.map((n) => [n, Object.fromEntries(armKeys.map((k) => [k, rates(k, n, guards)]))])) : asWritten
const blocks20c = guards.length ? Object.fromEntries(armKeys.map((k) => [k, blocks(k, 20, guards)])) : blocks20

/* ---------- adoption (pre-registered) ---------- */
const qualifies = (n) => corrected[n][`plant${TARGET}`].improved >= 0.8 && corrected[n].null.improved <= 0.1
const adopted = [20, 50, 100].find(qualifies) ?? (qualifies(200) ? 200 : null)

/* ---------- effect sizes (what the plants did, median over all 400 seeds) ---------- */
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : r3((s[m - 1] + s[m]) / 2) }
const effect = Object.fromEntries(armKeys.map((k) => [k, Object.fromEntries(['goal', 'feltUplift', 'uplift', 'flip', 'care', 'played', 'usd'].map((f) => [f, med(rows.map((r) => r3(r[k][f] - r.base[f])))]))]))

const out = {
  generated: 'Power check of the board’s improved rule (J420 / U313), deterministic',
  preregistered: 'docs/requests/J420-simulator-verdict-power-responsive.md (committed before the first run)',
  base: 'Iteration 3rd’s product and reality, lead AKP chosen by the learning loop among the plan’s own leads, under A-resp (Iteration 4th’s control arm)',
  arms: { null: 'A/A: the same arm, an independent stream of Thompson draws', ...Object.fromEntries(PLANTS.map((r) => [`plant${r}`, `every lead played responds +${r} better (+${r3(1.5 * r)} mood lift, +${r3(0.08 * r)} next play chance)`])) },
  target: TARGET, seedsTotal: SEEDS_TOTAL, resamples: RESAMPLES, ns: NS, pairedChecks,
  rule: V.RULE.text, guards, asWritten, corrected, blocks20, blocks20c, adopted, effect,
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-power.json' : 'check: DIFFERS from seriesB-power.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'power.json'), json)
writeFileSync(target, json)
console.log(JSON.stringify({ guards, adopted, effect }, null, 1))
for (const n of NS) console.log(n, armKeys.map((k) => `${k} ${corrected[n][k].improved} (as written ${asWritten[n][k].improved}; checks ${JSON.stringify(asWritten[n][k].checks)})`).join(' | '))
console.log('blocks20', JSON.stringify(blocks20), 'corrected', JSON.stringify(blocks20c))
