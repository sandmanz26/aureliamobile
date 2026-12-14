import { BookOpen, CalendarDays, CalendarRange, Coins, Gauge, GitCompare, Layers, Percent, RotateCcw, Target, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Badge, Panel, inputClass } from '../../components/ui'
import { STATEFLIP_DIMENSIONS, stateFlipById, stateFlips } from '../../data/stateFlips'
import { CURATED_FLIP_IDS, DEFAULT_MINUTES_PER_DAY, SLEEP_FLIP_ID } from '../../data/chapters'
import {
  BAD_SCORE,
  chapterEconomics,
  FLIP_WINDOW_WEEKS,
  GOOD_SCORE,
  metricLinesOverTime,
  MILESTONES,
  PHASE_NAME,
  PHASES,
  TIERS,
  trajectoryView,
  versionCompare,
  type ChapterEconRow,
  type Tier,
  type TimeAxis,
  type TrajectoryView,
  type VersionSide,
} from '../../data/stateFlipDepth'
import { layerAt, type Layer } from '../../data/stateFlipSleep'
import type { Stage } from '../../data/costModel'

/*
 * StateFlip depth (U217, J304; A3, A52, A31): the trajectory with sliders for
 * any StateFlip, each chapter's cost and predicted uplift, today vs the
 * repetitions proposal, and the three metric lines over chapters or weeks.
 * Every number is read from data/stateFlipDepth.ts. Charts draw at the
 * container's real width, so text stays legible at 402px.
 */

const PHASE_FILL: Record<Layer, string> = { mood: 'var(--color-adm-s3)', habit: 'var(--color-adm-s4)', skill: 'var(--color-adm-s1)' }
const usd = (x: number, d = 2) => (Number.isFinite(x) ? `$${x.toFixed(d)}` : '–')
const pct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '–')
const pts = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : '–')

function useWidth<T extends HTMLElement>(fallback = 360) {
  const ref = useRef<T>(null)
  const [w, setW] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const set = () => setW(Math.max(260, Math.round(el.getBoundingClientRect().width)))
    set()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function Modelled() {
  return <Badge tone="serious">Modelled</Badge>
}

function PhaseKey() {
  return (
    <ul className="flex flex-wrap gap-x-12 gap-y-4 text-11 text-adm-ink-2" aria-label="Phases">
      {PHASES.map((p) => (
        <li key={p} className="inline-flex items-center gap-4">
          <span className="inline-block size-8 rounded-2" style={{ background: PHASE_FILL[p] }} aria-hidden="true" />
          {PHASE_NAME[p]}
        </li>
      ))}
    </ul>
  )
}

function Tile({ icon, label, value, sub }: { icon: ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-10">
      <dt className="flex items-center gap-4 text-11 text-adm-muted">
        <span aria-hidden="true" className="text-adm-muted">{icon}</span>
        {label}
      </dt>
      <dd className="text-18 font-semibold tabular-nums leading-tight text-adm-ink">{value}</dd>
      {sub && <dd className="text-11 text-adm-muted">{sub}</dd>}
    </div>
  )
}

function Slider({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  return (
    <label className="flex min-w-0 flex-col gap-4 text-11 font-medium text-adm-muted">
      <span className="flex items-baseline justify-between gap-6">
        {label}
        <span className="text-12 font-semibold tabular-nums text-adm-ink">{fmt(value)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-adm-ink" aria-label={label} />
    </label>
  )
}

function Seg<T extends string | number>({ label, options, value, onChange }: { label: string; options: { v: T; t: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 text-11 font-medium text-adm-muted">
      {label}
      <div className="flex gap-2 self-start rounded-8 border border-adm-line bg-adm-bg p-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)} className={`rounded-4 px-8 py-4 text-12 font-medium ${value === o.v ? 'bg-adm-hover text-adm-ink' : 'text-adm-muted hover:text-adm-ink'}`}>
            {o.t}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ================================================== A3: the trajectory */

const AXIS_OPTIONS: { v: TimeAxis; t: string }[] = [
  { v: 'chapters', t: 'Chapters' },
  { v: 'weeks', t: 'Weeks' },
]

function TrajectoryChart({ v, axis }: { v: TrajectoryView; axis: TimeAxis }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const h = 232
  const pl = 34
  const pr = 44
  const pt = 12
  const pb = 34
  const xs = v.points.map((p) => (axis === 'chapters' ? p.chapter : p.day / v.daysPerWeek))
  const xMax = Math.max(1, xs[xs.length - 1])
  const x = (i: number) => pl + (xs[i] / xMax) * (w - pl - pr)
  const y = (s: number) => pt + (1 - s / 100) * (h - pt - pb)
  const tickStep = (n: number) => (n <= 8 ? 1 : n <= 20 ? 2 : n <= 50 ? 5 : n <= 100 ? 10 : 20)
  const step = tickStep(xMax)
  const ticks: number[] = []
  for (let t = 0; t <= xMax + 1e-9; t += step) ticks.push(t)
  const bands: { from: number; to: number; fill: string }[] = [
    { from: 0, to: 45, fill: PHASE_FILL.mood },
    { from: 45, to: 65, fill: PHASE_FILL.habit },
    { from: 65, to: 85, fill: PHASE_FILL.skill },
    { from: 85, to: 100, fill: 'var(--color-adm-good)' },
  ]
  const onMove = (clientX: number, rect: DOMRect) => {
    const px = clientX - rect.left
    let best = 0
    let gap = Infinity
    v.points.forEach((_, i) => {
      const g = Math.abs(x(i) - px)
      if (g < gap) {
        gap = g
        best = i
      }
    })
    setHover(best)
  }
  const hp = hover !== null ? v.points[hover] : null
  return (
    <div ref={ref} className="relative min-w-0">
      <svg
        width={w}
        height={h}
        role="img"
        aria-label={`Score from ${v.start} to ${v.target} over ${v.chapters} chapters (${v.weeks} weeks); X at chapter ${v.reach.X}, Y at ${v.reach.Y}, Z at ${v.reach.Z}`}
        className="block touch-none"
        onPointerMove={(e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setHover(null)}
      >
        {bands.map((b) => (
          <rect key={b.from} x={pl} width={w - pl - pr} y={y(b.to)} height={y(b.from) - y(b.to)} fill={b.fill} opacity={0.1} />
        ))}
        {[0, 25, 50, 75, 100].map((s) => (
          <text key={s} x={pl - 6} y={y(s) + 4} textAnchor="end" className="fill-adm-muted text-11 tabular-nums">
            {s}
          </text>
        ))}
        {MILESTONES.map((m) => (
          <g key={m.id}>
            <line x1={pl} x2={w - pr} y1={y(m.threshold)} y2={y(m.threshold)} className="stroke-adm-axis" strokeDasharray="3 3" strokeWidth={1} />
            <text x={w - pr + 6} y={y(m.threshold) + 4} className="fill-adm-ink text-11 font-semibold">
              {m.id} {m.threshold}
            </text>
          </g>
        ))}
        {ticks.map((t) => (
          <text key={t} x={pl + (t / xMax) * (w - pl - pr)} y={h - pb + 16} textAnchor="middle" className="fill-adm-ink-2 text-11 tabular-nums">
            {t}
          </text>
        ))}
        <text x={pl + (w - pl - pr) / 2} y={h - 4} textAnchor="middle" className="fill-adm-muted text-11">
          {axis === 'chapters' ? 'Chapter' : `Week (${v.daysPerWeek} listening days a week)`}
        </text>
        {v.points.slice(1).map((p, i) => (
          <line key={p.chapter} x1={x(i)} y1={y(v.points[i].score)} x2={x(i + 1)} y2={y(Math.min(100, p.score))} stroke={PHASE_FILL[layerAt(v.points[i].score)]} strokeWidth={3} strokeLinecap="round" />
        ))}
        {MILESTONES.map((m) => {
          const k = v.reach[m.id]
          if (!Number.isFinite(k) || k <= 0 || k >= v.points.length) return null
          return (
            <g key={m.id}>
              <circle cx={x(k)} cy={y(Math.min(100, v.points[k].score))} r={5} className="fill-adm-surface stroke-adm-ink" strokeWidth={2} />
              <text x={x(k)} y={y(Math.min(100, v.points[k].score)) - 9} textAnchor="middle" className="fill-adm-ink text-11 font-semibold">
                {m.id}
              </text>
            </g>
          )
        })}
        {hp && hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pt} y2={h - pb} className="stroke-adm-axis" strokeWidth={1} />}
      </svg>
      {hp && (
        <div className="pointer-events-none absolute top-0 left-[40px] rounded-8 border border-adm-line bg-adm-surface px-8 py-6 text-11 tabular-nums text-adm-ink-2 shadow-sm">
          <p className="font-semibold text-adm-ink">{hp.chapter === 0 ? 'Start' : `Chapter ${hp.chapter}`} · score {pts(hp.score)}</p>
          {hp.chapter > 0 && (
            <p>
              Day {hp.day} · week {hp.week} · {usd(hp.spent)} spent
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/** A3: score over chapters for any StateFlip, with sliders and a cost-and-days readout. Give it key={flipId} so the sliders reset with the StateFlip. */
export function FlipTrajectory({ flipId, compact = false }: { flipId: string; compact?: boolean }) {
  const first = useMemo(() => trajectoryView({ flipId }), [flipId])
  const [start, setStart] = useState(first?.start ?? BAD_SCORE)
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES_PER_DAY)
  const [days, setDays] = useState(7)
  const [tier, setTier] = useState<Tier>('balanced')
  const [axis, setAxis] = useState<TimeAxis>('chapters')
  const v = useMemo(() => trajectoryView({ flipId, start, minutesPerDay: minutes, daysPerWeek: days, tier }), [flipId, start, minutes, days, tier])
  if (!v || !first) return null
  const moved = start !== first.start || minutes !== DEFAULT_MINUTES_PER_DAY || days !== 7 || tier !== 'balanced'
  return (
    <div className="flex min-w-0 flex-col gap-12" data-flip-trajectory={flipId}>
      <div className="flex flex-wrap items-center gap-6">
        <Modelled />
        <Badge tone={CURATED_FLIP_IDS.includes(v.basis.flip.id) ? 'good' : v.basis.hasChapterPlan ? 'warning' : 'neutral'}>{v.basis.flip.id === SLEEP_FLIP_ID ? 'Full chapter plan' : CURATED_FLIP_IDS.includes(v.basis.flip.id) ? 'Curated chapter plan · costs on the model path' : v.basis.hasChapterPlan ? 'Model-composed draft plan · awaiting wellness review' : 'Model path · no AKP plan per chapter'}</Badge>
        {moved && (
          <button
            type="button"
            onClick={() => {
              setStart(first.start)
              setMinutes(DEFAULT_MINUTES_PER_DAY)
              setDays(7)
              setTier('balanced')
            }}
            className="ml-auto inline-flex items-center gap-4 rounded-8 border border-adm-line px-8 py-4 text-11 text-adm-ink-2 hover:bg-adm-hover"
          >
            <RotateCcw size={12} aria-hidden="true" /> Reset
          </button>
        )}
      </div>
      <div className={`grid gap-10 ${compact ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
        <Slider label="Start score" value={start} min={0} max={GOOD_SCORE - 1} step={1} onChange={setStart} fmt={(x) => `${x}`} />
        <Slider label="Minutes a day" value={minutes} min={5} max={60} step={5} onChange={setMinutes} fmt={(x) => `${x} min`} />
        <Slider label="Days a week" value={days} min={1} max={7} step={1} onChange={setDays} fmt={(x) => `${x}`} />
        <div className={compact ? 'col-span-2' : 'col-span-2 lg:col-span-1'}>
          <Seg label="Price tier" options={TIERS.map((t) => ({ v: t.id, t: t.name }))} value={tier} onChange={setTier} />
        </div>
      </div>
      {v.reason ? (
        <p className="rounded-8 border border-adm-line bg-adm-bg p-10 text-12 text-adm-ink-2">{v.reason}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <PhaseKey />
            <Seg label="Axis" options={AXIS_OPTIONS} value={axis} onChange={setAxis} />
          </div>
          <TrajectoryChart v={v} axis={axis} />
          <dl className={`grid gap-8 ${compact ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-6'}`} data-trajectory-readout>
            <Tile icon={<BookOpen size={12} />} label="Chapters" value={`${v.chapters}`} sub={MILESTONES.map((m) => `${m.id} ${v.reach[m.id] > 0 ? v.reach[m.id] : 'past'}`).join(' · ')} />
            <Tile icon={<CalendarDays size={12} />} label="Listening days" value={`${v.days}`} sub={`${v.listeningMinutes} min · ${v.listens} listens`} />
            <Tile icon={<CalendarRange size={12} />} label="Weeks" value={`${v.weeks}`} sub={`${v.daysPerWeek} days a week`} />
            <Tile icon={<Coins size={12} />} label="AI cost, one journey" value={usd(v.journeyCost)} sub={`${usd(v.meanCostPerChapter, 3)} a chapter`} />
            <Tile icon={<Target size={12} />} label="Cost per StateFlip" value={usd(v.costPerFlip)} sub={`3–8 min chapters · ${usd(v.basis.modelCostPerFlip)} at 10 min`} />
            <Tile icon={<Percent size={12} />} label="Chance it works" value={pct(v.basis.chance)} sub={`group of ${v.basis.group}`} />
          </dl>
        </>
      )}
      <p className="text-11 leading-relaxed text-adm-muted">
        {v.basis.basis} Minutes a day change the days, days a week the weeks, the tier the cost; chapters and uplift come from the start score alone. Cost per StateFlip = this path’s cost a chapter × the group’s chapters played ÷ its chance it works; the table’s figure prices every chapter at 10 minutes. Chance is the group’s, from the 1,000 simulated people.
      </p>
    </div>
  )
}

/* ============================================ A52: cost for each chapter */

function ChapterBars({ rows, value, fmt, label }: { rows: ChapterEconRow[]; value: (r: ChapterEconRow) => number; fmt: (v: number) => string; label: string }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const h = 112
  const pl = 44
  const pr = 8
  const pt = 8
  const pb = 20
  const max = Math.max(...rows.map(value), 1e-9)
  const bw = (w - pl - pr) / rows.length
  const y = (v: number) => pt + (1 - v / max) * (h - pt - pb)
  const every = rows.length <= 12 ? 1 : rows.length <= 30 ? 5 : 10
  const r = hover !== null ? rows[hover] : null
  return (
    <div ref={ref} className="relative min-w-0">
      <p className="text-11 font-medium text-adm-muted">{label}</p>
      <svg width={w} height={h} role="img" aria-label={`${label}, chapters 1 to ${rows.length}`} className="block" onPointerLeave={() => setHover(null)}>
        <text x={pl - 6} y={y(max) + 4} textAnchor="end" className="fill-adm-muted text-11 tabular-nums">
          {fmt(max)}
        </text>
        <text x={pl - 6} y={y(0) + 4} textAnchor="end" className="fill-adm-muted text-11 tabular-nums">
          0
        </text>
        <line x1={pl} x2={w - pr} y1={y(0)} y2={y(0)} className="stroke-adm-grid" />
        {rows.map((row, i) => (
          <g key={row.chapter} onPointerEnter={() => setHover(i)}>
            <rect x={pl + i * bw + 0.5} y={y(value(row))} width={Math.max(1, bw - 1)} height={y(0) - y(value(row))} fill={PHASE_FILL[row.phase]} opacity={hover === null || hover === i ? 1 : 0.45} rx={1} />
            <rect x={pl + i * bw} y={pt} width={bw} height={h - pt - pb} fill="transparent" />
            {(row.chapter === 1 || row.chapter % every === 0) && (
              <text x={pl + i * bw + bw / 2} y={h - 4} textAnchor="middle" className="fill-adm-ink-2 text-11 tabular-nums">
                {row.chapter}
              </text>
            )}
          </g>
        ))}
      </svg>
      {r && (
        <div className="pointer-events-none absolute top-0 right-0 rounded-8 border border-adm-line bg-adm-surface px-8 py-6 text-11 tabular-nums text-adm-ink-2 shadow-sm">
          <p className="font-semibold text-adm-ink">
            Chapter {r.chapter} · {PHASE_NAME[r.phase]} · {r.minutes} min × {r.listens}
          </p>
          <p>
            {usd(r.cost, 3)} · +{pts(r.uplift)} points · {pts(r.upliftPerUsd)} points per $
          </p>
        </div>
      )}
    </div>
  )
}

function CumulativeChart({ rows, start }: { rows: ChapterEconRow[]; start: number }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const h = 200
  const pl = 34
  const pr = 12
  const pt = 10
  const pb = 34
  const maxCost = rows[rows.length - 1]?.cumCost ?? 1
  const x = (c: number) => pl + (c / maxCost) * (w - pl - pr)
  const y = (s: number) => pt + (1 - s / 100) * (h - pt - pb)
  const pts2 = [{ c: 0, s: start, phase: rows[0]?.phase ?? 'mood' }, ...rows.map((r) => ({ c: r.cumCost, s: Math.min(100, r.cumScore), phase: r.phase }))]
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxCost)
  return (
    <div ref={ref} className="min-w-0">
      <p className="text-11 font-medium text-adm-muted">Score against AI cost spent, one person</p>
      <svg width={w} height={h} role="img" aria-label={`Cumulative score from ${start} against cumulative cost up to ${usd(maxCost)}`} className="block">
        {[0, 25, 50, 75, 100].map((s) => (
          <g key={s}>
            <line x1={pl} x2={w - pr} y1={y(s)} y2={y(s)} className="stroke-adm-grid" />
            <text x={pl - 6} y={y(s) + 4} textAnchor="end" className="fill-adm-muted text-11 tabular-nums">
              {s}
            </text>
          </g>
        ))}
        {ticks.map((t, i) => (
          <text key={i} x={x(t)} y={h - pb + 16} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} className="fill-adm-ink-2 text-11 tabular-nums">
            {usd(t)}
          </text>
        ))}
        <text x={pl + (w - pl - pr) / 2} y={h - 4} textAnchor="middle" className="fill-adm-muted text-11">
          AI cost spent so far
        </text>
        {pts2.slice(1).map((p, i) => (
          <line key={i} x1={x(pts2[i].c)} y1={y(pts2[i].s)} x2={x(p.c)} y2={y(p.s)} stroke={PHASE_FILL[p.phase]} strokeWidth={3} strokeLinecap="round" />
        ))}
        <line x1={pl} x2={w - pr} y1={y(GOOD_SCORE)} y2={y(GOOD_SCORE)} className="stroke-adm-axis" strokeDasharray="3 3" />
      </svg>
    </div>
  )
}

/** A52: each chapter's cost and predicted uplift, the phase economics and today vs the repetitions proposal. */
export function ChapterEconomicsView({ flipId }: { flipId: string }) {
  const e = useMemo(() => chapterEconomics(flipId), [flipId])
  const vc = useMemo(() => versionCompare(flipId), [flipId])
  if (!e || !vc) return null
  const phases = e.byPhase.filter((p) => p.chapters > 0)
  const maxCpp = Math.max(...phases.map((p) => p.costPerPoint))
  const cheapest = [...phases].sort((a, b) => a.costPerPoint - b.costPerPoint)[0]
  const rowsCompare: { label: string; icon: ReactNode; get: (s: VersionSide) => string }[] = [
    { label: 'Chapters', icon: <BookOpen size={12} />, get: (s) => `${s.chapters}` },
    { label: 'AI cost', icon: <Coins size={12} />, get: (s) => usd(s.aiCost) },
    { label: 'Score lift', icon: <TrendingUp size={12} />, get: (s) => `+${pts(s.lift)}` },
    { label: 'Listens', icon: <Layers size={12} />, get: (s) => `${s.listens}` },
    { label: 'Listening minutes', icon: <Gauge size={12} />, get: (s) => `${s.listeningMinutes}` },
    { label: 'Days', icon: <CalendarDays size={12} />, get: (s) => `${s.days}` },
    { label: 'Rest days', icon: <CalendarDays size={12} />, get: (s) => `${s.restDays}` },
    { label: 'Weeks', icon: <CalendarRange size={12} />, get: (s) => `${s.weeks}` },
    { label: 'Cost per point', icon: <Target size={12} />, get: (s) => usd(s.costPerPoint, 3) },
    { label: 'Points a week', icon: <TrendingUp size={12} />, get: (s) => pts(s.pointsPerWeek) },
  ]
  return (
    <div className="flex min-w-0 flex-col gap-14" data-chapter-economics={flipId}>
      <div className="flex flex-wrap items-center gap-6">
        <Modelled />
        <Badge tone={e.source === 'plan' ? 'good' : 'neutral'}>{e.source === 'plan' ? 'Full chapter plan' : 'Per-phase values · no AKP plan per chapter'}</Badge>
      </div>
      <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
        <Tile icon={<Coins size={12} />} label="AI cost, all chapters" value={usd(e.journeyCost)} sub={`${e.rows.length} chapters, made once each`} />
        <Tile icon={<TrendingUp size={12} />} label="Predicted lift" value={`+${pts(e.totalLift)}`} sub={`${pts(e.start)} → ${pts(e.start + e.totalLift)}`} />
        <Tile icon={<Target size={12} />} label="Cost per point" value={usd(e.costPerPoint, 3)} sub="whole journey" />
        <Tile icon={<Layers size={12} />} label="Cheapest phase" value={cheapest ? PHASE_NAME[cheapest.phase] : '–'} sub={cheapest ? `${usd(cheapest.costPerPoint, 3)} a point` : undefined} />
      </dl>
      <PhaseKey />
      <div className="grid min-w-0 gap-12 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8">
          <ChapterBars rows={e.rows} value={(r) => r.cost} fmt={(v) => usd(v, 2)} label="AI cost of each chapter" />
          <ChapterBars rows={e.rows} value={(r) => r.uplift} fmt={(v) => pts(v)} label="Predicted uplift of each chapter (points)" />
        </div>
        <CumulativeChart rows={e.rows} start={e.start} />
      </div>
      <section className="flex flex-col gap-8" aria-label="Marginal cost per point by phase">
        <h4 className="text-12 font-semibold text-adm-ink">Marginal cost per point, by phase</h4>
        <ul className="flex flex-col gap-6">
          {phases.map((p) => (
            <li key={p.phase} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-8 text-12">
              <span className="font-medium text-adm-ink">{PHASE_NAME[p.phase]}</span>
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex items-center gap-6">
                  <span className="block h-10 rounded-2" style={{ width: `${(p.costPerPoint / maxCpp) * 70}%`, background: PHASE_FILL[p.phase] }} aria-hidden="true" />
                  <span className="tabular-nums font-semibold text-adm-ink">{usd(p.costPerPoint, 3)}</span>
                </div>
                <span className="text-11 tabular-nums text-adm-muted">
                  {p.chapters} chapters · {usd(p.cost)} · +{pts(p.uplift)} points · {p.listens} listens
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <details className="group rounded-8 border border-adm-line">
        <summary className="cursor-pointer px-10 py-8 text-12 font-medium text-adm-ink">Every chapter ({e.rows.length})</summary>
        <div className="overflow-x-auto px-10 pb-10">
          <table className="w-full min-w-[560px] text-left text-12 tabular-nums" data-econ-table>
            <thead className="text-11 text-adm-muted">
              <tr>
                <th className="py-4 pr-8 font-medium">#</th>
                <th className="py-4 pr-8 font-medium">Phase</th>
                <th className="py-4 pr-8 text-right font-medium">Min × listens</th>
                <th className="py-4 pr-8 text-right font-medium">Cost</th>
                <th className="py-4 pr-8 text-right font-medium">Uplift</th>
                <th className="py-4 pr-8 text-right font-medium">Points per $</th>
                <th className="py-4 pr-8 text-right font-medium">Spent so far</th>
                <th className="py-4 text-right font-medium">Score</th>
              </tr>
            </thead>
            <tbody className="text-adm-ink">
              {e.rows.map((r) => (
                <tr key={r.chapter} className="border-t border-adm-line">
                  <td className="py-4 pr-8">{r.chapter}</td>
                  <td className="py-4 pr-8">
                    <span className="inline-flex items-center gap-4">
                      <span className="inline-block size-8 rounded-2" style={{ background: PHASE_FILL[r.phase] }} aria-hidden="true" />
                      {PHASE_NAME[r.phase]}
                    </span>
                  </td>
                  <td className="py-4 pr-8 text-right">
                    {r.minutes} × {r.listens}
                  </td>
                  <td className="py-4 pr-8 text-right">{usd(r.cost, 3)}</td>
                  <td className="py-4 pr-8 text-right">+{pts(r.uplift)}</td>
                  <td className="py-4 pr-8 text-right">{pts(r.upliftPerUsd)}</td>
                  <td className="py-4 pr-8 text-right">{usd(r.cumCost)}</td>
                  <td className="py-4 text-right">{pts(r.cumScore)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <section className="flex flex-col gap-8" aria-label="Today vs the repetitions proposal">
        <h4 className="flex items-center gap-6 text-12 font-semibold text-adm-ink">
          <GitCompare size={14} aria-hidden="true" /> Today vs the repetitions proposal
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[300px] max-w-[560px] text-left text-12 tabular-nums" data-version-compare>
            <thead className="text-11 text-adm-muted">
              <tr>
                <th className="py-4 pr-8 font-medium" />
                <th className="py-4 pr-8 text-right font-medium">Today</th>
                <th className="py-4 text-right font-medium">Proposal</th>
              </tr>
            </thead>
            <tbody>
              {rowsCompare.map((r) => {
                const a = r.get(vc.today)
                const b = r.get(vc.proposal)
                return (
                  <tr key={r.label} className="border-t border-adm-line">
                    <th scope="row" className="py-4 pr-8 font-normal text-adm-ink-2">
                      <span className="inline-flex items-center gap-4">
                        <span className="text-adm-muted" aria-hidden="true">{r.icon}</span>
                        {r.label}
                      </span>
                    </th>
                    <td className="py-4 pr-8 text-right text-adm-ink">{a}</td>
                    <td className={`py-4 text-right ${a === b ? 'text-adm-muted' : 'font-semibold text-adm-ink'}`}>{b}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-11 text-adm-muted">
          Same chapters, minutes, listens and uplift; the proposal (a rest day a week, an easier first week, a lighter fourth week, spaced re-listens) lays them on different days, so only time moves. Not applied. Weeks are calendar weeks; {DEFAULT_MINUTES_PER_DAY} minutes a day.
        </p>
      </section>
      <p className="text-11 leading-relaxed text-adm-muted">
        A chapter’s cost = its own minutes (3, 4, 6 or 8) priced at Balanced for each medium: script, voice, music, image (video 0). A re-listen makes no new content, so listens change time, not cost. Uplift = the model’s score step for that chapter{e.source === 'plan' ? ', from the sleep plan.' : ', from the per-phase speeds of the one model.'}
      </p>
    </div>
  )
}

/* ============================================ A31: metric lines over time */

const ML_SERIES: { key: 'spentShare' | 'density' | 'velocity' | 'flipped'; label: string; stroke: string; dash?: string }[] = [
  { key: 'spentShare', label: 'Compute cost spent', stroke: 'var(--color-adm-s1)' },
  { key: 'density', label: 'Causal AI density', stroke: 'var(--color-adm-s2)' },
  { key: 'velocity', label: 'Causal AI velocity', stroke: 'var(--color-adm-s3)', dash: '6 4' },
  { key: 'flipped', label: 'Sleep group flipped', stroke: 'var(--color-adm-good)' },
]

/** A31: the three metric lines re-indexed by chapter or by calendar week. */
export function MetricLinesOverTime() {
  const [axis, setAxis] = useState<TimeAxis>('weeks')
  const [stage, setStage] = useState<Stage>(1)
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES_PER_DAY)
  const [days, setDays] = useState(7)
  const m = useMemo(() => metricLinesOverTime({ axis, stage, minutesPerDay: minutes, daysPerWeek: days }), [axis, stage, minutes, days])
  const [ref, w] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const h = 240
  const pl = 40
  const pr = 12
  const pt = 12
  const pb = 34
  const n = m.points.length - 1
  const x = (i: number) => pl + (i / Math.max(1, n)) * (w - pl - pr)
  const y = (v: number) => pt + (1 - v) * (h - pt - pb)
  const every = n <= 14 ? 1 : n <= 40 ? 5 : 10
  const win = axis === 'weeks' && FLIP_WINDOW_WEEKS <= n ? m.points[FLIP_WINDOW_WEEKS] : null
  const hp = hover !== null ? m.points[hover] : null
  const last = m.points[n]
  return (
    <div className="flex min-w-0 flex-col gap-12" data-metric-lines-time>
      <div className="flex flex-wrap items-center gap-6">
        <Modelled />
        <span className="text-11 text-adm-muted">Sleep group, {axis === 'weeks' ? `${minutes} min a day, ${days} days a week` : 'each person’s chapters'}</span>
      </div>
      <div className="grid grid-cols-2 gap-10 lg:grid-cols-4">
        <Seg label="Axis" options={AXIS_OPTIONS} value={axis} onChange={setAxis} />
        <Seg label="Causal AI stage" options={([1, 2, 3] as Stage[]).map((s) => ({ v: s, t: `${s}` }))} value={stage} onChange={setStage} />
        {axis === 'weeks' && <Slider label="Minutes a day" value={minutes} min={5} max={60} step={5} onChange={setMinutes} fmt={(v) => `${v} min`} />}
        {axis === 'weeks' && <Slider label="Days a week" value={days} min={1} max={7} step={1} onChange={setDays} fmt={(v) => `${v}`} />}
      </div>
      <ul className="flex flex-wrap gap-x-12 gap-y-4 text-11 text-adm-ink-2" aria-label="Lines">
        {ML_SERIES.map((s) => (
          <li key={s.key} className="inline-flex items-center gap-4">
            <svg width="16" height="4" aria-hidden="true">
              <line x1="0" x2="16" y1="2" y2="2" stroke={s.stroke} strokeWidth="3" strokeDasharray={s.dash} />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>
      <div ref={ref} className="relative min-w-0">
        <svg
          width={w}
          height={h}
          role="img"
          aria-label={`Compute cost spent, Causal AI density and velocity, and the share of the sleep group flipped, by ${axis === 'weeks' ? 'calendar week' : 'chapter'}`}
          className="block touch-none"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setHover(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left - pl) / (w - pl - pr)) * n))))
          }}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              <line x1={pl} x2={w - pr} y1={y(v)} y2={y(v)} className="stroke-adm-grid" />
              <text x={pl - 6} y={y(v) + 4} textAnchor="end" className="fill-adm-muted text-11 tabular-nums">
                {pct(v)}
              </text>
            </g>
          ))}
          {m.points.map((p, i) =>
            i % every === 0 || i === n ? (
              <text key={p.at} x={x(i)} y={h - pb + 16} textAnchor="middle" className="fill-adm-ink-2 text-11 tabular-nums">
                {p.at}
              </text>
            ) : null,
          )}
          <text x={pl + (w - pl - pr) / 2} y={h - 4} textAnchor="middle" className="fill-adm-muted text-11">
            {axis === 'weeks' ? 'Calendar week' : 'Chapter'}
          </text>
          {win && (
            <g>
              <line x1={x(FLIP_WINDOW_WEEKS)} x2={x(FLIP_WINDOW_WEEKS)} y1={pt} y2={h - pb} className="stroke-adm-axis" strokeDasharray="3 3" />
              <text x={x(FLIP_WINDOW_WEEKS) - 4} y={h - pb - 6} textAnchor="end" className="fill-adm-ink-2 text-11">
                {FLIP_WINDOW_WEEKS} weeks
              </text>
            </g>
          )}
          {ML_SERIES.map((s) => (
            <polyline key={s.key} points={m.points.map((p, i) => `${x(i)},${y(p[s.key])}`).join(' ')} fill="none" stroke={s.stroke} strokeWidth={2.5} strokeDasharray={s.dash} strokeLinejoin="round" />
          ))}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pt} y2={h - pb} className="stroke-adm-axis" />}
        </svg>
        {hp && (
          <div className="pointer-events-none absolute top-0 right-0 rounded-8 border border-adm-line bg-adm-surface px-8 py-6 text-11 tabular-nums text-adm-ink-2 shadow-sm">
            <p className="font-semibold text-adm-ink">
              {axis === 'weeks' ? 'Week' : 'Chapter'} {hp.at}
            </p>
            <p>Spent {usd(hp.spent)} a starter ({pct(hp.spentShare)})</p>
            <p>Flipped {pct(hp.flipped)} · cost per StateFlip so far {usd(hp.costPerFlipSoFar)}</p>
            <p>
              Density {pct(hp.density)} · velocity {pct(hp.velocity)}
            </p>
          </div>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4" data-metric-time-readout>
        {win && <Tile icon={<CalendarRange size={12} />} label={`Flipped within ${FLIP_WINDOW_WEEKS} weeks`} value={pct(win.flipped)} sub={`at ${minutes} min a day, ${days} days a week`} />}
        <Tile icon={<CalendarRange size={12} />} label={`Flipped within ${FLIP_WINDOW_WEEKS} weeks`} value={pct(m.window)} sub="at each person’s own pace (the line above)" />
        <Tile icon={<Percent size={12} />} label="Flipped in the end" value={pct(last.flipped)} sub={`by ${axis === 'weeks' ? 'week' : 'chapter'} ${last.at}`} />
        <Tile icon={<Target size={12} />} label="Cost per StateFlip" value={usd(last.costPerFlipSoFar)} sub={`${usd(m.spentEnd)} spent a starter`} />
      </dl>
      <p className="text-11 leading-relaxed text-adm-muted">
        The same definitions as the lines above, set on a time axis. Compute cost: AI cost spent per person who starts, at the model’s 10-minute price, as a share of the whole journey’s. Density and velocity are the stage’s: they rise with sessions across all users, not inside one journey, so they are flat here; move the stage to see them change. Flipped: each person counts with their chance it works once their last chapter is done. Weeks come from the chapter time model (minutes 3–8 a chapter, listens 1–3, the minutes a day), each chapter in the week of its last listen.
      </p>
    </div>
  )
}

/* ============================================ The picker: any StateFlip */

/** StateFlips → Any StateFlip: pick one of the 125, then its trajectory and its cost per chapter. */
export function AnyStateFlip({ flipId, onPick }: { flipId: string; onPick: (id: string) => void }) {
  const all = stateFlips()
  const current = stateFlipById(flipId) ?? all[0]
  const inDim = all.filter((f) => f.dimension === current.dimension)
  return (
    <div className="flex min-w-0 flex-col gap-16" data-any-stateflip>
      <section aria-label="Pick a StateFlip" className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
          <label className="flex min-w-0 flex-col gap-4 text-11 font-medium text-adm-muted">
            Dimension
            <select
              value={current.dimension}
              onChange={(e) => {
                const firstIn = all.find((f) => f.dimension === e.target.value)
                if (firstIn) onPick(firstIn.id)
              }}
              className={inputClass}
            >
              {STATEFLIP_DIMENSIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-4 text-11 font-medium text-adm-muted">
            StateFlip ({inDim.length})
            <select value={current.id} onChange={(e) => onPick(e.target.value)} className={inputClass} data-flip-picker>
              {inDim.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.id} · {f.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-14 font-semibold leading-snug text-adm-ink">{current.title}</p>
      </section>
      <Panel id="sf-any-trajectory" title="Bad to good, chapter by chapter" description="Move the sliders: the path, the steps X, Y, Z, the days and the cost follow.">
        <FlipTrajectory key={current.id} flipId={current.id} />
      </Panel>
      <Panel id="sf-any-chapters" title="Cost and predicted uplift of each chapter" description="What each chapter costs to make, how far it moves the score, and what a point costs in each phase.">
        <ChapterEconomicsView flipId={current.id} />
      </Panel>
    </div>
  )
}
