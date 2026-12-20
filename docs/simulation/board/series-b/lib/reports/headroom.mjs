// Headroom to the ceiling (J444, the product owner): per metric, how far the run is from the best this SIMULATION allows
// in the reality its verdict used. Ceilings are computed, never typed:
//   mood, practice fit   an oracle arm (./../tasks/oracle.mjs): the same product and seeds, the coach always leading with the
//                        practice each person truly responds to best (A-resp's hidden response). Under our rules no rule
//                        reads the practice, so the ceiling IS where the run is (checked by running the oracle there too).
//   retention            not measurable yet: the engine's stop rule does not record whether a missed day came from the
//                        product or from life, so an arm "with no product-caused drop-off" cannot be built without an
//                        engine change.
//   cost per StateFlip   a floor: the run's own cost per chapter × the fewest chapters to a StateFlip the world allows
//                        (the smallest plan length to the StateFlip among the ten, plan.flipChapter).
// The simulation's ceiling, set by its own assumptions; not the product's real limit. When headroom is near 0, the next
// lesson needs the real pilot.
import { mean, r3 } from '../stats.mjs'

export const HEADROOM_NOTE = 'The simulation’s ceiling, set by its own assumptions; not the product’s real limit. When headroom is near 0, the next lesson needs the real pilot.'
const share = (now, ceil) => (ceil > 0 ? Math.round((1000 * now) / ceil) / 10 : null)

export function headroom(d, cfg, { oracle, owner }) {
  const it = d.iteration
  if (!it?.seeds?.rows) return { baseline: true, note: HEADROOM_NOTE, metrics: [] }
  const k = it.defaultReality ?? 'asIs'
  const rows = it.seeds.rows
  const now = (f) => r3(mean(rows.map((r) => r[k].second[f]).filter((x) => typeof x === 'number')))
  const metrics = []
  const o = oracle?.rows?.length ? oracle : null
  if (k === 'asIs') {
    const m = now('moodPerPerson')
    const same = o?.asIs ? o.asIs : null
    metrics.push({ id: 'mood', label: 'Mood per person', now: m, ceiling: m, reachedPct: 100, remainingPct: 0, how: 'Under our rules no rule reads which practice leads, so no coach choice can move mood: the ceiling is where the run is.', ...(same ? { check: same } : {}) })
    metrics.push({ id: 'fit', label: 'Practice fit', now: null, ceiling: null, notMeasured: 'Not read under our rules: the run’s verdict did not use A-resp.' })
  } else {
    const m = now('moodPerPerson'), f = now('leadResp')
    const oc = o ? r3(mean(o.rows.map((r) => r.assumed.moodPerPerson))) : null
    const of = o ? r3(mean(o.rows.map((r) => r.assumed.leadResp))) : null
    metrics.push({ id: 'mood', label: 'Mood per person', now: m, ceiling: oc, reachedPct: share(m, oc), remainingPct: oc === null ? null : r3(100 - share(m, oc)), how: `Oracle arm on the verdict’s own ${o?.rows.length ?? 0} discovery seeds under A-resp: the coach always leads with each person’s truly best practice.` })
    metrics.push({ id: 'fit', label: 'Practice fit', now: f, ceiling: of, reachedPct: share(f, of), remainingPct: of === null ? null : r3(100 - share(f, of)), how: 'The lead practice’s hidden response (A-resp), the run against the oracle on the same seeds.' })
  }
  metrics.push({ id: 'retention', label: 'Retention', now: now('played'), ceiling: null, notMeasured: 'Not measurable yet: the engine does not record whether a missed day came from the product or from life, so an arm with no product-caused drop-off cannot be built without an engine change.' })
  const minCh = Math.min(...d.personas.map((p) => p.plan?.flipChapter).filter((x) => typeof x === 'number'))
  if (owner?.now?.perFlip) {
    const floor = r3(owner.now.perChapter * minCh)
    metrics.push({ id: 'costFlip', label: 'Cost per StateFlip', now: r3(owner.now.perFlip), ceiling: floor, lowerIsBetter: true, reachedPct: share(floor, owner.now.perFlip), remainingPct: r3(100 - share(floor, owner.now.perFlip)), how: `A floor: the run’s cost per chapter ($${owner.now.perChapter}) × the fewest chapters to a StateFlip the world allows (${minCh}, the shortest plan among the ten).` })
  } else metrics.push({ id: 'costFlip', label: 'Cost per StateFlip', now: null, ceiling: null, notMeasured: 'No StateFlip cost for this run.' })
  return { reality: k, note: HEADROOM_NOTE, seeds: o ? { n: o.rows.length, which: 'the verdict’s discovery seeds' } : null, metrics }
}
