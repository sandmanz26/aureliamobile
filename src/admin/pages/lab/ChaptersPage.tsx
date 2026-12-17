import { ArrowRight, Check, Copy, Database, Eye, Lightbulb } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { OnThisPage, type TocItem } from '../../components/OnThisPage'
import { FlipPlansPanel } from '../../components/FlipPlansPanel'
import { BadStatesPanel } from '../../components/BadStatesPanel'
import { Badge, PageHeader, Panel, StatCard } from '../../components/ui'
import {
  akpName,
  chaptersFor,
  chapterTotals,
  DEFAULT_MINUTES_PER_DAY,
  flipTime,
  LISTENS_RULE,
  PACE_RULE,
  sleepTime,
  gamePlan,
  MINUTES_RULE,
  PACING,
  replan,
  SLEEP_FLIP_ID,
  WEEKDAYS,
  type Chapter,
  type CheckInResult,
  type GamePlan,
  type Replan,
} from '../../data/chapters'
import { akpByIdAny } from '../../data/akps'
import { MEDIA, type Media } from '../../data/costModel'
import { BAD_SCORE, GOOD_SCORE, LAYER_TEXT, MILESTONES, type Layer } from '../../data/stateFlipSleep'
import { flipNumbers, stateFlipById, type StateFlip } from '../../data/stateFlips'
import { repetitionPlan, linearPlan, sleepLeads } from '../../data/chapterRepetition'
import { sleepFlip } from '../../data/flipModel'
import { RELEASES } from '../../../versions/releases'
import { RepetitionSection } from './ChapterRepetition'

/*
 * Admin → AI brain → Chapters (U170, J226). The business owner's one unit:
 * progress, learning, cost and habit, drawn so it is easy to picture. All the
 * numbers come from data/chapters.ts, which reads the one model.
 */

const usd = (x: number, d = 2) => `$${x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`
const pct = (x: number) => `${Math.round(x * 100)}%`

const LAYER_FILL: Record<Layer, string> = { mood: 'var(--color-adm-s3)', habit: 'var(--color-adm-s4)', skill: 'var(--color-adm-s1)' }
const LAYER_BG: Record<Layer, string> = { mood: 'bg-adm-s3', habit: 'bg-adm-s4', skill: 'bg-adm-s1' }
const MEDIA_FILL: Record<Media, string> = { script: 'var(--color-adm-s5)', voice: 'var(--color-adm-s1)', music: 'var(--color-adm-s3)', image: 'var(--color-adm-s4)', video: 'var(--color-adm-axis)' }
const MEDIA_NAME: Record<Media, string> = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video' }

const TOC: TocItem[] = [
  { id: 'ch-journey', label: 'The journey, chapter by chapter' },
  { id: 'ch-plans', label: 'Plans beyond sleep' },
  ...(RELEASES.badStates ? [{ id: 'ch-badstates', label: 'Bad states: difficulty, severity, triggers' }] : []),
  { id: 'ch-anatomy', label: 'One chapter, taken apart' },
  { id: 'ch-cost', label: 'Cost per chapter' },
  { id: 'ch-time', label: 'Time: minutes, listens, days' },
  ...(RELEASES.chapterRepetition ? [{ id: 'ch-repetition', label: 'Repetition: the dose of practice' }] : []),
  { id: 'ch-planner', label: 'Game plan simulator' },
]

function LayerKey() {
  return (
    <div className="flex flex-wrap gap-12 text-12 text-adm-ink-2">
      {(['mood', 'habit', 'skill'] as Layer[]).map((l) => (
        <span key={l} className="inline-flex items-center gap-6">
          <span className={`inline-block size-10 rounded-2 ${LAYER_BG[l]}`} aria-hidden="true" />
          {LAYER_TEXT[l].name} ({LAYER_TEXT[l].pace})
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------- Header */

function Block({ icon: Icon, title, children }: { icon: typeof Eye; title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <h2 className="flex items-center gap-8 text-13 font-semibold text-adm-ink-2">
        <Icon size={16} aria-hidden="true" className="shrink-0" />
        {title}
      </h2>
      <div className="text-13 leading-relaxed text-adm-ink">{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------ Journey */

function Journey({ list, selected, onSelect }: { list: Chapter[]; selected: number; onSelect: (n: number) => void }) {
  const W = 960
  const padL = 34
  const padR = 10
  const top = 14
  const lineH = 150
  const tileY = top + lineH + 16
  const tileH = 34
  const H = tileY + tileH + 26
  const n = list.length
  const step = (W - padL - padR) / n
  const x = (i: number) => padL + i * step
  const y = (s: number) => top + lineH - ((s - 20) / 70) * lineH
  const path = [`M ${x(0)} ${y(list[0].scoreBefore)}`, ...list.map((c, i) => `L ${x(i) + step} ${y(c.scoreAfter)}`)].join(' ')
  return (
    <div className="min-w-0 overflow-x-auto" data-chapter-journey>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full min-w-[640px]" role="group" aria-label={`The sleep score rising from ${BAD_SCORE} to ${GOOD_SCORE} over ${n} chapters`}>
        {[25, 45, 65, 85].map((s) => (
          <g key={s}>
            <line x1={padL} x2={W - padR} y1={y(s)} y2={y(s)} stroke="var(--color-adm-grid)" strokeDasharray={s === 25 ? undefined : '4 4'} />
            <text x={padL - 6} y={y(s) + 4} textAnchor="end" fontSize="11" fill="var(--color-adm-muted)">{s}</text>
          </g>
        ))}
        {MILESTONES.map((m) => (
          <text key={m.id} x={W - padR - 4} y={y(m.threshold) - 5} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--color-adm-ink-2)">
            {m.id}: {m.title}
          </text>
        ))}
        <path d={path} fill="none" stroke="var(--color-adm-ink)" strokeWidth="2" />
        {list.map((c, i) =>
          c.reaches ? (
            <g key={`m${c.number}`}>
              <circle cx={x(i) + step} cy={y(c.scoreAfter)} r="5" fill="var(--color-adm-surface)" stroke="var(--color-adm-ink)" strokeWidth="2" />
              <line x1={x(i) + step / 2} x2={x(i) + step / 2} y1={y(c.scoreAfter) + 6} y2={tileY - 2} stroke="var(--color-adm-axis)" strokeDasharray="2 3" />
            </g>
          ) : null,
        )}
        {list.map((c, i) => {
          const on = c.number === selected
          return (
            <g
              key={c.number}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`Chapter ${c.number}, ${LAYER_TEXT[c.causalLayer].name}, ${c.scoreBefore.toFixed(1)} to ${c.scoreAfter.toFixed(1)}`}
              className="cursor-pointer outline-none"
              onClick={() => onSelect(c.number)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(c.number)
                }
              }}
              data-chapter-tile={c.number}
            >
              <rect x={x(i) + 1} y={tileY} width={step - 2} height={tileH} rx="3" fill={LAYER_FILL[c.causalLayer]} opacity={on ? 1 : 0.55} />
              {on && <rect x={x(i) - 1} y={tileY - 2} width={step + 2} height={tileH + 4} rx="4" fill="none" stroke="var(--color-adm-ink)" strokeWidth="2" />}
              {(c.number === 1 || c.number % 5 === 0 || on) && (
                <text x={x(i) + step / 2} y={tileY + tileH + 15} textAnchor="middle" fontSize="11" fontWeight={on ? 700 : 400} fill={on ? 'var(--color-adm-ink)' : 'var(--color-adm-muted)'}>
                  {c.number}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------ Anatomy */

function ProgressRing({ value }: { value: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 64 64" className="size-64 shrink-0" aria-hidden="true">
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-adm-grid)" strokeWidth="7" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-adm-s3)" strokeWidth="7" strokeDasharray={`${c * value} ${c}`} transform="rotate(-90 32 32)" strokeLinecap="round" />
      <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-adm-ink)">{pct(value)}</text>
    </svg>
  )
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="inline-flex h-30 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-10 text-12 font-medium text-adm-ink hover:bg-adm-hover"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => setDone(true), () => setDone(false))
      }}
    >
      {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {done ? 'Copied' : 'Copy prompt'}
    </button>
  )
}

const PIPE = ['AKPs (5 media)', 'One prompt', 'Suppliers (LLM, TTS, music, image)', 'Backend assembles the files', 'Audiobook session in the app']

function Pipeline() {
  return (
    <ol className="flex flex-wrap items-center gap-6" aria-label="How a chapter is made">
      {PIPE.map((p, i) => (
        <li key={p} className="flex items-center gap-6">
          <span className="rounded-8 border border-adm-line bg-adm-bg px-8 py-4 text-12 font-medium text-adm-ink">{p}</span>
          {i < PIPE.length - 1 && <ArrowRight size={14} aria-hidden="true" className="text-adm-muted" />}
        </li>
      ))}
    </ol>
  )
}

function Anatomy({ c }: { c: Chapter }) {
  const max = Math.max(...MEDIA.map((m) => c.layers[m].cost))
  return (
    <div className="flex min-w-0 flex-col gap-16" data-chapter-anatomy={c.number}>
      <div className="flex flex-wrap items-center gap-16">
        <ProgressRing value={c.progressToTarget} />
        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-15 font-semibold text-adm-ink">
            Chapter {c.number} · <span className="font-mono text-13 font-medium text-adm-ink-2">{c.id}</span>
          </p>
          <div className="flex flex-wrap gap-6">
            <Badge tone="info">Step {c.step}</Badge>
            <Badge>{LAYER_TEXT[c.causalLayer].name} layer</Badge>
            <Badge>{c.minutes} min</Badge>
            <Badge tone="good">+{c.uplift.toFixed(2)} points</Badge>
            {c.reaches && <Badge tone="warning">reaches {c.reaches}</Badge>}
            <Badge tone="serious">status: {c.status}</Badge>
          </div>
          <p className="text-12 text-adm-ink-2">
            Sleep score {c.scoreBefore.toFixed(1)} → <b className="text-adm-ink">{c.scoreAfter.toFixed(1)}</b>, {pct(c.progressToTarget)} of the way from {BAD_SCORE} to {GOOD_SCORE}.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-0 overflow-hidden rounded-12 border border-adm-line" role="list" aria-label="The five layers">
        {MEDIA.map((m, i) => {
          const part = c.layers[m]
          return (
            <div key={m} role="listitem" className={`grid min-w-0 gap-8 p-12 lg:grid-cols-[130px_1fr_200px] lg:items-center ${i ? 'border-t border-adm-line' : ''}`} data-layer={m}>
              <div className="flex items-center gap-8">
                <span className="text-11 font-semibold tabular-nums text-adm-muted">{i + 1}</span>
                <span className="inline-block h-16 w-4 rounded-full" style={{ background: MEDIA_FILL[m] }} aria-hidden="true" />
                <span className="text-13 font-semibold text-adm-ink">{MEDIA_NAME[m]}</span>
              </div>
              <div className="flex min-w-0 flex-wrap gap-6">
                {part.akps.length ? (
                  part.akps.map((a) => (
                    <span key={a.id} className="inline-flex items-center gap-4 rounded-full border border-adm-line bg-adm-bg px-8 py-2 text-12 text-adm-ink">
                      <span className="font-mono text-11 text-adm-muted" title={`was ${a.id}`}>{akpByIdAny(a.id)?.uId ?? a.id}</span> {a.name}
                      <span className="text-11 text-adm-muted">· {a.role.toLowerCase()}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-12 text-adm-muted">{part.note ?? 'none'}</span>
                )}
              </div>
              <div className="flex items-center gap-8">
                <div className="h-8 flex-1 rounded-full bg-adm-hover" aria-hidden="true">
                  <div className="h-8 rounded-full" style={{ width: `${max ? (part.cost / max) * 100 : 0}%`, background: MEDIA_FILL[m] }} />
                </div>
                <span className="w-56 text-right text-12 font-semibold tabular-nums text-adm-ink">{usd(part.cost, 3)}</span>
              </div>
            </div>
          )
        })}
        <div className="flex items-center justify-between border-t border-adm-line bg-adm-bg p-12 text-13">
          <span className="font-semibold text-adm-ink">This chapter, one person</span>
          <span className="font-semibold tabular-nums text-adm-ink">{usd(c.totalCost, 3)}</span>
        </div>
      </div>

      <div className="grid min-w-0 gap-16 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <h3 className="text-13 font-semibold text-adm-ink">Check-in after this chapter</h3>
          <p className="text-12 text-adm-ink-2">{c.checkIn.when}</p>
          <ol className="flex list-decimal flex-col gap-4 pl-20 text-12 text-adm-ink">
            {c.checkIn.questions.map((q) => (
              <li key={q.id}>{q.question}</li>
            ))}
          </ol>
          <p className="text-12 text-adm-ink-2">{c.checkIn.signal}</p>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <h3 className="text-13 font-semibold text-adm-ink">How it gets made</h3>
          <Pipeline />
          <p className="text-12 text-adm-ink-2">The five layers become one prompt; each supplier makes its file; the backend joins them into one audio session the app plays. Nothing is sent today.</p>
        </div>
      </div>

      <details className="rounded-12 border border-adm-line bg-adm-bg p-12">
        <summary className="cursor-pointer text-13 font-semibold text-adm-ink">Assembled prompt (draft, not sent)</summary>
        <div className="mt-8 flex flex-col gap-8">
          <pre className="min-w-0 overflow-x-auto whitespace-pre-wrap rounded-8 border border-adm-line bg-adm-surface p-12 font-mono text-12 leading-relaxed text-adm-ink">{c.prompt}</pre>
          <div>
            <CopyButton text={c.prompt} />
          </div>
        </div>
      </details>
    </div>
  )
}

/* --------------------------------------------------------------- Cost */

function CostChart({ list, selected, onSelect }: { list: Chapter[]; selected: number; onSelect: (n: number) => void }) {
  const W = 960
  const padL = 44
  const padR = 50
  const top = 16
  const h = 200
  const H = top + h + 30
  const n = list.length
  const step = (W - padL - padR) / n
  const maxBar = 0.4
  const cum: number[] = []
  list.reduce((t, c, i) => (cum[i] = t + c.totalCost), 0)
  const maxCum = Math.ceil(cum[n - 1] / 5) * 5
  const yb = (v: number) => top + h - (v / maxBar) * h
  const yc = (v: number) => top + h - (v / maxCum) * h
  const line = cum.map((v, i) => `${i ? 'L' : 'M'} ${padL + i * step + step / 2} ${yc(v)}`).join(' ')
  return (
    <div className="min-w-0 overflow-x-auto" data-chapter-cost>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full min-w-[640px]" role="img" aria-label={`Cost per chapter for ${n} chapters, and the running total reaching ${usd(cum[n - 1])}`}>
        {[0, 0.1, 0.2, 0.3, 0.4].map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={yb(v)} y2={yb(v)} stroke="var(--color-adm-grid)" />
            <text x={padL - 6} y={yb(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-adm-muted)">{usd(v)}</text>
            <text x={W - padR + 6} y={yb(v) + 4} fontSize="11" fill="var(--color-adm-muted)">{usd((v / maxBar) * maxCum, 0)}</text>
          </g>
        ))}
        {list.map((c, i) => (
          <rect
            key={c.number}
            x={padL + i * step + 2}
            y={yb(c.totalCost)}
            width={step - 4}
            height={top + h - yb(c.totalCost)}
            rx="2"
            fill={LAYER_FILL[c.causalLayer]}
            opacity={c.number === selected ? 1 : 0.6}
            className="cursor-pointer"
            onClick={() => onSelect(c.number)}
          >
            <title>{`Chapter ${c.number}: ${usd(c.totalCost, 3)} (${c.minutes} min)`}</title>
          </rect>
        ))}
        <path d={line} fill="none" stroke="var(--color-adm-ink)" strokeWidth="2" />
        <circle cx={padL + (n - 1) * step + step / 2} cy={yc(cum[n - 1])} r="4" fill="var(--color-adm-ink)" />
        <text x={padL + (n - 1) * step + step / 2 - 8} y={yc(cum[n - 1]) - 8} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--color-adm-ink)">
          One person, all {n}: {usd(cum[n - 1])}
        </text>
        {list.map((c, i) =>
          c.number === 1 || c.number % 5 === 0 ? (
            <text key={`t${c.number}`} x={padL + i * step + step / 2} y={top + h + 16} textAnchor="middle" fontSize="11" fill="var(--color-adm-muted)">{c.number}</text>
          ) : null,
        )}
        <text x={padL} y={H - 2} fontSize="11" fill="var(--color-adm-muted)">Bars: cost per chapter (left axis) · line: running total (right axis)</text>
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------ Planner */

function PlanGrid({ plan, diff }: { plan: GamePlan; diff?: Replan }) {
  const weeks = Array.from({ length: plan.weeks }, (_, w) => w + 1)
  const added = new Set(diff?.added ?? [])
  const swapped = new Set(diff?.swapped ?? [])
  return (
    <div className="min-w-0 overflow-x-auto" data-plan-grid>
      <table className="w-full min-w-[640px] table-fixed border-collapse text-12">
        <thead>
          <tr>
            <th className="w-56 py-4 text-left text-11 font-semibold uppercase tracking-wider text-adm-muted">Week</th>
            {WEEKDAYS.map((d, i) => (
              <th key={d} className="py-4 text-left text-11 font-semibold uppercase tracking-wider text-adm-muted">
                {d}
                {plan.input.busyDays.includes(i) && <span className="ml-4 normal-case tracking-normal">(busy)</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w} className="border-t border-adm-line align-top">
              <td className="py-6 font-semibold tabular-nums text-adm-ink">{w}</td>
              {WEEKDAYS.map((_, wd) => {
                const d = plan.days.find((x) => x.week === w && x.weekday === wd)
                if (!d) return <td key={wd} className="py-6" />
                return (
                  <td key={wd} className={`p-4 ${d.rest ? 'bg-adm-bg' : ''}`}>
                    {d.rest ? (
                      <span className="text-11 text-adm-muted">rest</span>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap gap-2">
                          {d.slots.map((s) => {
                            const isNew = added.has(s.key)
                            const isSwap = swapped.has(s.key)
                            const done = plan.slots.indexOf(s) < plan.played
                            return (
                              <span
                                key={s.key}
                                title={`Chapter ${s.chapter}${s.kind === 'repeat' ? ' (repeat)' : ''}, ${s.minutes} min, leads with ${akpName(s.lead)}`}
                                className={`inline-flex items-center gap-2 rounded-4 border-l-4 px-4 py-1 text-11 font-semibold tabular-nums ${isNew ? 'bg-adm-good/15 text-adm-good-ink ring-1 ring-adm-good' : isSwap ? 'bg-adm-s1/15 text-adm-info-ink ring-1 ring-adm-s1' : done ? 'bg-adm-hover text-adm-muted' : 'bg-adm-hover text-adm-ink'}`}
                                style={{ borderLeftColor: LAYER_FILL[s.layer] }}
                                data-slot={s.key}
                              >
                                {s.kind === 'repeat' ? `${s.chapter}↻` : s.chapter}
                                {done && <Check size={10} aria-label="played" />}
                              </span>
                            )
                          })}
                        </div>
                        <span className="text-11 tabular-nums text-adm-muted">{d.minutes} min</span>
                      </div>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Range({ label, value, min, max, step = 1, onChange, suffix }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-4">
      <span className="flex justify-between text-12 font-medium text-adm-ink-2">
        {label} <b className="tabular-nums text-adm-ink">{value}{suffix}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-adm-ink" />
    </label>
  )
}

/* ------------------------------------------------------------- Time (U182) */

const TIME_EXAMPLES = ['SF-PHY-01', 'SF-MEN-01', 'SF-EMO-12', 'SF-REL-11', 'SF-SPI-10']

function TimeSection() {
  const [perDay, setPerDay] = useState(DEFAULT_MINUTES_PER_DAY)
  const t = useMemo(() => sleepTime(perDay), [perDay])
  const examples = useMemo(
    () =>
      TIME_EXAMPLES.map((id) => stateFlipById(id))
        .filter((f): f is StateFlip => f != null)
        .map((f) => {
          const n = flipNumbers(f)
          return { f, n, time: flipTime(n.medianChapters, perDay) }
        }),
    [perDay],
  )
  const max = Math.max(...t.rows.map((r) => r.listenMinutes))
  const weeks = (d: number) => (d >= 14 ? ` (${(d / 7).toFixed(1)} weeks)` : '')
  const span = (xs: number[]) => (Math.min(...xs) === Math.max(...xs) ? String(xs[0]) : `${Math.min(...xs)}–${Math.max(...xs)}`)
  return (
    <div className="flex min-w-0 flex-col gap-16" data-time-section>
      <div className="grid min-w-0 grid-cols-2 gap-12 lg:grid-cols-4">
        <StatCard label="AI-made minutes" value={String(t.aiMinutes)} hint={`${t.chapters} chapters, made once`} />
        <StatCard label="Listens" value={String(t.listens)} hint={`${(t.listens / t.chapters).toFixed(1)} a chapter on average`} />
        <StatCard label="Listening minutes" value={String(t.totalMinutes)} hint="Σ minutes × listens" />
        <StatCard label="Days to flip" value={String(t.days)} hint={`at ${perDay} min a day${weeks(t.days)}`} />
      </div>
      <div className="max-w-[360px]">
        <Range label="Listening a day" value={perDay} min={5} max={45} step={5} onChange={setPerDay} suffix=" min" />
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">Listening minutes per chapter (minutes × listens)</h3>
        <div className="flex h-96 min-w-0 items-end gap-2" role="img" aria-label={`Listening minutes for each of the ${t.chapters} chapters: mood chapters once, habit twice, skill two or three times`}>
          {t.rows.map((r) => (
            <div
              key={r.chapter}
              title={`Chapter ${r.chapter}: ${r.minutes} min × ${r.listens} = ${r.listenMinutes} min (${LAYER_TEXT[r.layer].name})`}
              className={`min-w-0 flex-1 rounded-t-2 ${LAYER_BG[r.layer]}`}
              style={{ height: `${(r.listenMinutes / max) * 100}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between text-11 tabular-nums text-adm-muted">
          <span>Chapter 1</span>
          <span>Chapter {t.chapters}</span>
        </div>
        <LayerKey />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-12" data-time-layers>
          <thead>
            <tr className="border-b border-adm-line text-adm-muted">
              <th className="py-6 pr-10 font-medium">Causal layer</th>
              <th className="py-6 pr-10 text-right font-medium">Chapters</th>
              <th className="py-6 pr-10 text-right font-medium">Minutes each</th>
              <th className="py-6 pr-10 text-right font-medium">Listens each</th>
              <th className="py-6 pr-10 text-right font-medium">AI-made min</th>
              <th className="py-6 text-right font-medium">Listening min</th>
            </tr>
          </thead>
          <tbody className="text-adm-ink">
            {(['mood', 'habit', 'skill'] as Layer[]).map((l) => {
              const b = t.byLayer[l]
              const rows = t.rows.filter((r) => r.layer === l)
              return (
                <tr key={l} className="border-b border-adm-line">
                  <td className="py-6 pr-10">
                    <span className={`mr-6 inline-block size-10 rounded-2 ${LAYER_BG[l]}`} aria-hidden="true" />
                    {LAYER_TEXT[l].name}
                  </td>
                  <td className="py-6 pr-10 text-right tabular-nums">{b.chapters}</td>
                  <td className="py-6 pr-10 text-right tabular-nums">{rows.length ? span(rows.map((r) => r.minutes)) : '–'}</td>
                  <td className="py-6 pr-10 text-right tabular-nums">{rows.length ? span(rows.map((r) => r.listens)) : '–'}</td>
                  <td className="py-6 pr-10 text-right tabular-nums">{b.aiMinutes}</td>
                  <td className="py-6 text-right tabular-nums">{b.totalMinutes}</td>
                </tr>
              )
            })}
            <tr className="font-semibold">
              <td className="py-6 pr-10">All</td>
              <td className="py-6 pr-10 text-right tabular-nums">{t.chapters}</td>
              <td className="py-6 pr-10 text-right tabular-nums">{span(t.rows.map((r) => r.minutes))}</td>
              <td className="py-6 pr-10 text-right tabular-nums">{t.listens}</td>
              <td className="py-6 pr-10 text-right tabular-nums">{t.aiMinutes}</td>
              <td className="py-6 text-right tabular-nums">{t.totalMinutes}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">Other StateFlips (model estimates)</h3>
        <p className="text-12 text-adm-ink-2">
          The other 124 StateFlips have only a chapter count in the model (the middle person of each group). Their time is the model’s own score path of that length, with the same minutes, listens and pace. Sleep in this table is its middle person too ({examples[0]?.n.medianChapters} chapters), not the {t.chapters} from the worst start above. All 125 are in the <Link className="underline underline-offset-2" to="/admin/stateflips?tab=all">StateFlips list</Link>.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-12" data-time-examples>
            <thead>
              <tr className="border-b border-adm-line text-adm-muted">
                <th className="py-6 pr-10 font-medium">StateFlip</th>
                <th className="py-6 pr-10 text-right font-medium">Chapters</th>
                <th className="py-6 pr-10 text-right font-medium">AI-made min</th>
                <th className="py-6 pr-10 text-right font-medium">Listens</th>
                <th className="py-6 pr-10 text-right font-medium">Listening min</th>
                <th className="py-6 text-right font-medium">Days</th>
              </tr>
            </thead>
            <tbody className="text-adm-ink">
              {examples.map(({ f, time }) => (
                <tr key={f.id} className="border-b border-adm-line last:border-0">
                  <td className="py-6 pr-10">
                    <span className="font-mono text-adm-ink-2">{f.id}</span> {f.title}
                  </td>
                  <td className="py-6 pr-10 text-right tabular-nums">{time.chapters}</td>
                  <td className="py-6 pr-10 text-right tabular-nums">{time.aiMinutes}</td>
                  <td className="py-6 pr-10 text-right tabular-nums">{time.listens}</td>
                  <td className="py-6 pr-10 text-right tabular-nums">{time.totalMinutes}</td>
                  <td className="py-6 text-right tabular-nums">{time.days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="flex flex-col gap-6 text-12 text-adm-ink-2">
        <li className="flex items-start gap-8"><Badge tone="warning">Assumption</Badge><span>Minutes: {MINUTES_RULE}</span></li>
        <li className="flex items-start gap-8"><Badge tone="warning">Assumption</Badge><span>Listens: {LISTENS_RULE}</span></li>
        <li className="flex items-start gap-8"><Badge tone="warning">Assumption</Badge><span>{PACE_RULE}</span></li>
        <li className="flex items-start gap-8"><Badge>Model</Badge><span>Chapters and the score before each come from the one model (the StateFlips score curve); a chapter’s causal layer is the layer of its score.</span></li>
      </ul>
    </div>
  )
}

function Planner() {
  const [start, setStart] = useState(BAD_SCORE)
  const [mins, setMins] = useState(15)
  const [days, setDays] = useState(5)
  const [busy, setBusy] = useState<number[]>([2])
  const [at, setAt] = useState(10)
  const [check, setCheck] = useState<CheckInResult | null>(null)
  const plan = useMemo(() => gamePlan({ startScore: start, minutesPerDay: mins, daysPerWeek: days, busyDays: busy }), [start, mins, days, busy])
  const atN = Math.min(at, plan.chapters - 1)
  const re = useMemo(() => (check ? replan(plan, check, atN) : null), [plan, check, atN])
  const shown = re?.plan ?? plan
  const rep = useMemo(() => {
    if (!RELEASES.chapterRepetition) return null
    const input = { start, minutesPerDay: mins, sessionsPerWeek: days, leadFor: sleepLeads }
    const base = sleepFlip().chance
    return { lin: linearPlan(input, base).outcome, rep: repetitionPlan(input, base).outcome }
  }, [start, mins, days])
  const reset = () => setCheck(null)
  return (
    <div className="flex min-w-0 flex-col gap-16" data-planner>
      <div className="grid min-w-0 gap-16 lg:grid-cols-4">
        <Range label="Start score (baseline)" value={start} min={10} max={80} onChange={(v) => { setStart(v); reset() }} />
        <Range label="Minutes a day" value={mins} min={5} max={40} onChange={(v) => { setMins(v); reset() }} suffix=" min" />
        <Range label="Days a week" value={days} min={1} max={7} onChange={(v) => { setDays(v); reset() }} />
        <div className="flex min-w-0 flex-col gap-4">
          <span className="text-12 font-medium text-adm-ink-2">Busy days (lighter)</span>
          <div className="flex flex-wrap gap-4">
            {WEEKDAYS.map((d, i) => {
              const on = busy.includes(i)
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => { setBusy(on ? busy.filter((x) => x !== i) : [...busy, i]); reset() }}
                  className={`h-28 rounded-8 border px-6 text-12 font-medium ${on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover'}`}
                >
                  {d}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="rounded-12 border border-adm-line bg-adm-bg p-16" data-plan-headline>
        <p className="text-11 font-semibold uppercase tracking-wider text-adm-muted">The game plan</p>
        <p className="mt-4 text-22 font-semibold tabular-nums text-adm-ink">
          {shown.chapters} chapters · {shown.totalMinutes} minutes · {shown.activeDays} days
        </p>
        <p className="mt-4 text-12 text-adm-ink-2">
          Over {shown.calendarDays} calendar days ({shown.weeks} {shown.weeks === 1 ? 'week' : 'weeks'}) · cost {usd(shown.cost)} for one person · chance it works {pct(shown.chance)} (the sleep group’s average, from the one model)
          {re && ` · ${shown.played} already played`}
        </p>
        {rep && (
          <p className="mt-6 text-13 text-adm-ink" data-plan-repetition>
            With chapter repetition at these minutes and days: <b className="tabular-nums">{rep.rep.days} calendar days</b> to flip against {rep.lin.days} for the linear model, chance it works {pct(rep.rep.chance)} against {pct(rep.lin.chance)} (spaced revisits, overload and deloads; see Repetition above).
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-12">
        <label className="flex flex-col gap-4">
          <span className="text-12 font-medium text-adm-ink-2">Check-in after chapter</span>
          <input type="number" min={1} max={plan.chapters - 1} value={atN} onChange={(e) => { setAt(Math.max(1, Number(e.target.value) || 1)); }} className="h-30 w-72 rounded-8 border border-adm-line bg-adm-surface px-8 text-13 tabular-nums text-adm-ink" />
        </label>
        {(['worse', 'same', 'better'] as CheckInResult[]).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={check === r}
            onClick={() => setCheck(check === r ? null : r)}
            data-checkin={r}
            className={`h-30 rounded-8 border px-12 text-12 font-semibold ${check === r ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover'}`}
          >
            Check-in: {r}
          </button>
        ))}
        {check && (
          <button type="button" onClick={reset} className="h-30 px-8 text-12 font-medium text-adm-ink-2 underline underline-offset-2">
            Back to the first plan
          </button>
        )}
      </div>

      {re && (
        <div className="flex flex-col gap-6 rounded-12 border border-adm-line p-12 text-12 text-adm-ink" data-replan>
          <p className="font-semibold">{re.rule}</p>
          <p className="text-adm-ink-2">
            Was {plan.chapters} chapters over {plan.calendarDays} days; now {re.plan.chapters} over {re.plan.calendarDays} days.
            {re.added.length > 0 && ` Added (green): ${re.added.map((k) => k.replace('r', '↻')).join(', ')}.`}
            {re.skipped.length > 0 && ` Skipped: ${re.skipped.join(', ')}.`}
            {re.swapped.length > 0 && ` Swapped lead AKP (blue): ${re.swapped.join(', ')}.`}
          </p>
        </div>
      )}

      <PlanGrid plan={shown} diff={re ?? undefined} />
      <div className="flex flex-wrap items-center gap-12 text-12 text-adm-ink-2">
        <LayerKey />
        <span>↻ = a repeat · ✓ = played</span>
      </div>
      <p className="text-12 text-adm-muted">
        <b className="text-adm-ink-2">Assumption.</b> {PACING.text} The re-plan rules are ours too, until real check-ins show what works.
      </p>
    </div>
  )
}

/* --------------------------------------------------------------- Page */

export function ChaptersPage() {
  const list = chaptersFor(SLEEP_FLIP_ID)
  const t = chapterTotals(list)
  const [selected, setSelected] = useState(7)
  const sel = list.find((c) => c.number === selected) ?? list[0]
  const select = (n: number) => setSelected(n)
  const mediaTotal = MEDIA.reduce((s, m) => s + t.byMedia[m], 0)

  return (
    <div className="flex flex-col gap-20">
      <PageHeader
        title="Chapters"
        description="The one unit for progress, learning, cost and habit: a short audio sitting (3–8 minutes) built from AKPs in five layers. Sleep, chapter by chapter."
      />

      <section className="grid min-w-0 gap-16 rounded-12 border border-adm-line bg-adm-surface p-16 lg:grid-cols-3" aria-label="About this page">
        <Block icon={Eye} title="What this page shows">
          Every chapter of the sleep StateFlip from {BAD_SCORE} to {GOOD_SCORE}: what it adds, what it is made of, what it costs, and how a coach would pace it across days.
        </Block>
        <Block icon={Lightbulb} title="What it tells us">
          {t.chapters} short chapters ({t.minutes} minutes in all) take one person to good sleep for {usd(t.oneJourney)}. Counting the people who stop and the ones it does not help, that is {usd(t.costPerFlip)} per StateFlip, against {usd(t.model.costPerFlip)} when the model prices 10-minute chapters.
        </Block>
        <Block icon={Database} title="Where the numbers come from">
          Score and uplift: the one model (<Link className="underline underline-offset-2" to="/admin/stateflips?tab=detail#sf-chapters">StateFlips</Link>). Price per media: the <Link className="underline underline-offset-2" to="/admin/reports/cost">Cost report</Link>’s “Balanced” price option (the middle of its three). AKPs: our draft plan. Minutes and the planner’s rules: assumptions.
        </Block>
      </section>

      <div className="grid min-w-0 grid-cols-2 gap-12 lg:grid-cols-4">
        <StatCard label="Chapters to flip" value={String(t.chapters)} hint={`start ${BAD_SCORE}, the model`} />
        <StatCard label="Minutes in all" value={String(t.minutes)} hint="3–8 min each" />
        <StatCard label="Cost per chapter" value={`${usd(t.minCost)}–${usd(t.maxCost)}`} hint={`mean ${usd(t.meanCostPerChapter, 3)}`} />
        <StatCard label="Cost per StateFlip" value={usd(t.costPerFlip)} hint={`model at 10 min: ${usd(t.model.costPerFlip)}`} />
      </div>

      <div className="grid min-w-0 gap-16 lg:grid-cols-[minmax(0,1fr)_208px] lg:items-start">
        <OnThisPage items={TOC} />
        <div className="flex min-w-0 flex-col gap-20 lg:col-start-1 lg:row-start-1">
          <Panel id="ch-journey" title="The journey, chapter by chapter" description={`Each tile is one chapter, coloured by the causal layer it works on; the line is the sleep score after it. Steps X, Y and Z are marked where the score crosses them. Click a tile to take that chapter apart below.`}>
            <Journey list={list} selected={sel.number} onSelect={select} />
            <LayerKey />
          </Panel>

          <Panel id="ch-plans" title="Chapter plans beyond sleep: stress, anxiety, low mood" description="Built exactly like the sleep template (U260): the one model's path from 25 to 85, each chapter's layer, and five AKPs per chapter (lead, support, voice, music, image) from AKP 3.0 core and the StateFlip's champions. Hover a chapter for its AKPs.">
            <FlipPlansPanel />
          </Panel>

          {RELEASES.badStates && (
            <Panel id="ch-badstates" title="Bad states: difficulty, severity and triggers" description="Option B (U296). Each StateFlip moves at its own speed, calibrated from its persona cohort against sleep; the severity band sets where a person starts; the trigger picks which practice leads, never the length. Sleep with no severity is unchanged: 42 chapters, the flip at 40, 71 days.">
              <BadStatesPanel />
            </Panel>
          )}

          <Panel id="ch-anatomy" title={`One chapter, taken apart: chapter ${sel.number}`} description={`Five layers in the order the backend makes them: script → voice → music → image → video. Each shows its AKPs and its cost for one person. ${MINUTES_RULE}`}>
            <Anatomy c={sel} />
          </Panel>

          <Panel id="ch-cost" title="Cost per chapter, and what it adds up to" description="Each bar is one chapter at its own length (longer skill chapters cost more, mostly voice). The line is the running total for one person who goes all the way.">
            <CostChart list={list} selected={sel.number} onSelect={select} />
            <div className="grid min-w-0 gap-16 lg:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-6">
                <h3 className="text-13 font-semibold text-adm-ink">From one journey to cost per StateFlip</h3>
                <dl className="grid grid-cols-[1fr_auto] gap-x-12 gap-y-4 text-12">
                  <dt className="text-adm-ink-2">One person, all {t.chapters} chapters</dt>
                  <dd className="text-right font-semibold tabular-nums text-adm-ink">{usd(t.oneJourney)}</dd>
                  <dt className="text-adm-ink-2">Mean cost per chapter</dt>
                  <dd className="text-right tabular-nums text-adm-ink">{usd(t.meanCostPerChapter, 3)}</dd>
                  <dt className="text-adm-ink-2">× chapters played per person who starts (the model)</dt>
                  <dd className="text-right tabular-nums text-adm-ink">{t.model.chaptersPlayed.toFixed(1)}</dd>
                  <dt className="text-adm-ink-2">÷ chance it works (the model)</dt>
                  <dd className="text-right tabular-nums text-adm-ink">{pct(t.model.chance)}</dd>
                  <dt className="font-semibold text-adm-ink">= Cost per StateFlip, these chapters</dt>
                  <dd className="text-right font-semibold tabular-nums text-adm-ink">{usd(t.costPerFlip)}</dd>
                  <dt className="text-adm-ink-2">The model, 10-minute chapters at {usd(t.model.costPerChapter, 3)}</dt>
                  <dd className="text-right tabular-nums text-adm-ink">{usd(t.model.costPerFlip)}</dd>
                  <dt className="text-adm-ink-2">Per 1,000 people who start</dt>
                  <dd className="text-right tabular-nums text-adm-ink">{usd(t.per1000Starters, 0)}</dd>
                  <dt className="text-adm-ink-2">Per 1,000 won flips</dt>
                  <dd className="text-right tabular-nums text-adm-ink">{usd(t.per1000Flips, 0)}</dd>
                </dl>
              </div>
              <div className="flex min-w-0 flex-col gap-6">
                <h3 className="text-13 font-semibold text-adm-ink">Where the money goes (all {t.chapters} chapters)</h3>
                <div className="flex h-16 w-full overflow-hidden rounded-full" aria-hidden="true">
                  {MEDIA.map((m) => (
                    <div key={m} style={{ width: `${(t.byMedia[m] / mediaTotal) * 100}%`, background: MEDIA_FILL[m] }} />
                  ))}
                </div>
                <ul className="grid grid-cols-2 gap-x-12 gap-y-2 text-12 text-adm-ink">
                  {MEDIA.map((m) => (
                    <li key={m} className="flex items-center gap-6">
                      <span className="inline-block size-10 rounded-2" style={{ background: MEDIA_FILL[m] }} aria-hidden="true" />
                      {MEDIA_NAME[m]} <span className="tabular-nums text-adm-ink-2">{usd(t.byMedia[m])} ({pct(t.byMedia[m] / mediaTotal)})</span>
                    </li>
                  ))}
                </ul>
                <p className="text-12 text-adm-muted">Video is $0: audio-first, no video in the MVP. Prices are estimates from supplier pages (Cost report).</p>
              </div>
            </div>
          </Panel>

          <Panel id="ch-time" title="Time: minutes, listens and days to flip" description="How much content the AI makes, how often each chapter is listened to, and how many days the StateFlip takes at a daily pace. Sleep in full (42 chapters from 25); the other StateFlips are model estimates from their chapters to flip.">
            <TimeSection />
          </Panel>

          {RELEASES.chapterRepetition && (
            <Panel id="ch-repetition" title="Repetition: the dose of practice" description="How training in fitness, martial arts and sport doses practice, applied to chapters: reps and minutes, practice days a week, overload as the score rises, spaced revisits, deloads, belts, the minimum dose and a streak that forgives a missed day. Sleep in full; the others by default.">
              <RepetitionSection />
            </Panel>
          )}

          <Panel id="ch-planner" title="Game plan simulator (the Coach Planner)" description="Give a start score and the time someone has; the planner lays the chapters across days, lighter on busy days. Then answer a check-in and see how it re-plans.">
            <Planner />
          </Panel>

          <p className="text-12 text-adm-muted">
            Only sleep (SF-PHY-01) has a chapter-by-chapter AKP plan today; the other 124 StateFlips have a chapter count in the model but no per-chapter plan yet. The data contract is in <code className="font-mono">src/admin/data/chapters.ts</code> and docs/FOR-BACKEND.md (“Chapter (contract draft)”).
          </p>
        </div>
      </div>
    </div>
  )
}
