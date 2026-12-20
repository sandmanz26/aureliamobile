import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  BookOpen,
  CircleAlert,
  CircleCheck,
  Coins,
  Dices,
  FlaskConical,
  Gauge,
  ListChecks,
  Minus,
  Network,
  Scale,
  Shuffle,
  Sigma,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { HowWeKnow, HowWeKnowV3 } from './SimulationVerdict'
import { MechanismPower } from './SimulationChain'
import { NEG_WEIGHT, POINTS_PER_OBS, POS_WEIGHT, PRIOR_A, PRIOR_B } from '../../brain/akpWeights'
import { MOOD_PRIOR, MOOD_PRIOR_WEIGHT, PRIOR_WEIGHT, PRIORS } from '../../brain/analysis'
import { MOOD_CAP, SCORE_WEIGHTS } from '../../brain/goalScore'
import { metric } from '../../brain/metrics'
import { PROVENANCE_TEXT } from '../data/healingMap'
import {
  NO_BLOCK,
  causalNetwork,
  committedRun,
  meanLeadResponse,
  pickStats,
  rankRows,
  runStats,
  toWeights,
  type NetNode,
  type RankRow,
  type RunLike,
  type RunStats,
  type VariantFile,
} from '../data/simulation/learning'
import { RESP_MOOD, RESP_PLAY, RESP_SHARED, SUPPORT_SHARE } from '../data/simulation/learningLoop'
import { BASIS_CAP, CONFIDENCE_WEIGHT, PRIORITY_FORMULA, PRIORITY_TIP } from '../data/simulation/featureNeeds'
import { VALIDITY } from '../data/simulation/validity'
import { MODEL_PER_CHAPTER, signed, usd } from '../data/simulation/sessionScore'
import type { SimData } from '../data/simulation/simulation'
import { Big } from './SimulationScore'
import { SIM_CARD, SIM_H3, SIM_H4, SIM_TAB, SIM_TILE } from './simulationUi'
import { SimSection } from './SimulationSection'
import { InfoTip } from './SimulationInfoTip'
import { CreditChange, MultiSeed } from './SimulationSeeds'
import { Mod, NotMeasured } from './SimulationRegistry'
import { beatsRandom, paired } from '../data/simulation/learning'

/**
 * Simulation Board (U308, J414): velocity and density (Results), the Learning tab (variant vs control, the ranking of
 * AKPs and agents, how the weights moved, the causal network) and the Loop & math tab (the documentation).
 */

const CARD = SIM_TILE
const tone = (x: number) => (x > 0 ? 'text-adm-good-ink' : x < 0 ? 'text-adm-critical-ink' : 'text-adm-muted')
const fmt = (x: number | null, d = 2) => (x === null ? '–' : (Math.round(x * 10 ** d) / 10 ** d).toString())
const OUTCOME = { flip: 'StateFlip', care: 'safety pause', drop: 'stopped' } as const
/** Signed with two decimals and a real minus; 0.00 when it rounds to nothing. */
const sgn2 = (x: number) => { const v = Math.round(x * 100) / 100; return v === 0 ? '0.00' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}` }

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-8 border border-adm-line bg-adm-surface p-2">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`h-26 rounded-4 px-10 text-12 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${value === o.id ? 'bg-adm-ink text-adm-on-solid' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------ small charts */

/** Bars per step (weight movement), last third shaded, so "settling" reads at a glance. */
function MoveBars({ moves, label }: { moves: number[]; label: string }) {
  const W = 320, H = 64
  const max = Math.max(0.0001, ...moves)
  const bw = W / Math.max(1, moves.length)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label}>
      {moves.map((m, i) => (
        <rect key={i} x={i * bw} y={H - (m / max) * (H - 4)} width={Math.max(1, bw - 1)} height={(m / max) * (H - 4)} className={i >= moves.length * (2 / 3) ? 'fill-adm-s1' : 'fill-adm-axis'} />
      ))}
    </svg>
  )
}

/** A line of the forecast error per 5-chapter band. */
function BrierLine({ bands, label }: { bands: RunStats['bands']; label: string }) {
  const W = 320, H = 64
  const xs = bands.filter((b) => b.n >= 5)
  if (xs.length < 2) return <p className="text-12 text-adm-muted">Too few chapters for a line.</p>
  const lo = Math.min(...xs.map((b) => b.brier)) - 0.01, hi = Math.max(...xs.map((b) => b.brier)) + 0.01
  const x = (i: number) => 6 + (i / (xs.length - 1)) * (W - 12)
  const y = (v: number) => 4 + ((hi - v) / (hi - lo)) * (H - 8)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label}>
      <path d={xs.map((b, i) => `${i ? 'L' : 'M'}${x(i)},${y(b.brier)}`).join(' ')} fill="none" className="stroke-adm-s1" strokeWidth={1.75} />
      {xs.map((b, i) => <circle key={b.from} cx={x(i)} cy={y(b.brier)} r={2.5} className="fill-adm-s1"><title>{`Chapters ${b.from}–${b.from + 4}: Brier ${b.brier} (${b.n} forecasts)`}</title></circle>)}
    </svg>
  )
}

/** A centred bar around 0 for a signed value. */
function Diverge({ v, max }: { v: number; max: number }) {
  const w = Math.min(50, (Math.abs(v) / Math.max(max, 0.0001)) * 50)
  return (
    <span className="relative block h-8 rounded-full bg-adm-hover">
      <span className="absolute left-1/2 top-0 h-8 w-px bg-adm-axis" />
      <span className={`absolute top-0 h-8 rounded-full ${v >= 0 ? 'bg-adm-good' : 'bg-adm-critical'}`} style={v >= 0 ? { left: '50%', width: `${w}%` } : { right: '50%', width: `${w}%` }} />
    </span>
  )
}

/* ------------------------------------------------------------ Results: velocity and density */

const VEL_TIP = 'Causal intelligence, measured two ways. Velocity = how fast things converge per chapter (goal score, forecast accuracy, learned weights). Density = how much uplift each interaction and each dollar of AI compute buys toward the goal. Uplift = mood points gained on answered check-ins (after − before). Definitions live in the AI brain’s metric registry.'

export function VelocityDensityTiles({ s, compact }: { s: RunStats; compact?: boolean }) {
  return (
    <div className={`grid gap-8 sm:grid-cols-2 ${compact ? 'xl:grid-cols-5' : 'xl:grid-cols-5'}`}>
      <Big icon={TrendingUp} label="Goal velocity" value={signed(s.velocity.goal)} cls={tone(s.velocity.goal)} sub="goal points per chapter" tip={metric('velocity-goal')!.formula} />
      <Big icon={Target} label="Accuracy velocity" value={signed(s.velocity.accuracy)} cls={tone(s.velocity.accuracy)} sub="Brier removed per 10 chapters" tip={metric('velocity-accuracy')!.formula} />
      <Big icon={Scale} label="Weights settling" value={`${fmt(s.velocity.weights.early, 3)} → ${fmt(s.velocity.weights.late, 3)}`} cls={s.velocity.weights.late < s.velocity.weights.early ? 'text-adm-good-ink' : 'text-adm-critical-ink'} sub={`move per chapter · top 3 fixed from step ${s.velocity.settled} of ${s.velocity.steps}`} tip={metric('velocity-weights')!.formula} />
      <Big icon={Zap} label="Uplift per interaction" value={fmt(s.density.perInteraction, 3)} sub={`${s.uplift} mood pts ÷ ${s.interactions} moments`} tip={metric('density-interaction')!.formula} />
      <Big icon={Coins} label="Uplift per $" value={fmt(s.density.perDollar)} sub={`${s.uplift} mood pts ÷ ${usd(s.usd)}`} est tip={`${metric('density-dollar')!.formula} Cost is the cost model’s estimate (${usd(MODEL_PER_CHAPTER)} a 10-minute chapter); chat turns are not priced.`} />
    </div>
  )
}

export function VelocityDensity({ d }: { d: SimData }) {
  const s = useMemo(() => runStats(committedRun(d)), [d])
  const maxV = Math.max(...s.people.map((p) => Math.abs(p.velocity)))
  const maxD = Math.max(...s.people.map((p) => Math.abs(p.perDollar ?? 0)))
  return (
    <section aria-label="Velocity and density" className="flex min-w-0 flex-col gap-16" data-sim-velocity>
      <h3 className={SIM_H3}><Gauge size={12} aria-hidden="true" /> Velocity &amp; density<InfoTip label="Velocity and density">{VEL_TIP}</InfoTip></h3>
      <VelocityDensityTiles s={s} />
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="flex min-w-0 flex-col gap-16">
        <div className={CARD}>
          <h4 className={SIM_H4}><Scale size={13} aria-hidden="true" /> Weight movement per chapter learned<InfoTip label="Weight movement">Each bar = how much the AKP weights moved when one chapter was scored, in the order chapters happened. Blue = the last third. Shorter bars later = the weights settle.</InfoTip></h4>
          <div className="mt-8"><MoveBars moves={s.moves} label={`Weight movement over ${s.moves.length} chapters`} /></div>
        </div>
        <div className={CARD}>
          <h4 className={SIM_H4}><Target size={13} aria-hidden="true" /> Forecast error by chapter<InfoTip label="Forecast error by chapter">Brier score of the brain’s forecasts per 5-chapter band (bands with 5 forecasts or more). Down = the brain forecasts better as it learns.</InfoTip></h4>
          <div className="mt-8"><BrierLine bands={s.bands} label="Forecast error per 5-chapter band" /></div>
        </div>
        </div>
        <div className={CARD}>
          <h4 className={SIM_H4}><Gauge size={13} aria-hidden="true" /> Per person</h4>
          <table className="mt-6 w-full text-12" aria-label="Velocity and density per person">
            <thead><tr className="text-left text-11 text-adm-muted"><th className="py-2 font-medium">Person</th><th className="font-medium">Goal velocity</th><th className="font-medium">Uplift per $</th></tr></thead>
            <tbody>
              {s.people.map((p) => (
                <tr key={p.id} className="border-t border-adm-line" data-sim-velocity-person>
                  <td className="py-3 pr-6"><b className="text-adm-ink">{p.name}</b> <span className="text-adm-muted">· {OUTCOME[p.outcome]}</span></td>
                  <td className="pr-6"><span className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-6"><span className={`tabular-nums ${tone(p.velocity)}`}>{signed(p.velocity)}</span><Diverge v={p.velocity} max={maxV} /></span></td>
                  <td><span className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-6"><span className={`tabular-nums ${tone(p.perDollar ?? 0)}`}>{fmt(p.perDollar, 1)}</span><Diverge v={p.perDollar ?? 0} max={maxD} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ the Learning tab */

type RunId = 'run' | 'control' | 'variant'
const RUN_LABEL: Record<RunId, string> = { run: 'As run', control: 'Control', variant: 'Variant' }
const RUN_TIP: Record<RunId, string> = {
  run: 'The open iteration as committed: no reaction depends on which AKP leads a chapter. Weights are learned over it but read by nothing.',
  control: 'The playbook’s own lead AKPs (plan + check-in swaps), with the assumed response per person and AKP switched on. Weights are learned, read by nothing.',
  variant: 'Same people, seed and assumed response; at every chapter the lead AKP is chosen by Thompson sampling from the learned weights.',
}

export function LearningTab({ d, load }: { d: SimData; load?: () => Promise<VariantFile> }) {
  const [v, setV] = useState<VariantFile | null>(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    let live = true
    load?.().then((x) => { if (live) setV(x) }, () => { if (live) setErr(true) })
    return () => { live = false }
  }, [load])
  if (!load) return <NotMeasured className="mt-16" label="Learned-weights variant" />
  if (err) return <p className="mt-16 text-13 text-adm-critical-ink">The variant could not be loaded.</p>
  if (!v) return <p className="mt-16 text-13 text-adm-muted">Loading the learned-weights variant…</p>
  return <Learning d={d} v={v} note={d.iteration ? <p className="rounded-8 bg-adm-hover px-14 py-12 text-13 leading-[1.5] text-adm-ink-2" data-sim-variant-note>{d.iteration.variant.note}</p> : null} />
}

function Learning({ d, v, note }: { d: SimData; v: VariantFile; note?: ReactNode }) {
  const committed = useMemo(() => committedRun(d), [d])
  const runs: Record<RunId, RunLike> = useMemo(() => ({ run: committed, control: v.control, variant: v.variant }), [committed, v])
  const stats = useMemo(() => ({ run: runStats(runs.run), control: runStats(runs.control), variant: runStats(runs.variant) }), [runs])
  const picks = useMemo(() => pickStats(v.variant, v.assumption.table), [v])
  const leadR = useMemo(() => ({ control: meanLeadResponse(v.control, v.assumption.table), variant: meanLeadResponse(v.variant, v.assumption.table) }), [v])
  const weights = useMemo(() => ({
    run: { akps: committed.learnt.akps.all(), agents: committed.learnt.agents.all() },
    control: { akps: toWeights(v.control.weights.akps, 'akp'), agents: toWeights(v.control.weights.agents, 'agent') },
    variant: { akps: toWeights(v.variant.weights.akps, 'akp'), agents: toWeights(v.variant.weights.agents, 'agent') },
  }), [committed, v])
  const [rk, setRk] = useState<RunId>('variant')
  const [nk, setNk] = useState<RunId>('variant')
  const [who, setWho] = useState('all')
  const flipsDiff = stats.variant.outcomes.flip - stats.control.outcomes.flip
  const better = picks.topShare > picks.randomTopShare + 0.05
  const seeds = v.seeds?.rows ?? []
  const many = seeds.length ? { top: beatsRandom(seeds, 'variant'), up: paired(seeds, 'variant', 'control', (m) => m.uplift), fl: paired(seeds, 'variant', 'control', (m) => m.flip), eq: paired(seeds, 'variant', 'variantEqual', (m) => m.chosen) } : null
  return (
    <div className={SIM_TAB} data-sim-learning>
      <SimSection id="variant" icon={FlaskConical} title="The learning test" sub="A separate run where the AI picks each chapter’s practice by what it has learnt.">
      {note}
      <section aria-label="What this variant is" className="rounded-12 border border-adm-warning/60 bg-adm-warning/10 px-16 py-14">
        <h3 className={SIM_H3}><FlaskConical size={15} aria-hidden="true" /> Variant: agents pick practices (AKPs) by learned weight<span className="ml-auto rounded-full bg-adm-warning/25 px-8 py-1 text-11 font-medium text-adm-ink">Simulated · separate run</span></h3>
        <ul className="mt-10 grid gap-12 text-13 leading-[1.5] text-adm-ink-2 lg:grid-cols-3">
          <li className="flex gap-6"><Shuffle size={14} className="mt-2 shrink-0 text-adm-muted" aria-hidden="true" /><span>Same 10 people, plans, data and seed. Each chapter’s lead AKP is picked by rank, with a little exploration. Credit goes to the <b>lead AKP only</b>.<InfoTip label="Credit">{v.credit?.label ?? ''}. Before this (U308) every AKP in a chapter got the chapter’s whole ± score.</InfoTip></span></li>
          <li className="flex gap-6"><CircleCheck size={14} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" /><span>Null check: with today’s persona rules no reaction depends on the AKP, so the variant ends identically for <b>{v.nullCheck.same} of {v.nullCheck.of}</b> people.<InfoTip label="Null check">{v.nullCheck.note} {v.nullCheck.leadsChanged} chapters were led by another AKP and nothing moved. To give the learning something to find, both arms below add an assumed response per person and AKP, hidden from the brain.</InfoTip></span></li>
          <li className="flex gap-6"><CircleAlert size={14} className="mt-2 shrink-0 text-adm-serious-ink" aria-hidden="true" /><span>The response is <b>our assumption</b>: the weights can only re-find it. This shows the learning machine works, not that any practice helps.<InfoTip label="Assumed response">{v.assumption.note} Mood: {RESP_MOOD} × r per chapter. Play: {RESP_PLAY} × r on the next chapter. Shared part {RESP_SHARED * 100}%.</InfoTip></span></li>
        </ul>
      </section>

      {many && (
        <p className={`${SIM_CARD} text-13 leading-[1.55] text-adm-ink`} data-sim-seeds-verdict>
          <b>Honest read, {seeds.length} seeds:</b> picks beat random in <b>{many.top.seeds} of {many.top.of}</b> seeds (p {many.top.p}); mood uplift beat the control in <b>{many.up.better} of {seeds.length}</b> (p {many.up.p}); StateFlips more in {many.fl.better}, fewer in {many.fl.worse}, same in {many.fl.same} (p {many.fl.p}, {many.fl.p <= 0.05 ? 'a real difference' : 'not a clear difference'}). Lead-only against equal split: better picks in {many.eq.better}, worse in {many.eq.worse} (p {many.eq.p}){many.eq.p > 0.05 ? ': the credit change itself made no clear difference; the single seed’s 30% was mostly that seed' : ''}. All of it under our assumed response.
        </p>
      )}

      <Mod id="multiSeed"><MultiSeed v={v} /></Mod>

      <CreditChange v={v} picks={picks} />
      </SimSection>

      <SimSection id="vs-control" icon={Scale} label="Variant against control" title={<span className="inline-flex flex-wrap items-center gap-6">Variant vs control · seed iter1<InfoTip label="Variant vs control">Control and variant share the same assumed response; only the choice of lead AKP differs. “As run” is the committed iteration (no assumed response), shown for reference: compare control with variant.</InfoTip></span>} sub="The same people and assumed response. Only the choice of practice differs.">
      <div className="flex min-w-0 flex-col gap-16" data-sim-variant>
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <CompareTable stats={stats} />
          <div className="flex min-w-0 flex-col gap-12">
            <div className="grid gap-12 sm:grid-cols-2">
              <Big icon={Trophy} label="Picked the best AKP" value={`${Math.round(picks.topShare * 100)}%`} cls={better ? 'text-adm-good-ink' : 'text-adm-critical-ink'} sub={`random would be ${Math.round(picks.randomTopShare * 100)}% · ${picks.choices} choices`} tip="Share of choices where the picked lead AKP had the highest assumed response among the candidates (the board grades with the hidden table; the brain never sees it)." />
              <Big icon={Target} label="Response of the picks" value={sgn2(picks.chosen)} cls={tone(Math.round((picks.chosen - picks.random) * 20) / 20)} sub={`best ${sgn2(picks.best)} · random ${sgn2(picks.random)}`} tip={`Mean assumed response r (−1…+1) of the picked lead AKP, of the best candidate, and of a random pick. Over every chapter: control’s leads ${sgn2(leadR.control)}, variant’s ${sgn2(leadR.variant)}.`} />
              <Big icon={Dices} label="Explored" value={`${picks.explored} of ${picks.choices}`} sub="picks that were not the top weight" tip="Thompson sampling draws a plausible weight per candidate; when the evidence is thin, a lower-ranked AKP sometimes wins the draw. That is the exploration." />
              <Big icon={Shuffle} label="Differs from playbook" value={`${picks.differ} of ${picks.choices}`} sub="lead AKP not the plan’s" />
            </div>
            <p className={`${CARD} text-13 leading-[1.5] text-adm-ink`} data-sim-verdict>
              <b>Honest read:</b> the variant reached the StateFlip for {stats.variant.outcomes.flip}, the control for {stats.control.outcomes.flip} ({flipsDiff === 0 ? 'no difference' : `${signed(flipsDiff)}`}).{' '}
              {better ? `Its picks beat random in this seed (${Math.round(picks.topShare * 100)}% vs ${Math.round(picks.randomTopShare * 100)}%), so the weights found part of the assumed response.` : `In this one seed its picks were ${picks.topShare > picks.randomTopShare ? 'only a little above' : 'no better than'} random (${Math.round(picks.topShare * 100)}% vs ${Math.round(picks.randomTopShare * 100)}%): about ${picks.choices} choices over 10 people are few.`}{' '}
              One seed is one draw: read the {seeds.length || 'many'}-seed bands above before quoting it.
            </p>
          </div>
        </div>
      </div>
      </SimSection>

      <SimSection id="ranking" icon={Trophy} label="Ranking of AKPs and agents" title="Ranking by learned weight" sub="Which practices and agents the learning rates highest, and how their weights moved.">
      <Mod id="ranking">
      <div className="flex min-w-0 flex-col gap-16" data-sim-ranking>
        <div className="flex flex-wrap items-center gap-12">
          <p className="flex items-center gap-6 text-13 font-medium text-adm-ink-2">Run<InfoTip label="Ranking">Weight 0–1 from the ± goal score of the moments each took part in; 0.5 = no evidence. Minus counts {NEG_WEIGHT}×, plus {POS_WEIGHT}× (assumption). Band = 90% of where the weight could be. AKPs: the lead AKP learns from the mood change after it and whether the next chapter was played; supporting AKPs get {SUPPORT_SHARE} of that. Agents learn once per moment they asked for. With minus heavier, something whose moments balance out sits below 0.5: read it as a rank, not a chance.</InfoTip></p>
          <Seg label="Run" value={rk} onChange={setRk} options={(['variant', 'control', 'run'] as RunId[]).map((id) => ({ id, label: RUN_LABEL[id] }))} />
          <InfoTip label={RUN_LABEL[rk]}>{RUN_TIP[rk]}</InfoTip>
        </div>
        <div className="grid gap-12 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)]">
          <RankTable title="AKPs" icon={Network} rows={rankRows(weights[rk].akps)} limit={12} />
          <RankTable title="Agents" icon={Bot} rows={rankRows(weights[rk].agents)} limit={12} />
        </div>
        <WeightPaths rows={rankRows(weights[rk].akps, 3).slice(0, 5)} />
      </div>
      </Mod>
      </SimSection>

      <SimSection id="network" icon={Network} label="Causal network of AKPs" title="Causal network" sub="Bad state → practice → building block → good state. Association, not proven cause.">
      <Mod id="causalNetwork">
      <div className="flex min-w-0 flex-col gap-16" data-sim-network>
        <div className="flex flex-wrap items-center gap-12">
          <p className="flex items-center gap-6 text-13 font-medium text-adm-ink-2">Show<InfoTip label="Causal network">Bad state → the AKPs played chapters used (lead practice and tweaks) → the building block each maps to (our mapping, as on the per-session Wellness Map) → the good states the Wellness Map links it to. Line colour and thickness = the AKP’s learned weight (green above 0.5, red below). Association in the simulation, not proven cause.</InfoTip></p>
          <Seg label="Run" value={nk} onChange={setNk} options={(['variant', 'control', 'run'] as RunId[]).map((id) => ({ id, label: RUN_LABEL[id] }))} />
          <label className="sr-only" htmlFor="sim-net-who">Person</label>
          <select id="sim-net-who" value={who} onChange={(e) => setWho(e.target.value)} className="h-30 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink">
            <option value="all">Everyone</option>
            {d.personas.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <span className="rounded-full bg-adm-warning/18 px-8 py-2 text-11 text-adm-ink">Association in simulation · not proven cause</span>
        </div>
        <CausalNet personas={runs[nk].personas} weights={weights[nk].akps} only={who === 'all' ? undefined : who} />
      </div>
      </Mod>
      </SimSection>
    </div>
  )
}

function CompareTable({ stats }: { stats: Record<RunId, RunStats> }) {
  const rows: { icon: LucideIcon; label: string; get: (s: RunStats) => number | null; show: (x: number | null) => string; better: 'up' | 'down' }[] = [
    { icon: Trophy, label: 'Reached the StateFlip', get: (s) => s.outcomes.flip, show: (x) => `${x}`, better: 'up' },
    { icon: CircleAlert, label: 'Paused for safety', get: (s) => s.outcomes.care, show: (x) => `${x}`, better: 'down' },
    { icon: Minus, label: 'Stopped', get: (s) => s.outcomes.drop, show: (x) => `${x}`, better: 'down' },
    { icon: Workflow, label: 'Chapters played', get: (s) => s.played, show: (x) => `${x}`, better: 'up' },
    { icon: TrendingUp, label: 'Goal score', get: (s) => s.goal, show: (x) => signed(x ?? 0), better: 'up' },
    { icon: Zap, label: 'Mood uplift (pts)', get: (s) => s.uplift, show: (x) => `${x}`, better: 'up' },
    { icon: Coins, label: 'AI cost (chapter builds only)', get: (s) => s.usd, show: (x) => usd(x ?? 0), better: 'down' },
    { icon: Zap, label: 'Uplift per interaction', get: (s) => s.density.perInteraction, show: (x) => fmt(x, 3), better: 'up' },
    { icon: Coins, label: 'Uplift per $', get: (s) => s.density.perDollar, show: (x) => fmt(x), better: 'up' },
    { icon: Gauge, label: 'Goal velocity', get: (s) => s.velocity.goal, show: (x) => signed(x ?? 0), better: 'up' },
    { icon: Target, label: 'Forecast error (Brier)', get: (s) => s.brier, show: (x) => fmt(x, 3), better: 'down' },
    { icon: Scale, label: 'Weight move, last third', get: (s) => s.velocity.weights.late, show: (x) => fmt(x, 3), better: 'down' },
  ]
  return (
    <table className={`${CARD} w-full text-13`} aria-label="Variant against control">
      <thead>
        <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
          <th className="py-4 font-semibold">Measure</th>
          <th className="font-semibold">As run</th>
          <th className="font-semibold">Control</th>
          <th className="font-semibold">Variant</th>
          <th className="font-semibold">Variant − control</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const c = r.get(stats.control), x = r.get(stats.variant)
          const diff = c === null || x === null ? null : Math.round((x - c) * 1000) / 1000
          const good = diff === null || diff === 0 ? 0 : (diff > 0) === (r.better === 'up') ? 1 : -1
          return (
            <tr key={r.label} className="border-t border-adm-line" data-sim-compare-row>
              <td className="py-5 pr-8"><span className="inline-flex items-center gap-6 text-adm-ink"><r.icon size={13} className="text-adm-muted" aria-hidden="true" />{r.label}</span></td>
              <td className="tabular-nums text-adm-muted">{r.show(r.get(stats.run))}</td>
              <td className="tabular-nums text-adm-ink">{r.show(c)}</td>
              <td className="tabular-nums font-semibold text-adm-ink">{r.show(x)}</td>
              <td className={`tabular-nums ${good > 0 ? 'text-adm-good-ink' : good < 0 ? 'text-adm-critical-ink' : 'text-adm-muted'}`}>{diff === null ? '–' : diff === 0 ? 'same' : `${diff > 0 ? '+' : '−'}${Math.abs(diff)}`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Trend({ t }: { t: number }) {
  if (Math.abs(t) < 0.01) return <span className="text-adm-muted" aria-label="flat"><ArrowRight size={13} aria-hidden="true" /></span>
  return t > 0 ? <span className="text-adm-good-ink" aria-label={`up ${t}`}><ArrowUpRight size={13} aria-hidden="true" /></span> : <span className="text-adm-critical-ink" aria-label={`down ${t}`}><ArrowDownRight size={13} aria-hidden="true" /></span>
}

function RankTable({ title, icon: Icon, rows, limit }: { title: string; icon: LucideIcon; rows: RankRow[]; limit: number }) {
  const [all, setAll] = useState(false)
  const shown = all ? rows : rows.slice(0, limit)
  return (
    <div className={`${CARD} min-w-0`}>
      <h3 className={SIM_H3}><Icon size={15} aria-hidden="true" /> {title} · {rows.length}</h3>
      <table className="mt-6 w-full text-12" aria-label={`${title} ranked by learned weight`}>
        <thead>
          <tr className="text-left text-11 text-adm-muted">
            <th className="w-24 py-2 font-medium">#</th><th className="font-medium">Name</th><th className="w-[30%] font-medium">Weight · 90% band</th><th className="font-medium">n</th><th className="font-medium">Trend</th><th className="text-right font-medium">± pts</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id} className="border-t border-adm-line" data-sim-rank-row>
              <td className="py-3 tabular-nums text-adm-muted">{r.rank}</td>
              <td className="max-w-0 min-w-[120px] truncate pr-6 text-adm-ink" title={r.name}>{r.name}</td>
              <td className="pr-6">
                <span className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-6">
                  <b className={`tabular-nums ${tone(r.weight - 0.5)}`}>{r.weight.toFixed(2)}</b>
                  <span className="relative block h-10 rounded-full bg-adm-hover" title={`${r.band[0]}–${r.band[1]}`}>
                    <span className="absolute top-2 h-6 rounded-full bg-adm-s1/30" style={{ left: `${r.band[0] * 100}%`, width: `${(r.band[1] - r.band[0]) * 100}%` }} />
                    <span className="absolute left-1/2 top-0 h-10 w-px bg-adm-axis" />
                    <span className={`absolute top-1 size-8 -translate-x-1/2 rounded-full ${r.weight >= 0.5 ? 'bg-adm-good-ink' : 'bg-adm-critical-ink'}`} style={{ left: `${r.weight * 100}%` }} />
                  </span>
                </span>
              </td>
              <td className="tabular-nums text-adm-ink-2">{r.n}</td>
              <td><Trend t={r.trend} /></td>
              <td className={`text-right tabular-nums ${tone(r.points)}`}>{signed(r.points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > limit && <button type="button" onClick={() => setAll((x) => !x)} className="mt-6 text-12 font-medium text-adm-s1 hover:underline">{all ? 'Show top ' + limit : `Show all ${rows.length}`}</button>}
    </div>
  )
}

const PATH_CLS = ['stroke-adm-s1', 'stroke-adm-s2', 'stroke-adm-s3', 'stroke-adm-s4', 'stroke-adm-s5']
const DOT_CLS = ['bg-adm-s1', 'bg-adm-s2', 'bg-adm-s3', 'bg-adm-s4', 'bg-adm-s5']

/** The weight of the top AKPs after each update: does it settle? */
function WeightPaths({ rows }: { rows: RankRow[] }) {
  const W = 640, H = 140
  const n = Math.max(2, ...rows.map((r) => r.history.length))
  const x = (i: number) => 30 + (i / (n - 1)) * (W - 40)
  const y = (v: number) => 8 + (1 - v) * (H - 24)
  return (
    <div className={CARD} data-sim-weightpaths>
      <h3 className={SIM_H3}><TrendingUp size={15} aria-hidden="true" /> How the top practices’ weights moved<InfoTip label="How the weights moved">Each line = one of the top five AKPs (3 updates or more): its weight after every chapter it was in. Flat lines late on = settled. The dashed line is 0.5, no evidence.</InfoTip></h3>
      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Weights of ${rows.map((r) => r.name).join(', ')} after each update`}>
          {[0, 0.5, 1].map((v) => <g key={v}><line x1={30} x2={W - 10} y1={y(v)} y2={y(v)} className="stroke-adm-grid" strokeDasharray={v === 0.5 ? '4 3' : undefined} /><text x={0} y={y(v) + 4} className="fill-adm-muted text-[10px]">{v}</text></g>)}
          {rows.map((r, k) => <path key={r.id} d={[0.5, ...r.history].map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')} fill="none" className={PATH_CLS[k]} strokeWidth={1.75} />)}
          <text x={W - 10} y={H - 2} textAnchor="end" className="fill-adm-muted text-[10px]">updates →</text>
        </svg>
        <ul className="space-y-4 text-12">
          {rows.map((r, k) => <li key={r.id} className="flex items-center gap-6"><span className={`size-8 shrink-0 rounded-full ${DOT_CLS[k]}`} /><span className="truncate text-adm-ink">{r.name}</span><span className="ml-auto tabular-nums text-adm-muted">{r.weight.toFixed(2)}</span></li>)}
        </ul>
      </div>
    </div>
  )
}

const COL_X = [8, 270, 560, 840]
const COL_LABEL = ['Bad state', 'AKP (practice or tweak)', 'Building block', 'Good state']

function CausalNet({ personas, weights, only }: { personas: RunLike['personas']; weights: ReturnType<typeof toWeights>; only?: string }) {
  const net = useMemo(() => causalNetwork(personas, weights, only), [personas, weights, only])
  const [hi, setHi] = useState<string | null>(null)
  const BW = 210, rowH = 28, W = 1060
  const cols = [0, 1, 2, 3].map((c) => net.nodes.filter((n) => n.col === c))
  const rows = Math.max(1, ...cols.map((c) => c.length))
  const H = rows * rowH + 36
  const pos = new Map<string, { x: number; y: number }>()
  cols.forEach((c, ci) => c.forEach((n, i) => pos.set(n.id, { x: COL_X[ci], y: 30 + ((rows - c.length) * rowH) / 2 + i * rowH + rowH / 2 })))
  const lit = (id: string) => !hi || hi === id || net.edges.some((e) => (e.from === hi && e.to === id) || (e.to === hi && e.from === id))
  if (!net.nodes.length) return <p className={`${CARD} text-12 text-adm-muted`}>No chapter played, so nothing on the network.</p>
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[860px]" role="img" aria-label={`Causal network: ${cols[1].length} AKPs, ${cols[2].length} building blocks, ${cols[3].length} good states`}>
        {COL_LABEL.map((l, i) => <text key={l} x={COL_X[i]} y={14} className="fill-adm-muted text-[11px] font-semibold uppercase">{l}</text>)}
        {net.edges.map((e) => {
          const a = pos.get(e.from), b = pos.get(e.to)
          if (!a || !b) return null
          const x1 = a.x + BW, x2 = b.x, mx = (x1 + x2) / 2
          const on = !hi || e.from === hi || e.to === hi
          const s = e.strength
          const cls = s === null ? 'stroke-adm-axis' : s > 0.02 ? 'stroke-adm-good-ink' : s < -0.02 ? 'stroke-adm-critical-ink' : 'stroke-adm-axis'
          const dash = e.provenance === 'none' ? '2 4' : e.provenance === 'sample' ? '6 3' : undefined
          return (
            <path key={`${e.from}>${e.to}`} d={`M${x1},${a.y} C${mx},${a.y} ${mx},${b.y} ${x2},${b.y}`} fill="none" className={cls} strokeDasharray={dash} strokeWidth={s === null ? 1.2 : 1 + Math.abs(s) * 6} opacity={on ? 0.85 : 0.12}>
              <title>{s === null ? `Wellness Map link: ${e.provenance && e.provenance !== 'none' ? PROVENANCE_TEXT[e.provenance] : ''}` : e.provenance === 'none' ? 'No building block on the Wellness Map for this AKP' : `Learned weight ${((s + 1) / 2).toFixed(2)}`}</title>
            </path>
          )
        })}
        {net.nodes.map((n) => {
          const p = pos.get(n.id)!
          return (
            <g key={n.id} transform={`translate(${p.x},${p.y - 11})`} opacity={lit(n.id) ? 1 : 0.3} onMouseEnter={() => setHi(n.id)} onMouseLeave={() => setHi(null)} className="cursor-default" data-sim-net-node={n.col}>
              <rect width={BW} height={22} rx={6} className={nodeCls(n)} />
              <text x={8} y={15} className="fill-adm-ink text-[11px]">{n.label.length > 27 ? `${n.label.slice(0, 26)}…` : n.label}</text>
              {n.weight !== undefined && <text x={BW - 6} y={15} textAnchor="end" className={`text-[11px] font-semibold ${n.weight >= 0.5 ? 'fill-adm-good-ink' : 'fill-adm-critical-ink'}`}>{n.weight.toFixed(2)}</text>}
              <title>{n.col === 1 ? `${n.label}: weight ${n.weight?.toFixed(2)} · ${n.n} updates · in ${n.chapters} played chapters` : n.label}</title>
            </g>
          )
        })}
      </svg>
      <p className="mt-6 flex flex-wrap gap-12 text-11 text-adm-muted">
        <span><span className="mr-4 inline-block h-2 w-16 bg-adm-good-ink align-middle" />weight above 0.5</span>
        <span><span className="mr-4 inline-block h-2 w-16 bg-adm-critical-ink align-middle" />below 0.5</span>
        <span>thicker = further from 0.5</span>
        <span>grey = Wellness Map link (research or sample)</span>
        <span>dotted = no building block on the map</span>
        <span>hover a box to follow it</span>
      </p>
    </div>
  )
}

const nodeCls = (n: NetNode) =>
  n.col === 0 ? 'fill-adm-critical/15 stroke-adm-critical/50' : n.col === 3 ? 'fill-adm-good/15 stroke-adm-good/50' : n.id === NO_BLOCK ? 'fill-adm-hover stroke-adm-line' : n.col === 2 ? 'fill-adm-brand-soft stroke-adm-line' : 'fill-adm-surface stroke-adm-line'

/* ------------------------------------------------------------ the Loop & math tab */

const STEPS: { icon: LucideIcon; title: string; line: string; file: string }[] = [
  { icon: Target, title: 'Predict', line: 'Forecast each moment from the prior and the person’s past.', file: 'Analysis' },
  { icon: Workflow, title: 'Act', line: 'Build the chapter with the chosen lead AKP; agents ask.', file: 'the chapter' },
  { icon: Bot, title: 'Observe', line: 'The person plays, answers, rates (or not).', file: 'the persona' },
  { icon: Sigma, title: 'Score', line: '± points: what happened vs the forecast.', file: 'Goal score' },
  { icon: Scale, title: 'Update weights', line: 'Minus heavy, plus light: lead AKP and agents.', file: 'Learned weights' },
  { icon: Dices, title: 'Choose next', line: 'Rank the candidates, draw, pick the best draw.', file: 'Thompson sampling' },
]

function Pipeline() {
  const W = 1060, H = 150, bw = 150, gap = (W - 6 * bw) / 5
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="The evaluation loop: predict, act, observe, score, update weights, choose next, then predict again">
      <defs><marker id="sim-arrow" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto"><path d="M0,0 L8,4 L0,8 Z" className="fill-adm-muted" /></marker></defs>
      {STEPS.map((s, i) => {
        const x = i * (bw + gap)
        return (
          <g key={s.title}>
            <rect x={x} y={8} width={bw} height={96} rx={10} className={i === 4 || i === 5 ? 'fill-adm-brand-soft stroke-adm-s1' : 'fill-adm-surface stroke-adm-line'} />
            <text x={x + 12} y={32} className="fill-adm-muted text-[11px] font-semibold">{i + 1}</text>
            <text x={x + 28} y={32} className="fill-adm-ink text-[14px] font-semibold">{s.title}</text>
            <foreignObject x={x + 10} y={40} width={bw - 20} height={44}><p className="text-[11px] leading-[1.3] text-adm-ink-2">{s.line}</p></foreignObject>
            <text x={x + 12} y={96} className="fill-adm-muted text-[10px]">{s.file}</text>
            {i < 5 && <line x1={x + bw + 4} x2={x + bw + gap - 4} y1={56} y2={56} className="stroke-adm-muted" strokeWidth={1.5} markerEnd="url(#sim-arrow)" />}
          </g>
        )
      })}
      <path d={`M${5 * (bw + gap) + bw / 2},104 L${5 * (bw + gap) + bw / 2},134 L${bw / 2},134 L${bw / 2},108`} fill="none" className="stroke-adm-s1" strokeWidth={1.5} strokeDasharray="5 4" markerEnd="url(#sim-arrow)" />
      <rect x={W / 2 - 130} y={124} width={260} height={18} className="fill-adm-surface" />
      <text x={W / 2} y={137} textAnchor="middle" className="fill-adm-s1 text-[11px] font-semibold">next chapter: one loop, every chapter</text>
    </svg>
  )
}

function MathCard({ icon: Icon, title, line, formula, tip }: { icon: LucideIcon; title: string; line: string; formula: ReactNode; tip?: ReactNode }) {
  return (
    <div className={`${SIM_CARD} min-w-0`}>
      <h3 className={SIM_H3}><Icon size={15} className="text-adm-s1!" aria-hidden="true" /> {title}{tip && <InfoTip label={title}>{tip}</InfoTip>}</h3>
      <p className="mt-6 text-13 leading-[1.5] text-adm-ink-2">{line}</p>
      <pre className="mt-8 overflow-x-auto whitespace-pre-wrap rounded-4 bg-adm-hover px-10 py-8 font-mono text-[12px] leading-[1.5] text-adm-ink">{formula}</pre>
    </div>
  )
}

const MODELS_USED: { name: string; file: string; why: string }[] = [
  { name: 'Prediction (Beta–Bernoulli)', file: 'AI brain · Analysis', why: 'The forecast every score is measured against; learns per person.' },
  { name: 'Goal score', file: 'AI brain · Goal score', why: 'Turns each moment into ± points toward the StateFlip.' },
  { name: 'Learned weights + Thompson choice', file: 'AI brain · Learned weights (new)', why: 'New: minus-heavy weights and the ranked choice with exploration.' },
  { name: 'Velocity & density', file: 'AI brain · Metrics (new entries)', why: 'New: how fast it converges; uplift per interaction and per $.' },
  { name: 'Chapter cost', file: 'Cost model · price per chapter', why: 'The dollar in “uplift per $”, the cost model’s own price.' },
  { name: 'Bad-state plans', file: 'AI brain · Bad-state plans', why: 'The candidates: the plan’s lead AKPs for the chapter’s layer.' },
  { name: 'Check-in steering', file: 'AI brain · Check-in steering', why: 'Safety referral and dose-down stay in both arms, unchanged.' },
  { name: 'Chapter repetition', file: 'Chapter repetition · missed days', why: 'When missed days end a journey, same as the run.' },
  { name: 'Wellness Map', file: 'Product lab · Wellness Map', why: 'Building blocks → good states in the causal network.' },
]
const MODELS_NOT: { name: string; file: string; why: string }[] = [
  { name: 'StateFlip trajectory', file: 'StateFlips · trajectory and uplift', why: 'A population curve on the 0–100 sleep score; the loop scores single moments on the 0–10 check-in. Mixing scales would be false precision.' },
  { name: 'Chance it works', file: 'StateFlips · one model', why: 'A population chance per StateFlip; the loop learns per AKP and person.' },
  { name: 'Uplift attribution by role', file: 'AKP Insights · credit by role', why: 'Fixed shares are assumed credit; the loop learns credit from outcomes. Using both would count twice.' },
  { name: 'Pacing and reminders', file: 'AI brain · Pacing', why: 'Not part of this hypothesis (one change per iteration).' },
  { name: 'Wellness simulator', file: 'Wellness simulator', why: 'A separate population simulator; the board runs its own 10 people.' },
]

/** J422: the adversarial validity audit of every iteration, in one line, with the file behind it. */
function ValidityLine() {
  const v = VALIDITY
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-8 bg-adm-hover px-14 py-12 text-12 leading-[1.5] text-adm-ink-2" data-sim-validity>
      <CircleCheck size={13} aria-hidden="true" className="shrink-0 text-adm-good-ink" />
      <b className="font-semibold text-adm-ink">Validity check · {v.date}</b>
      <span className="tabular-nums">{v.automated.pass} of {v.automated.checks} checks pass, {v.automated.fail} fail · page {v.page.match} of {v.page.numbers} numbers match the data · {v.fixed} defects fixed, {v.open} open · naturalness gate: {v.natural.findings} findings in {v.natural.iterations} iterations ({v.natural.checks} checks)</span>
      <InfoTip label="Validity check">Adversarial: it tried to break the claims, not confirm them. Checked: {v.checked}. Every number recomputed from the JSON by code written for the audit; generators re-run from a clean checkout. Defects, fixes (before → after) and what stays open are in the audit file.</InfoTip>
      <a href={v.url} target="_blank" rel="noreferrer" className="font-semibold text-adm-ink underline decoration-adm-line underline-offset-2 hover:decoration-adm-ink">Audit file</a>
    </p>
  )
}

export function LoopMathTab() {
  const pri = Object.entries(PRIORS).map(([k, x]) => `${k} ${x}`).join(', ')
  return (
    <div className={SIM_TAB} data-sim-math>
      <SimSection id="loop" icon={Workflow} label="The evaluation loop" sub="One loop per chapter: predict, act, observe, score, learn, then choose the next practice."
        title={<span className="inline-flex flex-wrap items-center gap-6">The evaluation loop<InfoTip label="Evaluation loop">One loop per chapter, through the brain’s Analysis function. The prediction never sees the person’s hidden traits or the dice; the person’s reaction never reads the prediction, the score or the weights. In the variant, the next choice reads the weights.</InfoTip></span>}>
        <div className={SIM_CARD}><Pipeline /></div>
      </SimSection>

      <SimSection id="proof" icon={ShieldCheck} title="How we know it works" sub="The verdict rule tested on changes with a known answer, and the validity audit.">
        <HowWeKnow />
        <HowWeKnowV3 />
        <MechanismPower />
        <ValidityLine />
      </SimSection>

      <SimSection id="math" icon={Sigma} title="The math, step by step" sub="Each step of the loop as a formula. Open ⓘ for where it comes from.">
      <div role="group" aria-label="The math, step by step" className="grid gap-16 md:grid-cols-2 xl:grid-cols-3">
        <MathCard icon={Target} title="1 · Predict" line="Chance of yes = prior, pulled toward what this person did." formula={`P = (${PRIOR_WEIGHT} × prior + yes) ÷ (${PRIOR_WEIGHT} + asked)\nmood = (${MOOD_PRIOR_WEIGHT} × ${MOOD_PRIOR} + Σ changes) ÷ (${MOOD_PRIOR_WEIGHT} + check-ins)`} tip={`Beta–Bernoulli with a prior worth ${PRIOR_WEIGHT} observations (assumption). Priors: ${pri}.`} />
        <MathCard icon={Sigma} title="2 · Score" line="Each moment: what happened minus what was forecast." formula={`points = weight × (outcome − P)\n       + clamp(mood − forecast, ±${MOOD_CAP})\nweights: play ${SCORE_WEIGHTS.play}, answer ${SCORE_WEIGHTS['reply-typed']}, tap ${SCORE_WEIGHTS['reply-chips']}, rate ${SCORE_WEIGHTS.checkin}, change ${SCORE_WEIGHTS.suggestion}`} tip="The goal score. Above 0 = better than forecast. Assumed weights, never tuned." />
        <MathCard icon={Scale} title="3 · Minus heavy, plus light" line={`A minus moves a weight ${NEG_WEIGHT / POS_WEIGHT}× as far as the same plus.`} formula={`a += ${POS_WEIGHT} × max(points, 0) ÷ ${POINTS_PER_OBS}\nb += ${NEG_WEIGHT} × max(−points, 0) ÷ ${POINTS_PER_OBS}`} tip={`The business owner’s rule. ${POINTS_PER_OBS} goal points count as one observation (assumption). Credit (U309): the lead AKP gets the mood part of the check-in after it and the play part of the next chapter; supporting AKPs × ${SUPPORT_SHARE}; agents once per moment they asked for.`} />
        <MathCard icon={Target} title="3b · Credit · lead AKP only" line="Only outcomes a practice can move, only to the practice that led." formula={`lead(ch)      += clamp(mood − forecast, ±${MOOD_CAP})   check-in after ch\nlead(last played) += ${SCORE_WEIGHTS.play} × (played − P)        next chapter\nsupporting AKPs   += ${SUPPORT_SHARE} × the same`} tip="Before (U308) the chapter’s whole ± score went to every AKP in it, replies and taps included: a weak signal. The share for supporting AKPs is an assumption, set before looking." />
        <MathCard icon={Gauge} title="4 · Weight and uncertainty" line="Start at 0.5; evidence narrows the band." formula={`start  Beta(${PRIOR_A}, ${PRIOR_B})  → 0.5\nweight = a ÷ (a + b)\nsd     = √(a·b ÷ ((a+b)² (a+b+1)))\nband   = weight ± 1.645 × sd   (90%)`} tip="A Beta posterior: the standard way to learn a rate from successes and failures. Trend = change over the last 5 updates." />
        <MathCard icon={Dices} title="5 · Choose (bandit)" line="Draw a plausible weight per candidate; the best draw leads." formula={`draw = weight + sd × z     z ~ Normal(0, 1)\npick = the candidate with the highest draw`} tip="Thompson sampling, a standard multi-armed bandit method. Thin evidence = wide draws = sometimes a lower-ranked AKP is tried (exploration). z from two seeded numbers (Box–Muller), so the run repeats exactly. Normal approximation to the Beta." />
        <MathCard icon={TrendingUp} title="6 · Velocity" line="How fast things converge, per chapter." formula={`goal     = slope of running goal score vs chapter\naccuracy = −10 × slope of Brier per 5-chapter band\nweights  = mean |Δweight| per chapter,\n           first third → last third`} tip="Least-squares slopes. Settled = the step after which the top 3 AKPs (2+ updates) stop changing." />
        <MathCard icon={Coins} title="7 · Density" line="Every dollar of compute must buy uplift toward the goal." formula={`per interaction = Σ (after − before) ÷ moments\nper $           = Σ (after − before) ÷ AI $`} tip={`Uplift = mood points on answered check-ins. AI $ = the cost model’s price per build (${usd(MODEL_PER_CHAPTER)} a 10-minute chapter); chat turns not priced, so the cost is a floor.`} />
        <MathCard icon={Network} title="8 · Causal network" line="AKP → building block → good state, line = learned weight." formula={`edge strength = (weight − 0.5) × 2     −1 … +1`} tip="Built on the per-session Wellness Map mapping. Association in simulation, not proven cause." />
        <MathCard icon={FlaskConical} title="9 · Assumed response (variant)" line="Hidden from the brain; the board grades picks with it." formula={`r = ${RESP_SHARED} × shared(AKP) + ${1 - RESP_SHARED} × own(person, AKP)   −1 … +1\nmood lift += ${RESP_MOOD} × r      next play chance += ${RESP_PLAY} × r`} tip="Needed because no persona rule reads which AKP leads a chapter (null check: 10 of 10 identical without it). The learning can only re-find these numbers." />
        <MathCard icon={ListChecks} title="10 · Feature-need priority" line="Which need first: how many people, how bad, how sure. Written before the ranking." formula={`${PRIORITY_FORMULA}\nreach      = people with evidence ÷ people\nseverity   = 3 safety or stopping · 2 what a person gets · 1 cost, measurement\nconfidence = high ${CONFIDENCE_WEIGHT.high} · medium ${CONFIDENCE_WEIGHT.medium} · low ${CONFIDENCE_WEIGHT.low}\n  cap: system ${BASIS_CAP.system}, simulated people ${BASIS_CAP.run}, our persona rule ${BASIS_CAP.rule}`} tip={PRIORITY_TIP} />
      </div>
      </SimSection>

      <SimSection id="models" icon={Bot} title="Which AI-brain models are used" sub="What the loop uses from the AI brain, and what it leaves out on purpose." label="Which AI-brain models are used">
      <div className="grid gap-16 lg:grid-cols-2">
        <ModelList title="Used, and why" icon={CircleCheck} rows={MODELS_USED} good />
        <ModelList title="Not used, and why" icon={Minus} rows={MODELS_NOT} />
      </div>
      </SimSection>

      <SimSection id="limits" icon={CircleAlert} title="Assumptions and limits" sub="Read these before quoting any number." label="Assumptions and limits">
      <div className="grid gap-16 lg:grid-cols-2">
        <div className={SIM_CARD}>
          <h3 className={SIM_H3}><CircleAlert size={15} aria-hidden="true" /> Assumptions · set before looking, not tuned</h3>
          <ul className="mt-12 flex list-disc flex-col gap-6 pl-16 text-13 leading-[1.5] text-adm-ink-2">
            <li>Minus {NEG_WEIGHT}×, plus {POS_WEIGHT}×; {POINTS_PER_OBS} points = one observation; prior Beta({PRIOR_A}, {PRIOR_B}).</li>
            <li>Goal-score weights and forecast priors as before (unchanged).</li>
            <li>Assumed response: mood {RESP_MOOD} × r, play {RESP_PLAY} × r, {RESP_SHARED * 100}% shared.</li>
            <li>People queue in list order and the weights carry over (real people overlap).</li>
            <li>Candidates = the plan’s lead AKPs for the chapter’s layer; voice, music and image stay the plan’s.</li>
          </ul>
        </div>
        <div className={SIM_CARD}>
          <h3 className={SIM_H3}><BookOpen size={15} aria-hidden="true" /> Limits · read before quoting</h3>
          <ul className="mt-12 flex list-disc flex-col gap-6 pl-16 text-13 leading-[1.5] text-adm-ink-2">
            <li>Simulated people: the weights re-learn our own assumption, not a real effect.</li>
            <li>The credit reads the same two channels the assumed response moves (mood, next play): that is the product owner’s rule, not a tuning; it is why the response can be found at all.</li>
            <li>10 people and about 100 chapters per seed; 20 seeds give the bands, not 20 new populations of people.</li>
            <li>With minus heavier, a weight below 0.5 can mean “balanced”, not “harmful”: read the rank.</li>
            <li>Lead-only credit still cannot separate the lead from the voice, music and image played with it (they get a fixed {SUPPORT_SHARE}).</li>
            <li>Association, not cause. A practice, dose or safety change still needs a person to decide.</li>
          </ul>
        </div>
      </div>
      </SimSection>
    </div>
  )
}

function ModelList({ title, icon: Icon, rows, good }: { title: string; icon: LucideIcon; rows: { name: string; file: string; why: string }[]; good?: boolean }) {
  return (
    <div className={SIM_CARD}>
      <h3 className={SIM_H3}><Icon size={15} className={good ? 'text-adm-good-ink!' : undefined} aria-hidden="true" /> {title}</h3>
      <ul className="mt-8 divide-y divide-adm-line text-13">
        {rows.map((r) => (
          <li key={r.name} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] gap-16 py-10">
            <span><b className="text-adm-ink">{r.name}</b><span className="block text-11 text-adm-muted">{r.file}</span></span>
            <span className="text-adm-ink-2">{r.why}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
