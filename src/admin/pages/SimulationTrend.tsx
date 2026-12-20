import { ChevronDown, Equal, Sparkles, TrendingUp, Triangle } from 'lucide-react'
import { useState } from 'react'
import { InfoTip } from './SimulationInfoTip'
import { VERDICT_PILL } from './simulationUi'
import { ordinal } from '../data/simulation/iterationCompare'
import { attemptOf, iterationN, stepKey, stepShort } from '../data/simulation/progressSummary'
import { RULE, RULE3, VERDICT_TEXT, type Mark } from '../data/simulation/verdict'
import { TREND, TREND_METRICS, TREND_TIP, fmtDelta, fmtValue, pointText, type TrendMetric, type TrendStep } from '../data/simulation/trend'

/**
 * Simulation Board header (J433): a small trend under the title. The product owner: "the header should show how it is
 * moving, in a good direction or not; use a graph to make it easy". One column per iteration (1st is the baseline);
 * each point is that step's paired change against the one before (trend.ts), drawn so above the line is better for the
 * measure; its colour is the chip's mark and the pill under it the rule's verdict. Clicking a column opens that
 * iteration. Below lg the five smaller measures sit behind "More trends".
 */

const COLS = 1 + TREND.steps.length
// J439: the 7th runs on 100 seeds, earlier steps on 20 (or 21): say each run's own count.
const SEEDS = [...new Set(TREND.steps.map((s) => s.seeds))].sort((x, y) => x - y)
const SEEDS_LABEL = SEEDS.length === 1 ? `${SEEDS[0]}` : `${SEEDS[0]} to ${SEEDS.at(-1)}`
const W = 300
const PRIMARY_H = 56
const MARK_FILL: Record<Mark, string> = { up: 'fill-adm-good stroke-adm-good', down: 'fill-adm-critical stroke-adm-critical', flat: 'fill-adm-muted stroke-adm-muted', same: 'fill-adm-surface stroke-adm-muted' }
const MARK_TEXT: Record<Mark, string> = { up: 'text-adm-good-ink', down: 'text-adm-critical-ink', flat: 'text-adm-ink-2', same: 'text-adm-muted' }
// J438: '5b' is the 5th's attempt 2: its column reads "5th·2" and its key is '5b'.
const n = (id: string) => stepKey(id)
const short = (id: string) => stepShort(id)
const longName = (id: string) => (attemptOf(id) > 1 ? `${ordinal(iterationN(id))}, attempt ${attemptOf(id)}` : ordinal(iterationN(id)))

function MarkGlyph({ m }: { m: Mark }) {
  if (m === 'up' || m === 'down') return <Triangle size={10} aria-hidden="true" className={`shrink-0 fill-current ${m === 'down' ? 'rotate-180' : ''}`} />
  return <Equal size={10} aria-hidden="true" className="shrink-0" />
}

/** The lollipops of one measure: one per step, from the zero line, above = better for the measure. */
function Lollipops({ m, w = W, h, selected, title }: { m: TrendMetric; w?: number; h: number; selected: string; title: string }) {
  const col = w / COLS
  const mid = h / 2
  const r = h > 40 ? 4.5 : 3.5
  const max = Math.max(...TREND.steps.map((s) => Math.abs(s.points[m.id].delta)), 1e-9)
  const y = (d: number) => mid - ((m.up ? d : -d) / max) * (mid - r - 2)
  const desc = TREND.steps.map((s) => pointText(m, s, short(s.baseline), short(s.id))).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="pointer-events-none block h-auto w-full" role="img" aria-labelledby={`trend-${m.id}-t trend-${m.id}-d`}>
      <title id={`trend-${m.id}-t`}>{title}</title>
      <desc id={`trend-${m.id}-d`}>{desc}</desc>
      {[TREND.baseline, ...TREND.steps.map((s) => s.id)].map((id, i) => id === selected && <rect key={id} x={i * col + 1} y={0} width={col - 2} height={h} rx={4} className="fill-adm-hover" />)}
      <line x1={0} x2={w} y1={mid} y2={mid} className="stroke-adm-line" strokeWidth={1} />
      <circle cx={col / 2} cy={mid} r={2} className="fill-adm-line" />
      {TREND.steps.map((s, i) => {
        const p = s.points[m.id]
        const cx = (i + 1.5) * col, cy = y(p.delta)
        return (
          <g key={s.id} className={MARK_FILL[p.mark]} data-sim-trend-dot={`${m.id}:${n(s.id)}`} data-mark={p.mark}>
            {Math.abs(cy - mid) > r && <line x1={cx} x2={cx} y1={mid} y2={cy} strokeWidth={2} strokeLinecap="round" />}
            <circle cx={cx} cy={cy} r={r} strokeWidth={p.mark === 'same' ? 1.5 : 2} className={p.mark === 'same' ? '' : 'stroke-adm-surface'} />
          </g>
        )
      })}
    </svg>
  )
}

function Delta({ m, s }: { m: TrendMetric; s: TrendStep | undefined }) {
  if (!s) return <span className="text-adm-muted">baseline</span>
  const p = s.points[m.id]
  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap tabular-nums ${MARK_TEXT[p.mark]}`} data-sim-trend-delta={m.id}>
      <MarkGlyph m={p.mark} />
      {fmtDelta(m, p.delta)}
    </span>
  )
}

export function HeaderTrend({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const [more, setMore] = useState(false)
  const step = TREND.steps.find((s) => s.id === selected)
  const mood = TREND_METRICS[0]
  const rest = TREND_METRICS.slice(1)
  // Honest about a step that moved something but not the rule's primary (5th: more played, Not better).
  const ups = step && step.verdict !== 'better' ? rest.filter((m) => step.points[m.id].mark === 'up') : []
  const cols = [TREND.baseline, ...TREND.steps.map((s) => s.id)]
  return (
    <section aria-label="Trend across iterations" data-sim-trend className="mt-12 min-w-0 rounded-12 border border-adm-line bg-adm-surface px-14 py-10">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-12">
        <TrendingUp size={14} aria-hidden="true" className="shrink-0 text-adm-muted" />
        <h2 className="text-13 font-semibold text-adm-ink">Trend · each step vs the one before</h2>
        <InfoTip label="the trend">
          <span className="block font-semibold">Each dot = one iteration vs the one before</span>
          <span className="mt-4 block">The mean change (new − previous) over that run’s own seeds ({SEEDS_LABEL}), paired by seed, in the reality its verdict reads. Above the line = better for the measure (fewer stopped, lower cost plot up).</span>
          <span className="mt-4 block">Colour: <b className="text-adm-good-ink">green</b> more seeds better, <b className="text-adm-critical-ink">red</b> more seeds worse (sign test p &lt; {RULE.p}); grey no clear change; hollow nothing moved.</span>
          <span className="mt-4 block">Pill: the official verdict, each step by its own pre-registered rule. 2nd to 6th: rule v{RULE.version}, mood per person decides; end outcome and chapters played only guard, so a step can raise chapters played and still be Not better (5th).</span>
          <span className="mt-4 block" data-sim-trend-rule-change>From 7th the rule changes to rule v{RULE3.version} (the product owner: “Mood dan retensi”): mood and retention (chapters played per person) are co-primaries, so a retention gain can be Better when mood holds. The pills for 2nd to 6th do not change.</span>
          <span className="mt-4 block" data-sim-trend-attempt>5th·2 is the 5th’s attempt 2 (J438), pre-registered under rule v3.1: rule v3 with the safety-pause guard read per chapter played, not as a count. Like 5th it is judged against 3rd, on its own 20 fresh seeds.</span>
          <span className="mt-4 block" data-sim-trend-7th>7th is the 7th’s attempt 1 (J439): a learner that keeps what works, judged against 5th·2 by rule v3.1 under A-resp (the only reality where the practice matters) on 100 fresh seeds, and confirmed on 100 more.</span>
          <span className="mt-4 block" data-sim-trend-8th>8th is the 8th’s attempt 1 (J440): a population prior (start from what worked for earlier people with the same needs), judged against 7th by rule v3.1 under A-resp (from the 8th the primary reading, O84; an assumption the pilot must verify) on 30 fresh seeds, and confirmed on 30 more.</span>
          <span className="mt-4 block text-adm-muted">Not one line through levels: each run has its own seeds and 3rd added life events (4th is judged under A-resp), so levels differ by seed luck alone. 5th is compared with 3rd (4th not adopted). Simulated, not real users.</span>
        </InfoTip>
        <span className="ml-auto inline-flex items-center gap-4 whitespace-nowrap rounded-full bg-adm-warning/18 px-6 text-11 font-medium text-adm-ink"><Sparkles size={10} aria-hidden="true" />Simulated · means of {SEEDS_LABEL} seeds</span>
      </div>

      <div className="mt-8 grid min-w-0 gap-x-24 gap-y-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        {/* Primary: mood per person, with the verdict row; a column opens its iteration. */}
        <div className="min-w-0" data-sim-trend-metric="mood">
          <p className="flex flex-wrap items-center gap-x-6 text-12">
            <b className="font-semibold text-adm-ink">{mood.label}</b>
            <span className="text-11 text-adm-muted">decides</span>
            <InfoTip label={mood.label}>{TREND_TIP.mood}</InfoTip>
            <span className="ml-auto inline-flex items-center gap-6 tabular-nums text-adm-ink-2">
              {step ? <>{fmtValue(mood, step.points.mood.prev)} → {fmtValue(mood, step.points.mood.now)}</> : null}
              <Delta m={mood} s={step} />
            </span>
          </p>
          <div className="relative mt-4">
            <div className="absolute inset-x-0 top-0"><Lollipops m={mood} h={PRIMARY_H} selected={selected} title={`${mood.label}: change per step`} /></div>
            <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
              {cols.map((id) => {
                const s = TREND.steps.find((x) => x.id === id)
                const on = id === selected
                return (
                  <li key={id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelect(id)}
                      aria-pressed={on}
                      aria-label={s ? `${longName(id)}: ${VERDICT_TEXT[s.verdict]} vs ${longName(s.baseline)}${s.rule ? ` (rule ${s.rule})` : ''}. ${pointText(mood, s, short(s.baseline), short(id))}` : `${short(id)}: baseline`}
                      data-sim-trend-step={n(id)}
                      data-verdict={s?.verdict ?? 'baseline'}
                      style={{ paddingTop: `calc(${((COLS * PRIMARY_H) / W) * 100}% + 4px)` }}
                      className={`flex w-full flex-col items-center gap-2 rounded-4 pb-2 focus-visible:outline-2 focus-visible:outline-adm-s1 ${on ? 'bg-adm-hover' : 'hover:bg-adm-hover/60'}`}
                    >
                      <span className={`text-11 tabular-nums ${on ? 'font-bold text-adm-ink' : 'text-adm-muted'}`}>{short(id)}</span>
                      <span className={`rounded-full px-4 text-center text-[10px] font-semibold leading-[1.3] ${s ? VERDICT_PILL[s.verdict] : 'text-adm-muted'}`}>{s ? VERDICT_TEXT[s.verdict] : 'Base'}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
          {step && ups.length > 0 && (
            <p className="mt-4 text-11 text-adm-muted" data-sim-trend-why>
              {ups.map((m) => m.gain).join(', ')} · mood decides → {VERDICT_TEXT[step.verdict]}
            </p>
          )}
        </div>

        {/* The other five: small multiples, behind a toggle below lg. */}
        <div className="min-w-0">
          <button type="button" onClick={() => setMore((x) => !x)} aria-expanded={more} aria-controls="sim-trend-more" className="inline-flex min-h-32 items-center gap-6 rounded-8 px-4 text-12 font-semibold text-adm-ink-2 hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1 lg:hidden">
            <ChevronDown size={14} aria-hidden="true" className={`shrink-0 transition-transform ${more ? 'rotate-180' : ''}`} />
            {more ? 'Fewer trends' : `${rest.length} more trends`}
          </button>
          <ul id="sim-trend-more" className={`${more ? 'grid' : 'hidden'} min-w-0 grid-cols-2 gap-x-16 gap-y-10 sm:grid-cols-3 lg:grid lg:grid-cols-5`}>
            {rest.map((m) => (
              <li key={m.id} className="min-w-0" data-sim-trend-metric={m.id}>
                <p className="flex items-center gap-4 text-11">
                  <span className="truncate font-semibold text-adm-ink">{m.label}</span>
                  <InfoTip label={m.label}>{TREND_TIP[m.id]}</InfoTip>
                </p>
                <div className="mt-2"><Lollipops m={m} w={130} h={32} selected={selected} title={`${m.label}: change per step`} /></div>
                <p className="mt-2 flex items-center gap-6 text-11">
                  <Delta m={m} s={step} />
                  {step && <span className="truncate text-adm-muted tabular-nums">→ {fmtValue(m, step.points[m.id].now)}</span>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
