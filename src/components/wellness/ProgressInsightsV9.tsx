import { ArrowDownRight, ArrowUpRight, ChevronRight, Sparkles } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { readPlanner } from '../../lib/coachPlanner'
import { readJourney } from '../../lib/journey'
import { progressV9, type FlipProgressV9, type ProgressV9 } from '../../lib/progressV9'
import { findSession } from '../../lib/sessions'
import { MOOD_FACES } from '../daily/moods'
import { CoverImage } from '../ui/CoverImage'

/**
 * Progress analytics, design v9 (U245; the business owner's reference, A72,
 * made simple): one headline with a weekly delta pill, the state shifts as
 * rows with a bar each, a chart of how you feel by chapter (solid past, dashed
 * forecast inside a likely range, chapter markers, a legend) and "What helped"
 * cards that open the session or ask for more of a technique. Every number is
 * read by lib/progressV9.ts from the AI brain's model; without check-ins it is
 * the model's example and says so.
 */
export default function ProgressInsightsV9() {
  const [p] = useState<ProgressV9>(() => {
    const journey = readJourney()
    return progressV9(readPlanner(), journey?.checkIns ?? [], { journeySession: journey?.slug })
  })
  const [selected, setSelected] = useState(p.lead.id)
  const flip = p.flips.find((f) => f.id === selected) ?? p.lead

  return (
    <section aria-label="Your progress" className="flex flex-col gap-16">
      {/* Headline */}
      <div className="flex flex-col gap-8 rounded-32 border border-border-subtle bg-surface-default p-20 lg:p-24">
        <div className="flex items-center justify-between gap-8">
          <span className="text-[14px] font-medium leading-[20px] text-text-secondary">This week</span>
          {p.example && <ExampleChip />}
        </div>
        <div className="flex flex-wrap items-center gap-x-12 gap-y-8">
          <h2 className="text-[28px] font-semibold leading-[34px] text-text-primary">{p.heading}</h2>
          <Delta value={p.lead.delta} suffix=" this week" />
        </div>
        <p className="text-[16px] font-light leading-[24px] text-text-primary">{p.sentence}</p>
      </div>

      {/* State shifts: tap one to chart it */}
      <div className="flex flex-col rounded-32 border border-border-subtle bg-surface-default px-20 py-12 lg:px-24">
        <h3 className="py-8 text-[16px] font-medium leading-[22px] text-text-primary">Your shifts</h3>
        <ul className="flex flex-col">
          {p.flips.map((f) => (
            <li key={f.id} className="border-t border-border-subtle first:border-t-0">
              <button
                type="button"
                aria-pressed={f.id === flip.id}
                onClick={() => setSelected(f.id)}
                className={`u-press -mx-8 flex w-[calc(100%+16px)] items-center gap-12 rounded-16 px-8 py-12 text-left ${f.id === flip.id ? 'bg-background-default' : ''}`}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-8">
                  <span className="truncate text-[15px] leading-[20px] text-text-primary">
                    {f.bad} <span className="text-text-secondary">→</span> {f.good}
                  </span>
                  <span className="h-6 w-full overflow-hidden rounded-full bg-[#EFEFEF]" aria-hidden="true">
                    <span className="block h-full rounded-full" style={{ width: `${Math.max(2, f.progress)}%`, background: f.colour }} />
                  </span>
                </span>
                <span className="flex w-56 shrink-0 flex-col items-end">
                  <span className="text-[20px] font-semibold leading-[24px] tabular-nums text-text-primary">{f.progress}%</span>
                  <DeltaText value={f.delta} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* The chart */}
      <div className="flex flex-col gap-12 rounded-32 border border-border-subtle bg-surface-default p-20 lg:p-24">
        <div className="flex flex-col gap-2">
          <h3 className="truncate text-[16px] font-medium leading-[22px] text-text-primary">
            {flip.bad} → {flip.good}
          </h3>
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">
            Chapter {flip.chaptersDone} · goal around chapter {flip.totalChapters}
          </p>
        </div>
        <FeelingChart f={flip} />
        <ul className="flex flex-wrap gap-x-16 gap-y-6 text-[12px] leading-[16px] text-text-secondary">
          <li className="flex items-center gap-6">
            <span className="h-3 w-16 rounded-full" style={{ background: flip.colour }} aria-hidden="true" />
            So far
          </li>
          <li className="flex items-center gap-6">
            <span className="w-16 border-t-2 border-dashed" style={{ borderColor: flip.colour }} aria-hidden="true" />
            Forecast
          </li>
          <li className="flex items-center gap-6">
            <span className="h-10 w-16 rounded-4" style={{ background: flip.colour, opacity: 0.18 }} aria-hidden="true" />
            Likely range
          </li>
        </ul>
      </div>

      <Helped p={p} flip={flip} />

      <p className="px-4 text-[12px] leading-[18px] text-text-secondary">
        {p.example ? 'Example until your first check-ins. ' : 'From your check-ins. '}Forecast by Aurelia’s model.
      </p>
    </section>
  )
}

function ExampleChip() {
  return <span className="rounded-full bg-[#FFF1DB] px-10 py-4 text-[12px] font-medium leading-[16px] text-[#6B3D00]">Example</span>
}

function Delta({ value, suffix }: { value: number; suffix: string }) {
  const up = value > 0
  const down = value < 0
  return (
    <span
      className={`flex items-center gap-4 rounded-full px-10 py-4 text-[13px] font-semibold leading-[18px] tabular-nums ${up ? 'bg-[#E6F4E7] text-[#2F7A33]' : down ? 'bg-[#FDECEA] text-[#B3261E]' : 'bg-background-default text-text-secondary'}`}
    >
      {up && <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />}
      {down && <ArrowDownRight size={14} strokeWidth={2.5} aria-hidden="true" />}
      {up ? '+' : ''}
      {value}%{suffix}
    </span>
  )
}

function DeltaText({ value }: { value: number }) {
  if (value === 0) return <span className="text-[12px] leading-[16px] text-text-secondary">no change</span>
  return (
    <span className={`text-[12px] font-semibold leading-[16px] tabular-nums ${value > 0 ? 'text-[#2F7A33]' : 'text-[#B3261E]'}`}>
      {value > 0 ? '+' : ''}
      {value}%
    </span>
  )
}

/** How you feel (faces, score 0–100) by chapter: solid so far, dashed forecast inside its likely range. */
function FeelingChart({ f }: { f: FlipProgressV9 }) {
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(320)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setW(Math.max(240, Math.round(el.clientWidth)))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const H = 220
  const left = 30
  const right = 12
  const top = 16
  const plotH = 168
  const done = f.chaptersDone
  const end = Math.max(done + f.low.length - 1, done + 1)
  const xAt = (c: number) => left + ((W - left - right) * c) / end
  // The scale starts at the quarter below where this shift started, so a shift that starts high still reads.
  const yMin = Math.max(0, Math.floor((f.start - 5) / 25) * 25)
  const yAt = (v: number) => top + plotH * (1 - (Math.max(yMin, Math.min(100, v)) - yMin) / (100 - yMin))
  const path = (vals: number[], from: number) => vals.map((v, k) => `${k ? 'L' : 'M'}${xAt(from + k).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ')
  const band = (() => {
    // Upper edge: the fast path (reaches the goal first), held at the goal; lower edge: the slow path, back to now.
    const n = f.low.length
    const hi = Array.from({ length: n }, (_, k) => f.high[Math.min(k, f.high.length - 1)])
    const up = hi.map((v, k) => `${xAt(done + k).toFixed(1)},${yAt(v).toFixed(1)}`)
    const lo = f.low.map((v, k) => `${xAt(done + k).toFixed(1)},${yAt(v).toFixed(1)}`).reverse()
    return `M${up.join(' L')} L${lo.join(' L')} Z`
  })()
  const goalAt = done + f.forecast.length - 1
  const ticks = [...new Set([1, done, goalAt])].filter((c) => c >= 1 && c <= end)

  return (
    <div ref={box}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className="block font-sans"
        role="img"
        aria-label={`${f.bad} to ${f.good}: ${f.progress}% of the way after chapter ${done}; the forecast reaches the goal around chapter ${goalAt}.`}
      >
        {[0, 1, 2, 3, 4].map((i) => yMin + ((100 - yMin) * i) / 4).map((v, i) => (
          <g key={i}>
            <line x1={left} x2={W - right} y1={yAt(v)} y2={yAt(v)} stroke="#F0F0F0" strokeWidth="1" />
            <image href={MOOD_FACES[i]} x={0} y={yAt(v) - 10} width={20} height={20} />
          </g>
        ))}
        {/* The goal */}
        <line x1={left} x2={W - right} y1={yAt(f.target)} y2={yAt(f.target)} stroke="#BDBDBD" strokeWidth="1" strokeDasharray="2 4" />
        <text x={W - right} y={yAt(f.target) - 6} textAnchor="end" fontSize="11" fill="var(--color-text-secondary)">
          Goal
        </text>
        <path d={band} fill={f.colour} opacity="0.16" />
        <path d={path(f.forecast, done)} fill="none" stroke={f.colour} strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
        <path d={path(f.past, 0)} fill="none" stroke={f.colour} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Now */}
        <line x1={xAt(done)} x2={xAt(done)} y1={yAt(f.now) + 8} y2={top + plotH} stroke={f.colour} strokeWidth="1" strokeDasharray="2 3" />
        <circle cx={xAt(done)} cy={yAt(f.now)} r="6" fill={f.colour} stroke="#FFFFFF" strokeWidth="2" />
        <text x={xAt(done)} y={yAt(f.now) - 12} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-text-primary)">
          Now
        </text>
        {/* The goal chapter */}
        <circle cx={xAt(goalAt)} cy={yAt(f.forecast[f.forecast.length - 1])} r="4" fill="#FFFFFF" stroke={f.colour} strokeWidth="2" />
        {ticks.map((c) => (
          <text key={c} x={xAt(c)} y={H - 12} textAnchor={c === 1 ? 'start' : c === end ? 'end' : 'middle'} fontSize="11" fill="var(--color-text-secondary)">
            {c === 1 ? 'Ch. 1' : c === goalAt ? `~${c}` : c}
          </text>
        ))}
      </svg>
    </div>
  )
}

/** What helped: the session that carried it, then the techniques that led the most chapters. */
function Helped({ p, flip }: { p: ProgressV9; flip: FlipProgressV9 }) {
  const session = findSession(flip.session)
  return (
    <div className="flex flex-col gap-12">
      <h3 className="px-4 text-[16px] font-medium leading-[22px] text-text-primary">What helped</h3>
      <div className="grid grid-cols-2 gap-12">
        {session && (
          <Link
            to={`/progress/${session.slug}`}
            className="u-press relative col-span-2 flex h-[128px] flex-col justify-end overflow-hidden rounded-24 p-16 text-white"
          >
            <CoverImage photo={session.photo} gradient={session.gradient} width={480} height={240} />
            <span className="relative text-[12px] leading-[16px] text-white/80">Session · {flip.chaptersDone} chapters</span>
            <span className="relative flex items-center justify-between gap-8 text-[18px] font-semibold leading-[24px]">
              <span className="truncate">{session.title}</span>
              <ChevronRight size={18} aria-hidden="true" />
            </span>
          </Link>
        )}
        {p.techniques.slice(0, 2).map((t) => (
          <Link
            key={t.id}
            to="/chat"
            state={{ ask: `More ${t.name.toLowerCase()} in my next session, please.` }}
            aria-label={`${t.name}: ask for more in your next session`}
            className="u-press flex min-w-0 flex-col gap-8 rounded-24 border border-border-subtle bg-surface-default p-16"
          >
            <span className="flex size-32 items-center justify-center rounded-full bg-[#FFF1DB] text-[#B86200]" aria-hidden="true">
              <Sparkles size={16} />
            </span>
            <span className="text-[15px] font-medium leading-[20px] text-text-primary">{t.name}</span>
            <span className="text-[12px] leading-[16px] text-text-secondary">In {t.chapters} sleep chapters</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
