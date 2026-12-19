import { committedRun, runStats } from './learning'
import { runLoop } from './predictionLoop'
import { decisionTally, typedRate } from './seriesB'
import { costSummary } from './sessionScore'
import { goalSummary } from '../../../brain/goalScore'
import type { SimData } from './simulation'

/**
 * Iteration values (U309, J415): the headline numbers an iteration reports on Results, as a registry. An iteration lists
 * the ids it reports in `ITERATIONS[].values` (simulation.ts); the board shows the union over every iteration, and an
 * iteration that does not report one shows "Not measured in this iteration". A new iteration that measures something
 * new adds one entry here (id, label, how to read it from its own data) and its id to its registry entry: nothing else
 * on the board changes. Pure; tested in iterationValues.test.ts.
 */

export type ValueIcon = 'flip' | 'score' | 'cost' | 'uplift' | 'insight' | 'other'

export interface IterationValue {
  id: string
  label: string
  icon: ValueIcon
  /** What it means, for the ⓘ. */
  tip: string
  /** 'up' if more is better. */
  better: 'up' | 'down'
  /** The value from the iteration's own data, already formatted, plus an optional small line under it. */
  read: (d: SimData) => { value: string; sub?: string } | null
  /** The update that added it. */
  since: string
}

const r2 = (x: number) => Math.round(x * 100) / 100

export const VALUES: IterationValue[] = [
  {
    id: 'stateflips', label: 'Reached the StateFlip', icon: 'flip', better: 'up', since: 'U292',
    tip: 'People of 10 who played every chapter of their plan.',
    read: (d) => ({ value: `${d.personas.filter((p) => p.end.outcome === 'flip').length} of ${d.personas.length}` }),
  },
  {
    id: 'goal-score', label: 'Goal score', icon: 'score', better: 'up', since: 'U307',
    tip: 'Sum of every moment’s ± points against the brain’s forecast. Above 0 = ahead of forecast.',
    read: (d) => { const g = goalSummary(runLoop(d).loop); return { value: `${g.score > 0 ? '+' : g.score < 0 ? '−' : ''}${Math.abs(g.score)}`, sub: `${g.up} up · ${g.down} down` } },
  },
  {
    id: 'mood-uplift', label: 'Mood uplift', icon: 'uplift', better: 'up', since: 'U310',
    tip: 'Mood points gained on answered check-ins (after − before), all people together.',
    read: (d) => { const s = runStats(committedRun(d)); return { value: `${s.uplift > 0 ? '+' : ''}${s.uplift}`, sub: `${s.played} chapters played` } },
  },
  {
    id: 'typed-answered', label: 'Typed questions answered', icon: 'other', better: 'up', since: 'U310',
    tip: 'Typed questions the person answered, of those asked (the playbook’s and the brain’s data asks).',
    read: (d) => { const t = typedRate(d); return t.all ? { value: `${t.ok} of ${t.all}`, sub: `${Math.round((t.ok / t.all) * 100)}%` } : null },
  },
  {
    id: 'cost-chapter', label: 'AI cost a chapter (builds only)', icon: 'cost', better: 'down', since: 'U307',
    tip: 'The cost model’s estimate per chapter built (chat turns not priced, so a floor).',
    read: (d) => { const c = costSummary(d); return { value: `$${c.perChapter.toFixed(2)}`, sub: `$${c.total.toFixed(2)} all` } },
  },
  {
    id: 'uplift-dollar', label: 'Uplift per $', icon: 'uplift', better: 'up', since: 'U308',
    tip: 'Mood points gained on answered check-ins for each dollar of AI compute.',
    read: (d) => { const s = runStats(committedRun(d)); return s.density.perDollar === null ? null : { value: `${r2(s.density.perDollar)}`, sub: `${s.uplift} pts ÷ $${s.usd.toFixed(2)}` } },
  },
  {
    id: 'prediction', label: 'Prediction error', icon: 'other', better: 'down', since: 'U310',
    tip: 'Brier score of the brain’s forecasts before each moment (0 = perfect, 0.25 = a coin flip). Lower is better.',
    read: (d) => { const r = runLoop(d).overall; return { value: r.loop.brier.toFixed(3), sub: `${Math.round(r.loop.hit * 100)}% right calls` } },
  },
  {
    id: 'insights-seen', label: 'Insights seen', icon: 'insight', better: 'up', since: 'U300',
    tip: 'Insights the brain made from data sources that reached a card the person saw. From Iteration 3rd an insight shows once and a repeat that has not changed is held on purpose, so held repeats are left out of the count and named under it (J422 audit: before, “10 of 41” read as 31 insights lost).',
    read: (d) => {
      const t = decisionTally(d).find((x) => x.type === 'insight')
      if (!t || !t.fired) return null
      let held = 0
      for (const p of d.personas) for (const c of p.chapters) for (const x of c.data?.decisions ?? []) if (x.type === 'insight' && x.held) held++
      return held ? { value: `${t.shown} of ${t.fired - held}`, sub: `${held} repeats held (shown once)` } : { value: `${t.shown} of ${t.fired}` }
    },
  },
  {
    id: 'felt-uplift', label: 'Felt uplift', icon: 'uplift', better: 'up', since: 'U311',
    tip: 'Mood points people felt on answered check-ins of chapters played (after − before). From Iteration 3rd the brain reads a face or a word as a band, so this can differ from Mood uplift; before that they are the same.',
    read: (d) => {
      let x = 0
      for (const p of d.personas) for (const c of p.chapters) { const e = c.log.find((y) => y.ui === 'rating' && y.checkin && !y.reply?.rule.startsWith('merged')); if (c.play.ok && e?.checkin) { const f = e.checkin.felt ?? e.checkin; x += f.after - f.before } }
      return { value: `${x > 0 ? '+' : ''}${x}`, sub: 'what people felt' }
    },
  },
  {
    id: 'distinct-akps', label: 'Different practices leading', icon: 'other', better: 'up', since: 'U312',
    tip: 'Different lead practices (AKPs) in the chapters played, all people together. Iteration 4th chooses from far more of the catalogue.',
    read: (d) => ({ value: `${new Set(d.personas.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id).filter(Boolean))).size}`, sub: 'of 4,058 in the catalogue' }),
  },
]

export const valueById = (id: string) => VALUES.find((v) => v.id === id)

/** The values to show: every value any listed iteration reports, in registry order. */
export const valuesOnBoard = (lists: string[][]): IterationValue[] => VALUES.filter((v) => lists.some((l) => l.includes(v.id)))
