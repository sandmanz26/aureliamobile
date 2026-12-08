import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Clapperboard,
  HeartPulse,
  Info,
  RefreshCw,
  Ruler,
  Server,
  ShieldCheck,
  Smartphone,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RouteVersionTag } from '../components/VersionTag'
import { Chip, DetailDrawer } from '../components/read'
import { READ } from '../components/read/type'
import { shortDate } from '../data/elementVersions'
import {
  READINESS_CONFIG,
  READINESS_HISTORY,
  STAGES,
  brainFacts,
  readiness,
  type DimensionId,
  type DimensionResult,
  type Indicator,
  type Readiness,
} from '../data/brainReadiness'

/**
 * Admin → AI brain → Dashboard (U226, J315). Staging only (RELEASES.brainDashboard).
 *
 * The overview of everything, led by "How ready is the Aurelia AI brain for
 * the real market?". All figures come from data/brainReadiness.ts: facts read
 * from the live modules, our judgement in one config. Layout follows API Hub
 * v5: a title and one line, big numbers on tiles, details in one drawer, the
 * method behind the "i".
 */

const label12 = 'text-12 font-semibold uppercase tracking-[0.08em]'
const focusCls = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent'
const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`
const fmt = (n: number) => n.toLocaleString('en-US')

const DIM_STYLE: Record<DimensionId, { color: string; Icon: LucideIcon }> = {
  knowledge: { color: 'var(--color-adm-s1)', Icon: BookOpen },
  wellness: { color: 'var(--color-adm-s3)', Icon: HeartPulse },
  content: { color: 'var(--color-adm-s2)', Icon: Clapperboard },
  personal: { color: 'var(--color-adm-s5)', Icon: UserRound },
  measure: { color: 'var(--color-adm-s4)', Icon: Ruler },
  learning: { color: 'var(--color-adm-s6)', Icon: RefreshCw },
  safety: { color: 'var(--color-adm-s3)', Icon: ShieldCheck },
  backend: { color: 'var(--color-adm-s1-solid)', Icon: Server },
  product: { color: 'var(--color-adm-s1)', Icon: Smartphone },
  business: { color: 'var(--color-adm-s4)', Icon: Briefcase },
}

function DimIcon({ id, size = 'lg' }: { id: DimensionId; size?: 'lg' | 'sm' }) {
  const { color, Icon } = DIM_STYLE[id]
  const box = size === 'lg' ? 'size-44 rounded-12' : 'size-28 rounded-8'
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center text-white ${box}`} style={{ background: color }}>
      <Icon size={size === 'lg' ? 22 : 15} strokeWidth={2} />
    </span>
  )
}

/* ------------------------------------------------------------------ Hero */

/** A ring gauge: the real score as the arc, the stage under the number. */
function Gauge({ value, size = 168, stroke = 14, color, children }: { value: number; size?: number; stroke?: number; color: string; children: ReactNode }) {
  const r = (size - stroke) / 2
  const len = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-adm-line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${Math.max(0.5, (value / 100) * len)} ${len}`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

function StageTrack({ r }: { r: Readiness }) {
  const at = STAGES.findIndex((s) => s.id === r.stage.id)
  return (
    <ol className="flex flex-col gap-8" aria-label="Stages">
      <li className="flex gap-4" aria-hidden="true">
        {STAGES.map((s, i) => (
          <span key={s.id} className="h-6 flex-1 rounded-full" style={{ background: i <= at ? 'var(--color-adm-s2)' : 'var(--color-adm-line)' }} />
        ))}
      </li>
      <li className="flex justify-between gap-4">
        {STAGES.map((s, i) => (
          <span key={s.id} aria-current={i === at ? 'step' : undefined} className={`text-12 leading-[1.3] ${i === at ? 'font-semibold text-adm-ink' : 'text-adm-muted'}`}>
            {s.label}
          </span>
        ))}
      </li>
    </ol>
  )
}

function Hero({ r }: { r: Readiness }) {
  return (
    <section aria-label="How ready is the Aurelia AI brain for the real market?" data-readiness-hero="" className="flex flex-col gap-28 rounded-24 border p-20 lg:p-32" style={{ background: tint('var(--color-adm-s2)', 6), borderColor: tint('var(--color-adm-s2)', 28) }}>
      <h2 className="text-20 font-semibold leading-[1.25] text-adm-ink lg:text-24">How ready is the Aurelia AI brain for the real market?</h2>
      <div className="flex flex-col items-center gap-28 sm:flex-row sm:items-center sm:gap-40">
        <Gauge value={r.real} color="var(--color-adm-s2)">
          <span className="text-[56px] font-semibold leading-none tabular-nums text-adm-ink" data-real-score="">{r.real}</span>
          <span className="mt-4 text-13 text-adm-muted">/ 100</span>
        </Gauge>
        <div className="flex w-full min-w-0 flex-1 flex-col gap-20">
          <div className="flex flex-col gap-4">
            <span className={`${label12} text-adm-serious-ink`}>Real-market readiness</span>
            <span className="text-28 font-semibold leading-[1.15] text-adm-ink">{r.stage.label}</span>
            <span className="text-15 leading-[1.5] text-adm-ink-2">{r.stage.line}</span>
          </div>
          <div className="flex items-end gap-16 border-t border-adm-line pt-16">
            <div className="flex min-w-0 flex-1 flex-col gap-6">
              <span className={`${label12} text-adm-muted`}>Design maturity</span>
              <div className="h-8 overflow-hidden rounded-full bg-adm-line" aria-hidden="true">
                <div className="h-full rounded-full bg-adm-s1" style={{ width: `${r.built}%` }} />
              </div>
            </div>
            <span className="shrink-0 text-40 font-semibold leading-none tabular-nums text-adm-ink" data-built-score="">
              {r.built}
              <span className="text-15 font-normal text-adm-muted"> / 100</span>
            </span>
          </div>
        </div>
      </div>
      <p className="text-15 leading-[1.6] text-adm-ink-2">Well designed and simulated; nothing yet works with real people, real suppliers or a real backend.</p>
      <StageTrack r={r} />
    </section>
  )
}

/* ----------------------------------------------------------------- Tiles */

function Bar({ value, color, faint }: { value: number; color: string; faint?: number }) {
  return (
    <span className="relative block h-6 overflow-hidden rounded-full bg-adm-line" aria-hidden="true">
      {faint !== undefined && <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${faint}%`, background: tint(color, 35) }} />}
      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.max(value > 0 ? 3 : 0, value)}%`, background: color }} />
    </span>
  )
}

function DimTile({ d, onOpen }: { d: DimensionResult; onOpen: () => void }) {
  const c = DIM_STYLE[d.id].color
  return (
    <button
      type="button"
      data-dim-tile={d.id}
      onClick={onOpen}
      aria-label={`${d.name}: real ${d.real} of 100, design ${d.built}. ${d.status}. Open`}
      className={`group flex min-w-0 flex-col gap-16 rounded-24 border p-16 text-left transition-colors lg:p-20 ${focusCls}`}
      style={{ background: tint(c, 7), borderColor: tint(c, 26) } as CSSProperties}
    >
      <span className="flex items-start justify-between gap-8">
        <DimIcon id={d.id} />
        <ChevronRight size={18} aria-hidden="true" className="mt-4 text-adm-muted transition-transform group-hover:translate-x-2" />
      </span>
      <span className="flex min-w-0 flex-col gap-8">
        <span className="text-16 font-semibold leading-[1.25] text-adm-ink">{d.name}</span>
        <span className="flex items-baseline gap-8">
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{d.real}</span>
          <span className="text-13 tabular-nums text-adm-muted">design {d.built}</span>
        </span>
        <Bar value={d.real} faint={d.built} color={c} />
        <span className="line-clamp-2 text-13 leading-[1.4] text-adm-ink-2">{d.status}</span>
      </span>
    </button>
  )
}

/* ---------------------------------------------------------------- Drawer */

function IndicatorRow({ i, color }: { i: Indicator; color: string }) {
  return (
    <li data-indicator={i.id} className="flex flex-col gap-8 border-b border-adm-line py-16 last:border-0">
      <div className="flex items-start justify-between gap-12">
        <span className="flex min-w-0 flex-col gap-4">
          <span className="text-15 font-semibold leading-[1.35] text-adm-ink">{i.label}</span>
          <span className="text-13 tabular-nums text-adm-muted">{i.value}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-6">
          <span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{i.score}</span>
          <Chip tone={i.kind === 'judgement' ? 'warning' : 'info'}>{i.kind === 'judgement' ? 'judgement' : 'computed'}</Chip>
        </span>
      </div>
      <Bar value={i.score} color={color} />
      <p className="text-14 leading-[1.55] text-adm-ink-2">{i.how}</p>
    </li>
  )
}

function DimDetail({ d }: { d: DimensionResult }) {
  const c = DIM_STYLE[d.id].color
  const side = (s: 'real' | 'built') => d.indicators.filter((i) => i.side === s)
  return (
    <div data-dim-detail={d.id} className="flex flex-col gap-28">
      <div className="grid grid-cols-2 gap-12">
        <div className="flex flex-col gap-6 rounded-16 p-16" style={{ background: tint(c, 10) }}>
          <span className={`${label12} text-adm-muted`}>Real</span>
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{d.real}</span>
        </div>
        <div className="flex flex-col gap-6 rounded-16 border border-adm-line p-16">
          <span className={`${label12} text-adm-muted`}>Design</span>
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{d.built}</span>
        </div>
      </div>
      <p className="text-15 leading-[1.6] text-adm-ink-2">
        {d.status}. Weight in the total: {Math.round(d.weight * 100)}%. Each score is the mean of its indicators.
      </p>
      {(['real', 'built'] as const).map((s) => (
        <div key={s} className="flex flex-col">
          <h3 className={READ.eyebrow}>{s === 'real' ? 'Real: works with real people or data' : 'Design: exists as a design or simulation'}</h3>
          {side(s).length ? (
            <ul className="flex flex-col">{side(s).map((i) => <IndicatorRow key={i.id} i={i} color={c} />)}</ul>
          ) : (
            <p className="py-16 text-14 text-adm-muted">No indicator: nothing on this side yet.</p>
          )}
        </div>
      ))}
      <div className="flex flex-col gap-6 rounded-16 border border-adm-line p-16">
        <span className={`${label12} text-adm-muted`}>What would raise it</span>
        <p className="text-15 leading-[1.55] text-adm-ink">{d.raise}</p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- Blockers */

function Blockers({ r }: { r: Readiness }) {
  return (
    <section aria-labelledby="blockers-h" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="blockers-h" className={READ.h2}>What blocks the market</h2>
        <p className="text-15 leading-[1.5] text-adm-ink-2">The gate to {r.next?.label ?? 'the market'}. Points each would add to real-market readiness, on its own.</p>
      </div>
      <ol className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
        {r.blockers.map((b, n) => (
          <li key={b.id} data-blocker={b.id} className="flex min-w-0 flex-col gap-12 rounded-24 border border-adm-line bg-adm-surface p-20">
            <div className="flex items-start justify-between gap-12">
              <span className="flex items-center gap-10">
                <span className="text-13 font-semibold tabular-nums text-adm-muted">{n + 1}</span>
                <DimIcon id={b.dimension} size="sm" />
              </span>
              <span className="flex items-baseline gap-4">
                <span className="text-32 font-semibold leading-none tabular-nums text-adm-serious-ink">+{b.impact}</span>
                <span className="text-12 text-adm-muted">points</span>
              </span>
            </div>
            <h3 className={READ.h3}>{b.title}</h3>
            <p className="text-14 leading-[1.55] text-adm-ink-2">{b.line}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* -------------------------------------------------------------- Overview */

function Fact({ to, value, label, note }: { to?: string; value: ReactNode; label: string; note: string }) {
  const body = (
    <>
      <span className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-14 font-semibold leading-[1.35] text-adm-ink">{label}</span>
      <span className="text-13 leading-[1.45] text-adm-muted">{note}</span>
    </>
  )
  const cls = 'flex min-w-0 flex-col gap-6 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-20'
  return to ? (
    <Link data-overview={label} to={to} className={`${cls} hover:bg-adm-hover ${focusCls}`}>{body}</Link>
  ) : (
    <div data-overview={label} className={cls}>{body}</div>
  )
}

function Overview() {
  const f = brainFacts()
  return (
    <section aria-labelledby="overview-h" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="overview-h" className={READ.h2}>Everything at a glance</h2>
        <p className="text-15 leading-[1.5] text-adm-ink-2">Each tile opens its page.</p>
      </div>
      <div className="grid grid-cols-2 gap-12 lg:grid-cols-4">
        <Fact to="/admin/akp-3" value={fmt(f.akpCore)} label="Core AKPs" note={`${fmt(f.akpExtended)} extended · ${fmt(f.akpDormant)} dormant`} />
        <Fact to="/admin/stateflips" value={fmt(f.flips)} label="StateFlips" note={`${fmt(f.flipsWithPlan)} with a chapter plan (sleep)`} />
        <Fact to="/admin/personas" value={fmt(f.personas)} label="Personas" note={`${fmt(f.personaClusters)} clusters · simulated`} />
        <Fact to="/admin/api-hub" value={fmt(f.suppliers)} label="AI suppliers priced" note={`${fmt(f.suppliersConnected)} connected`} />
        <Fact to="/admin/versions/v8" value={`${f.productionVersions} · ${f.stagingVersions}`} label="Design versions" note="Production · staging" />
        <Fact to="/admin" value={fmt(f.asks)} label="The business owner’s asks" note={`${f.asksDone} done · ${f.asksStaging} on staging · ${f.asksOpen} open · ${f.asksWaiting} waiting`} />
        <Fact value={fmt(f.openQuestions)} label="Open questions" note="For the business owner, asked in chat" />
        <Fact to="/admin/akp-explorer" value={shortDate(f.lastAdminUpdate)} label="Last update" note={`Readiness model ${READINESS_CONFIG.version}, reviewed ${shortDate(READINESS_CONFIG.lastReviewed)}`} />
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Trend */

function Trend() {
  const w = 320
  const h = 120
  const pts = READINESS_HISTORY
  const x = (i: number) => (pts.length === 1 ? w / 2 : 24 + (i * (w - 48)) / (pts.length - 1))
  const y = (v: number) => h - 12 - (v / 100) * (h - 24)
  const line = (k: 'real' | 'built') => pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[k])}`).join(' ')
  const last = pts.at(-1)!
  return (
    <section aria-labelledby="trend-h" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="trend-h" className={READ.h2}>The trend</h2>
        <p className="text-15 leading-[1.5] text-adm-ink-2">One point per review of the model. {pts.length === 1 ? 'The first review is today’s.' : ''}</p>
      </div>
      <div className="flex flex-col gap-16 rounded-24 border border-adm-line bg-adm-surface p-20 sm:flex-row sm:items-center lg:p-24">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-[120px] w-full max-w-[420px]" role="img" aria-label={pts.map((p) => `${p.version}, ${shortDate(p.date)}: real ${p.real}, design ${p.built}`).join('; ')}>
          {[0, 50, 100].map((g) => (
            <line key={g} x1={0} x2={w} y1={y(g)} y2={y(g)} stroke="var(--color-adm-line)" strokeDasharray={g === 0 ? undefined : '3 4'} />
          ))}
          <path d={line('built')} fill="none" stroke="var(--color-adm-s1)" strokeWidth={2} />
          <path d={line('real')} fill="none" stroke="var(--color-adm-s2)" strokeWidth={2} />
          {pts.map((p, i) => (
            <g key={p.version}>
              <circle cx={x(i)} cy={y(p.built)} r={5} fill="var(--color-adm-s1)" />
              <circle cx={x(i)} cy={y(p.real)} r={5} fill="var(--color-adm-s2)" />
            </g>
          ))}
        </svg>
        <dl className="flex shrink-0 gap-24 sm:flex-col sm:gap-12">
          <div className="flex flex-col gap-2">
            <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-s2" />Real</dt>
            <dd className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{last.real}</dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-s1" />Design</dt>
            <dd className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{last.built}</dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className={`${label12} text-adm-muted`}>Review</dt>
            <dd className="text-15 text-adm-ink-2">{last.version} · {shortDate(last.date)}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- The "i" */

function MethodPop() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])
  const at = READINESS_CONFIG.stageAt
  return (
    <div ref={box} className="relative ml-auto">
      <button type="button" data-method-info="" aria-expanded={open} aria-label="How the score is made" onClick={() => setOpen((v) => !v)} className={`flex size-36 items-center justify-center rounded-full border border-adm-line text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
        <Info size={18} aria-hidden="true" />
      </button>
      {open && (
        <div role="dialog" aria-label="How the score is made" className="absolute right-0 top-44 z-30 flex w-[360px] max-w-[calc(100vw-32px)] flex-col gap-12 rounded-16 border border-adm-line bg-adm-surface p-20 text-14 leading-[1.55] text-adm-ink-2 shadow-xl">
          <div className="flex items-center justify-between">
            <span className={`${label12} text-adm-muted`}>How the score is made</span>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className={`-m-6 rounded-8 p-6 text-adm-muted hover:bg-adm-hover ${focusCls}`}><X size={16} aria-hidden="true" /></button>
          </div>
          <p><b className="text-adm-ink">Ten dimensions</b>, each scored 0–100 twice: <b className="text-adm-ink">real</b> (works with real people or data) and <b className="text-adm-ink">design</b> (exists as a design, a model or a simulation).</p>
          <p>A dimension’s score is the mean of its indicators. Most are computed from the live data; where data cannot decide, one is <b className="text-adm-ink">our judgement</b>, labelled as such with its reason. The totals are the weighted sums.</p>
          <p>Stages: Prototype from design {at.prototypeBuilt}; Pilot-ready from real {at.pilotReal}; Market-ready from real {at.marketReal}. A blocker’s points are the model rerun with that work done.</p>
          <p className="text-13 text-adm-muted">Model {READINESS_CONFIG.version}, reviewed {shortDate(READINESS_CONFIG.lastReviewed)}. Updated whenever the AI brain changes.</p>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ Page */

export function BrainDashboardPage() {
  const r = useMemo(() => readiness(), [])
  const [open, setOpen] = useState<DimensionId | null>(null)
  const d = r.dimensions.find((x) => x.id === open)

  return (
    <div className={`${READ.page} flex flex-col gap-40 lg:gap-48`}>
      <header className="flex flex-col gap-8">
        <div className="flex items-center gap-10">
          <h1 className="text-32 font-semibold leading-[1.15] tracking-[-0.015em] text-adm-ink">Dashboard</h1>
          <RouteVersionTag />
          <MethodPop />
        </div>
        <p className="text-15 leading-[1.5] text-adm-ink-2">The AI brain in one view: how ready it is, what blocks it, and everything behind it.</p>
      </header>

      <Hero r={r} />

      <section aria-labelledby="dims-h" className="flex flex-col gap-16">
        <div className="flex flex-col gap-4">
          <h2 id="dims-h" className={READ.h2}>Ten dimensions</h2>
          <p className="text-15 leading-[1.5] text-adm-ink-2">Big number: real. Faint bar: design. Tap one for how it is scored.</p>
        </div>
        <div className="grid grid-cols-2 gap-12 sm:grid-cols-3 lg:grid-cols-5 lg:gap-16">
          {r.dimensions.map((x) => <DimTile key={x.id} d={x} onOpen={() => setOpen(x.id)} />)}
        </div>
      </section>

      <Blockers r={r} />
      <Overview />
      <Trend />

      <DetailDrawer open={!!d} kicker={d ? `Weight ${Math.round(d.weight * 100)}%` : ''} title={d?.name ?? ''} onClose={() => setOpen(null)}>
        {d && <DimDetail d={d} />}
      </DetailDrawer>
    </div>
  )
}
