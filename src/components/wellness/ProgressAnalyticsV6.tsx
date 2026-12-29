import { ArrowUp, ChevronDown } from 'lucide-react'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { readJourney } from '../../lib/journey'
import { progressModel, type ProgressModel } from '../../lib/progressModel'
import { MOOD_FACES } from '../daily/moods'
import { useV23 } from '../../v23/useV23'

/**
 * Progress → Your goals, design v6 (U178). The business owner asked for the
 * clarity of the ChatGPT Health "Activity" card and to "run it against the AI
 * brain": every number here comes from lib/progressModel.ts, which reads the
 * sleep StateFlip's chapter plan (the same 42 chapters Admin → Chapters shows).
 * Before the first check-in it is the model's own path, labelled as an
 * example; after, it counts the person's own chapters.
 */
export default function ProgressAnalyticsV6() {
  const [m] = useState<ProgressModel>(() => progressModel(readJourney()?.checkIns ?? []))
  const gain = Math.round((m.now - m.start) * 10) / 10
  const pct = Math.round(m.progress * 100)
  // v23 (J522): "StateFlip" is an internal name; people see "plan".
  const plan = useV23()

  return (
    <div className="mt-24 flex flex-col gap-16 lg:grid lg:grid-cols-2 lg:items-start lg:gap-16">
      {/* Hero: where you are on the way */}
      <section aria-label={plan ? 'Your sleep plan' : 'Your sleep StateFlip'} className="flex flex-col gap-16 rounded-24 border border-border-subtle bg-surface-default p-20 lg:row-span-2">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <span className="text-[14px] font-medium leading-[20px] text-text-primary">Sleep better</span>
          <Tag example={m.example} />
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">
            Chapter {m.chaptersDone} of {m.totalChapters}
          </p>
          <p className="flex flex-wrap items-baseline gap-x-8 gap-y-4">
            <span className="text-[44px] font-normal leading-[48px] tabular-nums text-text-primary">{Math.round(m.now)}</span>
            <span className="text-[16px] font-light leading-[22px] text-text-secondary">/ 100 sleep score</span>
            <span className="flex items-center gap-2 rounded-full bg-[#E6F4E7] px-8 py-2 text-[12px] font-semibold leading-[16px] tabular-nums text-[#2F7A33]">
              <ArrowUp size={12} strokeWidth={2.5} aria-hidden="true" />+{gain}
            </span>
          </p>
          <p className="text-[16px] font-light leading-[24px] text-text-primary">
            From {m.start} to {Math.round(m.now)}: {pct}% of the way to sleeping well ({m.target}).
          </p>
        </div>
        <TrajectoryChart m={m} />
        <ul className="flex flex-wrap gap-x-16 gap-y-4 text-[12px] leading-[16px] text-text-secondary">
          <li className="flex items-center gap-6"><span className="h-4 w-16 rounded-full bg-[linear-gradient(90deg,#FF881B,#FFC24D)]" aria-hidden="true" />{m.example ? 'Example path' : 'Your chapters'}</li>
          <li className="flex items-center gap-6"><span className="w-16 border-t-2 border-dashed border-[#BDBDBD]" aria-hidden="true" />Projected</li>
        </ul>
      </section>

      {/* Activity-style rows */}
      <section aria-label="This stretch" className="flex flex-col rounded-24 border border-border-subtle bg-surface-default px-20 py-8">
        <h3 className="py-10 text-[16px] font-medium leading-[22px] text-text-primary">This stretch</h3>
        <StatRow label="Sleep score" value={String(Math.round(m.now))} unit={`/ 100 · chapter ${m.chaptersDone}`} bars={m.path.slice(1, m.chaptersDone + 1)} min={m.start - 5} />
        <StatRow label="Uplift per chapter" value={`+${m.lastUplift}`} unit="points · last chapter" bars={m.upliftsDone} min={0} />
        <StatRow
          label="Check-ins"
          value={String(m.example ? m.chaptersDone : m.checkInsThisWeek)}
          unit={m.example ? 'example week' : 'this week'}
          bars={m.example ? [1, 0, 1, 0, 1, 0, 0] : checkInBars()}
          min={0}
        />
      </section>

      {/* Steps, records-style */}
      <section aria-label="Steps" className="flex flex-col gap-8 rounded-24 border border-border-subtle bg-surface-default p-20">
        <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">Steps to sleeping well</h3>
        <ul className="flex flex-col gap-4">
          {m.steps.map((s) => (
            <li key={s.id} className="flex items-center gap-12 rounded-12 bg-background-default px-12 py-10">
              <span className={`flex size-24 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${s.reached ? 'bg-[#331B04] text-white' : 'border border-[#D6D6D6] text-text-primary'}`}>{s.id}</span>
              <span className="min-w-0 flex-1 text-[14px] leading-[20px] text-text-primary">{s.title}</span>
              <span className="shrink-0 text-right text-[12px] leading-[16px] text-text-secondary">
                <span className="block text-[14px] font-medium tabular-nums text-text-primary">Ch. {s.chapter}</span>
                {s.reached ? 'Reached' : 'Projected'}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Uplift by layer */}
      <section aria-label="What moves, in order" className="flex flex-col gap-8 rounded-24 border border-border-subtle bg-surface-default p-20">
        <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">What moves, in order</h3>
        <ul className="flex flex-col gap-4">
          {m.layers.map((l) => (
            <li key={l.layer} className={`flex items-center gap-12 rounded-12 px-12 py-10 ${l.layer === m.layerNow ? 'bg-[#FFF1DB]' : 'bg-background-default'}`}>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14px] leading-[20px] text-text-primary">{l.name}{l.layer === m.layerNow ? ' · now' : ''}</span>
                <span className="text-[12px] leading-[16px] text-text-secondary">{l.done} of {l.chapters} chapters · {l.pace}</span>
              </span>
              <span className="shrink-0 text-[14px] font-medium tabular-nums text-text-primary">+{l.uplift}<span className="font-light text-text-secondary"> pts</span></span>
            </li>
          ))}
        </ul>
      </section>

      <Helped m={m} />

      <p className="text-[12px] leading-[18px] text-text-secondary lg:col-span-2">
        {m.example ? 'Example until your first check-ins: ' : 'Your chapters, measured against '}the sleep {plan ? 'plan' : 'StateFlip'} in Aurelia’s model, from a score of {m.start} to {m.target} in {m.totalChapters} chapters. Uplift and steps are the model’s, projected from where you are.
      </p>
    </div>
  )
}

function Tag({ example }: { example: boolean }) {
  return (
    <span className={`rounded-full px-10 py-4 text-[12px] leading-[16px] ${example ? 'bg-[#FFF1DB] text-[#6B3D00]' : 'bg-[#E6F4E7] text-[#2F7A33]'}`}>
      {example ? 'Example until your first check-ins' : 'From your check-ins'}
    </span>
  )
}

function checkInBars(): number[] {
  const day = 24 * 60 * 60_000
  const now = Date.now()
  const ins = readJourney()?.checkIns ?? []
  return Array.from({ length: 7 }, (_, i) => ins.filter((c) => Math.floor((now - c.at) / day) === 6 - i).length)
}

/** One row of the Activity card: label, big value with its unit, and a tiny bar strip. */
function StatRow({ label, value, unit, bars, min }: { label: string; value: string; unit: string; bars: number[]; min: number }) {
  const shown = bars.slice(-7)
  const max = Math.max(...shown, min + 1)
  return (
    <div className="flex items-center gap-12 border-t border-border-subtle py-12">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[12px] leading-[16px] text-text-secondary">{label}</span>
        <span className="flex items-baseline gap-6">
          <span className="text-[22px] leading-[28px] tabular-nums text-text-primary">{value}</span>
          <span className="truncate text-[12px] leading-[16px] text-text-secondary">{unit}</span>
        </span>
      </div>
      <span className="flex h-24 shrink-0 items-end gap-3" aria-hidden="true">
        {shown.map((b, i) => (
          <span
            key={i}
            className="w-4 rounded-full"
            style={{ height: b <= min ? 3 : Math.max(4, Math.round(((b - min) / (max - min)) * 24)), background: b <= min ? '#E5E5E5' : '#FF9A1F' }}
          />
        ))}
      </span>
    </div>
  )
}

function Helped({ m }: { m: ProgressModel }) {
  const [open, setOpen] = useState(false)
  return (
    <section aria-label="What helped me?" className="flex flex-col gap-8 rounded-24 border border-border-subtle bg-surface-default p-20">
      <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">What helped me?</h3>
      <ul className="flex flex-col gap-4">
        {[...m.helped, ...(open ? m.others : [])].map((h) => (
          <li key={h.id} className="flex items-center gap-12 rounded-12 bg-background-default px-12 py-10">
            <span className="min-w-0 flex-1 text-[14px] leading-[20px] text-text-primary">{h.name}</span>
            <span className="shrink-0 text-[12px] leading-[16px] text-text-secondary">
              {h.role === 'Leads' ? 'Led' : h.role} · {h.chapters} {h.chapters === 1 ? 'chapter' : 'chapters'}
            </span>
          </li>
        ))}
        {m.others.length > 0 && (
          <li>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="u-press flex w-full items-center justify-between rounded-12 bg-background-default px-12 py-10 text-[14px] font-medium leading-[20px] text-text-primary"
            >
              {open ? 'Show less' : `+${m.others.length} others`}
              <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}

/** Score after each chapter, faces up the side, solid to now and dashed to 85. */
function TrajectoryChart({ m }: { m: ProgressModel }) {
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
  const H = 200
  const left = 30
  const right = 8
  const top = 10
  const plotH = 160
  const n = m.path.length - 1
  const xAt = (i: number) => left + ((W - left - right) * i) / n
  const yAt = (v: number) => top + plotH * (1 - Math.max(0, Math.min(100, v)) / 100)
  const line = (from: number, to: number) => m.path.slice(from, to + 1).map((v, k) => `${k ? 'L' : 'M'}${xAt(from + k).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ')
  const ticks = useMemo(() => [1, ...m.steps.map((s) => s.chapter)], [m.steps])

  return (
    <div ref={box}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block font-sans" role="img" aria-label={`Sleep score by chapter: ${m.start} at the start, ${Math.round(m.now)} after chapter ${m.chaptersDone}, projected to reach ${m.target} at chapter ${m.totalChapters}.`}>
        {[0, 25, 50, 75, 100].map((v, i) => (
          <g key={v}>
            <line x1={left} x2={W - right} y1={yAt(v)} y2={yAt(v)} stroke="#EFEFEF" strokeWidth="1" />
            <image href={MOOD_FACES[i]} x={0} y={yAt(v) - 10} width={20} height={20} />
          </g>
        ))}
        {m.steps.map((s) => (
          <g key={s.id}>
            <line x1={xAt(s.chapter)} x2={xAt(s.chapter)} y1={yAt(s.threshold)} y2={top + plotH} stroke="#E5E5E5" strokeWidth="1" strokeDasharray="2 3" />
            <circle cx={xAt(s.chapter)} cy={yAt(s.threshold)} r={s.reached ? 5 : 4} fill={s.reached ? '#331B04' : '#FFFFFF'} stroke="#331B04" strokeWidth="1.5" />
            <text x={xAt(s.chapter) - 8} y={yAt(s.threshold) - 8} fontSize="11" fontWeight="600" fill="var(--color-text-primary)" textAnchor="middle">{s.id}</text>
          </g>
        ))}
        <defs>
          <linearGradient id="v6-path" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FF881B" />
            <stop offset="1" stopColor="#FFC24D" />
          </linearGradient>
        </defs>
        <path d={line(m.chaptersDone, n)} fill="none" stroke="#BDBDBD" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
        <path d={line(0, m.chaptersDone)} fill="none" stroke="url(#v6-path)" strokeWidth="5" strokeLinecap="round" />
        <circle cx={xAt(m.chaptersDone)} cy={yAt(m.now)} r="6" fill="#FF881B" stroke="#FFFFFF" strokeWidth="2" />
        {ticks.map((c) => (
          <text key={c} x={xAt(c)} y={H - 10} textAnchor={c === n ? 'end' : c === 1 ? 'start' : 'middle'} fontSize="11" fill="var(--color-text-secondary)">
            {c === 1 ? 'Ch. 1' : c}
          </text>
        ))}
      </svg>
    </div>
  )
}
