// Arm exposure and weight drift for Iteration 4th attempt 1 / 2 (research only).
import { resolve } from 'node:path'
const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
const root = process.cwd()
globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import(root + '/docs/simulation/board/series-b/iteration1/simulate.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
await server.close()
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
const STAGE_LAYERS = { mood: ['Concepts', 'Techniques', 'Moods', 'Elements'], habit: ['Methods (habits)', 'Frameworks', 'PathAtlas methods'], skill: ['Skills', 'States', 'PathAtlas frameworks'] }
const EVIDENCE_RANK = { 'evidence-backed': 0, 'practice-based': 1, draft: 2 }, TIER_RANK = { core: 0, extended: 1 }
const catalogue = akps().filter((a) => a.family === 'script' && a.uFunction === 'Wellness')
const meta = (a) => { const r = akp3ByLegacy(a.id); return { id: a.id, name: a.name, family: a.family, dim: 'Script', tier: r?.tier ?? 'extended', evidence: r?.evidence ?? 'draft', chapters: r?.chapters ?? 0, flips: a.flips.length } }
const cache = new Map()
function poolFor(plan, layer) {
  const key = `${plan.key}|${layer}`; if (cache.has(key)) return cache.get(key)
  const area = plan.flip.split('-').slice(0, 2).join('-')
  const own = [...new Set(plan.chapters.filter((c) => c.layer === layer).map((c) => c.lead))].map((l) => plan.leadAkps[l]).filter(Boolean)
  const wide = catalogue.filter((a) => STAGE_LAYERS[layer].includes(a.layer) && a.flips.some((f) => f.startsWith(area)) && !UNFIT[plan.flip]?.[a.id] && (akp3ByLegacy(a.id)?.tier ?? 'extended') !== 'dormant')
  const seen = new Set()
  const out = [...own.map((x) => ({ ...meta(catalogue.find((a) => a.id === x.id) ?? { id: x.id, name: x.name, family: 'script', flips: [] }), own: true })), ...wide.map((a) => ({ ...meta(a), own: false }))].filter((x) => !seen.has(x.id) && seen.add(x.id))
  cache.set(key, out); return out
}
const byPrior = (a, b) => (b.own - a.own) || (EVIDENCE_RANK[a.evidence] - EVIDENCE_RANK[b.evidence]) || (TIER_RANK[a.tier] - TIER_RANK[b.tier]) || (b.chapters - a.chapters) || (a.flips - b.flips) || a.id.localeCompare(b.id)
let FIX = false
const pool = (P, plan, c) => { const all = poolFor(plan, c.layer); return FIX ? [...all].sort(byPrior).slice(0, 7) : all }
pool.label = 'x'
const V = await (async () => { const s = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' }); const m = await s.ssrLoadModule('/src/admin/data/simulation/verdict.ts'); await s.close(); return m })()
// GOLD: in every (plan, stage) pool, the best-ranked non-own AKP by the evidence prior (so it is in the wide pool AND the shortlist, never in the control)
const GOLD = new Set()
const OWN = new Set(); for (const k of Object.keys(E.PLANS)) for (const v of Object.values(E.PLANS[k].leadAkps)) if (v?.id) OWN.add(v.id)
for (const k of Object.keys(E.PLANS)) for (const l of Object.keys(STAGE_LAYERS)) if (E.PLANS[k].chapters.some((c) => c.layer === l)) { const g = [...poolFor(E.PLANS[k], l)].sort(byPrior).find((x) => !x.own && !OWN.has(x.id)); if (g) GOLD.add(g.id) }
const leadsOfLayer = (plan, layer) => [...new Set(plan.chapters.filter((x) => x.layer === layer).map((x) => x.lead))].filter((l) => plan.leadAkps[l]?.id)
function myArm(mode, g) {
  E.setMode(THIRD)
  const L = new E.Learner('lead-only')
  const resp = (P, id) => E.respOf(P, id) + (GOLD.has(id) ? g : 0)
  const ps = E.PERSONAS.map((P) => {
    const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]
    const r = E.run(P, plan, 'iter1', E.dataOf(P, b), { RESP_MOOD: E.RESP_MOOD, RESP_PLAY: E.RESP_PLAY, resp,
      learn: (Pp, chapters) => L.learn({ id: Pp.id, chapters }, chapters.at(-1).n),
      choose: (Pp, pl, c) => {
        if (mode !== 'control') {
          FIX = mode === 'short'; const wide = pool(Pp, pl, c)
          if (wide.length >= 2) { const ws = wide.map((a) => L.akps.get(a.id, a.name)); const t = AW.thompson(ws, (id) => [E.roll(`ts|${Pp.id}|${c.n}|${id}|1`), E.roll(`ts|${Pp.id}|${c.n}|${id}|2`)]); const akp = wide[ws.indexOf(t.pick)]; return { lead: akp.name, akp: { id: akp.id, name: akp.name, family: akp.family, dim: akp.dim }, record: { cands: [], pool: wide.map((a) => a.id), pick: t.pick.id, playbook: null, explored: false, rule: 'x' } } }
        }
        const leads = leadsOfLayer(pl, c.layer)
        if (leads.length < 2) return { lead: c.lead, record: { cands: [], pick: pl.leadAkps[c.lead]?.id ?? null, playbook: null, rule: 'one' } }
        const ws = leads.map((l) => L.akps.get(pl.leadAkps[l].id, pl.leadAkps[l].name)); const t = AW.thompson(ws, (id) => [E.roll(`ts|${Pp.id}|${c.n}|${id}|1`), E.roll(`ts|${Pp.id}|${c.n}|${id}|2`)])
        return { lead: leads[ws.indexOf(t.pick)], record: { cands: t.draws, pick: t.pick.id, playbook: null, rule: 'x' } }
      } })
    return { ...E.persona(P, true), ...r }
  })
  E.setMode(OFF)
  return ps
}
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let felt = 0, n = 0, gold = 0
  for (const p of ps) for (const c of p.chapters) { if (c.choice?.pick) { n++; if (GOLD.has(c.choice.pick)) gold++ } for (const e of c.log) if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged') && c.play.ok) { const f = e.checkin.felt ?? e.checkin; felt += f.after - f.before } }
  return { flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, brier: s.brier, goldShare: n ? gold / n : 0 }
}
const N = +(process.argv[2] ?? 100), G = +(process.argv[3] ?? 0.5)
console.error('gold ids', GOLD.size)
// sanity: our control must equal the engine's lab control
E.setSeed('iter1'); { E.setMode(THIRD); const { run1 } = E.lab({ choose: true, reality: true }); const a = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; return { ...E.persona(P, true), ...run1(P, E.PLANS[E.shapeKey(b)], E.dataOf(P, b)) } }); E.setMode(OFF); const m = myArm('control', 0); console.error('replica control == lab control:', JSON.stringify(measure(a)) === JSON.stringify(measure(m))) }
const rows = []
for (let i = 0; i < N; i++) { E.setSeed(`gold-${String(i + 1).padStart(3, '0')}`); rows.push({ c: measure(myArm('control', G)), w: measure(myArm('wide', G)), s: measure(myArm('short', G)) }) }
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[s.length >> 1] }
for (const k of ['w', 's']) {
  const pairs = rows.map((r) => ({ first: r.c, second: r[k] }))
  const blocks = []; for (let s = 0; s + 20 <= pairs.length; s += 20) blocks.push(V.judge(pairs.slice(s, s + 20)).verdict)
  const all = V.judge(pairs)
  console.log(`gold +${G} · ${k === 'w' ? 'wide pool (attempt 1)' : 'shortlist 7 (attempt 2)'} vs control, ${N} seeds: 20-seed blocks: ${blocks.join(' ')} | all ${N}: ${all.verdict} (goal ${all.checks[0].t.better}/${all.checks[0].t.worse}, felt ${all.checks[1].t.better}/${all.checks[1].t.worse}) | median Δ felt ${med(rows.map((r) => r[k].feltUplift - r.c.feltUplift))} goal ${med(rows.map((r) => r[k].goal - r.c.goal)).toFixed(2)} | gold share of choices ${(rows.reduce((t, r) => t + r[k].goldShare, 0) / N).toFixed(3)}`)
}
