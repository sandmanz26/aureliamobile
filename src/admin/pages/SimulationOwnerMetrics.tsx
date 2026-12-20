import { ArrowRight, Banknote, CircleDollarSign, Coins, Flag, Footprints, HandCoins, Hourglass, Target, TrendingUp, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '../data/simulation/autoplay'
import { BADGE_WORD, OWNER_BADGE, bridge, costTicker, money, reportCost, type OwnerArm, type OwnerBlock, type OwnerMetricId, type Ticker } from '../data/simulation/ownerMetrics'
import { ownerFinding, ownerMaxDelta, ownerOf, type OwnerRow } from '../data/simulation/progressSummary'
import type { IterationEntry, Persona, SimData } from '../data/simulation/simulation'
import { COST_SCOPE, type Tally } from '../data/simulation/verdict'
import type { SourceLabel } from '../data/reportSources'
import { InfoTip } from './SimulationInfoTip'
import { SIM_H4, SIM_LABEL, SIM_TILE } from './simulationUi'

/**
 * Simulation Board (J441 / U336): the business owner's metrics. The Cost report's four (cost to make one chapter, cost to
 * help one person, profit per person helped, when we start making money) from the iteration's own run, beside the
 * report's figures, and the real-time ticker of AI cost rising over chapters. All numbers from ownerMetrics.ts, which
 * reuses the report's functions. Cost is reported, never judged: no green or red on a cost.
 */

const GOLD = 'linear-gradient(90deg,#FFE682 0%,#F2B705 50%,#FF881B 100%)'
const BADGE_CLS: Partial<Record<SourceLabel, string>> = {
  estimate: 'bg-adm-warning/18 text-adm-ink',
  prediction: 'bg-adm-s1/12 text-adm-info-ink',
  scenario: 'bg-adm-critical/12 text-adm-critical-ink',
}
function Badge({ kind }: { kind: SourceLabel }) {
  return <span className={`rounded-full px-8 py-1 text-11 font-semibold ${BADGE_CLS[kind] ?? 'bg-adm-hover text-adm-ink-2'}`} data-sim-owner-badge={kind}>{BADGE_WORD[kind] ?? kind}</span>
}

/** "lower in 19, higher in 11 of 30 seeds": the paired change, in neutral words. */
function pairedText(t: Tally, id: OwnerMetricId): string {
  const [good, bad] = id === 'profit' ? ['more', 'less'] : ['lower', 'higher']
  return `${good} in ${t.better}, ${bad} in ${t.worse} of ${t.n} seeds`
}

const stageText = (s: OwnerArm['stage']) => (s ? `Stage ${s} of 3` : 'Never')

interface TileSpec { id: string; icon: LucideIcon; label: string; badge: SourceLabel; value: string; metric?: OwnerMetricId; prev?: string; report: ReactNode; tip: ReactNode; extra?: ReactNode }

function OwnerTile({ t, block, against }: { t: TileSpec; block: OwnerBlock | null; against: string | null }) {
  const p = t.metric && block ? block.paired[t.metric] : null
  return (
    <div className={`${SIM_TILE} relative flex min-w-0 flex-col gap-8 overflow-hidden`} data-sim-owner={t.id}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px]" style={{ background: GOLD }} />
      <p className={SIM_LABEL}><t.icon size={13} aria-hidden="true" /> {t.label}<InfoTip label={t.label}>{t.tip}</InfoTip></p>
      <div className="flex flex-wrap items-center gap-8">
        <p className="text-[26px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-owner-value={t.id}>{t.value}</p>
        <Badge kind={t.badge} />
      </div>
      {t.extra}
      {against && t.prev !== undefined && (
        <p className="text-12 leading-[1.45] text-adm-ink-2" data-sim-owner-vs={t.id}>
          vs {against}: <span className="tabular-nums">{t.prev} → {t.value}</span>{p && p.n > 0 && <> · <span className="text-adm-muted">{pairedText(p, t.metric!)}</span></>}
        </p>
      )}
      <p className="mt-auto border-t border-adm-line pt-8 text-12 leading-[1.45] text-adm-muted" data-sim-owner-report={t.id}>{t.report}</p>
    </div>
  )
}

function tiles(a: OwnerArm, prev: OwnerArm | null): TileSpec[] {
  const rc = reportCost()
  return [
    {
      id: 'chapter', icon: CircleDollarSign, label: 'Cost to make one chapter', badge: OWNER_BADGE.chapter, value: money(a.perChapter), metric: 'perChapter', prev: prev ? money(prev.perChapter) : undefined,
      report: <>Cost report: {money(rc.chapter)} a 10-minute chapter</>,
      tip: <>AI cost per chapter played in this run: the Cost report’s supplier prices (middle option, stage 1) at each chapter’s own 3 to 8 minutes, a chapter priced when it is built, {COST_SCOPE}. The report prices one 10-minute chapter.</>,
    },
    {
      id: 'flip', icon: Target, label: 'Cost to help one person reach their StateFlip', badge: OWNER_BADGE.flip, value: money(a.perFlip), metric: 'perFlip', prev: prev ? money(prev.perFlip) : undefined,
      extra: <p className="flex flex-wrap items-center gap-6 text-12 text-adm-ink-2" data-sim-owner-middle><Footprints size={12} aria-hidden="true" className="text-adm-muted" /> <b className="tabular-nums text-adm-ink">{a.middle ?? '–'}</b> chapters for the middle person <span className="text-adm-muted">({a.reached} of 10 reached it, seed shown)</span></p>,
      report: <>Cost report: {money(rc.perFlip.today)} today → {money(rc.perFlip.learned)} learned · {rc.chapters.today} → {rc.chapters.learned} chapters · the plan’s assumption {rc.chapters.planToday} → {rc.chapters.planLearned}</>,
      tip: <>All the AI cost of the run ÷ people who reached their StateFlip, over every seed ({money(a.usd)} and {a.flips.toFixed(2)} of 10 a seed on average). Everyone who started counts, stopped or not, as in the report. Chapters for the middle person: the median chapter at which those who reached it did, in the seed shown.</>,
    },
    {
      id: 'profit', icon: HandCoins, label: 'Profit per person helped, today', badge: OWNER_BADGE.profit, value: money(a.profit), metric: 'profit', prev: prev ? money(prev.profit) : undefined,
      report: <>If each person helped pays {money(rc.price)} · Cost report: {money(rc.profit.today)} today, {money(rc.profit.learned)} learned</>,
      tip: <>The Cost report’s price per person helped ({money(rc.price)}, an assumption from the business owner’s plan) − this run’s cost to help one person. Fees not modelled, as in the report. Chat turns are not priced, so this is a ceiling.</>,
    },
    {
      id: 'when', icon: Hourglass, label: 'When we start making money', badge: OWNER_BADGE.when, value: stageText(a.stage), prev: prev ? stageText(prev.stage) : undefined,
      report: <>Cost report: {rc.breakEven ? `Stage ${rc.breakEven} of 3 (after ${rc.breakEvenSessions} sessions)` : 'Never'}</>,
      tip: <>The report’s rule: the first learning stage at which a person helped earns more than they cost. Applied to this run’s cost with each stage’s cost discount (stage 2 × 0.58, stage 3 × 0.26); the run’s own chapters and StateFlips stay as they are.</>,
    },
  ]
}

/** Why this run's cost per person helped is not the report's: three bars, each step one difference. */
function Reconcile({ a }: { a: OwnerArm }) {
  const b = bridge(a)
  if (!b) return null
  const max = Math.max(...b.steps.map((s) => s.value))
  return (
    <div className={`${SIM_TILE} min-w-0`} data-sim-owner-bridge>
      <h4 className={SIM_H4}><Coins size={13} aria-hidden="true" /> Why {money(b.steps[0].value)} here and {money(b.steps[2].value)} in the Cost report
        <InfoTip label="Why the two differ">Both are cost per chapter × chapters played ÷ people helped; neither prices a chat turn; both count everyone who started. Two things differ. The chapter: the run’s are 3 to 8 minutes ({money(b.why.chapterPrice.run)} each), the report’s 10 ({money(b.why.chapterPrice.report)}). Chapters played per person helped: {b.why.playedPerFlip.run.toFixed(1)} in the run, {b.why.playedPerFlip.report.toFixed(1)} in the report (its sleep group plays {reportCost().played.toFixed(1)} chapters on average and {Math.round(reportCost().chance * 100)}% reach good sleep, from a worse start). The report’s {reportCost().chapters.today} chapters for the middle person is a median shown beside it, not what it prices.</InfoTip>
      </h4>
      <ol className="mt-10 flex flex-col gap-6 text-12" aria-label="From this run to the Cost report">
        {b.steps.map((s, i) => (
          <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_64px] items-center gap-x-8 gap-y-2 sm:grid-cols-[200px_minmax(0,1fr)_64px]" data-sim-owner-step={s.id}>
            <span className="text-adm-ink-2 max-sm:col-span-2">{i > 0 && <ArrowRight size={11} className="mr-4 inline text-adm-muted" aria-hidden="true" />}{s.label}</span>
            <span className="h-8 rounded-full bg-adm-hover"><span className="block h-8 rounded-full" style={{ width: `${(s.value / max) * 100}%`, background: i === 2 ? 'var(--color-adm-ink-2)' : GOLD }} /></span>
            <span className="text-right tabular-nums text-adm-ink">{money(s.value)}</span>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-11 text-adm-muted">Shorter chapters, then fewer chapters per person helped. Chat turns are priced in neither.</p>
    </div>
  )
}

/** Results: the business owner's metrics for the selected iteration, compared with the one before. */
export function OwnerMetrics({ d, it, onWatch }: { d: SimData; it: IterationEntry; onWatch?: () => void }) {
  const { block, arm, seeds, against } = useMemo(() => ownerOf(d, it), [d, it])
  const ticker = useMemo(() => costTicker(d, d.personas[0]), [d])
  if (!arm) return null
  const ts = tiles(arm, block?.prev ?? null)
  return (
    <div className="flex min-w-0 flex-col gap-16" data-sim-owner-metrics>
      <p className="text-12 text-adm-muted">{seeds} seeds{block ? ` · ${block.reality === 'assumed' ? 'the verdict’s reality (A-resp)' : 'as our rules are'} · paired with ${against}` : ' · this product as the control of the first step against it'} · {COST_SCOPE}</p>
      <div className="grid min-w-0 gap-12 sm:grid-cols-2 xl:grid-cols-4">
        {ts.map((t) => <OwnerTile key={t.id} t={t} block={block} against={against} />)}
      </div>
      <div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Reconcile a={arm} />
        <div className={`${SIM_TILE} min-w-0`} data-sim-owner-ticker-summary>
          <h4 className={SIM_H4}><TrendingUp size={13} aria-hidden="true" /> AI cost over chapters · all ten, seed shown
            <InfoTip label="AI cost over chapters">The real-time ticker’s line for the whole run: every chapter built for the ten people, added up chapter by chapter. Watch it rise on the Simulation tab, as the log plays.</InfoTip>
          </h4>
          <p className="mt-6 flex flex-wrap items-baseline gap-8"><span className="text-[22px] font-semibold tabular-nums text-adm-ink">{money(ticker.max)}</span><span className="text-12 text-adm-muted">over {ticker.points.length} chapters · {ticker.points.at(-1)?.flips ?? 0} StateFlips</span></p>
          <div className="mt-6"><TickerChart t={ticker} upTo={ticker.points.length} person={null} /></div>
          {onWatch && <button type="button" onClick={onWatch} className="mt-8 inline-flex items-center gap-6 text-12 font-semibold text-adm-brand-ink hover:underline focus-visible:outline-2 focus-visible:outline-adm-s1">Watch it tick <ArrowRight size={12} aria-hidden="true" /></button>}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ the ticker */

/** Cumulative AI cost by chapter: all ten (gold) and this person (ink), drawn up to `upTo` on fixed axes, so it rises. */
export function TickerChart({ t, upTo, person, w = 360, h = 112 }: { t: Ticker; upTo: number; person: string | null; w?: number; h?: number }) {
  const n = Math.max(t.points.length, 2)
  const L = 4, R = 4, T = 8, B = 16
  const x = (ch: number) => L + ((ch - 1) / (n - 1)) * (w - L - R)
  const y = (v: number) => T + (1 - v / Math.max(t.max, 1e-9)) * (h - T - B)
  const pts = t.points.slice(0, Math.max(0, upTo))
  const all = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.ch).toFixed(1)},${y(p.all).toFixed(1)}`).join(' ')
  const area = pts.length ? `${all} L${x(pts.at(-1)!.ch).toFixed(1)},${y(0)} L${x(1)},${y(0)} Z` : ''
  const mine = person ? pts.filter((p) => p.person !== null) : []
  const me = mine.map((p, i) => `${i ? 'L' : 'M'}${x(p.ch).toFixed(1)},${y(p.person!).toFixed(1)}`).join(' ')
  const last = pts.at(-1)
  const [hover, setHover] = useState<number | null>(null)
  const hv = hover !== null ? t.points[hover] : null
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`AI cost over chapters: all ten ${money(last?.all ?? 0)} by chapter ${last?.ch ?? 0}${person && mine.length ? `, ${person} ${money(mine.at(-1)!.person)}` : ''}`} data-sim-ticker-chart onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="sim-ticker-stroke" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#F2B705" /><stop offset="1" stopColor="#FF881B" /></linearGradient>
          <linearGradient id="sim-ticker-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE682" stopOpacity="0.55" /><stop offset="1" stopColor="#FFE682" stopOpacity="0.05" /></linearGradient>
        </defs>
        <line x1={L} x2={w - R} y1={y(0)} y2={y(0)} className="stroke-adm-axis" strokeWidth={1} />
        <line x1={L} x2={w - R} y1={y(t.max)} y2={y(t.max)} className="stroke-adm-grid" strokeDasharray="2 3" strokeWidth={1} />
        {area && <path d={area} fill="url(#sim-ticker-fill)" />}
        {all && <path d={all} fill="none" stroke="url(#sim-ticker-stroke)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
        {me && <path d={me} fill="none" className="stroke-adm-ink" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
        {last && <circle cx={x(last.ch)} cy={y(last.all)} r={4} fill="#FF881B" className="stroke-adm-surface" strokeWidth={2} />}
        {hv && <line x1={x(hv.ch)} x2={x(hv.ch)} y1={T} y2={y(0)} className="stroke-adm-muted" strokeWidth={1} opacity={0.5} />}
        {t.points.map((p, i) => (
          <rect key={p.ch} x={x(p.ch) - (w - L - R) / (n - 1) / 2} y={0} width={(w - L - R) / (n - 1)} height={h} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
        ))}
        <text x={L} y={h - 3} className="fill-adm-muted text-[10px]">ch 1</text>
        <text x={w - R} y={h - 3} textAnchor="end" className="fill-adm-muted text-[10px]">ch {t.points.length}</text>
        <text x={L + 2} y={T + 10} className="fill-adm-muted text-[10px] tabular-nums">{money(t.max)}</text>
      </svg>
      {hv && (
        <p role="status" className="pointer-events-none absolute right-0 top-0 rounded-8 border border-adm-line bg-adm-surface px-8 py-4 text-11 tabular-nums text-adm-ink shadow-sm">
          ch {hv.ch} · all ten {money(hv.all)}{hv.person !== null && person ? ` · ${person} ${money(hv.person)}` : ''}{hv.perFlip !== null ? ` · ${money(hv.perFlip)} a StateFlip` : ''}
        </p>
      )}
      <p className="mt-4 flex flex-wrap items-center gap-12 text-11 text-adm-ink-2">
        <span className="inline-flex items-center gap-4"><span aria-hidden="true" className="h-[3px] w-12 rounded-full" style={{ background: GOLD }} /> All ten</span>
        {person && <span className="inline-flex items-center gap-4"><span aria-hidden="true" className="h-[3px] w-12 rounded-full bg-adm-ink" /> {person}</span>}
      </p>
    </div>
  )
}

/** A number that counts up to its new value (no motion when the reader asks for less). */
function useTicking(v: number, ms = 450): number {
  const [shown, setShown] = useState(v)
  const from = useRef(v)
  const still = prefersReducedMotion() || typeof requestAnimationFrame === 'undefined'
  useEffect(() => {
    if (still) { from.current = v; return }
    const a = from.current, t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      const val = a + (v - a) * (1 - (1 - k) ** 3)
      setShown(val)
      from.current = val
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [v, ms, still])
  return still ? v : shown
}

/**
 * Simulation tab, in the real-time log: the business owner's ticker. All ten people's AI cost up to the chapter the log
 * is on, ticking up as it plays or steps, this person's share, the chapter's own cost and the cost per StateFlip so far.
 */
export function CostTicker({ d, p, ch }: { d: SimData; p: Persona; ch: number }) {
  const t = useMemo(() => costTicker(d, p), [d, p])
  const pt = t.points[Math.min(Math.max(ch, 1), t.points.length) - 1]
  const all = useTicking(pt?.all ?? 0)
  const mine = pt?.person ?? null
  const chapter = t.chapterCost.get(ch) ?? null
  return (
    <div className="relative mt-12 overflow-hidden rounded-12 border border-adm-line bg-adm-surface px-14 py-12" data-sim-cost data-sim-ticker={ch}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px]" style={{ background: GOLD }} />
      <h4 className={SIM_H4}><Banknote size={13} aria-hidden="true" /> AI cost, rising · all ten
        <InfoTip label="AI cost ticker">The business owner’s ticker. The Cost report’s supplier prices (middle option, stage 1; {money(reportCost().chapter)} for a 10-minute chapter) at each chapter’s own minutes. A chapter counts when it is built (offered); a swap builds it again. Added up for all ten people to the chapter the log is on (each person’s own chapter n). Chat turns are not priced, so it is a floor. Estimate.</InfoTip>
        <span className="ml-auto rounded-full bg-adm-warning/18 px-6 py-1 text-11 font-normal text-adm-ink">Estimate</span>
      </h4>
      <div className="mt-8 flex min-w-0 flex-wrap items-end justify-between gap-x-24 gap-y-12">
        <div className="min-w-0">
          <p className="text-[34px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-ticker-all>{money(all)}</p>
          <p className="mt-4 text-12 text-adm-muted">by chapter <b className="tabular-nums text-adm-ink" data-sim-ticker-ch>{pt?.ch ?? ch}</b> of {t.points.length}</p>
        </div>
        <dl className="grid min-w-0 flex-1 basis-full grid-cols-3 gap-12 text-12 sm:max-w-[360px] sm:basis-auto">
          <Stat icon={Coins} k={p.name} v={<span data-sim-cost-now>{money(mine ?? ([...t.points].reverse().find((x) => x.person !== null)?.person ?? 0))}</span>} />
          <Stat icon={TrendingUp} k="This chapter" v={<span data-sim-ticker-chapter>{chapter === null ? '–' : `+${money(chapter)}`}</span>} />
          <Stat icon={Flag} k="Per StateFlip" v={<span data-sim-ticker-perflip>{money(pt?.perFlip ?? null)}</span>} sub={`${pt?.flips ?? 0} reached`} />
        </dl>
      </div>
      <div className="mt-10 min-w-0"><TickerChart t={t} upTo={pt?.ch ?? 0} person={p.name} h={96} /></div>
    </div>
  )
}

function Stat({ icon: Icon, k, v, sub }: { icon: LucideIcon; k: string; v: ReactNode; sub?: string }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-4 truncate text-11 text-adm-muted"><Icon size={11} aria-hidden="true" className="shrink-0" /> {k}</dt>
      <dd className="mt-2 text-[15px] font-semibold tabular-nums text-adm-ink">{v}</dd>
      {sub && <dd className="text-11 text-adm-muted">{sub}</dd>}
    </div>
  )
}

/* ------------------------------------------------------------ Progress summary block */

const COLS: { id: OwnerMetricId | 'middle'; label: string; get: (a: OwnerArm) => string }[] = [
  { id: 'perChapter', label: 'Cost / chapter', get: (a) => money(a.perChapter) },
  { id: 'perFlip', label: 'Cost / StateFlip', get: (a) => money(a.perFlip) },
  { id: 'middle', label: 'Chapters to it', get: (a) => (a.middle === null ? '–' : String(a.middle)) },
  { id: 'profit', label: 'Profit / person helped', get: (a) => money(a.profit) },
]

/** One tiny bar: the step's paired median change around 0, neutral ink (cost is not judged). */
function DeltaBar({ v, max }: { v: number; max: number }) {
  const w = Math.min(1, Math.abs(v) / max) * 18
  return (
    <svg viewBox="0 0 40 8" className="ml-4 inline-block h-8 w-[40px] align-middle" aria-hidden="true">
      <line x1={20} x2={20} y1={0} y2={8} className="stroke-adm-axis" strokeWidth={1} />
      {w > 0 && <rect x={v < 0 ? 20 - w : 20} y={2} width={w} height={4} rx={2} className="fill-adm-ink-2" />}
    </svg>
  )
}

/** The Progress summary's block: one row per iteration with the four, and each step's paired change as a tiny bar. */
export function OwnerSummary({ rows }: { rows: OwnerRow[] }) {
  const f = ownerFinding(rows)
  const rc = reportCost()
  if (!rows.length) return null
  return (
    <div className="flex min-w-0 flex-col gap-10" data-sim-summary-owner>
      {f && <p className="text-13 leading-[1.5] text-adm-ink-2" data-sim-summary-owner-finding>{f.text}<InfoTip label="The business owner’s metrics">{f.tip}</InfoTip></p>}
      <div className="-mx-4 overflow-x-auto px-4">
        <table className="w-full min-w-[480px] text-12">
          <thead>
            <tr className="text-left text-11 text-adm-muted">
              <th scope="col" className="py-4 pr-8 font-semibold">Iteration</th>
              {COLS.map((c) => <th key={c.id} scope="col" className="py-4 pr-8 text-right font-semibold">{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-adm-line" data-sim-summary-owner-row={r.id}>
                <th scope="row" className="py-6 pr-8 text-left font-semibold text-adm-ink">{r.tag}<span className="ml-4 font-normal text-adm-muted">{r.baseline ? 'baseline' : `vs ${r.against}`}</span></th>
                {COLS.map((c) => {
                  const t = c.id !== 'middle' ? r.paired?.[c.id] : undefined
                  return (
                    <td key={c.id} className="py-6 pr-8 text-right tabular-nums text-adm-ink" data-sim-summary-owner-cell={c.id} title={t ? pairedText(t, c.id as OwnerMetricId) : undefined}>
                      {c.get(r.arm)}{c.id !== 'middle' && (t ? <DeltaBar v={t.median} max={ownerMaxDelta(rows, c.id as OwnerMetricId)} /> : <span aria-hidden="true" className="ml-4 inline-block w-[40px]" />)}
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr className="border-t border-adm-line text-adm-muted" data-sim-summary-owner-report>
              <th scope="row" className="py-6 pr-8 text-left font-normal">Cost report</th>
              <td className="py-6 pr-8 text-right tabular-nums">{money(rc.chapter)}<span aria-hidden="true" className="ml-4 inline-block w-[40px]" /></td>
              <td className="py-6 pr-8 text-right tabular-nums">{money(rc.perFlip.today)}<span aria-hidden="true" className="ml-4 inline-block w-[40px]" /></td>
              <td className="py-6 pr-8 text-right tabular-nums">{rc.chapters.today}</td>
              <td className="py-6 pr-8 text-right tabular-nums">{money(rc.profit.today)}<span aria-hidden="true" className="ml-4 inline-block w-[40px]" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-11 text-adm-muted">Bars: each step’s paired median change against the iteration before (seeds paired, never a line through levels). Chapters to it: middle person, seed shown. {COST_SCOPE}.</p>
    </div>
  )
}

