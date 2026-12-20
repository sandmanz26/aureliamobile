// Coverage (J444, the product owner): what a run actually covered, from the run file alone. Every count is read from the
// people the board shows (seed "iter1", as our rules are) or the run's seed rows; "not tested" = the run has no data for
// it (grey on the board). Denominators are stated beside each share, never implied.
import { COACH } from '../coach/index.mjs'
import { WORLD } from '../world/index.mjs'
import { chapters, played, leadOf } from '../read.mjs'

const r1 = (x) => Math.round(x * 10) / 10
const pct = (n, d) => (d ? r1((100 * n) / d) : null)

/**
 * The catalogue the denominators are read from: the admin's own AKP catalogue (src/admin/data/akps.ts `akps()`, 4,058
 * AKPs since the PathAtlas and Brand imports, U184), the one the engine reads; the 125 StateFlips from
 * docs/akp/akps.json. `admin` = { all: ids, wellness: ids of wellness strategies }.
 */
export function catalogueIndex(cat, { sourcesRegistry = null, admin } = {}) {
  const all = new Set(admin.all)
  const wellness = new Set(admin.wellness)
  return { all, wellness, total: all.size, wellnessTotal: wellness.size, stateflips: cat.stateflips.length, sourcesRegistry }
}

/** Seed rows of a run in its judged reality (new arm), or []. */
export const rowsOf = (d) => {
  const it = d.iteration
  if (!it?.seeds?.rows) return []
  const k = it.defaultReality ?? 'asIs'
  return [...it.seeds.rows, ...(it.confirmation?.rows ?? [])].map((r) => r[k]?.second ?? r[k]).filter(Boolean)
}

export function coverage(d, cfg, cat) {
  const ps = d.personas
  const W = WORLD
  const shapes = W.needs.shapes(ps), flips = W.needs.flips(ps)
  const goals = [...new Set(shapes.map(W.needs.goalOf))]
  // Practices: offered to the learner (its candidate pools) or set as a plan's lead, and those that ever led a played chapter.
  const offered = new Set()
  for (const { p, c } of chapters(ps)) {
    for (const id of c.choice?.pool ?? (c.choice?.cands ?? []).map((x) => x.id)) offered.add(id)
    for (const a of Object.values(p.plan?.leadAkps ?? {})) if (a?.id) offered.add(a.id)
    const lead = leadOf(c)
    if (lead) offered.add(lead)
  }
  const leading = new Set(played(ps).map(({ c }) => leadOf(c)).filter(Boolean))
  // Three tiers (J444, the lead's interim definition kept as the first): in the run (any wellness strategy its file names:
  // plans, kits, pools, chapters), used in a chapter (any role: lead, kit, graph), led a played chapter.
  const inRun = new Set((JSON.stringify(d).match(/"W[A-Z]-[A-Za-z0-9-]+"/g) ?? []).map((x) => x.slice(1, -1)).filter((id) => cat.wellness.has(id)))
  const used = new Set(chapters(ps).flatMap(({ c }) => c.akps.map((a) => a.id)).filter((id) => cat.wellness.has(id)))
  const inCat = (s) => [...s].filter((id) => cat.all.has(id)).length
  const inWell = (s) => [...s].filter((id) => cat.wellness.has(id)).length
  const rows = rowsOf(d)
  const seedLeading = rows.map((m) => m.distinct).filter((x) => typeof x === 'number')
  // Coach behaviours: on in this run's product, how often each acted on the board's seed, and per seed where counted.
  const coach = Object.values(COACH).map((m) => {
    const on = cfg.product.includes(m.id)
    const fired = on ? m.fired(ps) : 0
    const seeds = on && m.seedField && rows.length && rows.every((r) => typeof r[m.seedField] === 'number') ? { field: m.seedField, n: rows.length, fired: rows.filter((r) => r[m.seedField] > 0).length } : null
    return { id: m.id, title: m.title, label: m.firedLabel, on, fired, ...(seeds ? { seeds } : {}), changed: (cfg.changed ?? []).includes(m.id) }
  })
  const on = coach.filter((c) => c.on)
  const connected = W['data-sources'].connected(ps), srcUsed = W['data-sources'].used(ps)
  const sourcesTotal = W['data-sources'].simulatable.length
  // Life: events told or met, days missed, chapters offered in a night-shift week, over person-weeks of the journey.
  const lifeOn = cfg.world.includes('life-events')
  const events = lifeOn ? Object.values(d.iteration?.life ?? {}).reduce((t, xs) => t + xs.length, 0) : 0
  let missed = 0, shift = 0, days = 0, evWeeks = 0, weeks = 0
  for (const p of ps) {
    let last = 0
    for (const c of p.chapters) {
      missed += c.play.attempts.filter((x) => !x.ok).length
      if (/night-shift week/.test(c.play.rule ?? '')) shift++
      for (const x of c.play.attempts) last = Math.max(last, x.day)
    }
    days += last
    weeks += Math.ceil(last / 7)
    const wk = new Set()
    if (lifeOn) for (const e of d.iteration?.life?.[p.id] ?? []) for (let x = Math.max(1, e.from); x <= Math.min(last, e.to); x++) wk.add(Math.floor((x - 1) / 7))
    evWeeks += wk.size
  }
  const personWeeks = r1(days / 7)
  const it = d.iteration
  return {
    personas: { n: ps.length, of: W.personas.total, pct: pct(ps.length, W.personas.total), library: W.personas.library.size, pctLibrary: pct(ps.length, W.personas.library.size), libraryLabel: W.personas.library.label },
    needs: { shapes: shapes.length, goals: goals.length, goalsOf: W.needs.goals.length, pctGoals: pct(goals.length, W.needs.goals.length), missing: W.needs.goals.filter((g) => !goals.includes(g)), stateflipsMissing: cat.stateflips - flips.length, cells: W.needs.cells(ps).length, cellsOf: W.needs.goals.length * W.needs.severities.length, pctCells: pct(W.needs.cells(ps).length, W.needs.goals.length * W.needs.severities.length), stateflips: flips.length, stateflipsOf: cat.stateflips, pctStateflips: pct(flips.length, cat.stateflips) },
    akps: {
      inRun: inRun.size, pctInRun: pct(inRun.size, cat.wellnessTotal), notInRun: cat.wellnessTotal - inRun.size, used: used.size, pctUsed: pct(used.size, cat.wellnessTotal),
      offered: offered.size, leading: leading.size, ofWellness: cat.wellnessTotal, ofCatalogue: cat.total,
      offeredWellness: inWell(offered), leadingWellness: inWell(leading), offeredInCatalogue: inCat(offered), leadingInCatalogue: inCat(leading),
      pctOfferedWellness: pct(inWell(offered), cat.wellnessTotal), pctLeadingWellness: pct(inWell(leading), cat.wellnessTotal),
      pctOfferedCatalogue: pct(inCat(offered), cat.total), pctLeadingCatalogue: pct(inCat(leading), cat.total),
      ...(seedLeading.length ? { perSeedLeading: { min: Math.min(...seedLeading), max: Math.max(...seedLeading), seeds: seedLeading.length } } : {}),
    },
    coach: { on: on.length, of: coach.length, pct: pct(on.length, coach.length), firedOn: on.filter((c) => c.fired > 0).length, rows: coach },
    sources: { connected: connected.length, used: srcUsed.length, of: sourcesTotal, pctUsed: pct(srcUsed.length, sourcesTotal), registry: cat.sourcesRegistry, pctRegistry: pct(srcUsed.length, cat.sourcesRegistry), notYet: cat.sourcesRegistry - srcUsed.length, ids: srcUsed },
    life: { tested: lifeOn, events, missedDays: missed, nightShiftChapters: shift, personWeeks, weeks, weeksWithEvent: evWeeks, pctWeeksWithEvent: lifeOn ? pct(evWeeks, weeks) : null, missedPerWeek: personWeeks ? Math.round((missed / personWeeks) * 100) / 100 : null },
    // The business owner's 100 coach actions (the playbook): in the plan, and reached by at least one person on the board's seed.
    actions: { of: (d.coverage ?? []).length, reached: (d.coverage ?? []).filter((x) => (x.reached ?? []).length).length },
    seeds: { board: 'iter1', discovery: it?.seeds?.seeds?.length ?? it?.seeds?.rows?.length ?? 0, confirmation: it?.confirmation?.seeds?.length ?? 0, reality: it?.defaultReality ?? (it ? 'asIs' : null), world: cfg.world.filter((w) => WORLD[w].worldKind === 'reality'), sensitivity: it?.sensitivity ? `${it.sensitivity.assumption} at zero` : null },
  }
}
