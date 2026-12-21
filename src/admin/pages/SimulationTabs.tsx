import {
  Blocks,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CircleCheck,
  CircleX,
  Compass,
  Database,
  Dices,
  Gauge,
  ListChecks,
  MessageCircle,
  Mic,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Route,
  ScrollText,
  ShieldAlert,
  Target,
  Users,
  Volume2,
  Bell,
  Image as ImageIcon,
  Activity,
  Watch,
  LayoutGrid,
  Ruler,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { KIND_LABEL, MOOD_PRIOR, PRIORS, PRIOR_WEIGHT, MOOD_PRIOR_WEIGHT, type EngagementKind, type Prediction } from '../../brain/analysis'
import { ROSTER, WHY_SHORT, agentFlow, metricsVsTargets, runLoop, type LoopResult } from '../data/simulation/predictionLoop'
import type { Dim, Persona, SimData } from '../data/simulation/simulation'
import { DESK, FOLLOW_N, deskTotals, followSummary, logRows, personaCosts, scoredMoments, signed, usd, type LogRow } from '../data/simulation/sessionScore'
import { LiveScoreBar, MetricRegistry, PersonaVoices } from './SimulationScore'
import { CostTicker } from './SimulationOwnerMetrics'
import { Mod } from './SimulationRegistry'
import { prefersReducedMotion } from '../data/simulation/autoplay'
import { InfoTip } from './SimulationInfoTip'
import { SimSection } from './SimulationSection'
import { SIM_H3, SIM_H4, SIM_LABEL, SIM_TAB, SIM_TILE } from './simulationUi'
import GRAPH_HEALTH from '../../../docs/simulation/board/series-b/graph/health.json'
import GRAPH_QUALITY from '../../../docs/simulation/board/series-b/graph/quality.json'

/**
 * Simulation Board tabs (U306, J412): Results (what we learnt, what the brain predicted, the run against our
 * product goals), the real-time log and agent graph for the Simulation tab, and Data used. Few words on screen;
 * the long sentence is always behind an ⓘ.
 */

export { InfoTip }

const HEAD = SIM_LABEL
const CARD = SIM_TILE
const pct = (x: number) => `${Math.round(x * 100)}%`

const AGENT_ICONS: Record<string, LucideIcon> = {
  'Front coach': MessageCircle,
  'State & Context': Compass,
  'Arc & Pacing': Route,
  'AKP & Lego': Blocks,
  'Audio & Cache': Volume2,
  'Flip Evaluator': Gauge,
  Reminder: Bell,
  'Safety & Scope': ShieldAlert,
}

function useLoop(d: SimData): LoopResult {
  return useMemo(() => runLoop(d), [d])
}

/* =============================================================== Results */

function Tile({ icon: Icon, label, value, sub, tip, tone = 'text-adm-ink' }: { icon: LucideIcon; label: string; value: string; sub?: ReactNode; tip?: ReactNode; tone?: string }) {
  return (
    <div className={`${CARD} min-w-0`} data-sim-kpi>
      <p className={HEAD}><Icon size={12} aria-hidden="true" /> {label}{tip && <InfoTip label={label}>{tip}</InfoTip>}</p>
      <p className={`mt-6 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${tone}`}>{value}</p>
      {sub && <p className="mt-4 text-12 text-adm-ink-2">{sub}</p>}
    </div>
  )
}

/** Our product goals against the simulated run: a bullet bar per goal, target as a tick. */
export function GoalsVsRun({ d }: { d: SimData }) {
  const rows = useMemo(() => metricsVsTargets(d), [d])
  const met = rows.filter((r) => r.value >= r.target).length
  return (
    <section aria-label="Against our goals" className="flex min-w-0 flex-col gap-12">
      <h3 className={SIM_H3}>
        <Target size={12} aria-hidden="true" /> Against our goals · {met} of {rows.length} met
        <InfoTip label="Against our goals">Targets are the closed pilot’s, from Admin → Product goals. Which simulated number stands for each goal is our mapping (ⓘ on each row). Simulated people, so a direction, not a measurement.</InfoTip>
      </h3>
      <ul className="grid gap-12 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => {
          const ok = r.value >= r.target
          const max = r.unit === 'share' ? 1 : Math.max(r.target, r.value) * 1.25
          const fmt = (x: number) => (r.unit === 'share' ? pct(x) : `${x}`)
          return (
            <li key={r.id} className={CARD} data-sim-goal={r.id}>
              <p className="flex items-center gap-4 text-12 text-adm-ink-2">
                {ok ? <CircleCheck size={14} className="text-adm-good-ink" aria-label="met" /> : <CircleX size={14} className="text-adm-critical-ink" aria-label="below target" />}
                <span className="truncate">{r.label}</span>
                <InfoTip label={r.label}>{r.how} {r.n}. Target {fmt(r.target)}.</InfoTip>
              </p>
              <p className="mt-4 flex items-baseline gap-6">
                <span className="text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{fmt(r.value)}</span>
                <span className="text-12 text-adm-muted tabular-nums">target {fmt(r.target)}</span>
              </p>
              <div className="relative mt-8 h-8 rounded-full bg-adm-hover" aria-hidden="true">
                <div className={`h-8 rounded-full ${ok ? 'bg-adm-good' : 'bg-adm-s1'}`} style={{ width: `${Math.min(100, (r.value / max) * 100)}%` }} />
                <div className="absolute -top-2 h-12 w-2 rounded-full bg-adm-ink" style={{ left: `calc(${Math.min(100, (r.target / max) * 100)}% - 1px)` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Calibration: each bin's mean prediction (x) against how often it happened (y); on the diagonal = well calibrated. */
function CalibrationChart({ r }: { r: LoopResult }) {
  const W = 220, H = 170, L = 30, B = 24, T = 8, R = 16
  const x = (v: number) => L + v * (W - L - R)
  const y = (v: number) => H - B - v * (H - B - T)
  const pts = r.calibration.filter((b) => b.n > 0)
  const maxN = Math.max(...pts.map((b) => b.n))
  return (
    <figure className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[280px]" role="img" aria-label={`Calibration: ${pts.map((b) => `predicted ${pct(b.meanP)}, happened ${pct(b.rate)} (${b.n})`).join('; ')}`}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={x(0)} x2={x(1)} y1={y(v)} y2={y(v)} className="stroke-adm-line" strokeWidth={1} />
            <text x={L - 4} y={y(v) + 3} textAnchor="end" className="fill-adm-muted text-[9px]">{pct(v)}</text>
            <text x={x(v)} y={H - 8} textAnchor="middle" className="fill-adm-muted text-[9px]">{pct(v)}</text>
          </g>
        ))}
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} className="stroke-adm-axis" strokeDasharray="3 3" strokeWidth={1} />
        <polyline fill="none" className="stroke-adm-s1" strokeWidth={2} points={pts.map((b) => `${x(b.meanP)},${y(b.rate)}`).join(' ')} />
        {pts.map((b) => (
          <circle key={b.lo} cx={x(b.meanP)} cy={y(b.rate)} r={3 + 4 * Math.sqrt(b.n / maxN)} className="fill-adm-s1 stroke-adm-surface" strokeWidth={1.5}>
            <title>{`Predicted ${pct(b.meanP)} · happened ${pct(b.rate)} · ${b.n} predictions`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="mt-2 text-11 text-adm-muted">Predicted (across) vs happened (up). Dashed = perfect.</figcaption>
    </figure>
  )
}

/** Does it learn? Brier per 5-chapter band, the loop against the static guess. Lower is better. */
function LearningChart({ r }: { r: LoopResult }) {
  const W = 300, H = 170, L = 34, B = 24, T = 10, R = 20
  const max = 0.3
  const n = r.chapters.length
  const x = (i: number) => L + (n <= 1 ? 0 : (i / (n - 1)) * (W - L - R))
  const y = (v: number) => H - B - (v / max) * (H - B - T)
  const line = (k: 'loop' | 'baseline') => r.chapters.map((c, i) => `${x(i)},${y(c[k].brier)}`).join(' ')
  return (
    <figure className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[360px]" role="img" aria-label={`Brier by chapters: ${r.chapters.map((c) => `ch ${c.from}–${c.to} loop ${c.loop.brier}, static ${c.baseline.brier}`).join('; ')}`}>
        {[0, 0.1, 0.2, 0.3].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-adm-line" strokeWidth={1} />
            <text x={L - 4} y={y(v) + 3} textAnchor="end" className="fill-adm-muted text-[9px]">{v.toFixed(1)}</text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(0.25)} y2={y(0.25)} className="stroke-adm-axis" strokeDasharray="3 3" strokeWidth={1} />
        <text x={W - R} y={y(0.25) - 3} textAnchor="end" className="fill-adm-muted text-[9px]">coin flip</text>
        <polyline fill="none" className="stroke-adm-axis" strokeWidth={2} points={line('baseline')} />
        <polyline fill="none" className="stroke-adm-s1" strokeWidth={2} points={line('loop')} />
        {r.chapters.map((c, i) => (
          <g key={c.from}>
            <circle cx={x(i)} cy={y(c.loop.brier)} r={3} className="fill-adm-s1"><title>{`Ch ${c.from}–${c.to}: loop ${c.loop.brier} · static ${c.baseline.brier} · ${c.loop.n} predictions`}</title></circle>
            <text x={x(i)} y={H - 8} textAnchor="middle" className="fill-adm-muted text-[9px]">{c.from}–{c.to}</text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-12 text-11 text-adm-muted">
        <span className="inline-flex items-center gap-4"><span className="h-2 w-12 rounded-full bg-adm-s1" /> with the loop</span>
        <span className="inline-flex items-center gap-4"><span className="h-2 w-12 rounded-full bg-adm-axis" /> static guess</span>
        <span>Error by chapter (lower is better)</span>
      </figcaption>
    </figure>
  )
}

/** Hit rate per kind of moment: the loop's bar, the static guess as a tick. */
function KindBars({ r }: { r: LoopResult }) {
  return (
    <ul className="space-y-8" aria-label="Right calls by kind of moment">
      {r.byKind.map((k) => (
        <li key={k.key} className="text-12">
          <p className="flex items-center justify-between gap-8 text-adm-ink-2">
            <span className="truncate">{KIND_LABEL[k.key as EngagementKind]}</span>
            <span className="tabular-nums text-adm-ink"><b>{pct(k.loop.hit)}</b> <span className="text-adm-muted">· {k.loop.n}</span></span>
          </p>
          <div className="relative mt-4 h-8 rounded-full bg-adm-hover" aria-hidden="true">
            <div className="h-8 rounded-full bg-adm-s1" style={{ width: pct(k.loop.hit) }} />
            <div className="absolute -top-2 h-12 w-2 rounded-full bg-adm-axis" style={{ left: `calc(${pct(k.baseline.hit)} - 1px)` }} title={`Static guess ${pct(k.baseline.hit)}`} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Predictions({ d }: { d: SimData }) {
  const r = useLoop(d)
  const { loop, baseline } = r.overall
  const better = loop.brier < baseline.brier
  const agents = [...r.byAgent].sort((a, b) => a.s.brier - b.s.brier)
  return (
    <section aria-label="What the brain predicted" className="flex min-w-0 flex-col gap-16" data-sim-predictions>
      <h3 className={SIM_H3}>
        <Brain size={12} aria-hidden="true" /> What the brain predicted
        <InfoTip label="What the brain predicted">Before every moment the brain guesses what the person will do, from only what it knows: a starting guess for everyone, then this person’s own past answers. The person’s real choice comes from their own traits and dice, never from the guess. Afterwards it scores itself and updates its guess for next time. It only measures: no choice on the board changed.</InfoTip>
      </h3>
      <div className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        <Tile icon={Target} label="Right calls" value={pct(loop.hit)} sub={<>static guess {pct(baseline.hit)}</>} tip={<>Of {loop.n} predictions, the share where the brain’s yes/no call (50% or more = yes) matched what happened.</>} />
        <Tile icon={Gauge} label="Error (Brier)" value={loop.brier.toFixed(3)} tone={better ? 'text-adm-good-ink' : 'text-adm-critical-ink'} sub={<>static {baseline.brier.toFixed(3)} · coin 0.250</>} tip={<>Average of (prediction − what happened)². 0 is perfect, 0.25 is a coin flip at 50%. With the loop {loop.brier} vs {baseline.brier} with the same starting guess every time.</>} />
        <Tile icon={Activity} label="Mood guess off by" value={loop.moodMae === null ? '–' : `${loop.moodMae}`} sub={<>points (0–10) · static {baseline.moodMae}</>} tip={<>Mean absolute error of the expected mood change (after − before), over {loop.moodN} answered check-ins. Here the loop does slightly worse than the fixed +{MOOD_PRIOR} guess: these people’s mood changes are close to that guess, and early check-ins pull the estimate around.</>} />
        <Tile icon={ListChecks} label="Predictions" value={`${loop.n}`} sub={<>predicted {pct(loop.meanP)} · happened {pct(loop.rate)}</>} tip={<>Every question asked, chapter offered, check-in and change sheet, across 10 people. Repeats in merged chapters are left out (no new choice).</>} />
      </div>
      <div className="grid gap-16 lg:grid-cols-3">
        <div className={CARD}>
          <h4 className={SIM_H4}>Calibration<InfoTip label="Calibration">Predictions grouped by how sure the brain was. A dot on the dashed line means “when it said 70%, it happened 70% of the time”. Dot size = how many predictions.</InfoTip></h4>
          <div className="mt-8"><CalibrationChart r={r} /></div>
        </div>
        <div className={CARD}>
          <h4 className={SIM_H4}>Does it learn?<InfoTip label="Does it learn?">Error per five chapters. The blue line uses the loop (each person’s own past); the grey one is the same starting guess every time. Below grey = the loop helps.</InfoTip></h4>
          <div className="mt-8"><LearningChart r={r} /></div>
        </div>
        <div className={CARD}>
          <h4 className={SIM_H4}>Right calls by moment<InfoTip label="Right calls by moment">Blue bar = with the loop; grey tick = static guess. The number after the dot is how many predictions.</InfoTip></h4>
          <div className="mt-8"><KindBars r={r} /></div>
          <p className="mt-10 flex flex-wrap items-center gap-4 text-11 text-adm-muted">
            Best agent: <b className="text-adm-ink">{agents[0]?.key}</b> · hardest: <b className="text-adm-ink">{agents.at(-1)?.key}</b>
            <InfoTip label="agents">{agents.map((a) => `${a.key}: Brier ${a.s.brier}, ${pct(a.s.hit)} right (${a.s.n})`).join(' · ')}</InfoTip>
          </p>
        </div>
      </div>
    </section>
  )
}

/* =============================================================== Simulation: real-time log + graph */

const kindVerb = (x: Prediction) => {
  if (x.kind === 'play') return x.actual ? 'played' : 'did not play'
  if (x.kind === 'suggestion') return x.actual ? 'added a change' : 'no change'
  if (x.kind === 'checkin') return x.actual ? 'rated' : 'no rating'
  return x.actual ? 'answered' : 'no reply'
}

export function RealtimeLog({ d, p, onChapter }: { d: SimData; p: Persona; onChapter: (ch: number, moments: number) => void }) {
  const r = useLoop(d)
  const moments = useMemo(() => scoredMoments(r, p.id), [r, p.id])
  const rows = useMemo(() => logRows(p, moments), [p, moments])
  const costs = useMemo(() => new Map(personaCosts(p).map((c) => [c.ch, c])), [p])
  const bo = useMemo(() => new Map(d.coverage.map((c) => [c.id, c])), [d])
  const [shown, setShown] = useState(1)
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const [hi, setHi] = useState<number | null>(null)
  const box = useRef<HTMLOListElement>(null)
  const done = shown >= rows.length
  useEffect(() => {
    if (!playing || done) return
    const t = setTimeout(() => setShown((n) => n + 1), 700)
    return () => clearTimeout(t)
  }, [playing, shown, done])
  const cur = rows[Math.min(shown, rows.length) - 1]
  // U309: the wellness map is composed from the rows the log has shown, so it also gets how many moments that is.
  const shownMoments = useMemo(() => rows.slice(0, shown).filter((x) => x.who === 'user').length, [rows, shown])
  useEffect(() => { if (cur) onChapter(cur.chapter, shownMoments) }, [cur, shownMoments, onChapter])
  useEffect(() => { const el = box.current; if (el && hi === null) el.scrollTop = el.scrollHeight }, [shown, hi])
  useEffect(() => {
    if (hi === null) return
    box.current?.querySelector<HTMLElement>(`[data-row="${hi}"]`)?.scrollIntoView?.({ block: 'nearest' })
  }, [hi])
  /** J441: step the log a chapter at a time (the cost ticker moves with it): the last row of the chapter before or after. */
  const stepChapter = (dir: 1 | -1) => {
    setPlaying(false)
    const at = cur?.chapter ?? rows[0]?.chapter ?? 1
    const chs = [...new Set(rows.map((x) => x.chapter))]
    const to = chs[chs.indexOf(at) + dir]
    if (to === undefined) return
    let i = rows.length - 1
    while (i > 0 && rows[i].chapter !== to) i--
    setShown(i + 1)
  }
  const vis = rows.slice(0, shown)
  const users = vis.filter((x) => x.who === 'user')
  const hits = users.filter((x) => x.moment!.hit).length
  return (
    <section aria-label="Real-time log" className={`${CARD} min-w-0`} data-sim-log>
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h3 className={SIM_H3}>
          <ScrollText size={15} aria-hidden="true" /> Real-time log · {p.name} · both ways
          <InfoTip label="Real-time log">Both sides, in order: what the AI did (insight made, uplift such as an AKP swapped, a reminder moved, a chapter shortened or a change sheet built, coach messages, builds), then what {p.name} did. Only {p.name}’s moments are scored, against the brain’s forecast: green +, red −. AI rows score 0 (grey): the reaction after them carries the score, and we do not credit the AI with it (that would claim cause).</InfoTip>
        </h3>
        <div className="flex items-center gap-8 text-12 text-adm-ink-2">
          <span className="tabular-nums" data-sim-log-count>{shown}/{rows.length} · <b className="text-adm-ink">{users.length ? pct(hits / users.length) : '–'}</b> right</span>
          <button type="button" onClick={() => (done ? (setShown(1), setPlaying(true)) : setPlaying((x) => !x))} aria-label={playing && !done ? 'Pause log' : 'Play log'} className="inline-flex size-28 items-center justify-center rounded-8 border border-adm-line hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
            {playing && !done ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => stepChapter(-1)} disabled={!cur || cur.chapter <= rows[0]?.chapter} aria-label="Log: previous chapter" title="Previous chapter" className="inline-flex size-28 items-center justify-center rounded-8 border border-adm-line hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1 disabled:opacity-40" data-sim-log-step="back"><SkipBack size={14} aria-hidden="true" /></button>
          <button type="button" onClick={() => stepChapter(1)} disabled={done} aria-label="Log: next chapter" title="Next chapter" className="inline-flex size-28 items-center justify-center rounded-8 border border-adm-line hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1 disabled:opacity-40" data-sim-log-step="next"><SkipForward size={14} aria-hidden="true" /></button>
          <button type="button" onClick={() => { setShown(rows.length); setPlaying(false) }} className="h-28 rounded-8 border border-adm-line px-8 text-11 font-medium hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">All moments</button>
        </div>
      </div>
      <AgentDesk rows={rows} shown={shown} active={playing && !done ? cur?.agent : undefined} />
      <FollowChips rows={rows} shown={shown} name={p.name} />
      <CostTicker d={d} p={p} ch={cur?.chapter ?? 1} />
      <LiveScoreBar rows={rows} shown={shown} hi={hi} onHi={setHi} name={p.name} />
      <ol ref={box} className="mt-8 max-h-[320px] space-y-2 overflow-y-auto pr-4" aria-live="polite">
        {vis.map((x, i) => {
          const A = AGENT_ICONS[x.agent] ?? MessageCircle
          const m = x.moment
          const row = m ? bo.get(String(m.ref?.action ?? '')) : undefined
          const cc = i === 0 || vis[i - 1].chapter !== x.chapter ? costs.get(x.chapter) : undefined
          const live = i === vis.length - 1 && playing
          return (
            <li key={i} className="contents">
            {cc && (
              <p className="mt-4 flex items-center gap-8 rounded-8 bg-adm-hover px-8 py-2 text-11 font-semibold text-adm-ink-2" data-sim-log-chapter>
                <span>Chapter {cc.ch}</span>
                <span className="font-normal text-adm-muted">{cc.minutes} min{cc.builds > 1 ? ` · ${cc.builds} builds` : ''}{cc.played ? '' : ' · not played'}</span>
                <span className="ml-auto tabular-nums" data-sim-chapter-cost>{usd(cc.usd)}</span>
              </p>
            )}
            <div
              data-row={i}
              onClick={() => setHi(hi === i ? null : i)}
              className={`grid cursor-pointer grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-8 rounded-8 px-8 py-4 text-12 ${hi === i ? 'bg-adm-s1/20 ring-1 ring-adm-s1' : live ? 'bg-adm-s1/10' : 'hover:bg-adm-hover'}`}
              data-sim-log-row={x.who}
            >
              <span className="tabular-nums text-adm-muted">D{x.day} · ch{x.chapter}</span>
              <span className="flex min-w-0 items-center gap-6">
                <A size={13} className={`shrink-0 ${x.who === 'ai' ? 'text-adm-info-ink' : 'text-adm-muted'}`} aria-label={x.agent} />
                {x.who === 'ai' ? (
                  <>
                    <span className={`shrink-0 rounded-full px-6 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${x.mark === 'insight' ? 'bg-adm-gold/25 text-adm-ink' : x.mark === 'uplift' ? 'bg-adm-s1/15 text-adm-info-ink' : 'bg-adm-hover text-adm-muted'}`}>AI</span>
                    <span className="shrink-0 font-medium text-adm-ink">{x.label}</span>
                    <span className="truncate text-adm-ink-2">{x.why}</span>
                    {x.follow && x.follow.at < shown && <span className={`shrink-0 text-11 italic tabular-nums ${x.follow.points > 0 ? 'text-adm-good-ink' : x.follow.points < 0 ? 'text-adm-critical-ink' : 'text-adm-muted'}`} title={`Then: the next ${x.follow.n} moments of ${p.name} scored ${signed(x.follow.points)} in total. What followed, not what it caused.`} data-sim-follow>then {signed(x.follow.points) || '0'}</span>}
                  </>
                ) : (
                  <>
                    <span className="shrink-0 rounded-full bg-adm-hover px-6 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-adm-ink-2">{p.name}</span>
                    <span className="truncate text-adm-ink">{KIND_LABEL[m!.kind]}</span>
                    <span className="shrink-0 tabular-nums text-adm-ink-2">{pct(m!.p)} → {kindVerb(m!)}{m!.moodDelta != null ? ` (${m!.moodDelta >= 0 ? '+' : ''}${m!.moodDelta})` : ''}</span>
                  </>
                )}
              </span>
              <span className="flex items-center gap-4">
                <span className={`min-w-[44px] rounded-full px-6 py-1 text-center text-11 font-semibold tabular-nums ${x.points > 0 ? 'bg-adm-good/20 text-adm-good-ink' : x.points < 0 ? 'bg-adm-critical/15 text-adm-critical-ink' : 'bg-adm-hover text-adm-muted'}`} title={x.why} data-sim-points>{x.who === 'ai' || x.points === 0 ? '0' : signed(x.points)}</span>
                {m ? (m.hit ? <Check size={14} className="text-adm-good-ink" aria-label="forecast right" /> : <X size={14} className="text-adm-critical-ink" aria-label="forecast wrong" />) : <span className="inline-block w-14" aria-hidden="true" />}
                <InfoTip label={`row ${i + 1}`}>
                  {m ? (
                    <>
                      <span className="block font-semibold">{WHY_SHORT[m.kind]}</span>
                      {row && <span className="mt-4 block text-adm-ink-2">Playbook {row.id}: {row.rationale}</span>}
                      <span className="mt-4 block text-adm-ink-2">{m.agent} · day {m.day}, chapter {m.chapter}. Guess {pct(m.p)} from a starting {pct(PRIORS[m.kind])} and {p.name}’s past {KIND_LABEL[m.kind].toLowerCase()} moments. Error {m.brier}.{m.moodP !== undefined ? ` Mood change guessed ${m.moodP >= 0 ? '+' : ''}${m.moodP}, off by ${m.moodErr}.` : ''}</span>
                      <span className="mt-4 block"><b>Goal score {signed(m.s.points)}:</b> {m.s.why}. {m.s.detail} Running {signed(m.running)}.</span>
                    </>
                  ) : (
                    <>
                      <span className="block font-semibold">{x.agent} · {x.label}</span>
                      <span className="mt-4 block text-adm-ink-2">{x.detail}</span>
                      <span className="mt-4 block">Scores 0: an AI action is not scored; {p.name}’s next moment is.</span>
                    </>
                  )}
                </InfoTip>
              </span>
            </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** The coach and the agents, each with the running score of the moments they asked for; the one acting now is lit. */
/** U309: the scores that followed the AI's insights and uplifts so far (gold / blue as on the goal line). */
function FollowChips({ rows, shown, name }: { rows: LogRow[]; shown: number; name: string }) {
  const f = useMemo(() => followSummary(rows, shown), [rows, shown])
  const chip = (k: 'insight' | 'uplift', label: string, cls: string) => (
    <span className={`inline-flex items-center gap-4 rounded-full px-8 py-1 text-11 ${cls}`} data-sim-follow-sum={k}>
      {label} · {f[k].n} · then <b className={`tabular-nums ${f[k].mean === null ? '' : f[k].mean! > 0 ? 'text-adm-good-ink' : f[k].mean! < 0 ? 'text-adm-critical-ink' : ''}`}>{f[k].mean === null ? '–' : signed(f[k].mean!) || '0'}</b> avg
    </span>
  )
  return (
    <p className="mt-6 flex flex-wrap items-center gap-6 text-11 text-adm-muted">
      {chip('insight', 'Insights', 'bg-adm-gold/20 text-adm-ink')}
      {chip('uplift', 'Uplifts', 'bg-adm-s1/12 text-adm-ink')}
      <InfoTip label="What followed the AI">The AI’s own rows score 0: we never credit it with a reaction. These chips show what followed instead: for each insight or uplift so far, the sum of {name}’s next {FOLLOW_N} scored moments, averaged. Association, not cause.</InfoTip>
    </p>
  )
}

function AgentDesk({ rows, shown, active }: { rows: LogRow[]; shown: number; active?: string }) {
  const t = deskTotals(rows, shown)
  return (
    <ul className="mt-8 flex flex-wrap gap-6" aria-label="Agent desk" data-sim-desk>
      {DESK.map((a) => {
        const A = AGENT_ICONS[a] ?? MessageCircle
        const on = a === active
        const v = t[a] ?? 0
        return (
          <li key={a} className={`flex items-center gap-6 rounded-full border px-6 py-2 text-11 ${on ? 'border-adm-s1 bg-adm-s1/15' : 'border-adm-line'}`} data-sim-desk-agent={on ? 'active' : 'idle'} title={`${a}: running score of the moments it asked for`}>
            <span className={`inline-flex size-22 items-center justify-center rounded-full ${on ? 'bg-adm-s1-solid text-adm-on-solid' : a === 'Front coach' ? 'bg-adm-s1/15 text-adm-info-ink' : 'bg-adm-hover text-adm-ink-2'}`}><A size={12} aria-hidden="true" /></span>
            <span className="font-medium text-adm-ink">{a}</span>
            <span className={`tabular-nums font-semibold ${v > 0 ? 'text-adm-good-ink' : v < 0 ? 'text-adm-critical-ink' : 'text-adm-muted'}`}>{v === 0 ? '0' : signed(v)}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** The graph: who hands off to whom in one chapter (coach and agents), plus the roster. The harness is not built yet. */
export function AgentGraph({ p, ch }: { p: Persona; ch: number }) {
  const c = p.chapters.find((x) => x.n === ch) ?? p.chapters[0]
  const f = agentFlow(c)
  const spoke = new Set(f.agents)
  return (
    <section aria-label="Agent graph" className={`${CARD} min-w-0`} data-sim-graph>
      <h3 className={SIM_H3}>
        <Route size={15} aria-hidden="true" /> Agent graph · chapter {c.n} · {f.handoffs} handoffs
        <InfoTip label="Graph">Who takes the turn after whom in this chapter, in order: the coach and the agents behind it (repeats folded). Builds come from AKP & Lego and Audio & Cache when the chapter is played. Follows the log. The harness (running the real agents on this graph) is later: not built.</InfoTip>
      </h3>
      <ol className="mt-8 flex flex-wrap items-center gap-4 text-11">
        {f.agents.map((a, i) => {
          const A = AGENT_ICONS[a] ?? MessageCircle
          return (
            <li key={i} className="inline-flex items-center gap-4">
              {i > 0 && <span aria-hidden="true" className="text-adm-axis">→</span>}
              <span className={`inline-flex items-center gap-4 rounded-full px-8 py-2 font-medium ${a === 'Front coach' ? 'bg-adm-s1/15 text-adm-info-ink' : 'bg-adm-hover text-adm-ink'}`}><A size={12} aria-hidden="true" />{a}</span>
            </li>
          )
        })}
      </ol>
      <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-11 text-adm-muted" aria-label="Roster">
        {ROSTER.map((a) => {
          const A = AGENT_ICONS[a]
          return <li key={a} className={`inline-flex items-center gap-4 ${spoke.has(a) ? 'text-adm-ink' : ''}`}><A size={11} aria-hidden="true" />{a}</li>
        })}
        <li className="inline-flex items-center gap-4 rounded-full border border-dashed border-adm-line px-6">Harness · later</li>
      </ul>
    </section>
  )
}

/* =============================================================== Data used */

const SOURCE_ICON: Record<string, LucideIcon> = { 'apple-health': Watch, 'health-connect': Activity, garmin: Watch, todoist: ListChecks, 'google-calendar': CalendarDays }
const SOURCE_NAME: Record<string, string> = { 'apple-health': 'Apple Health', 'health-connect': 'Health Connect', garmin: 'Garmin Connect', todoist: 'Todoist', 'google-calendar': 'Google Calendar' }
const DIM_ICON: Record<Dim, LucideIcon> = { Script: ScrollText, Voice: Mic, Music: Music, Image: ImageIcon }

export function DataUsed({ d, life }: { d: SimData; life?: ReactNode }) {
  const table = d.dataSources?.table ?? {}
  const sourceIds = [...new Set(Object.values(table).flatMap((x) => Object.keys(x.consent)))]
  const plans = Object.values(d.plans)
  const akps = new Map<string, { dim: Dim; name: string }>()
  for (const p of d.personas) for (const c of p.chapters) for (const a of c.akps) akps.set(a.id, { dim: a.dim, name: a.name })
  const dims = (['Script', 'Voice', 'Music', 'Image'] as Dim[]).map((dim) => ({ dim, n: [...akps.values()].filter((a) => a.dim === dim).length }))
  const reached = d.coverage.filter((c) => c.reached.length).length
  const th = 'px-8 py-6 text-left text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted'
  const td = 'px-8 py-6 align-top'
  return (
    <div className={SIM_TAB} data-sim-dataused>
      <SimSection id="glance" icon={LayoutGrid} title="The run at a glance" sub="What this simulation was made of.">
      <div className="grid gap-12 sm:grid-cols-3 xl:grid-cols-6">
        <Tile icon={Users} label="Personas" value={`${d.personas.length}`} sub="made-up people" />
        <Tile icon={Database} label="Data sources" value={`${sourceIds.length}`} sub="connected, simulated" />
        <Tile icon={Route} label="Brain plans" value={`${plans.length}`} sub="one per bad state" />
        <Tile icon={BookOpen} label="Playbook" value={`${reached}/${d.coverage.length}`} sub="actions reached" tip="The business owner’s 100 actions; every plan carries all 100, reached = at least one person got there." />
        <Tile icon={Blocks} label="AKPs" value={`${akps.size}`} sub="used in chapters" />
        <Tile icon={Dices} label="Seed" value="iter1" sub="same run every time" tip="Every reply, play and check-in is a seeded roll on the persona’s own traits. Rerunning gives the same file byte for byte (generator --check)." />
      </div>
      <p className="mt-8 flex items-center gap-6 text-11 text-adm-muted" data-sim-graph-health>
        <Route size={12} aria-hidden="true" />
        Graph health · {GRAPH_HEALTH.nodes.toLocaleString('en-US')} nodes · {GRAPH_HEALTH.edges.toLocaleString('en-US')} edges · {GRAPH_HEALTH.passed}/{GRAPH_HEALTH.of} checks passed · v{GRAPH_HEALTH.version.slice(0, 8)}
        <InfoTip label="Graph health">The knowledge graph the simulation reads (series-b/graph/graph.json): needs, StateFlips, the admin catalogue’s {GRAPH_HEALTH.wellness.toLocaleString('en-US')} practices, plans, stages, people, sources and coach modules. Checks: no duplicate, no dangling edge, no orphan, typed only, every lead has a plain name, every plan practice reachable from its need ({GRAPH_HEALTH.viaReviewed} of {GRAPH_HEALTH.checkedLeads} only through a reviewed edge).</InfoTip>
      </p>
      <p className="mt-4 flex flex-wrap items-center gap-6 text-11 text-adm-muted" data-sim-graph-quality>
        <ListChecks size={12} aria-hidden="true" />
        Graph quality · {GRAPH_QUALITY.queue.size.toLocaleString('en-US')} to review · {GRAPH_QUALITY.counts.suspectTags} tags by words · {GRAPH_QUALITY.counts.missingDefinition} templated definitions · {GRAPH_QUALITY.counts.orphanPractices} orphan practices · {GRAPH_QUALITY.counts.duplicates} duplicates · {GRAPH_QUALITY.trend ? 'vs previous version' : 'first audit'}
        <InfoTip label="Graph quality">The whole admin catalogue ({GRAPH_QUALITY.catalogue.total.toLocaleString('en-US')} rows), audited by lib/world/graph-quality.mjs: duplicates, casing, missing fields, enums, ids, links and cycles, orphans, StateFlip coverage, tags matched by a word rather than by meaning, provenance ({GRAPH_QUALITY.counts.unreviewedRows.toLocaleString('en-US')} rows not reviewed yet). Items needing a person are ranked by impact in graph/review-queue.csv; safe fixes ({GRAPH_QUALITY.counts.overlayOps}) sit in graph/curation.json, never in the admin. Report: graph/QUALITY.md.</InfoTip>
      </p>
      </SimSection>

      <SimSection id="people-used" icon={Users} title="The people" sub="Who the 10 made-up people are, how they type, and what happens in their lives.">
      <section aria-label="Personas used" className="flex min-w-0 flex-col gap-12">
        <h3 className={SIM_H3}><Users size={15} aria-hidden="true" /> Personas</h3>
        <div className="overflow-x-auto rounded-12 border border-adm-line bg-adm-surface">
          <table className="w-full min-w-[820px] text-12">
            <thead className="border-b border-adm-line"><tr><th className={th}>Person</th><th className={th}>Bad state</th><th className={th}>Voice</th><th className={th}>Traits</th><th className={th}>Sources</th><th className={th}>Plan</th></tr></thead>
            <tbody>
              {d.personas.map((p) => (
                <tr key={p.id} className="border-b border-adm-line last:border-0" data-sim-persona-row>
                  <td className={td}><b className="text-adm-ink">{p.name}</b> <span className="text-adm-muted">{p.age} · {p.job}</span></td>
                  <td className={td}>{p.badState ? <span className="inline-flex items-center gap-4">{p.badState.severity} · {p.badState.triggerLabel ?? p.badState.trigger}{p.badState.why && <InfoTip label={`${p.name}’s bad state`}>{p.badState.why}</InfoTip>}</span> : '–'}</td>
                  <td className={td}>{p.voice ? <span className="inline-flex items-center gap-4">{p.voice.line}<InfoTip label={`${p.name}’s voice`}>{Object.entries(p.voice.profile).map(([k, v]) => <span key={k} className="block"><b>{k}:</b> {v}</span>)}</InfoTip></span> : '–'}</td>
                  <td className={td}><span className="flex flex-wrap gap-4">{p.traits.map((t) => <span key={t} className="rounded-full bg-adm-hover px-6 py-2 text-11">{t}</span>)}</span></td>
                  <td className={td}>
                    <span className="flex flex-wrap gap-4">
                      {p.consent && Object.keys(p.consent).length === 0 && <span className="text-adm-muted">none</span>}
                      {p.consent && Object.entries(p.consent).map(([id, st]) => {
                        const I = SOURCE_ICON[id] ?? Database
                        return <Link key={id} to={`/admin/source-impact/${id}`} title={`${SOURCE_NAME[id] ?? id} · ${st}`} className={`inline-flex items-center gap-4 rounded-full border px-6 py-2 text-11 text-adm-info-ink hover:bg-adm-hover ${st === 'connected' ? 'border-adm-line' : 'border-dashed border-adm-line line-through'}`}><I size={11} aria-hidden="true" />{SOURCE_NAME[id] ?? id}</Link>
                      })}
                    </span>
                  </td>
                  <td className={td}><span className="tabular-nums">{p.plan.title} · {p.plan.flipChapter} ch · {p.plan.days} d</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Mod id="personaVoice"><PersonaVoices d={d} /></Mod>
      {life}
      </SimSection>

      <SimSection id="inputs" icon={Database} title="Data, plans and practices" sub="The data sources, the AI’s plans, the playbook and the practices the chapters used.">
      <div className="grid gap-24 lg:grid-cols-2">
        <section aria-label="Data sources used" className="flex min-w-0 flex-col gap-12">
          <h3 className={SIM_H3}><Database size={15} aria-hidden="true" /> Data sources<InfoTip label="Data sources">Which person has which source is our assumption, read from their story. Every signal is simulated. Open a source for what it lets the brain do and its impact on AKPs and wellness.</InfoTip></h3>
          <ul className="grid gap-12 sm:grid-cols-2">
            {sourceIds.map((id) => {
              const I = SOURCE_ICON[id] ?? Database
              const users = d.personas.filter((p) => p.consent && id in p.consent)
              const live = users.filter((p) => p.consent![id] === 'connected').length
              return (
                <li key={id}>
                  <Link to={`/admin/source-impact/${id}`} className={`${CARD} flex items-center gap-10 hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1`} data-sim-source-link>
                    <I size={18} className="shrink-0 text-adm-ink-2" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block font-semibold text-adm-ink">{SOURCE_NAME[id] ?? id}</span>
                      <span className="block text-11 text-adm-muted">{users.map((u) => u.name).join(', ')} · {live} live</span>
                    </span>
                    <span className="ml-auto text-11 text-adm-info-ink">Impact →</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
        <section aria-label="Brain plans used" className="flex min-w-0 flex-col gap-12">
          <h3 className={SIM_H3}><Route size={15} aria-hidden="true" /> Brain plans (StateFlips)</h3>
          <ul className="flex flex-col gap-8 text-12">
            {plans.map((pl) => (
              <li key={pl.key} className="flex items-center gap-8 rounded-8 border border-adm-line bg-adm-surface px-12 py-8">
                <span className="min-w-0 flex-1 truncate"><b className="text-adm-ink">{pl.title}</b> <span className="text-adm-muted">· {pl.severity} · {pl.triggerLabel ?? pl.trigger}</span></span>
                <span className="shrink-0 tabular-nums text-adm-ink-2">{pl.flipChapter} ch</span>
                <span className="shrink-0 text-adm-muted">{d.personas.filter((p) => p.plan.key === pl.key).map((p) => p.name).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-24 lg:grid-cols-2">
        <section aria-label="Playbook coverage" className="flex min-w-0 flex-col gap-12">
          <h3 className={SIM_H3}><BookOpen size={15} aria-hidden="true" /> Business-owner playbook · 100 actions<InfoTip label="Playbook coverage">One square per action, in playbook order. Hover for the action, its chapter and how many of the 10 people reached it.</InfoTip></h3>
          <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-2" role="list" aria-label="Actions reached">
            {d.coverage.map((c) => {
              const n = c.reached.length
              return <span key={c.id} role="listitem" title={`${c.id} · ch ${c.chapter} · ${c.action} · ${n}/10 reached`} className="aspect-square rounded-2 bg-adm-s1" style={{ opacity: n ? 0.25 + (0.75 * n) / 10 : 0.08 }} />
            })}
          </div>
          <p className="text-11 text-adm-muted">In order, action 001 to 100 · darker = more people reached it</p>
        </section>
        <section aria-label="AKPs used" className="flex min-w-0 flex-col gap-12">
          <h3 className={SIM_H3}><Blocks size={15} aria-hidden="true" /> Practices (AKPs) in chapters</h3>
          <ul className="grid grid-cols-2 gap-12 sm:grid-cols-4">
            {dims.map((x) => {
              const I = DIM_ICON[x.dim]
              return <li key={x.dim} className={CARD}><p className={HEAD}><I size={12} aria-hidden="true" />{x.dim}</p><p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{x.n}</p></li>
            })}
          </ul>
        </section>
      </div>

      </SimSection>

      <SimSection id="rules" icon={Ruler} title="Metrics, rules and assumptions" sub="What the AI brain measures, and the rules and assumptions the run follows.">
      <Mod id="metricRegistry"><MetricRegistry /></Mod>
      <section aria-label="Rules and assumptions" className="flex min-w-0 flex-col gap-12">
        <h3 className={SIM_H3}><ShieldAlert size={15} aria-hidden="true" /> Rules and assumptions</h3>
        <ul className="grid gap-12 text-12 sm:grid-cols-2 xl:grid-cols-3">
          {RULES.map((r) => (
            <li key={r.t} className={`${CARD} flex items-start gap-8`}>
              <r.icon size={14} className="mt-2 shrink-0 text-adm-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1 text-adm-ink">{r.t}</span>
              <span className={`shrink-0 rounded-full px-6 py-2 text-11 font-medium ${r.kind === 'rule' ? 'bg-adm-hover text-adm-ink-2' : 'bg-adm-warning/18 text-adm-ink'}`}>{r.kind}</span>
              <InfoTip label={r.t}>{r.more}</InfoTip>
            </li>
          ))}
        </ul>
      </section>
      </SimSection>
    </div>
  )
}

const d0note = 'The sources each persona has connected are ours, read from their written story; every signal is simulated.'
const RULES: { t: string; kind: 'rule' | 'assumed'; icon: LucideIcon; more: string }[] = [
  { t: 'No chapter skipped', kind: 'rule', icon: ListChecks, more: 'Every person runs every chapter of their plan until the StateFlip, safety or stopping. All 100 playbook actions are planned for every plan.' },
  { t: 'Reality from the persona only', kind: 'rule', icon: Dices, more: 'Replies, plays and check-ins come from each persona’s traits and seeded rolls. The brain’s predictions never feed them.' },
  { t: 'No tuning to look good', kind: 'rule', icon: Target, more: 'Priors and rules are set before the run and kept when the result is worse (the mood guess is).' },
  { t: 'Voice of a real person', kind: 'rule', icon: MessageCircle, more: 'Persona text is plain and neutral, the way a real person types: short, no therapy words, no performing. Each typed answer answers what was asked (answer banks per question intent, U307).' },
  { t: 'Goal score weights', kind: 'assumed', icon: Target, more: 'Play 3, typed answer 1, chip 1, rating 1, adds a change 0.5; mood 1 a point vs forecast, capped at ±3. Set before any result, not tuned.' },
  { t: 'AI cost per chapter', kind: 'assumed', icon: Database, more: 'The cost model’s estimate (Balanced, stage 1) at each chapter’s own minutes; one build per chapter offered, one more per swap tweak; chat turns not priced.' },
  { t: 'Wellness map mapping', kind: 'assumed', icon: Route, more: 'Which building block each lead practice and tweak stands for is our mapping; a lit block shows association with a better check-in, not cause.' },
  { t: 'Starting guesses', kind: 'assumed', icon: Brain, more: `Before knowing a person: play ${pct(PRIORS.play)}, typed answer ${pct(PRIORS['reply-typed'])}, chip ${pct(PRIORS['reply-chips'])}, rating ${pct(PRIORS.checkin)}, adds a change ${pct(PRIORS.suggestion)}, mood +${MOOD_PRIOR}. Weight ${PRIOR_WEIGHT} (yes/no) and ${MOOD_PRIOR_WEIGHT} (mood) past moments.` },
  { t: 'Who has which source', kind: 'assumed', icon: Database, more: d0note },
  { t: 'Talk, tap and play chances', kind: 'assumed', icon: Users, more: 'Each persona’s chance to type, tap and play, and the wording of each message.' },
  { t: 'Experiments taken half as often', kind: 'assumed', icon: Blocks, more: 'On the change sheet, each experiment is added if roll < tap × 0.5, only when the person picked a change.' },
  { t: 'Daily routine and clock times', kind: 'assumed', icon: CalendarDays, more: 'Day 1 is a Monday; chat in their evening, chapter at bedtime or their slot, reminders at 21:00 unless the brain moved them.' },
]
