// Simulation board, Iteration 4th: the pools and the arms, shared by its generator (simulate.mjs), the power check
// (../power/power.mjs) and the learner test (../power/learner.mjs).
//
// The pool (U312, defined before any 4th result was looked at): a candidate for a chapter is a Wellness practice (family
// script, function Wellness) of the catalogue, not dormant in AKP 3.0, not unfit for the StateFlip (flipPlans.ts UNFIT),
// serving the person's StateFlip AREA (SF-PHY for sleep, SF-EMO for stress, anxiety and low mood) and with a layer that
// fits the chapter's STAGE (STAGE_LAYERS). The plan's own leads for that stage are always in it.
// The shortlist (U313, attempt 2's fix): the plan's own leads first, then AKP 3.0 evidence, tier, planned chapters,
// specialism and id.
// J430 (pre-registered in ../prereg/J430.json): `lab2` runs one arm with learner L-v2 (src/admin/data/simulation/
// personLearner.ts). Both arms of a comparison call it with the same learner, priors, Thompson keys and stay rule; only
// `cands` differs. `GOLD` is the power check's and the learner test's planted better practice: per plan and stage, the
// first AKP in the shortlist's evidence-prior order that is not any plan's own lead.
export const STAGE_LAYERS = {
  mood: ['Concepts', 'Techniques', 'Moods', 'Elements'],
  habit: ['Methods (habits)', 'Frameworks', 'PathAtlas methods'],
  skill: ['Skills', 'States', 'PathAtlas frameworks'],
}
const EVIDENCE_RANK = { 'evidence-backed': 0, 'practice-based': 1, draft: 2 }
const TIER_RANK = { core: 0, extended: 1 }
export const byPrior = (a, b) => (b.own - a.own) || (EVIDENCE_RANK[a.evidence] - EVIDENCE_RANK[b.evidence]) || (TIER_RANK[a.tier] - TIER_RANK[b.tier]) || (b.chapters - a.chapters) || (a.flips - b.flips) || a.id.localeCompare(b.id)

export function makePools({ E, akps, akp3ByLegacy, UNFIT }) {
  const catalogue = akps().filter((a) => a.family === 'script' && a.uFunction === 'Wellness')
  const meta = (a) => { const r = akp3ByLegacy(a.id); return { id: a.id, name: a.name, family: a.family, dim: 'Script', tier: r?.tier ?? 'extended', evidence: r?.evidence ?? 'draft', chapters: r?.chapters ?? 0, flips: a.flips.length } }
  const cache = new Map()
  function poolFor(plan, layer) {
    const key = `${plan.key}|${layer}`
    if (cache.has(key)) return cache.get(key)
    const area = plan.flip.split('-').slice(0, 2).join('-')
    const own = [...new Set(plan.chapters.filter((c) => c.layer === layer).map((c) => c.lead))].map((l) => plan.leadAkps[l]).filter(Boolean)
    const wide = catalogue.filter((a) => STAGE_LAYERS[layer].includes(a.layer) && a.flips.some((f) => f.startsWith(area)) && !UNFIT[plan.flip]?.[a.id] && (akp3ByLegacy(a.id)?.tier ?? 'extended') !== 'dormant')
    const seen = new Set()
    const out = [...own.map((x) => ({ ...meta(catalogue.find((a) => a.id === x.id) ?? { id: x.id, name: x.name, family: 'script', flips: [] }), own: true })), ...wide.map((a) => ({ ...meta(a), own: false }))].filter((x) => !seen.has(x.id) && seen.add(x.id))
    cache.set(key, out)
    return out
  }
  const shortlistOf = (plan, layer, n) => [...poolFor(plan, layer)].sort(byPrior).slice(0, n)
  const OWN = new Set(Object.values(E.PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => a.id)))
  const GOLD = new Set()
  for (const pl of Object.values(E.PLANS)) for (const l of Object.keys(STAGE_LAYERS)) {
    if (!pl.chapters.some((c) => c.layer === l)) continue
    const g = [...poolFor(pl, l)].sort(byPrior).find((x) => !x.own && !OWN.has(x.id))
    if (g) GOLD.add(g.id)
  }
  return { catalogue, meta, poolFor, shortlistOf, OWN, GOLD }
}

const leadsOfLayer = (plan, layer) => [...new Set(plan.chapters.filter((x) => x.layer === layer).map((x) => x.lead))].filter((l) => plan.leadAkps[l]?.id)
/** The control's candidates: the plan's own leads for the stage (Iteration 3rd's choosing arm), keyed by lead name. */
export const ownCands = (P, plan, c) => leadsOfLayer(plan, c.layer).map((l) => ({ id: plan.leadAkps[l].id, name: plan.leadAkps[l].name, leadKey: l }))
/** A wider pool's candidates (no lead key: the run sees a pick from outside the plan as one of its own). */
export const poolCands = (pool) => (P, plan, c) => pool(P, plan, c).map((a) => ({ id: a.id, name: a.name, family: a.family, dim: a.dim }))

/**
 * One arm with learner L-v2. `cands(P, plan, c)` is the only thing two compared arms may differ in. `reality` = A-resp
 * on; `extra(P, id)` adds a planted response (power check, learner test); `salt` gives the Thompson draws an
 * independent stream (A/A).
 */
export function lab2({ E, PL, cands, reality, extra = null, salt = '' }) {
  const L = new PL.PersonLearner()
  const resp = reality ? (extra ? (P, id) => E.respOf(P, id) + extra(P, id) : E.respOf) : () => 0
  const keys = (P, c) => (id) => [E.roll(`ts2${salt}|${P.id}|${c.n}|${id}|1`), E.roll(`ts2${salt}|${P.id}|${c.n}|${id}|2`)]
  const choose = (P, plan, c, chapters) => {
    const list = cands(P, plan, c)
    const playbook = plan.leadAkps[c.lead]?.id ?? null
    if (list.length < 2) return { lead: c.lead, record: { cands: [], pick: playbook, playbook, rule: 'one lead AKP for this layer: nothing to choose' } }
    const t = L.choose(P.id, c.layer, chapters, list, keys(P, c))
    const x = list.find((a) => a.id === t.pick)
    const top = [...t.draws].sort((a, b) => b.draw - a.draw).slice(0, 10).map((d) => ({ id: d.id, name: list.find((a) => a.id === d.id).name, weight: d.mean, sd: d.sd, draw: d.draw }))
    const best = t.draws.length ? t.draws.reduce((a, b) => (b.mean > a.mean ? b : a)) : null
    const record = { cands: top, pool: list.map((a) => a.id), pick: t.pick, playbook, explored: !t.stayed && !!best && t.pick !== best.id, stayed: t.stayed, rule: t.rule }
    return x.leadKey ? { lead: x.leadKey, record } : { lead: x.name, akp: { id: x.id, name: x.name, family: x.family, dim: x.dim }, record }
  }
  const run1 = (P, plan, data) => E.run(P, plan, 'iter1', data, { RESP_MOOD: E.RESP_MOOD, RESP_PLAY: E.RESP_PLAY, resp, learn: (Pp, chapters) => L.learn(Pp.id, chapters), choose })
  return { L, run1 }
}

/** All 10 people through one lab2 arm, as the generators do (the people in list order share the learner). */
export function runArm2(E, PL, mode, off, opts) {
  E.setMode(mode)
  const { L, run1 } = lab2({ E, PL, ...opts })
  const ps = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...run1(P, plan, E.dataOf(P, b)) } })
  E.setMode(off)
  return { ps, L }
}

/**
 * L-v1 exactly as the engine's `lab({ choose: true, reality: true, pool })` (Iterations 1st to 4th's learner), with an
 * id-dependent planted response for the learner test. With `extra` null it equals `E.lab` (learner.mjs asserts it).
 */
export function labV1({ E, AW, pool = null, extra = null, salt = '' }) {
  const L = new E.Learner('lead-only')
  const resp = extra ? (P, id) => E.respOf(P, id) + extra(P, id) : E.respOf
  const keys = (P, c) => (id) => [E.roll(`ts${salt}|${P.id}|${c.n}|${id}|1`), E.roll(`ts${salt}|${P.id}|${c.n}|${id}|2`)]
  const choose = (P, pl, c) => {
    const wide = pool ? pool(P, pl, c) : null
    if (wide && wide.length >= 2) {
      const ws = wide.map((a) => L.akps.get(a.id, a.name))
      const t = AW.thompson(ws, keys(P, c))
      const akp = wide[ws.indexOf(t.pick)]
      const best = AW.rank(ws)[0]
      return { lead: akp.name, akp: { id: akp.id, name: akp.name, family: akp.family, dim: akp.dim }, record: { cands: [], pool: wide.map((a) => a.id), pick: t.pick.id, playbook: pl.leadAkps[c.lead]?.id ?? null, explored: t.pick.id !== best.id } }
    }
    const leads = leadsOfLayer(pl, c.layer)
    if (leads.length < 2) return { lead: c.lead, record: { cands: [], pick: pl.leadAkps[c.lead]?.id ?? null, playbook: pl.leadAkps[c.lead]?.id ?? null } }
    const ws = leads.map((l) => L.akps.get(pl.leadAkps[l].id, pl.leadAkps[l].name))
    const t = AW.thompson(ws, keys(P, c))
    const best = AW.rank(ws)[0]
    return { lead: leads[ws.indexOf(t.pick)], record: { cands: t.draws, pool: leads.map((l) => pl.leadAkps[l].id), pick: t.pick.id, playbook: pl.leadAkps[c.lead]?.id ?? null, explored: t.pick.id !== best.id } }
  }
  const run1 = (P, plan, data) => E.run(P, plan, 'iter1', data, { RESP_MOOD: E.RESP_MOOD, RESP_PLAY: E.RESP_PLAY, resp, learn: (Pp, chapters) => L.learn({ id: Pp.id, chapters }, chapters.at(-1).n), choose })
  return { L, run1 }
}
export function runArmV1(E, AW, mode, off, opts) {
  E.setMode(mode)
  const { L, run1 } = labV1({ E, AW, ...opts })
  const ps = E.PERSONAS.map((P) => { const b = E.BAD_STATES[P.id]; const plan = E.PLANS[E.shapeKey(b)]; return { ...E.persona(P, true), ...run1(P, plan, E.dataOf(P, b)) } })
  E.setMode(off)
  return { ps, L }
}
