import { Calculator, Check, Eye, EyeOff, Minus, Sparkles, Triangle, TrendingUp, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { InfoTip } from './SimulationInfoTip'
import { FormulaDrawer } from './SimulationFormula'
import { hasManifest } from '../data/simulation/manifests'
import { ordinal } from '../data/simulation/iterationCompare'
import { attemptOf, iterationN, stepKey, stepShort } from '../data/simulation/progressSummary'
import { RULE, RULE3, VERDICT_TEXT, type Mark, type Verdict } from '../data/simulation/verdict'
import { TREND, TREND_METRICS, TREND_TIP, fmtDelta, fmtValue, keptPath, keptSums, pointText, type TrendFile, type TrendMetric, type TrendStep } from '../data/simulation/trend'

/**
 * Simulation Board header trend, second design (J447). The product owner: "please fix it or give something better; when
 * there are e.g. 20 iterations it will be very confusing." Two parts, both for any number of steps:
 *
 *  1. The kept product path (left, lg): the iterations the product actually went through (trend.ts keptPath), with the
 *     running sum of the paired changes since the 1st for the two decisive measures (mood, retention). Dropped attempts
 *     are not on it. Below lg it is one line of names.
 *  2. A compact grid, iterations × measures (right): one 26px cell per step and measure, coloured better / worse / no
 *     clear change by the chip's mark, ▲ better for the measure, ▼ worse; before → after behind each cell's hover. One
 *     verdict glyph per column (not a pill), dropped steps greyed or hidden. The grid scrolls inside its own box and opens
 *     on the latest steps, so 30 or 50 columns never widen the page or the header.
 *
 * The selected step's changes sit beside each measure's name. A column opens its iteration. Formula opens the run's
 * manifest (SimulationFormula.tsx).
 */

const MARK_CELL: Record<Mark, string> = {
  up: 'bg-adm-good/80 text-adm-surface',
  down: 'bg-adm-critical/80 text-adm-surface',
  flat: 'bg-adm-hover text-adm-muted',
  same: 'bg-adm-surface text-adm-line ring-1 ring-inset ring-adm-line',
}
const MARK_TEXT: Record<Mark, string> = { up: 'text-adm-good-ink', down: 'text-adm-critical-ink', flat: 'text-adm-ink-2', same: 'text-adm-muted' }
const MARK_WORD: Record<Mark, string> = { up: 'better', down: 'worse', flat: 'no clear change', same: 'nothing moved' }
const short = (id: string) => stepShort(id)
const longName = (id: string) => (attemptOf(id) > 1 ? `${ordinal(iterationN(id))}, attempt ${attemptOf(id)}` : ordinal(iterationN(id)))
const COL = 26
const ROW = 13
/** Row names short enough for the sticky column (the full name is in each ⓘ and cell hover). */
const ROW_NAME: Record<string, string> = { mood: 'Mood', end: 'End outcome', played: 'Retention', flip: 'Goal reached', drop: 'Stopped', perChapter: 'Cost / chapter' }

function MarkGlyph({ m, size = 8 }: { m: Mark; size?: number }) {
  if (m === 'up' || m === 'down') return <Triangle size={size} aria-hidden="true" className={`shrink-0 fill-current ${m === 'down' ? 'rotate-180' : ''}`} />
  return null
}

function VerdictGlyph({ v }: { v: Verdict | 'baseline' }) {
  const c = 'size-12 shrink-0 rounded-full p-[2px]'
  if (v === 'better') return <Check aria-hidden="true" strokeWidth={3} className={`${c} bg-adm-good-ink text-adm-surface`} />
  if (v === 'worse') return <X aria-hidden="true" strokeWidth={3} className={`${c} bg-adm-critical-ink text-adm-surface`} />
  if (v === 'mixed') return <Minus aria-hidden="true" strokeWidth={3} className={`${c} bg-adm-warning text-adm-ink`} />
  if (v === 'baseline') return <span aria-hidden="true" className="size-12 shrink-0 rounded-full border-2 border-adm-ink-2" />
  return <span aria-hidden="true" className={`size-12 shrink-0 rounded-full ${v === 'same' ? 'border border-adm-line' : 'bg-adm-line'}`} />
}

function Delta({ m, s }: { m: TrendMetric; s: TrendStep | undefined }) {
  if (!s) return <span className="text-adm-muted">base</span>
  const p = s.points[m.id]
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap tabular-nums ${MARK_TEXT[p.mark]}`} data-sim-trend-delta={m.id}>
      <MarkGlyph m={p.mark} />
      {fmtDelta(m, p.delta)}
    </span>
  )
}

/** The kept path: the running sum of paired changes since the 1st, mood and retention, one small line each. */
function KeptChart({ trend, selected }: { trend: TrendFile; selected: string }) {
  const W = 300, H = 94, padX = 14, rowH = 34
  const path = keptPath(trend)
  const x = (i: number) => padX + (path.length < 2 ? 0 : (i * (W - 2 * padX)) / (path.length - 1))
  const lines = (['mood', 'played'] as const).map((id, r) => {
    const m = TREND_METRICS.find((t) => t.id === id)!
    const pts = keptSums(id, trend)
    const lo = Math.min(0, ...pts.map((p) => p.sum)), hi = Math.max(0, ...pts.map((p) => p.sum), 1e-9)
    const top = 12 + r * rowH, h = rowH - 16
    const y = (v: number) => top + h - ((v - lo) / (hi - lo || 1)) * h
    return { m, pts, y, top, h, zero: y(0), tone: r === 0 ? 'stroke-adm-s1 fill-adm-s1' : 'stroke-adm-s2 fill-adm-s2' }
  })
  // At most six names under the axis (first, last, the selected one, evenly between), so 20 to 50 steps stay legible.
  const every = Math.max(1, Math.ceil(path.length / 6))
  const labelled = (i: number) => i === 0 || i === path.length - 1 || path[i] === selected || (i % every === 0 && i <= path.length - 1 - every)
  const desc = lines.map((l) => `${l.m.label}: ${l.pts.map((p) => `${short(p.id)} ${fmtDelta(l.m, p.sum)}`).join(', ')}.`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby="trend-kept-t trend-kept-d" data-sim-trend-kept-chart>
      <title id="trend-kept-t">Kept path: change since the 1st, summed over the kept steps</title>
      <desc id="trend-kept-d">{desc}</desc>
      {path.map((id, i) => id === selected && <rect key={id} x={x(i) - 11} y={0} width={22} height={H} rx={4} className="fill-adm-hover" />)}
      {lines.map((l) => (
        <g key={l.m.id} data-sim-trend-kept={l.m.id}>
          <text x={0} y={l.top - 3} className="fill-adm-muted text-[9px]">{l.m.id === 'mood' ? 'Mood' : 'Retention'} since 1st</text>
          <text x={W} y={l.top - 3} textAnchor="end" className="fill-adm-ink text-[10px] font-semibold tabular-nums">{fmtDelta(l.m, l.pts.at(-1)!.sum)}</text>
          <line x1={padX} x2={W - padX} y1={l.zero} y2={l.zero} className="stroke-adm-line" strokeDasharray="2 3" />
          <polyline points={l.pts.map((p, i) => `${x(i)},${l.y(p.sum)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" className={l.tone.split(' ')[0]} />
          {l.pts.map((p, i) => <circle key={p.id} cx={x(i)} cy={l.y(p.sum)} r={p.id === selected ? 3.5 : 2.5} className={`${l.tone} stroke-adm-surface`} strokeWidth={1} />)}
        </g>
      ))}
      {path.map((id, i) => labelled(i) && <text key={id} x={x(i)} y={H - 2} textAnchor="middle" className={`text-[9px] ${id === selected ? 'fill-adm-ink font-bold' : 'fill-adm-muted'}`}>{short(id)}</text>)}
    </svg>
  )
}

export function HeaderTrend({ selected, onSelect, trend = TREND }: { selected: string; onSelect: (id: string) => void; trend?: TrendFile }) {
  const [showDropped, setShowDropped] = useState(true)
  const [formula, setFormula] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const step = trend.steps.find((s) => s.id === selected)
  const kept = keptPath(trend)
  const keptSet = new Set(kept)
  const dropped = trend.steps.filter((s) => !keptSet.has(s.id) && s.id !== selected).length
  const cols = [trend.baseline, ...trend.steps.map((s) => s.id)].filter((id) => showDropped || keptSet.has(id) || id === selected)
  const seeds = [...new Set(trend.steps.map((s) => s.seeds))].sort((a, b) => a - b)
  const seedsLabel = seeds.length === 1 ? `${seeds[0]}` : `${seeds[0]} to ${seeds.at(-1)}`
  const rest = TREND_METRICS.slice(1)
  // Honest about a step that moved something but not the verdict (5th: more played, Not better).
  const ups = step && step.verdict !== 'better' ? rest.filter((m) => step.points[m.id].mark === 'up') : []
  // Open on the latest steps; keep the selected column in view when it changes.
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const i = cols.indexOf(selected)
    const left = i * COL, right = left + COL, view = el.clientWidth - 132
    if (right > el.scrollLeft + view || left < el.scrollLeft) el.scrollLeft = Math.max(0, right - view + COL)
  }, [selected, cols.length]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section aria-label="Trend across iterations" data-sim-trend data-steps={trend.steps.length} className="mt-12 min-w-0 rounded-12 border border-adm-line bg-adm-surface px-14 py-10">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-12">
        <TrendingUp size={14} aria-hidden="true" className="shrink-0 text-adm-muted" />
        <h2 className="text-13 font-semibold text-adm-ink">Trend</h2>
        <InfoTip label="the trend">
          <span className="block font-semibold">Kept path (left)</span>
          <span className="mt-4 block">The iterations the product went through: from the latest Better step back along what each was built on; a Same step (nothing moved) is folded in. The line is the running sum of each kept step’s paired change since the 1st (not levels: each run has its own seeds, and some changed the reality).</span>
          <span className="mt-4 block font-semibold">Grid (right)</span>
          <span className="mt-4 block">One column per step, one row per measure: the mean change (new − previous) over that run’s own seeds ({seedsLabel}), paired by seed. <b className="text-adm-good-ink">Green ▲</b> more seeds better for the measure, <b className="text-adm-critical-ink">red ▼</b> more seeds worse (sign test p &lt; {RULE.p}); grey no clear change; outlined nothing moved. Hover a cell for before → after. Faded columns were dropped (not adopted).</span>
          <span className="mt-4 block">The glyph under each step is the official verdict, each step by its own pre-registered rule: ✓ Better, ✕ Worse, – Mixed, grey Not better, outlined Same. 2nd to 6th: rule v{RULE.version}, mood decides; end outcome and chapters played only guard, so a step can raise chapters played and still be Not better (5th).</span>
          <span className="mt-4 block" data-sim-trend-rule-change>From 7th the rule changes to rule v{RULE3.version} (the product owner: “Mood dan retensi”): mood and retention are co-primaries. 5th·2 is the 5th’s attempt 2 under rule v3.1 (the safety-pause guard as a rate), judged against 3rd; 7th and 8th are judged under A-resp on fresh seeds and confirmed on more.</span>
          <span className="mt-4 block text-adm-muted">Formula opens the selected run’s formula manifest: every formula, threshold and variable it used. Simulated, not real users.</span>
        </InfoTip>
        <span className="hidden items-center gap-6 text-11 text-adm-muted sm:inline-flex" aria-hidden="true">
          <span className="inline-flex items-center gap-2"><span className="size-8 rounded-2 bg-adm-good/80" />better</span>
          <span className="inline-flex items-center gap-2"><span className="size-8 rounded-2 bg-adm-critical/80" />worse</span>
          <span className="inline-flex items-center gap-2"><span className="size-8 rounded-2 bg-adm-hover ring-1 ring-inset ring-adm-line" />no clear change</span>
        </span>
        {step && ups.length > 0 && <span className="hidden min-w-0 max-w-[40%] truncate text-11 text-adm-muted sm:inline-block" data-sim-trend-why>{ups.map((m) => m.gain).join(', ')} · mood decides → {VERDICT_TEXT[step.verdict]}</span>}
        <span className="ml-auto inline-flex items-center gap-4">
          {(dropped > 0 || !showDropped) && (
            <button type="button" onClick={() => setShowDropped((x) => !x)} aria-pressed={!showDropped} data-sim-trend-dropped className="inline-flex min-h-24 items-center gap-4 rounded-8 px-6 text-11 font-semibold text-adm-ink-2 hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
              {showDropped ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}
              {showDropped ? `Hide ${dropped} dropped` : 'Show dropped'}
            </button>
          )}
          {hasManifest(selected) && (
            <button type="button" onClick={() => setFormula(true)} aria-haspopup="dialog" data-sim-formula-open className="inline-flex min-h-24 items-center gap-4 rounded-8 px-6 text-11 font-semibold text-adm-ink-2 hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
              <Calculator size={12} aria-hidden="true" />Formula
            </button>
          )}
          <span className="hidden items-center gap-4 whitespace-nowrap rounded-full bg-adm-warning/18 px-6 text-11 font-medium text-adm-ink sm:inline-flex"><Sparkles size={10} aria-hidden="true" />Simulated · {seedsLabel} seeds</span>
        </span>
      </div>

      <div className="mt-8 grid min-w-0 gap-x-20 gap-y-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <div className="min-w-0" data-sim-trend-path={kept.map(stepKey).join(',')}>
          <p className="flex min-w-0 items-center gap-4 text-11 lg:hidden">
            <b className="shrink-0 font-semibold text-adm-ink">Kept</b>
            <span className="truncate text-adm-ink-2" title={kept.map(short).join(' → ')}>{(kept.length > 6 ? [kept[0], '…', ...kept.slice(-4)] : kept).map((id) => (id === '…' ? id : short(id))).join(' → ')}</span>
          </p>
          <div className="hidden lg:block"><KeptChart trend={trend} selected={selected} /></div>
        </div>

        <div ref={box} className="min-w-0 overflow-x-auto overscroll-x-contain pb-2" data-sim-trend-grid>
          <div className="grid w-max" style={{ gridTemplateColumns: `132px repeat(${cols.length}, ${COL}px)` }}>
            <div className="sticky left-0 z-[1] flex items-end bg-adm-surface pb-2 pr-6 text-11 text-adm-muted">{step ? `${short(step.id)} vs ${short(step.baseline)}` : `${short(selected)} · baseline`}</div>
            {cols.map((id) => {
              const s = trend.steps.find((x) => x.id === id)
              const on = id === selected
              const off = !keptSet.has(id)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-pressed={on}
                  aria-label={s ? `${longName(id)}: ${VERDICT_TEXT[s.verdict]} vs ${longName(s.baseline)}${s.rule ? ` (rule ${s.rule})` : ''}${off ? ', dropped' : ''}. ${pointText(TREND_METRICS[0], s, short(s.baseline), short(id))}` : `${short(id)}: baseline`}
                  title={s ? `${short(id)} · ${VERDICT_TEXT[s.verdict]} vs ${short(s.baseline)}${off ? ' · dropped' : ''}` : `${short(id)} · baseline`}
                  data-sim-trend-step={stepKey(id)}
                  data-verdict={s?.verdict ?? 'baseline'}
                  data-kept={off ? 'no' : 'yes'}
                  className={`flex h-[28px] flex-col items-center justify-end gap-2 rounded-t-4 focus-visible:outline-2 focus-visible:outline-adm-s1 ${on ? 'bg-adm-hover' : 'hover:bg-adm-hover/60'} ${off && !on ? 'opacity-45' : ''}`}
                >
                  <span className={`text-[10px] leading-none tabular-nums ${on ? 'font-bold text-adm-ink' : off ? 'text-adm-muted' : 'font-semibold text-adm-ink-2'}`}>{short(id).replace(/(st|nd|rd|th)/, '')}</span>
                  <VerdictGlyph v={s?.verdict ?? 'baseline'} />
                </button>
              )
            })}
            {TREND_METRICS.map((m) => (
              <div key={m.id} className="contents" data-sim-trend-metric={m.id}>
                <div className="sticky left-0 z-[1] flex min-w-0 items-center gap-4 bg-adm-surface pr-6 text-11" style={{ height: ROW + 2 }}>
                  <span className={`truncate ${m.id === 'mood' || m.id === 'played' ? 'font-semibold text-adm-ink' : 'text-adm-ink-2'}`} title={TREND_TIP[m.id]}>{ROW_NAME[m.id] ?? m.label}</span>
                  <span className="ml-auto"><Delta m={m} s={step} /></span>
                </div>
                {cols.map((id) => {
                  const s = trend.steps.find((x) => x.id === id)
                  const on = id === selected
                  const off = !keptSet.has(id)
                  if (!s) return <div key={id} className={`flex items-center justify-center ${on ? 'bg-adm-hover' : ''}`}><span className="size-3 rounded-full bg-adm-line" /></div>
                  const p = s.points[m.id]
                  return (
                    <div key={id} className={`flex items-center justify-center px-[2px] py-[1px] ${on ? 'bg-adm-hover' : ''}`}>
                      <span
                        data-sim-trend-dot={`${m.id}:${stepKey(id)}`}
                        data-mark={p.mark}
                        title={`${short(id)} vs ${short(s.baseline)} · ${m.label}: ${fmtValue(m, p.prev)} → ${fmtValue(m, p.now)} (${fmtDelta(m, p.delta)}) · ${MARK_WORD[p.mark]}: better in ${p.better}, worse in ${p.worse} of ${p.n} seeds`}
                        className={`flex size-full items-center justify-center rounded-2 ${MARK_CELL[p.mark]} ${off && !on ? 'opacity-45' : ''}`}
                        style={{ height: ROW }}
                      >
                        <MarkGlyph m={p.mark} size={7} />
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <FormulaDrawer id={selected} label={`${longName(selected)} · formula & variables`} open={formula} onClose={() => setFormula(false)} />
    </section>
  )
}
