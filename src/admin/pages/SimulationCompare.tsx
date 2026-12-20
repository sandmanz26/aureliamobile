import { CircleCheck, CircleDot, CircleX, Coins, Crosshair, DollarSign, FlaskConical, GitCompareArrows, Heart, Keyboard, Lightbulb, Play, ShieldAlert, TrendingUp, Trophy, UserX, Zap, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { overallIdeas } from '../data/simulation/sessionScore'
import { runLoop } from '../data/simulation/predictionLoop'
import { attribution, changedPeople, ordinal, outcomeText, realityLabel, seedDiff, type CompareIcon, type CompareRow, type IterationRun, type Reality } from '../data/simulation/iterationCompare'
import { expectedVsActual, type Verdict } from '../data/simulation/nextIteration'
import { OUTCOMES, iterationById, type SimData } from '../data/simulation/simulation'
import { Big } from './SimulationScore'
import { SIM_H3, SIM_H4, SIM_LABEL, SIM_TILE } from './simulationUi'
import { InfoTip } from './SimulationInfoTip'
import { COST_SCOPE } from '../data/simulation/verdict'

/**
 * Simulation Board (U310, J416): an iteration against the one before it. Reads the comparison its generator wrote
 * (SimData.iteration): the baseline as control, the new iteration, as our rules are and under the labelled assumption,
 * seed iter1 and 20 seeds. Computes nothing that changes it.
 */

const HEAD = SIM_LABEL
const CARD = SIM_TILE
const ICON: Record<CompareIcon, LucideIcon> = { flip: Trophy, care: ShieldAlert, drop: UserX, play: Play, insight: Lightbulb, typed: Keyboard, felt: Heart, score: TrendingUp, uplift: Zap, cost: Coins, dollar: DollarSign, brier: Crosshair }
const tone = (good: boolean | null) => (good === null ? 'text-adm-ink-2' : good ? 'text-adm-good-ink' : 'text-adm-critical-ink')
const labelOf = (id: string) => iterationById(id)?.label ?? id
const pText = (p: number) => (p < 0.001 ? '< 0.001' : `${p}`)
/** A tile's big number: the difference, or “same”. */
const diffText = (r: { row: CompareRow; diff: number | null }) => (r.diff === null ? '–' : r.diff === 0 ? 'same' : r.row.delta(r.diff))

/** The reality switch: as our rules are, or with the labelled assumption. */
function RealitySwitch({ value, onChange, it }: { value: Reality; onChange: (r: Reality) => void; it: IterationRun }) {
  return (
    <div role="radiogroup" aria-label="Reality" className="inline-flex rounded-8 border border-adm-line bg-adm-surface p-2 text-12">
      {(['asIs', 'assumed'] as Reality[]).map((r) => (
        <button key={r} type="button" role="radio" aria-checked={value === r} onClick={() => onChange(r)} data-sim-reality={r}
          className={`inline-flex items-center gap-4 rounded-4 px-10 py-4 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${value === r ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
          {r === 'assumed' && <FlaskConical size={12} aria-hidden="true" />}{realityLabel(it, r)}
        </button>
      ))}
      <InfoTip label={`Assumption ${it.assumption.id}`}>{it.assumption.note} Set {it.assumption.set}.{it.assumptions?.length ? ` Both realities also live under: ${it.assumptions.map((a) => `${a.id} (${a.note})`).join(' ')}` : ' As our rules are, no persona rule reads a card, so nothing but the cards can differ.'}</InfoTip>
    </div>
  )
}

/** One dot per seed of (new − control), the 10–90% band and a zero line, on a small axis. */
function SeedStrip({ it, reality, row }: { it: IterationRun; reality: Reality; row: CompareRow }) {
  const s = seedDiff(it, reality, row)
  const lo = Math.min(0, ...s.values), hi = Math.max(0, ...s.values)
  const pad = (hi - lo) * 0.08 || 1
  const W = 180, H = 18
  const x = (v: number) => 4 + ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (W - 8)
  return (
    <span className="flex items-center gap-8">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-18 w-[180px] shrink-0" role="img" aria-label={`${row.label}, ${s.values.length} seeds: median ${row.delta(s.median)}, better in ${s.better}, worse in ${s.worse}`}>
        <line x1={x(0)} x2={x(0)} y1={0} y2={H} className="stroke-adm-axis" strokeDasharray="2 2" />
        <rect x={x(s.lo)} y={H / 2 - 4} width={Math.max(2, x(s.hi) - x(s.lo))} height={8} rx={4} className="fill-adm-s1/20" />
        {s.values.map((v, k) => <circle key={k} cx={x(v)} cy={H / 2} r={2.2} className={v === 0 || row.neutral ? 'fill-adm-axis' : (row.up ? v > 0 : v < 0) ? 'fill-adm-good' : 'fill-adm-critical'} opacity={0.8}><title>{`${it.seeds.rows[k]?.seed ?? ''}: ${row.delta(v)}`}</title></circle>)}
        <line x1={x(s.median)} x2={x(s.median)} y1={2} y2={H - 2} className="stroke-adm-ink" strokeWidth={2} />
      </svg>
      <span className="whitespace-nowrap text-11 tabular-nums">
        {s.better === 0 && s.worse === 0
          ? <span className="text-adm-muted">same in {s.same} of {s.values.length}</span>
          : <span className={s.p <= 0.05 && !row.neutral ? tone(s.better > s.worse) : 'text-adm-ink-2'}><b>{s.better}</b> better · <b>{s.worse}</b> worse · {s.same} same<span className="block text-adm-muted">median {row.delta(s.median)} · p {pText(s.p)}</span></span>}
      </span>
    </span>
  )
}

/** Results → the new iteration against its baseline: big numbers, the attribution table, 20 seeds and who moved. */
export function VsBaseline({ d }: { d: SimData }) {
  const it = d.iteration
  const [reality, setReality] = useState<Reality>(it?.defaultReality ?? 'asIs')
  const rows = useMemo(() => (it ? attribution(it, reality).filter((r) => r.first !== null || r.second !== null) : []), [it, reality])
  if (!it) return null
  const base = labelOf(it.baseline)
  const a = it[reality]
  const moved = changedPeople(it, reality)
  const cell = (id: string) => rows.find((r) => r.row.id === id)!
  return (
    <section aria-label="Against the previous iteration" className="flex min-w-0 flex-col gap-16" data-sim-compare>
      <div className="flex flex-wrap items-center gap-8">
        <h3 className={SIM_H3}><GitCompareArrows size={12} aria-hidden="true" /> Iteration {ordinal(it.n)} vs {base.replace('Iteration ', '')} · {it.n === 3 ? 'five changes' : it.pool?.shortlist ? 'one change + one fix' : 'one change'}<InfoTip label="The one change">{it.change} Attribution = this iteration − control, where the control is {base} under the same reality: the same people, seeds, plans and rules, so only the change differs. {a.note}</InfoTip></h3>
        <span className="ml-auto"><RealitySwitch value={reality} onChange={setReality} it={it} /></span>
      </div>
      <div className="grid gap-12 sm:grid-cols-2 xl:grid-cols-5">
        <Big icon={Lightbulb} label="Insights seen" value={`${a.first.insightsSeen} → ${a.second.insightsSeen}`} cls="text-adm-good-ink" sub={`of ${a.first.insightsFired === a.second.insightsFired ? a.second.insightsFired : `${a.first.insightsFired} → ${a.second.insightsFired}`} made · ${base.replace('Iteration ', '')} → now`} tip="Insights the brain made from data sources that reached a card the person saw: the change itself. Under the assumption fewer are made when journeys end sooner." />
        <Big icon={Trophy} label="Outcomes" value={`${outcomeText(a.first)} → ${outcomeText(a.second)}`} cls={moved.length ? 'text-adm-critical-ink' : 'text-adm-ink'} sub={moved.length ? `${moved.length} ${moved.length === 1 ? 'person' : 'people'} moved` : 'goal / safety / stopped · nobody moved'} tip="Reached the StateFlip / paused for safety / stopped, control → this iteration." />
        <Big icon={TrendingUp} label="Goal score" value={diffText(cell('goal'))} cls={tone(cell('goal').good)} sub={`${cell('goal').row.show(cell('goal').first ?? 0)} → ${cell('goal').row.show(cell('goal').second ?? 0)}`} />
        <Big icon={Zap} label="Mood uplift" value={diffText(cell('uplift'))} cls={tone(cell('uplift').good)} sub={`${cell('uplift').first} → ${cell('uplift').second} pts`} />
        <Big icon={Coins} label="AI cost" value={diffText(cell('usd'))} cls={tone(cell('usd').good)} est sub={`${cell('usd').row.show(cell('usd').first ?? 0)} → ${cell('usd').row.show(cell('usd').second ?? 0)} · ${COST_SCOPE}`} />
      </div>
      {reality === 'assumed' && (
        <p className="flex items-center gap-6 rounded-8 bg-adm-warning/15 px-12 py-6 text-12 text-adm-ink" data-sim-assumption-banner>
          <FlaskConical size={13} aria-hidden="true" /> {it.assumption.id === 'A-card' ? <>Our assumption, not a result: +{it.assumption.CARD_NEW} play chance after a new insight, {it.assumption.CARD_REPEAT} after a repeat. Hidden from the brain, set before looking, not tuned.</> : <>Our assumption, not a result ({it.assumption.id}): {it.assumption.note}</>}
        </p>
      )}
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-13" aria-label={`${base} and this iteration, ${realityLabel(it, reality)}`}>
          <thead>
            <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
              <th className="py-4 font-semibold">Measure</th>
              <th className="font-semibold">{base} · control</th>
              <th className="font-semibold">This iteration</th>
              <th className="font-semibold">Attribution<InfoTip label="Attribution">This iteration − control, seed iter1. Green = better in the measure’s own direction, red = worse.</InfoTip></th>
              <th className="font-semibold">{it.seeds.rows.length} seeds · this − control<InfoTip label="Seeds">{it.seeds.note} Dots = one seed each (green better, red worse, grey same); band = middle 80%; black tick = median; dashed line = no difference. p = two-sided sign test.</InfoTip></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const I = ICON[r.row.icon]
              return (
                <tr key={r.row.id} className="border-t border-adm-line" data-sim-vs-row={r.row.id}>
                  <td className="py-5 pr-8"><span className="inline-flex items-center gap-6 text-adm-ink"><I size={13} className="text-adm-muted" aria-hidden="true" />{r.row.label}<InfoTip label={r.row.label}>{r.row.tip}</InfoTip></span></td>
                  <td className="tabular-nums text-adm-ink-2">{r.first === null ? '–' : r.row.show(r.first)}</td>
                  <td className="tabular-nums font-semibold text-adm-ink">{r.second === null ? '–' : r.row.show(r.second)}</td>
                  <td className={`tabular-nums font-semibold ${tone(r.good)}`}>{r.diff === null ? '–' : r.diff === 0 ? 'same' : r.row.delta(r.diff)}</td>
                  <td className="py-4"><SeedStrip it={it} reality={reality} row={r.row} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="grid gap-16 lg:grid-cols-2">
        <div className={CARD} data-sim-moved>
          <h4 className={SIM_H4}><UserX size={13} aria-hidden="true" /> Who moved · seed iter1<InfoTip label="Who moved">People whose journey ended differently in this iteration than in the control, in the reality chosen above.</InfoTip></h4>
          {moved.length === 0
            ? <p className="mt-6 text-13 text-adm-ink-2">Nobody: every journey ends where it did in {base}.</p>
            : <ul className="mt-6 space-y-4">{moved.map((p) => (
              <li key={p.id} className="flex items-center gap-8 text-13 text-adm-ink"><b className="w-60 font-semibold">{p.name}</b><span className="text-adm-muted">{OUTCOMES[p.first.outcome].label} ch {p.first.ch}</span><span className="text-adm-muted">→</span><span className="font-semibold">{OUTCOMES[p.second.outcome].label} ch {p.second.ch}</span><span className="ml-auto text-11 text-adm-muted">saw {p.second.seen} of {p.second.fired} insights</span></li>
            ))}</ul>}
        </div>
        <div className={CARD} data-sim-variant-same>
          <h4 className={SIM_H4}><CircleDot size={13} aria-hidden="true" /> Learning variant<InfoTip label="Learning variant">{it.variant.note}</InfoTip></h4>
          <p className="mt-6 text-13 text-adm-ink-2">{it.variant.same ? `Re-run under this iteration: identical to ${base}’s. It reads no card.` : 'Differs from the baseline’s: see the Learning tab.'}</p>
        </div>
      </div>
    </section>
  )
}

const VERDICT: Record<Verdict, { icon: LucideIcon; cls: string; label: string }> = {
  met: { icon: CircleCheck, cls: 'text-adm-good-ink', label: 'As expected' },
  partly: { icon: CircleDot, cls: 'text-adm-serious-ink', label: 'Partly' },
  missed: { icon: CircleX, cls: 'text-adm-critical-ink', label: 'Missed' },
}

/** Results → the baseline's expectations for this iteration (written before it ran) against what happened. */
export function ExpectedActual({ d }: { d: SimData }) {
  const it = d.iteration
  const checks = useMemo(() => (it ? expectedVsActual(it) : []), [it])
  if (!it) return null
  return (
    <section aria-label="Expected vs actual" className="flex min-w-0 flex-col gap-16" data-sim-expected-actual>
      <h3 className={SIM_H3}><CircleCheck size={12} aria-hidden="true" /> Expected vs actual<InfoTip label="Expected vs actual">{it.preregistered ? `What the pre-registration expected (${it.preregistered.split('/').pop()}), written before this run, against what happened as our rules are.` : `What ${labelOf(it.baseline)}’s Next iteration tab expected, written before this run, against what happened as our rules are.`} The expectations are not rewritten after the run. The small line is {it.preregistered ? 'named on each row' : 'the same measure under assumption A-card'}.</InfoTip></h3>
      <ul className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        {checks.map((c) => {
          const V = VERDICT[c.verdict]
          return (
            <li key={c.id} className={`${CARD} min-w-0`} data-sim-check={c.verdict}>
              <p className={HEAD}><V.icon size={12} aria-hidden="true" className={V.cls} /> {c.metric}<InfoTip label={c.metric}>{c.why}</InfoTip><span className={`ml-auto normal-case tracking-normal ${V.cls}`}>{V.label}</span></p>
              <p className="mt-6 flex items-baseline gap-6 tabular-nums">
                <span className="text-12 text-adm-muted">expected</span><span className="text-[16px] font-semibold text-adm-ink-2">{c.expected}</span>
              </p>
              <p className="mt-2 text-[22px] font-semibold leading-tight tabular-nums text-adm-ink">{c.actual}</p>
              <p className="mt-4 flex items-center gap-4 text-11 text-adm-muted"><FlaskConical size={11} aria-hidden="true" /> {c.altLabel ?? 'A-card'}: {c.assumed}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Next iteration → the AI's own ideas now against the baseline's: gone, still there, new. Loads the baseline lazily. */
export function IdeasVsBaseline({ d }: { d: SimData }) {
  const it = d.iteration
  const [base, setBase] = useState<SimData | null>(null)
  useEffect(() => {
    let live = true
    const entry = it ? iterationById(it.baseline) : undefined
    entry?.load().then((x) => { if (live) setBase(x) }, () => {})
    return () => { live = false }
  }, [it])
  const diff = useMemo(() => {
    if (!base) return null
    const now = overallIdeas(d, runLoop(d)), before = overallIdeas(base, runLoop(base))
    const has = (xs: typeof now, r: string) => xs.some((x) => x.rule === r)
    return { gone: before.filter((x) => !has(now, x.rule)), kept: now.filter((x) => has(before, x.rule)), fresh: now.filter((x) => !has(before, x.rule)) }
  }, [d, base])
  if (!it) return null
  const chip = (cls: string) => `inline-flex items-center gap-4 rounded-full px-8 py-2 text-12 ${cls}`
  return (
    <section aria-label="The AI’s ideas against the previous iteration" className={CARD} data-sim-ideas-diff>
      <h3 className={SIM_H3}><Lightbulb size={15} aria-hidden="true" /> The AI’s ideas · now vs {labelOf(it.baseline)}<InfoTip label="Ideas against the previous iteration">The same fixed rules (src/brain/ideas.ts) run on both iterations’ data. An idea is gone when its gap closed; new when a gap opened.</InfoTip></h3>
      {!diff ? <p className="mt-10 text-12 text-adm-muted">Loading {labelOf(it.baseline)}…</p> : (
        <div className="mt-12 flex flex-wrap gap-8">
          {diff.gone.map((x) => <span key={`g-${x.rule}`} className={chip('bg-adm-good/15 text-adm-good-ink line-through decoration-adm-good-ink/40')} data-sim-idea-gone={x.rule}><CircleCheck size={12} aria-hidden="true" />{x.gap}</span>)}
          {diff.kept.map((x) => <span key={`k-${x.rule}`} className={chip('bg-adm-hover text-adm-ink-2')} data-sim-idea-kept={x.rule}>{x.gap}</span>)}
          {diff.fresh.map((x) => <span key={`n-${x.rule}`} className={chip('bg-adm-critical/12 text-adm-critical-ink')} data-sim-idea-new={x.rule}>new · {x.gap}</span>)}
          {!diff.gone.length && !diff.fresh.length && <span className="text-12 text-adm-muted">Same ideas as before.</span>}
        </div>
      )}
    </section>
  )
}
