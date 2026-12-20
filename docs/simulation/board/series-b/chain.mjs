// Simulation board (J431): what Iterations 5th and 6th share. Both compare two arms of Iteration 3rd's product on the
// frozen engine (learner L-v2 among the plan's own leads, as the J430 re-run's control), the arms differing only in the
// hooks they install (../hooks/). Measures are Iteration 4th's re-run measures plus what an iteration adds (`extra`), so
// the board reads every iteration the same way. Import AFTER ./hooks/register.mjs and the engine.
const r3 = (x) => Math.round(x * 1000) / 1000
export const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
/** Iteration 3rd's product and reality (its "our rules + life events"), unchanged. */
export const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }

export function makeChain({ E, A, PL, personMeasures }) {
  /** One arm: 10 people in list order with learner L-v2 among the plan's own leads; `h` = the hooks (null = none). */
  const arm = (h, reality) => {
    globalThis.__SIM_HOOKS__ = h
    try { return A.runArm2(E, PL, THIRD, OFF, { salt: '', reality, cands: A.ownCands }) } finally { globalThis.__SIM_HOOKS__ = null }
  }
  const pickStats = (ps) => {
    let n = 0, chosen = 0, random = 0, top = 0, rtop = 0, explored = 0, first = 0, size = 0
    const tried = new Map()
    for (const p of ps) for (const c of p.chapters) {
      const x = c.choice
      if (!x || !x.pick) continue
      const ids = x.pool ?? x.cands.map((k) => k.id)
      if (ids.length < 2) continue
      const rs = ids.map((id) => E.respOf(p, id))
      const r = E.respOf(p, x.pick)
      n++; size += ids.length
      chosen += r; random += rs.reduce((a, b) => a + b, 0) / rs.length
      if (r === Math.max(...rs)) top++
      rtop += 1 / rs.length
      if (x.explored) explored++
      if (!tried.has(x.pick)) first++
      tried.set(x.pick, (tried.get(x.pick) ?? 0) + 1)
    }
    const m = (v) => (n ? r3(v / n) : 0)
    return { choices: n, chosen: m(chosen), random: m(random), topShare: m(top), randomTopShare: m(rtop), explored: m(explored), firstTries: m(first), poolMean: m(size), tried: tried.size }
  }
  const switchStats = (ps) => {
    let n = 0, stayed = 0, pairs = 0, sw = 0
    for (const p of ps) {
      for (const c of p.chapters) if (c.choice?.pick && (c.choice.pool ?? c.choice.cands ?? []).length >= 2) { n++; if (c.choice.stayed) stayed++ }
      const pl = p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id)
      for (let i = 1; i < pl.length; i++) { pairs++; if (pl[i] !== pl[i - 1]) sw++ }
    }
    return { stayed: n ? r3(stayed / n) : 0, switchRate: pairs ? r3(sw / pairs) : 0 }
  }
  /** Iteration 4th's re-run measure, field for field (the control must reproduce its committed rows), then `extra`. */
  const measure = (ps, extra = null) => {
    const s = E.LM.runStats({ personas: ps, trace: [] })
    let checks = 0, better = 0, felt = 0, tAsk = 0, tOk = 0, fired = 0, seen = 0
    for (const p of ps) for (const c of p.chapters) {
      for (const x of c.data?.decisions ?? []) if (x.type === 'insight') { fired++; if (x.shown) seen++ }
      for (const e of c.log) {
        if (e.ui === 'typed' && e.reply && e.reply.kind !== 'n/a') { tAsk++; if (e.reply.kind !== 'none') tOk++ }
        if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged')) { const f = e.checkin.felt ?? e.checkin; checks++; if (f.after > f.before) better++; if (c.play.ok) felt += f.after - f.before }
      }
    }
    const distinct = new Set(ps.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id).filter(Boolean))).size
    const leadResp = (() => { const xs = ps.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => E.respOf(p, c.akps.find((k) => k.src === 'lead')?.id ?? ''))); return xs.length ? r3(xs.reduce((a, b) => a + b, 0) / xs.length) : 0 })()
    return {
      flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played,
      insightsFired: fired, insightsSeen: seen, typedAsked: tAsk, typedAnswered: tOk, checkins: checks, felt: checks ? r3(better / checks) : null,
      goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, perDollar: s.density.perDollar === null ? null : r3(s.density.perDollar), brier: s.brier, velocity: s.velocity.goal,
      distinct, leadResp, ...pickStats(ps), ...switchStats(ps), ...personMeasures(ps), ...(extra ? extra(ps) : {}),
    }
  }
  const people = (a, b) => a.map((p, i) => {
    const q = b[i]
    const one = (x) => ({ outcome: x.end.outcome, ch: x.end.ch, played: x.chapters.filter((c) => c.play.ok).length, seen: x.chapters.reduce((t, c) => t + (c.data?.decisions ?? []).filter((d) => d.type === 'insight' && d.shown).length, 0), fired: x.chapters.reduce((t, c) => t + (c.data?.decisions ?? []).filter((d) => d.type === 'insight').length, 0), distinct: new Set(x.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id)).size })
    return { id: p.id, name: p.name, first: one(p), second: one(q) }
  })
  // Paired = the same people, life events and first day: the first chapter's first attempt comes before either change
  // can act (a way back needs two missed days; a known event needs to have been told), so it must match person by person.
  const firstKey = (p) => JSON.stringify([p.chapters[0]?.n, p.chapters[0]?.play.attempts[0] ?? null, p.chapters[0]?.life ?? null, p.chapters[0]?.data?.used ?? null])
  const assertPaired = (a, b, where) => a.forEach((p, i) => { if (firstKey(p) !== firstKey(b[i])) throw new Error(`not paired: ${where} ${p.id}`) })
  /** Feature or UI needs over every seed: seen in k of N, mean reach and mean priority (0 where not seen), rank spread. */
  const across = (perSeed) => {
    const ids = [...new Set(perSeed.flatMap((xs) => xs.map((x) => x.id)))]
    return ids.map((id) => {
      const hit = perSeed.map((xs) => xs.find((x) => x.id === id) ?? null)
      const got = hit.filter(Boolean)
      const ranks = got.map((x) => x.rank).sort((a, b) => a - b)
      return { id, seen: got.length, reach: r3(hit.reduce((t, x) => t + (x?.reach ?? 0), 0) / perSeed.length), priority: r3(hit.reduce((t, x) => t + (x?.priority ?? 0), 0) / perSeed.length), rankMin: ranks[0] ?? null, rankMedian: ranks.length ? ranks[ranks.length >> 1] : null, rankMax: ranks.at(-1) ?? null }
    }).sort((a, b) => b.priority - a.priority || b.seen - a.seen || a.id.localeCompare(b.id))
  }
  const needsOf = (FN, UN, base, ps) => {
    const d = { ...base, personas: ps }
    return {
      feature: FN.featureNeeds(d).needs.map((x, i) => ({ id: x.id, rank: i + 1, reach: r3(x.reach), priority: x.priority })),
      ui: UN.uiNeeds(d).needs.map((x, i) => ({ id: x.id, rank: i + 1, reach: r3(x.reach), priority: x.priority })),
    }
  }
  const fmt = (t) => `better in ${t.better}, worse in ${t.worse}, median ${t.median > 0 ? '+' : ''}${t.median}, p ${t.p}`
  const tl = (t) => ({ better: t.better, worse: t.worse, median: t.median, p: t.p })
  return { arm, measure, people, assertPaired, across, needsOf, fmt, tl }
}
