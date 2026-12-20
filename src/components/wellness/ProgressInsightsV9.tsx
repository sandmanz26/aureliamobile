import { ArrowDownRight, ArrowUpRight, ChevronRight, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { readPlanner } from '../../lib/coachPlanner'
import { readJourney } from '../../lib/journey'
import { progressV9, type ChapterV9, type FlipProgressV9, type ProgressV9 } from '../../lib/progressV9'
import { findSession } from '../../lib/sessions'
import { MOOD_FACES, MOOD_LABELS } from '../daily/moods'
import { CoverImage } from '../ui/CoverImage'

/**
 * Progress analytics, design v9 (U245; the business owner's reference, A72,
 * made simple): one headline with a weekly delta pill, the state shifts as a
 * grid of ring tiles (U250), one block per chapter (done solid, now ringed,
 * forecast hatched to the goal; each opens its detail) and "What helped"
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

      {/* State shifts (U250): a grid of tiles, tap one to chart it */}
      <div className="flex flex-col gap-12 rounded-32 border border-border-subtle bg-surface-default p-16 lg:p-24">
        <h3 className="px-4 text-[16px] font-medium leading-[22px] text-text-primary">Your shifts</h3>
        <ul className="grid grid-cols-2 gap-8 lg:gap-12">
          {p.flips.map((f) => (
            <li key={f.id} className="min-w-0">
              <ShiftTile f={f} selected={f.id === flip.id} onSelect={() => setSelected(f.id)} />
            </li>
          ))}
        </ul>
      </div>

      {/* The chart (U250): one block per chapter */}
      <div className="flex flex-col gap-12 rounded-32 border border-border-subtle bg-surface-default p-20 lg:p-24">
        <div className="flex items-start justify-between gap-8">
          <div className="flex min-w-0 flex-col gap-2">
            <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">
              {flip.bad} → {flip.good}
            </h3>
            <p className="text-[14px] font-light leading-[20px] text-text-secondary">
              Chapter {flip.chaptersDone} · goal around chapter {flip.totalChapters}
            </p>
          </div>
          {p.example && <ExampleChip />}
        </div>
        <ChapterBars key={flip.id} f={flip} example={p.example} />
        <ul className="flex flex-wrap gap-x-16 gap-y-6 text-[12px] leading-[16px] text-text-secondary">
          <li className="flex items-center gap-6">
            <span className="size-10 rounded-[3px]" style={{ background: flip.colour }} aria-hidden="true" />
            Done
          </li>
          <li className="flex items-center gap-6">
            <span className="size-10 rounded-[3px] ring-2 ring-text-primary ring-offset-1" style={{ background: flip.colour }} aria-hidden="true" />
            Now
          </li>
          <li className="flex items-center gap-6">
            <span className="size-10 rounded-[3px] border border-dashed" style={{ borderColor: flip.colour, background: hatch(flip.colour) }} aria-hidden="true" />
            Forecast
          </li>
          <li className="flex items-center gap-6">
            <span className="w-14 border-t border-dashed border-text-secondary" aria-hidden="true" />
            Goal
          </li>
        </ul>
        <p className="text-[12px] leading-[16px] text-text-secondary">Tap a chapter for its detail.</p>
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

function Delta({ value, suffix, small = false }: { value: number; suffix: string; small?: boolean }) {
  const up = value > 0
  const down = value < 0
  return (
    <span
      className={`flex shrink-0 items-center gap-4 rounded-full font-semibold ${small ? 'px-8 py-2 text-[12px]' : 'px-10 py-4 text-[13px]'} leading-[18px] tabular-nums ${up ? 'bg-[#E6F4E7] text-[#2F7A33]' : down ? 'bg-[#FDECEA] text-[#B3261E]' : 'bg-background-default text-text-secondary'}`}
    >
      {up && <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />}
      {down && <ArrowDownRight size={14} strokeWidth={2.5} aria-hidden="true" />}
      {up ? '+' : ''}
      {value}%{suffix}
    </span>
  )
}

/** Diagonal hatching in the StateFlip's colour, for forecast blocks. */
const hatch = (c: string) => `repeating-linear-gradient(135deg, ${c}40 0 3px, transparent 3px 7px)`

const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

/** One shift: a ring with the % inside, the label on two lines, the weekly delta as a pill. */
function ShiftTile({ f, selected, onSelect }: { f: FlipProgressV9; selected: boolean; onSelect: () => void }) {
  const r = 20
  const c = 2 * Math.PI * r
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${f.bad} to ${f.good}: ${f.progress}% of the way, ${f.delta > 0 ? '+' : ''}${f.delta}% this week`}
      onClick={onSelect}
      className={`u-press flex h-full w-full flex-col gap-10 rounded-24 border p-12 text-left transition-colors ${
        selected ? 'border-transparent' : 'border-border-subtle bg-surface-default'
      }`}
      style={selected ? { background: `${f.colour}14`, boxShadow: `inset 0 0 0 2px ${f.colour}` } : undefined}
    >
      <span className="flex items-center justify-between gap-6">
        <span className="relative grid size-48 shrink-0 place-items-center" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
            <circle cx="24" cy="24" r={r} fill="none" stroke="#EFEFEF" strokeWidth="5" />
            <circle
              cx="24"
              cy="24"
              r={r}
              fill="none"
              stroke={f.colour}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${(c * Math.max(2, f.progress)) / 100} ${c}`}
            />
          </svg>
          <span className="relative text-[13px] font-semibold leading-none tabular-nums text-text-primary">{f.progress}%</span>
        </span>
        <Delta value={f.delta} suffix="" small />
      </span>
      <span className="flex flex-col text-[14px] leading-[19px]">
        <span className="font-medium text-text-primary">{f.bad}</span>
        <span className="text-text-secondary">→ {f.good}</span>
      </span>
      <span className="text-[12px] leading-[16px] text-text-secondary">{f.delta === 0 ? 'No change this week' : 'This week'}</span>
    </button>
  )
}

/**
 * The chapter chart (U250): one rounded block per chapter, its height the
 * score; done blocks solid in the StateFlip colour, now ringed, the forecast
 * hatched up to the goal chapter, and the goal as a dashed line. Every block
 * is a button: a bottom sheet on a phone, a popover from `lg:`.
 */
function ChapterBars({ f, example }: { f: FlipProgressV9; example: boolean }) {
  const [open, setOpen] = useState<number | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const H = 168
  const yMin = Math.max(0, Math.floor((f.start - 5) / 25) * 25)
  const h = (v: number) => Math.max(10, (H * (Math.min(100, v) - yMin)) / (100 - yMin))
  const goalY = h(f.target)
  const detail = f.chapters.find((c) => c.chapter === open) ?? null
  const n = f.chapters.length
  const many = n > 16

  function show(c: number, el: HTMLButtonElement) {
    opener.current = el
    setAnchor(el.getBoundingClientRect())
    setOpen(c)
  }
  function close() {
    setOpen(null)
    opener.current?.focus()
  }

  return (
    <div>
      <div className={many ? '-mx-4 overflow-x-auto px-4 pt-24' : 'pt-24'}>
        <div className="relative" style={{ height: H + 24, minWidth: many ? n * 18 : undefined }}>
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-text-secondary"
            style={{ top: H - goalY }}
            aria-hidden="true"
          >
            <span className="absolute -top-16 right-0 bg-surface-default pl-4 text-[11px] leading-[14px] text-text-secondary">Goal</span>
          </div>
          <ol className="absolute inset-x-0 top-0 flex items-end gap-[3px]" style={{ height: H }} aria-label="Chapters">
            {f.chapters.map((c) => {
              const past = c.kind !== 'forecast'
              const now = c.kind === 'now'
              const label = `Chapter ${c.chapter}${now ? ', now' : c.kind === 'forecast' ? ', forecast' : ''}: score ${c.score}${example ? ' (example)' : ''}`
              return (
                <li key={c.chapter} className="flex h-full min-w-[10px] flex-1 items-end">
                  <button
                    type="button"
                    aria-label={label}
                    aria-haspopup="dialog"
                    aria-expanded={open === c.chapter}
                    onClick={(e) => show(c.chapter, e.currentTarget)}
                    className={`u-press relative w-full rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-brand-default focus-visible:ring-offset-2 ${
                      now ? 'ring-2 ring-text-primary ring-offset-2' : ''
                    } ${past ? '' : 'border border-dashed'}`}
                    style={{
                      height: h(c.score),
                      background: past ? f.colour : hatch(f.colour),
                      borderColor: past ? undefined : f.colour,
                      opacity: past && !now ? 0.85 : 1,
                    }}
                  >
                    {now && (
                      <span className="absolute -top-24 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold leading-[14px] text-text-primary">
                        Now
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="absolute inset-x-0 bottom-0 flex h-20 gap-[3px] text-[11px] leading-[14px] text-text-secondary" aria-hidden="true">
            {f.chapters.map((c) => (
              <span key={c.chapter} className="relative min-w-[10px] flex-1">
                {(c.chapter === 1 || c.kind === 'now' || c.chapter === n) && (
                  <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap">
                    {c.chapter === 1 ? 'Ch. 1' : c.chapter === n && c.kind === 'forecast' ? `~${c.chapter}` : c.chapter}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
      {detail && <ChapterDetail f={f} c={detail} example={example} anchor={anchor} onClose={close} />}
    </div>
  )
}

const LG = '(min-width: 1024px)'

/** One chapter's detail: a bottom sheet below `lg:`, a popover by the block from `lg:`. Portalled, focus trapped, Escape closes. */
function ChapterDetail({
  f,
  c,
  example,
  anchor,
  onClose,
}: {
  f: FlipProgressV9
  c: ChapterV9
  example: boolean
  anchor: DOMRect | null
  onClose: () => void
}) {
  const panel = useRef<HTMLDivElement>(null)
  const [wide] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(LG).matches)
  const session = findSession(f.session)

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [c.chapter])

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !panel.current) return
    const items = [...panel.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')]
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const body = (
    <div className="flex flex-col gap-14">
      <div className="flex items-start justify-between gap-12">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-[12px] font-medium leading-[16px] text-text-secondary">
            {c.kind === 'forecast' ? 'Forecast · about ' : c.kind === 'now' ? 'Now · ' : 'Done · '}
            {dayLabel(c.date)}
          </p>
          <h4 id="v9-chapter-title" className="text-[20px] font-semibold leading-[26px] text-text-primary">
            Chapter {c.chapter}
          </h4>
          <p className="text-[13px] leading-[18px] text-text-secondary">
            {f.bad} → {f.good}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-8">
          {example && <ExampleChip />}
          <button
            type="button"
            data-autofocus
            aria-label="Close"
            onClick={onClose}
            className="u-press grid size-32 place-items-center rounded-full bg-background-default text-icon-secondary"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-8">
        <Stat label={c.kind === 'forecast' ? 'Expected' : 'Score'} value={String(c.score)} />
        <Stat label="Change" value={`${c.change > 0 ? '+' : ''}${c.change}`} />
        <Stat label="Minutes" value={String(c.minutes)} />
      </dl>

      {c.kind === 'forecast' && c.range && (
        <p className="text-[14px] leading-[20px] text-text-primary">
          Likely between <span className="font-semibold tabular-nums">{c.range[0]}</span> and{' '}
          <span className="font-semibold tabular-nums">{c.range[1]}</span>.
        </p>
      )}

      {c.kind !== 'forecast' && (
        <div className="flex items-center gap-10">
          {c.mood ? (
            <>
              <img src={MOOD_FACES[c.mood - 1]} alt="" width={28} height={28} className="size-28" />
              <span className="text-[14px] leading-[20px] text-text-primary">Check-in: {MOOD_LABELS[c.mood - 1]}</span>
            </>
          ) : (
            <span className="text-[14px] leading-[20px] text-text-secondary">No check-in for this chapter.</span>
          )}
        </div>
      )}

      <div className="flex flex-col gap-6">
        <p className="text-[12px] font-medium uppercase leading-[16px] tracking-wide text-text-secondary">
          {c.kind === 'forecast' ? 'Planned' : 'Played'}
        </p>
        <ul className="flex flex-col gap-4 text-[14px] leading-[20px] text-text-primary">
          {session && (
            <li className="flex gap-6">
              <span className="w-64 shrink-0 text-text-secondary">Session</span>
              <span className="min-w-0">{session.title}</span>
            </li>
          )}
          {c.practices.map((d) => (
            <li key={`${d.role}-${d.id}`} className="flex gap-6">
              <span className="w-64 shrink-0 text-text-secondary">{d.role === 'Leads' ? 'Practice' : d.role === 'Supports' ? 'Support' : d.role}</span>
              <span className="min-w-0">{d.name}</span>
            </li>
          ))}
          {!c.practices.length && <li className="text-text-secondary">No practice plan per chapter for this shift yet.</li>}
        </ul>
      </div>

      {c.todo.length > 0 && (
        <div className="flex flex-col gap-6">
          <p className="text-[12px] font-medium uppercase leading-[16px] tracking-wide text-text-secondary">What to do</p>
          <ul className="flex flex-col gap-4 text-[14px] leading-[20px] text-text-primary">
            {c.todo.map((t) => (
              <li key={t} className="flex gap-8">
                <span aria-hidden="true" className="mt-7 size-6 shrink-0 rounded-full" style={{ background: f.colour }} />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-[12px] leading-[16px] text-text-secondary">
        {example ? 'Example until your first check-ins. ' : ''}
        {c.kind === 'forecast' ? 'Forecast by Aurelia’s model, one chapter a day.' : 'Score by Aurelia’s model from your check-ins.'}
      </p>
    </div>
  )

  if (wide && anchor) {
    const width = 340
    const left = Math.min(window.innerWidth - width - 16, Math.max(16, anchor.left + anchor.width / 2 - width / 2))
    const above = anchor.top > 440
    return createPortal(
      <>
        <div className="fixed inset-0 z-[1100]" onClick={onClose} aria-hidden="true" />
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="v9-chapter-title"
          onKeyDown={onKey}
          className="fixed z-[1101] max-h-[80vh] overflow-y-auto rounded-24 border border-border-subtle bg-surface-default p-20 shadow-[0_24px_64px_-16px_rgba(27,16,6,0.35)]"
          style={{ width, left, top: above ? anchor.top - 10 : anchor.bottom + 10, transform: above ? 'translateY(-100%)' : undefined }}
        >
          {body}
        </div>
      </>,
      document.body,
    )
  }

  return createPortal(
    <div className="fixed inset-0 z-[1100] flex items-end bg-black/40" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="v9-chapter-title"
        onKeyDown={onKey}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full overflow-y-auto rounded-t-[28px] bg-surface-default px-20 pb-[calc(24px+env(safe-area-inset-bottom))] pt-12"
      >
        <span className="mx-auto mb-12 block h-4 w-40 rounded-full bg-border-default" aria-hidden="true" />
        {body}
      </div>
    </div>,
    document.body,
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-16 bg-background-default px-12 py-10">
      <dt className="text-[12px] leading-[16px] text-text-secondary">{label}</dt>
      <dd className="text-[20px] font-semibold leading-[24px] tabular-nums text-text-primary">{value}</dd>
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
