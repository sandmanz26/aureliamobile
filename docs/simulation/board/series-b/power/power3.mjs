// Simulation board (J434): the power check of verdict rule version 3 (mood and retention as co-primaries), pre-registered
// in ../prereg/J434-rule-v3.json (section power) and committed alone before this file first ran. The product owner:
// "Mood dan retensi" (from Iteration 7th a retention change like 5th's is judged on mood and retention).
//
// Base: the J430 power base (Iteration 3rd's product and reality under A-resp, lead chosen by L-v2 among the plan's own
// leads) with the hook points loaded (inert without hooks: the engine's Iteration 1st self-check runs on import, and the
// base is run once with empty hooks and once without and must match). A-resp, because it is the only reality where an A/A
// null is not identical by construction and where a mood effect can be planted. Arms, paired with the base on each seed:
//   null             A/A: an independent stream of Thompson draws (salt ~aa)
//   ret r            on the third day after two missed days the play chance is +r (Iteration 5th's moment), nothing else
//   mood r           every lead played responds +r better (A-resp)
//   ret r-harm h     both: a retention gain bought with worse mood (every lead played responds h worse)
// Better rate at N seeds = share of RESAMPLES resamples of N seeds (with replacement, fixed PRNG) that `judge3`
// (src/admin/data/simulation/verdict.ts) calls better. Adoption as pre-registered. Deterministic. From the repo root:
//   node docs/simulation/board/series-b/power/power3.mjs           (writes power3.json and the src copy)
//   node docs/simulation/board/series-b/power/power3.mjs --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const { personMeasures } = await import('../measures.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-power3.json')
const PRE = JSON.parse(readFileSync(resolve(here, '../prereg/J434-rule-v3.json'), 'utf8'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
await server.close()

const PW = PRE.power
if (V.RULE3.version !== PRE.rule.version || V.RULE3.p !== PRE.rule.alpha || V.RULE3.moodMargin !== PRE.rule.MOOD_MARGIN || V.RULE3.from !== PRE.appliesFrom) throw new Error('verdict.ts RULE3 differs from the pre-registration (J434-rule-v3.json)')
const SEEDS_TOTAL = PW.seedsTotal, RESAMPLES = PW.resamples, NS = PW.ns
const r3 = (x) => Math.round(x * 1000) / 1000
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }

// [lab options, hook options]; the order is the pre-registration's.
const ARMS = {
  null: [{ salt: '~aa' }, {}],
  'ret0.1': [{}, { plant: 0.1 }],
  'ret0.2': [{}, { plant: 0.2 }],
  'mood0.1': [{ extra: () => 0.1 }, {}],
  'mood0.25': [{ extra: () => 0.25 }, {}],
  'ret0.2-harm0.1': [{ extra: () => -0.1 }, { plant: 0.2 }],
  'ret0.3-harm0.25': [{ extra: () => -0.25 }, { plant: 0.3 }],
}
if (JSON.stringify(Object.keys(ARMS)) !== JSON.stringify(Object.keys(PW.arms))) throw new Error('arms differ from the pre-registration')
const arm = (o, h) => { globalThis.__SIM_HOOKS__ = h ? W.hooks(h) : null; try { return A.runArm2(E, PL, THIRD, OFF, { reality: true, cands: A.ownCands, ...o }).ps } finally { globalThis.__SIM_HOOKS__ = null } }
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  return { flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift, usd: s.usd, ...personMeasures(ps) }
}
// Paired = the same people, life events and first day (the first chapter's first attempt comes before any third day).
const firstBefore = (p) => JSON.stringify([p.chapters[0]?.play.attempts[0]?.day ?? null, p.chapters[0]?.life ?? null])

const seeds = Array.from({ length: SEEDS_TOTAL }, (_, i) => `pwv3-${String(i + 1).padStart(3, '0')}`)
const rows = []
let paired = 0, inert = 0
for (const seed of seeds) {
  E.setSeed(seed)
  const base = arm({}, null)
  const row = { seed, base: measure(base) }
  if (JSON.stringify(measure(arm({}, {}))) !== JSON.stringify(row.base)) throw new Error(`hooks not inert: ${seed}`)
  inert++
  for (const [k, [o, h]] of Object.entries(ARMS)) {
    const ps = arm(o, h)
    for (let i = 0; i < ps.length; i++) if (firstBefore(ps[i]) !== firstBefore(base[i])) throw new Error(`not paired: ${seed} ${k} ${ps[i].id}`)
    paired++
    row[k] = measure(ps)
  }
  rows.push(row)
}
E.setSeed('iter1')

let state = 0x9e3779b9
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const armKeys = Object.keys(ARMS)
const pairsFor = (k, idx) => idx.map((i) => ({ first: rows[i].base, second: rows[i][k] }))
function rates(k, n) {
  let better = 0, flagged = 0, moodUp = 0, retUp = 0, moodNotHeld = 0, retNotHeld = 0, guardWorse = 0
  for (let b = 0; b < RESAMPLES; b++) {
    const idx = Array.from({ length: n }, () => Math.floor(rnd() * rows.length))
    const j = V.judge3(pairsFor(k, idx))
    const c = Object.fromEntries(j.checks.map((x) => [x.id, x]))
    if (j.improved) better++
    if (j.verdict === 'worse' || j.verdict === 'mixed') flagged++
    if (c.mood.ok) moodUp++
    if (c.played.ok) retUp++
    if (!c.mood.held) moodNotHeld++
    if (!c.played.held) retNotHeld++
    if (c.end.worse || c.care.worse) guardWorse++
  }
  const f = (x) => r3(x / RESAMPLES)
  return { improved: f(better), flaggedWorse: f(flagged), moodUp: f(moodUp), retentionUp: f(retUp), moodNotHeld: f(moodNotHeld), retentionNotHeld: f(retNotHeld), guardWorse: f(guardWorse) }
}
const corrected = Object.fromEntries(NS.map((n) => [n, Object.fromEntries(armKeys.map((k) => [k, rates(k, n)]))]))
const blocks = (k, n) => { const out = []; for (let s = 0; s + n <= rows.length; s += n) out.push(V.judge3(pairsFor(k, Array.from({ length: n }, (_, i) => s + i))).verdict); return { better: out.filter((v) => v === 'better').length, flagged: out.filter((v) => v === 'worse' || v === 'mixed').length, of: out.length } }
const blocks20 = Object.fromEntries(armKeys.map((k) => [k, blocks(k, 20)]))

/* ---------- adoption (pre-registered) ---------- */
const qualifies = (n) => { const c = corrected[n]; return c.null.improved <= 0.05 && c.null.flaggedWorse <= 0.1 && c['ret0.1'].improved >= 0.8 && c['mood0.25'].improved >= 0.8 && c['ret0.2-harm0.1'].improved <= 0.05 && c['ret0.3-harm0.25'].improved <= 0.05 }
const qualified = Object.fromEntries(NS.map((n) => [n, qualifies(n)]))
const small = [20, 30, 40, 50, 60, 80, 100].find(qualifies)
const adopted = small ?? 200
const underpowered = !small && !qualifies(200)

const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : r3((s[m - 1] + s[m]) / 2) }
const effect = Object.fromEntries(armKeys.map((k) => [k, Object.fromEntries(['moodPerPerson', 'played', 'endScore', 'care', 'drop', 'flip'].map((f) => [f, med(rows.map((r) => r3((r[k][f] ?? 0) - (r.base[f] ?? 0))))]))]))

const out = {
  generated: 'Power check of the board’s verdict rule version 3 (J434), deterministic',
  preregistered: 'docs/simulation/board/series-b/prereg/J434-rule-v3.json, section power (committed alone before the first run)',
  base: PW.base, arms: PW.arms, seeds: `${seeds[0]} … ${seeds.at(-1)}`, seedsTotal: SEEDS_TOTAL, resamples: RESAMPLES, ns: NS, paired, inert,
  rule: V.RULE3.text, ruleVersion: V.RULE3.version, alpha: V.RULE3.p, moodMargin: V.RULE3.moodMargin, adoption: PW.adopt,
  corrected, blocks20, qualified, adopted, underpowered, effect,
}
const json = JSON.stringify(out)

/* ---------- J438: the same check with rule v3.1 (the safety-pause guard as a rate per chapter played; O81, decided
 * 20 Dec 2026), pre-registered in ../prereg/J438-5th-attempt-2.json before this part first ran. The same 400 committed
 * seeds and arms, the same bars and adoption, a fresh fixed PRNG stream; the count reading above is untouched. ---------- */
const PRE31 = JSON.parse(readFileSync(resolve(here, '../prereg/J438-5th-attempt-2.json'), 'utf8'))
if (PRE31.rule.careGuard !== V.RULE3_1.careGuard || PRE31.rule.alpha !== V.RULE3_1.p || PRE31.rule.moodMargin !== V.RULE3_1.moodMargin) throw new Error('verdict.ts RULE3_1 differs from the pre-registration (J438-5th-attempt-2.json)')
state = 0x85ebca6b
function rates31(k, n) {
  let better = 0, flagged = 0, moodUp = 0, retUp = 0, moodNotHeld = 0, guardWorse = 0, careWorse = 0
  for (let b = 0; b < RESAMPLES; b++) {
    const idx = Array.from({ length: n }, () => Math.floor(rnd() * rows.length))
    const j = V.judge31(pairsFor(k, idx))
    const c = Object.fromEntries(j.checks.map((x) => [x.id, x]))
    if (j.improved) better++
    if (j.verdict === 'worse' || j.verdict === 'mixed') flagged++
    if (c.mood.ok) moodUp++
    if (c.played.ok) retUp++
    if (!c.mood.held) moodNotHeld++
    if (c.end.worse || c.care.worse) guardWorse++
    if (c.care.worse) careWorse++
  }
  const f = (x) => r3(x / RESAMPLES)
  return { improved: f(better), flaggedWorse: f(flagged), moodUp: f(moodUp), retentionUp: f(retUp), moodNotHeld: f(moodNotHeld), guardWorse: f(guardWorse), pauseRateWorse: f(careWorse) }
}
const corrected31 = Object.fromEntries(NS.map((n) => [n, Object.fromEntries(armKeys.map((k) => [k, rates31(k, n)]))]))
const qualifies31 = (n) => { const c = corrected31[n]; return c.null.improved <= 0.05 && c.null.flaggedWorse <= 0.1 && c['ret0.1'].improved >= 0.8 && c['mood0.25'].improved >= 0.8 && c['ret0.2-harm0.1'].improved <= 0.05 && c['ret0.3-harm0.25'].improved <= 0.05 }
const qualified31 = Object.fromEntries(NS.map((n) => [n, qualifies31(n)]))
const small31 = [20, 30, 40, 50, 60, 80, 100].find(qualifies31)
const adopted31 = small31 ?? 200
const underpowered31 = !small31 && !qualifies31(200)
const out31 = {
  generated: 'Power check of verdict rule version 3.1 (the safety-pause guard as a rate per chapter played; J438), deterministic',
  preregistered: 'docs/simulation/board/series-b/prereg/J438-5th-attempt-2.json, section power (committed alone before the first run)',
  decision: PRE31.decision, seeds: out.seeds, seedsTotal: SEEDS_TOTAL, resamples: RESAMPLES, ns: NS, arms: PW.arms,
  rule: V.RULE3_1.text, amendment: V.RULE3_1.amendment, careGuard: V.RULE3_1.careGuard, alpha: V.RULE3_1.p, moodMargin: V.RULE3_1.moodMargin, adoption: PRE31.power.adopt,
  corrected: corrected31, qualified: qualified31, adopted: adopted31, underpowered: underpowered31, effect,
  countReading: { adopted, underpowered, qualified },
}
const json31 = JSON.stringify(out31)
const target31 = resolve(root, 'src/admin/data/simulation/seriesB-power31.json')
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-power3.json' : 'check: DIFFERS from seriesB-power3.json')
  const same31 = readFileSync(target31, 'utf8') === json31
  console.log(same31 ? 'check: identical to seriesB-power31.json' : 'check: DIFFERS from seriesB-power31.json')
  process.exit(same && same31 ? 0 : 1)
}
writeFileSync(resolve(here, 'power31.json'), json31)
writeFileSync(target31, json31)
console.log(JSON.stringify({ adopted31, underpowered31, qualified31 }, null, 1))
writeFileSync(resolve(here, 'power3.json'), json)
writeFileSync(target, json)
console.log(JSON.stringify({ adopted, underpowered, qualified, effect }, null, 1))
for (const n of NS) console.log(n, armKeys.map((k) => { const x = corrected[n][k]; return `${k} B${x.improved} F${x.flaggedWorse} m${x.moodUp}/r${x.retentionUp} mNH${x.moodNotHeld} g${x.guardWorse}` }).join(' | '))
console.log('blocks20', JSON.stringify(blocks20))
