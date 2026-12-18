import { Anchor, CircleDashed, Coins, Cog, Equal, FlaskConical, LayoutGrid, Lightbulb, Plus, Ruler, Sparkles, SquarePen, TrendingUp, Trophy, type LucideIcon } from 'lucide-react'
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { valuesOnBoard, type ValueIcon } from '../data/simulation/iterationValues'
import { DEFAULT_ITERATION, ITERATIONS, MODULES, hasModule, iterationById, type ChangeIcon, type IterationEntry, type ModuleId, type SimData } from '../data/simulation/simulation'
import { InfoTip } from './SimulationInfoTip'

/**
 * Simulation Board (U309, J415): the board renders from the iteration registry (simulation.ts ITERATIONS). A section is
 * wrapped in <Mod id>; if the open iteration does not declare that module the section reads "Not measured in this
 * iteration" instead of breaking or showing another run's numbers.
 */

const IterationContext = createContext<IterationEntry>(DEFAULT_ITERATION)
const useIteration = () => useContext(IterationContext)

/** The open iteration, for every <Mod> and value below it. */
export function IterationScope({ it, children }: { it: IterationEntry; children: ReactNode }) {
  return <IterationContext.Provider value={it}>{children}</IterationContext.Provider>
}

export function NotMeasured({ label, className = '' }: { label: string; className?: string }) {
  const it = useIteration()
  return (
    <p className={`flex items-center gap-6 rounded-8 border border-dashed border-adm-line bg-adm-surface px-12 py-10 text-12 text-adm-muted ${className}`} data-sim-not-measured>
      <CircleDashed size={13} aria-hidden="true" /> <b className="font-semibold text-adm-ink-2">{label}</b> · not measured in {it.label}
    </p>
  )
}

/** Renders children only when the open iteration has this module. */
export function Mod({ id, children }: { id: ModuleId; children: ReactNode }) {
  const it = useIteration()
  return hasModule(it, id) ? <>{children}</> : <NotMeasured label={MODULES[id].label} />
}

const VALUE_ICON: Record<ValueIcon, LucideIcon> = { flip: Trophy, score: TrendingUp, cost: Coins, uplift: Sparkles, insight: Lightbulb, other: CircleDashed }

/** The headline values of every iteration in the registry; the open one fills in what it measured. */
export function IterationValues({ d }: { d: SimData }) {
  const it = useIteration()
  const vals = useMemo(() => valuesOnBoard(ITERATIONS.map((x) => x.values)), [])
  const read = useMemo(() => new Map(vals.filter((v) => it.values.includes(v.id)).map((v) => [v.id, v.read(d)])), [vals, it, d])
  return (
    <section aria-label="Iteration values" className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4" data-sim-values>
      {vals.map((v) => {
        const Icon = VALUE_ICON[v.icon]
        const r = read.get(v.id)
        return (
          <div key={v.id} className="rounded-8 border border-adm-line bg-adm-surface px-12 py-10" data-sim-value={v.id}>
            <p className="flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted"><Icon size={12} aria-hidden="true" /> {v.label}<InfoTip label={v.label}>{v.tip} Added in {v.since}.</InfoTip></p>
            {r ? (
              <>
                <p className="mt-4 text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{r.value}</p>
                {r.sub && <p className="mt-4 text-11 text-adm-muted">{r.sub}</p>}
              </>
            ) : (
              <p className="mt-6 flex items-center gap-4 text-12 text-adm-muted"><CircleDashed size={12} aria-hidden="true" /> not measured in this iteration</p>
            )}
          </div>
        )
      })}
    </section>
  )
}

/** A small mark on a metric the open iteration did not measure (Data used → Metrics in the AI brain). */
export function MetricMark({ id }: { id: string }) {
  const it = useIteration()
  if (it.metrics.includes(id)) return null
  return <span className="shrink-0 rounded-full border border-dashed border-adm-line px-6 text-10 text-adm-muted" title={`Not measured in ${it.label}`} data-sim-metric-not-measured>not measured</span>
}

const CHANGE_ICON: Record<ChangeIcon, LucideIcon> = { change: SquarePen, module: LayoutGrid, value: Sparkles, metric: Ruler, assumption: FlaskConical, engine: Cog, same: Equal }

/** Standing rule (J417 / U310): what this iteration changed, added and kept against the previous one; the first says Baseline. */
export function IterationChangesBlock() {
  const it = useIteration()
  const c = it.changes
  const head = 'flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted'
  if (c.baseline) {
    return (
      <section aria-label="Changes" className="flex items-center gap-8 rounded-8 border border-adm-line bg-adm-surface px-12 py-8 text-12 text-adm-ink-2" data-sim-changes="baseline">
        <Anchor size={13} aria-hidden="true" className="text-adm-muted" /><b className="font-semibold text-adm-ink">Baseline</b> {c.note}
      </section>
    )
  }
  const Line = ({ l }: { l: { icon: ChangeIcon; text: string; tip: string } }) => {
    const I = CHANGE_ICON[l.icon]
    return <li className="flex items-center gap-6 text-13 text-adm-ink" data-sim-change-line><I size={13} aria-hidden="true" className="shrink-0 text-adm-muted" />{l.text}<InfoTip label={l.text}>{l.tip}</InfoTip></li>
  }
  return (
    <section aria-label="Changes" className="grid gap-12 rounded-8 border border-adm-line bg-adm-surface px-12 py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)]" data-sim-changes>
      <div>
        <p className={head}><SquarePen size={12} aria-hidden="true" /> Changed vs {iterationById(c.against)?.label ?? c.against}</p>
        <ul className="mt-6 space-y-4">{c.changed.map((l) => <Line key={l.text} l={l} />)}</ul>
      </div>
      <div>
        <p className={head}><Plus size={12} aria-hidden="true" /> Added to the board</p>
        <ul className="mt-6 space-y-4">{c.added.map((l) => <Line key={l.text} l={l} />)}</ul>
      </div>
      <div>
        <p className={head}><Equal size={12} aria-hidden="true" /> Same</p>
        <p className="mt-6 flex flex-wrap gap-4">{c.same.map((x) => <span key={x} className="rounded-full bg-adm-hover px-8 py-1 text-11 text-adm-ink-2">{x}</span>)}</p>
      </div>
    </section>
  )
}
