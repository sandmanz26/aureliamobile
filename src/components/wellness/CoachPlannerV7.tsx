import { Check, ChevronDown, MessageCircle, Plus, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  MAX_PLANS,
  addDays,
  addPlan,
  isoDay,
  pickable,
  plannerViews,
  readPlanner,
  removePlan,
  saveCheckIn,
  writePlanner,
  type PlanView,
  type PlannerState,
} from '../../lib/coachPlanner'
import { MOOD_FACES, MOOD_LABELS } from '../daily/moods'

/**
 * Progress → Plan, design v7 (U182, J241): the Coach Planner. Up to three
 * StateFlips in parallel, each with its own game plan predicted by the AI
 * brain (admin/data/chapters.ts via lib/coachPlanner.ts), a two-week calendar
 * of which chapter lands on which day, and a daily check-in after which every
 * plan re-plans (predictions vs actuals). Nothing here is invented on screen.
 *
 * `simple` (design v8, U222, J311): the business owner found v7 "very
 * overwhelming on copy side". One headline, big numbers, one button; the
 * paragraph, the chart and the re-plan rule move behind More. Same data, same
 * actions.
 */

const WEEKDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dateLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`)
  return `${WEEKDAY[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTH[d.getMonth()]}`
}
const weeksLabel = (days: number) => (days >= 14 ? `about ${Math.round(days / 7)} weeks` : `${days} days`)

export default function CoachPlannerV7({ simple = false }: { simple?: boolean }) {
  const [state, setState] = useState<PlannerState>(() => readPlanner())
  const [picking, setPicking] = useState(false)
  const [checking, setChecking] = useState(false)
  const [updated, setUpdated] = useState(false)
  const today = isoDay()
  const views = useMemo(() => plannerViews(state, today), [state, today])
  const [selected, setSelected] = useState(today)
  const checkedToday = state.checkIns.some((c) => c.date === today)

  function commit(next: PlannerState) {
    setState(next)
    writePlanner(next)
  }

  return (
    <div className="mt-24 flex flex-col gap-16" data-coach-planner>
      {simple ? (
        <h2 className="text-[28px] font-semibold leading-[34px] text-text-primary">Your plan</h2>
      ) : (
      <section aria-label="Coach Planner" className="flex flex-col gap-4">
        <p className="text-[14px] font-light leading-[20px] text-text-secondary">{dateLabel(today)}</p>
        <h2 className="text-[24px] font-medium leading-[30px] text-text-primary">Coach Planner</h2>
        <p className="text-[14px] font-light leading-[20px] text-text-secondary">
          Work on up to {MAX_PLANS} changes at once. Each game plan is predicted by Aurelia’s model and updates with your check-ins.
        </p>
      </section>
      )}

      {views.length === 0 ? (
        <EmptyState simple={simple} onPick={() => setPicking(true)} />
      ) : (
        <>
          <CheckInCard simple={simple} checked={checkedToday} updated={updated} onOpen={() => setChecking(true)} />
          <div className="flex flex-col gap-16 lg:grid lg:grid-cols-2 lg:items-start">
            <div className={simple ? 'order-2' : ''}>
              <PlanCalendar simple={simple} views={views} today={today} selected={selected} onSelect={setSelected} checkIns={state.checkIns} />
            </div>
            <div className="flex flex-col gap-16">
              {views.map((v) => (
                <GamePlanCard key={v.entry.flipId} v={v} simple={simple} updated={updated} onRemove={() => commit(removePlan(state, v.entry.flipId))} />
              ))}
              {views.length < MAX_PLANS && (
                <button
                  type="button"
                  onClick={() => setPicking(true)}
                  className="u-press flex h-56 items-center justify-center gap-8 rounded-24 border border-dashed border-[#CBC4B8] text-[16px] text-text-primary"
                >
                  <Plus size={18} aria-hidden="true" /> {simple ? 'Add a need' : `Add a need (${views.length} of ${MAX_PLANS})`}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {picking && (
        <PickerSheet
          chosen={state.plans.map((p) => p.flipId)}
          onClose={() => setPicking(false)}
          onPick={(id) => {
            commit(addPlan(state, id, today))
            setPicking(false)
          }}
        />
      )}
      {checking && (
        <CheckInSheet
          views={views}
          initial={state.checkIns.find((c) => c.date === today)}
          onClose={() => setChecking(false)}
          onSave={(feeling, helped, note) => {
            commit(saveCheckIn(state, { date: today, feeling, helped, note }))
            setChecking(false)
            setUpdated(true)
          }}
        />
      )}
    </div>
  )
}

function EmptyState({ onPick, simple }: { onPick: () => void; simple: boolean }) {
  return (
    <section aria-label="No game plan yet" className="flex flex-col gap-16 rounded-24 border border-border-subtle bg-surface-default p-20">
      <span className="flex size-48 items-center justify-center rounded-full bg-[#FFF1DB] text-[#331B04]">
        <Sparkles size={22} aria-hidden="true" />
      </span>
      {simple ? (
        <p className="text-[22px] font-semibold leading-[28px] text-text-primary">What do you want to change?</p>
      ) : (
      <p className="text-[16px] font-light leading-[24px] text-text-primary">
        Pick what you want to change: sleep, calm, focus, energy and more. Aurelia’s model works out how many short chapters it takes, how many minutes, and over how many days, then lays them on your calendar.
      </p>
      )}
      <button type="button" onClick={onPick} className="u-press h-48 w-full rounded-12 bg-[#331B04] text-[16px] text-text-inverse">
        Pick up to {MAX_PLANS} needs
      </button>
    </section>
  )
}

function CheckInCard({ checked, updated, onOpen, simple }: { checked: boolean; updated: boolean; onOpen: () => void; simple: boolean }) {
  return (
    <section aria-label="Daily check-in" className="flex items-center gap-12 rounded-24 bg-[#FFF1DB] p-16">
      <img src={MOOD_FACES[checked ? 3 : 2]} alt="" className="size-40 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[16px] leading-[22px] text-text-primary">{checked ? 'Checked in today' : 'How are you feeling today?'}</p>
        <p className="text-[12px] leading-[16px] text-text-secondary">
          {simple ? (checked ? (updated ? 'Plans updated' : 'Done for today') : '20 seconds') : checked ? (updated ? 'Your plans were updated after your check-in.' : 'You can change it until tonight.') : 'About 20 seconds. Every plan re-plans after it.'}
        </p>
      </div>
      <button type="button" onClick={onOpen} className="u-press h-40 shrink-0 rounded-12 bg-[#331B04] px-16 text-[14px] text-text-inverse">
        {checked ? 'Edit' : 'Check in'}
      </button>
    </section>
  )
}

function PlanCalendar({ views, today, selected, onSelect, checkIns, simple }: { views: PlanView[]; today: string; selected: string; onSelect: (d: string) => void; checkIns: PlannerState['checkIns']; simple: boolean }) {
  const monday = addDays(today, -((new Date(`${today}T12:00:00`).getDay() + 6) % 7))
  const days = Array.from({ length: 14 }, (_, i) => addDays(monday, i))
  const feeling = new Map(checkIns.map((c) => [c.date, c.feeling]))
  const sel = views.map((v) => ({ v, sittings: v.byDate.get(selected) ?? [] })).filter((x) => x.sittings.length)
  return (
    <section aria-label="Calendar" className="flex flex-col gap-12 rounded-24 border border-border-subtle bg-surface-default p-16">
      <div className="flex items-center justify-between">
        <h3 className="text-[16px] font-medium leading-[22px] text-text-primary">Two weeks</h3>
        {!simple && (
        <ul className="flex gap-10">
          {views.map((v) => (
            <li key={v.entry.flipId} className="flex items-center gap-4 text-[12px] leading-[16px] text-text-secondary">
              <span className="h-4 w-12 rounded-full" style={{ background: v.colour }} aria-hidden="true" />
              {v.flip.id.replace('SF-', '')}
            </li>
          ))}
        </ul>
        )}
      </div>
      <div className="grid grid-cols-7 gap-y-6 text-center">
        {WEEKDAY.map((w) => (
          <span key={w} className="text-[11px] leading-[13px] text-text-secondary">{w}</span>
        ))}
        {days.map((d) => {
          const on = d === selected
          const isToday = d === today
          const f = feeling.get(d)
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-label={`${dateLabel(d)}${isToday ? ', today' : ''}: ${views.filter((v) => v.byDate.get(d)?.length).map((v) => v.flip.title).join('; ') || 'nothing planned'}`}
              onClick={() => onSelect(d)}
              className={`u-press mx-auto flex h-56 w-full max-w-[48px] flex-col items-center justify-start gap-4 rounded-12 pt-6 ${on ? 'bg-[#FFF1DB]' : ''}`}
            >
              <span className={`flex size-24 items-center justify-center rounded-full text-[14px] leading-[18px] tabular-nums ${isToday ? 'bg-[#331B04] text-text-inverse' : d < today ? 'text-text-secondary' : 'text-text-primary'}`}>
                {Number(d.slice(8))}
              </span>
              <span className="flex w-full flex-col items-center gap-2 px-6" aria-hidden="true">
                {views.map((v) => (v.byDate.get(d)?.length ? <span key={v.entry.flipId} className="h-3 w-full rounded-full" style={{ background: v.colour }} /> : null))}
              </span>
              {f && <img src={MOOD_FACES[f - 1]} alt="" className="-mt-2 size-12" />}
            </button>
          )
        })}
      </div>
      <div className="flex flex-col gap-8 border-t border-border-subtle pt-12" aria-live="polite">
        <p className="text-[14px] font-medium leading-[20px] text-text-primary">{dateLabel(selected)}{selected === today ? ' · today' : ''}</p>
        {sel.length === 0 ? (
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">Nothing planned. A rest day.</p>
        ) : (
          <ul className="flex flex-col gap-8">
            {sel.map(({ v, sittings }) => (
              <li key={v.entry.flipId} className="flex items-start gap-10">
                <span className="mt-4 h-28 w-3 shrink-0 rounded-full" style={{ background: v.colour }} aria-hidden="true" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[14px] leading-[20px] text-text-primary">{v.title}</span>
                  <span className="text-[12px] leading-[16px] text-text-secondary">
                    {sittings.map((s) => `Chapter ${s.chapter}${s.listen > 1 ? ` again (listen ${s.listen})` : ''} · ${s.minutes} min`).join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        {sel.length > 0 && selected >= today && (
          <Link to="/chat" className="u-press flex h-40 items-center justify-center gap-6 self-start rounded-12 border border-[#E4E4E4] px-14 text-[14px] text-text-primary">
            <MessageCircle size={16} aria-hidden="true" /> Open in Chat
          </Link>
        )}
      </div>
    </section>
  )
}

function Ring({ done, total, colour }: { done: number; total: number; colour: string }) {
  const r = 26
  const c = 2 * Math.PI * r
  const p = total ? Math.min(1, done / total) : 0
  return (
    <div className="relative size-64 shrink-0">
      <svg viewBox="0 0 64 64" className="size-64 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#F2F1EF" strokeWidth="6" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={colour} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${Math.max(0.02, p) * c} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[14px] font-medium tabular-nums text-text-primary">
        {done}/{total}
      </span>
    </div>
  )
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** v8: one headline, one big number, one button; the rest behind More. */
function SimplePlanCard({ v, updated, onRemove }: { v: PlanView; updated: boolean; onRemove: () => void }) {
  const [more, setMore] = useState(false)
  const { live } = v
  const [from, to] = v.title.split('→').map((t) => t.trim())
  const start = v.next
  const weeks = live.daysLeft >= 14
  return (
    <section aria-label={`Plan: ${v.title}`} className="flex flex-col gap-16 rounded-32 bg-surface-default p-20 shadow-[0_8px_30px_rgba(51,27,4,0.08)]" data-game-plan>
      <div className="flex items-start gap-12">
        <span className="mt-9 size-10 shrink-0 rounded-full" style={{ background: v.colour }} aria-hidden="true" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-[22px] font-semibold leading-[28px] text-text-primary">{cap(to ?? v.title)}</h3>
          {to && <p className="truncate text-[14px] leading-[20px] text-text-secondary">From {from.toLowerCase()}</p>}
        </div>
        <button type="button" onClick={onRemove} aria-label={`Stop the ${v.title} plan`} className="u-press -mr-6 -mt-4 flex size-32 shrink-0 items-center justify-center rounded-full text-icon-secondary">
          <X size={18} />
        </button>
      </div>

      {live.chaptersLeft > 0 ? (
        <div className="flex items-end gap-24">
          <p className="flex flex-col">
            <span className="text-[56px] font-semibold leading-[56px] tabular-nums tracking-[-0.03em] text-text-primary">{live.chaptersLeft}</span>
            <span className="text-[14px] leading-[20px] text-text-secondary">chapters to go</span>
          </p>
          <p className="flex flex-col">
            <span className="text-[56px] font-semibold leading-[56px] tabular-nums tracking-[-0.03em] text-text-primary">~{weeks ? Math.round(live.daysLeft / 7) : live.daysLeft}</span>
            <span className="text-[14px] leading-[20px] text-text-secondary">{weeks ? 'weeks' : 'days'}</span>
          </p>
          <div className="ml-auto">
            <Ring done={live.chaptersDone} total={live.now.chapters} colour={v.colour} />
          </div>
        </div>
      ) : (
        <p className="text-[22px] font-semibold leading-[28px] text-text-primary">All chapters done.</p>
      )}

      {live.status !== 'new' && (
        <p className={`flex items-center gap-8 self-start rounded-full px-12 py-6 text-[13px] leading-[18px] text-text-primary ${updated ? 'bg-[#FFF1DB]' : 'bg-[#F2F1EF]'}`} data-replan>
          <Check size={14} aria-hidden="true" /> Updated after your check-in
        </p>
      )}

      {start && (
        <Link to="/chat" className="u-press flex h-56 w-full items-center justify-center rounded-full bg-[#331B04] text-[17px] font-medium text-text-inverse">
          {start.listen > 1 ? 'Listen again' : 'Start'} · Chapter {start.chapter} · {start.minutes} min
        </Link>
      )}

      <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="u-press flex items-center gap-4 self-center text-[14px] text-text-secondary">
        {more ? 'Less' : 'More'} <ChevronDown size={14} className={more ? 'rotate-180' : ''} aria-hidden="true" />
      </button>
      {more && (
        <div className="flex flex-col gap-14 border-t border-border-subtle pt-14">
          <p className="text-[14px] leading-[20px] text-text-primary">
            {live.now.chapters} chapters · {live.now.totalMinutes} min in all · {v.entry.minutesPerDay} min a day
          </p>
          <PredictedVsActual v={v} />
          {live.status !== 'new' && <p className="text-[13px] leading-[18px] text-text-secondary">{live.rule}</p>}
          <p className="text-[11px] leading-[14px] text-text-secondary">Predicted by Aurelia’s model. Not a medical prediction.</p>
        </div>
      )}
    </section>
  )
}

function GamePlanCard({ v, updated, onRemove, simple }: { v: PlanView; updated: boolean; onRemove: () => void; simple: boolean }) {
  if (simple) return <SimplePlanCard v={v} updated={updated} onRemove={onRemove} />
  return <FullPlanCard v={v} updated={updated} onRemove={onRemove} />
}

function FullPlanCard({ v, updated, onRemove }: { v: PlanView; updated: boolean; onRemove: () => void }) {
  const { live } = v
  const now = live.now
  const changed = live.status !== 'new'
  const start = v.next
  return (
    <section aria-label={`Game plan: ${v.title}`} className="flex flex-col gap-14 rounded-24 border border-border-subtle bg-surface-default p-16" data-game-plan>
      <div className="flex items-start gap-14">
        <Ring done={live.chaptersDone} total={now.chapters} colour={v.colour} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex items-center gap-6 text-[12px] leading-[16px] text-text-secondary">
            <span className="size-8 shrink-0 rounded-full" style={{ background: v.colour }} aria-hidden="true" />
            Game Plan · {v.flip.id}
          </span>
          <h3 className="text-[18px] font-medium leading-[24px] text-text-primary">{v.title}</h3>
          <p className="text-[14px] font-light leading-[20px] text-text-primary">
            {now.chapters} chapters · {now.totalMinutes} min · {now.days} days
          </p>
        </div>
        <button type="button" onClick={onRemove} aria-label={`Stop the ${v.title} plan`} className="u-press -mr-4 -mt-4 flex size-32 shrink-0 items-center justify-center rounded-full text-icon-secondary">
          <X size={18} />
        </button>
      </div>

      <p className="text-[14px] font-light leading-[20px] text-text-secondary">
        {live.chaptersLeft > 0
          ? `${live.chaptersLeft} chapters and ${weeksLabel(live.daysLeft)} to go at ${v.entry.minutesPerDay} minutes a day. Aurelia makes ${now.aiMinutes} minutes of audio for you; mood chapters once, habit chapters twice, skill chapters two or three times.`
          : 'Every chapter is done. Keep checking in so the change holds.'}
      </p>

      <PredictedVsActual v={v} />

      {changed && (
        <p className={`flex items-start gap-8 rounded-16 p-12 text-[13px] leading-[18px] text-text-primary ${updated ? 'bg-[#FFF1DB]' : 'bg-[#F2F1EF]'}`} data-replan>
          <Check size={16} className="mt-1 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-medium">Updated after your check-in.</strong> {live.rule}{' '}
            {live.original.chapters !== now.chapters && `Was ${live.original.chapters} chapters, now ${now.chapters}.`}
          </span>
        </p>
      )}

      {start && (
        <Link to="/chat" className="u-press flex h-48 w-full items-center justify-center rounded-12 bg-[#331B04] text-[16px] text-text-inverse">
          {start.listen > 1 ? `Listen again: Chapter ${start.chapter}` : `Start Chapter ${start.chapter}`} ({start.minutes} min)
        </Link>
      )}
      <p className="text-[11px] leading-[14px] text-text-secondary">Predicted by Aurelia’s model; updates with your check-ins. Not a medical prediction.</p>
    </section>
  )
}

function PredictedVsActual({ v }: { v: PlanView }) {
  const pts = v.live.points
  const W = 300
  const H = 88
  const lo = Math.max(0, Math.min(...pts.map((p) => Math.min(p.predicted, p.actual ?? 100))) - 4)
  const hi = 90
  const x = (i: number) => (i / Math.max(1, pts.length - 1)) * (W - 8) + 4
  const y = (s: number) => H - 6 - ((s - lo) / (hi - lo)) * (H - 12)
  const line = (sel: (p: (typeof pts)[number]) => number | undefined) =>
    pts
      .map((p, i) => [i, sel(p)] as const)
      .filter(([, s]) => s !== undefined)
      .map(([i, s], k) => `${k ? 'L' : 'M'}${x(i).toFixed(1)},${y(s as number).toFixed(1)}`)
      .join(' ')
  const done = v.live.chaptersDone
  return (
    <figure className="flex flex-col gap-6">
      <figcaption className="flex items-baseline justify-between gap-8 text-[12px] leading-[16px] text-text-secondary">
        <span className="font-medium text-text-primary">Predicted vs actual</span>
        <span className="tabular-nums">
          {done ? `after chapter ${done}: ${Math.round(v.live.predicted)} predicted · ${Math.round(v.live.actual)} you` : `score ${Math.round(v.live.original.start)} → 85`}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-88 w-full" role="img" aria-label={`Score predicted from ${Math.round(v.live.original.start)} to 85 over ${v.live.original.chapters} chapters${done ? `; after ${done} chapters, ${Math.round(v.live.actual)} actual against ${Math.round(v.live.predicted)} predicted` : ''}`}>
        <line x1="4" x2={W - 4} y1={y(85)} y2={y(85)} stroke="#E4E1DC" strokeDasharray="2 4" />
        <path d={line((p) => p.predicted)} fill="none" stroke="#A8A8A8" strokeWidth="2" strokeDasharray="5 5" />
        {done > 0 && <path d={line((p) => p.actual)} fill="none" stroke={v.colour} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}
        {done > 0 && <circle cx={x(done)} cy={y(v.live.actual)} r="4.5" fill={v.colour} stroke="#FFFFFF" strokeWidth="2" />}
      </svg>
      <ul className="flex gap-16 text-[11px] leading-[14px] text-text-secondary">
        <li className="flex items-center gap-6"><span className="w-16 border-t-2 border-dashed border-[#A8A8A8]" aria-hidden="true" />Predicted</li>
        <li className="flex items-center gap-6"><span className="h-3 w-16 rounded-full" style={{ background: v.colour }} aria-hidden="true" />You (from check-ins)</li>
        <li className="ml-auto">Good = 85</li>
      </ul>
    </figure>
  )
}

function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div className="u-fade fixed inset-0 z-50 flex items-end justify-center bg-icon-strong/40 lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className="u-sheet relative flex max-h-[92dvh] w-full flex-col rounded-t-24 bg-background-default pb-[max(20px,env(safe-area-inset-bottom))] sm:max-w-[480px] lg:rounded-24"
      >
        <div className="flex items-center justify-between gap-12 px-20 pb-12 pt-20">
          <h2 className="text-[20px] font-medium leading-[26px] text-text-primary">{label}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-32 shrink-0 items-center justify-center rounded-full text-icon-strong">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

function PickerSheet({ chosen, onPick, onClose }: { chosen: string[]; onPick: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const all = useMemo(() => pickable(), [])
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    const list = all.filter((f) => !chosen.includes(f.id))
    return t ? list.filter((f) => `${f.title} ${f.need.label}`.toLowerCase().includes(t)) : list.slice(0, 6)
  }, [all, chosen, q])
  return (
    <Sheet label="What do you want to change?" onClose={onClose}>
      <div className="px-20">
        <label className="flex h-44 items-center gap-8 rounded-16 border border-[#D6D6D6] bg-surface-default px-12">
          <Search size={18} className="shrink-0 text-icon-secondary" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 125 needs, e.g. calm"
            aria-label="Search needs"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-light text-text-primary outline-none placeholder:text-[#626262]"
          />
        </label>
        {!q && <p className="mt-12 text-[12px] leading-[16px] text-text-secondary">Most asked for. Search to see all 125.</p>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-20 py-12">
        {shown.length === 0 ? (
          <p className="py-24 text-center text-[14px] font-light text-text-secondary">Nothing matches. Try another word.</p>
        ) : (
          <ul className="flex flex-col overflow-hidden rounded-24 border border-border-subtle bg-surface-default">
            {shown.map((f, i) => (
              <li key={f.id} className={i > 0 ? 'border-t border-border-subtle' : ''}>
                <button type="button" onClick={() => onPick(f.id)} className="flex min-h-56 w-full items-center gap-12 px-16 py-10 text-left">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[16px] leading-[22px] text-text-primary">{f.title}</span>
                    <span className="truncate text-[12px] leading-[16px] text-text-secondary">{f.need.label || f.dimension}</span>
                  </span>
                  <Plus size={18} className="shrink-0 text-icon-default" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Sheet>
  )
}

function CheckInSheet({ views, initial, onSave, onClose }: { views: PlanView[]; initial?: PlannerState['checkIns'][number]; onSave: (feeling: number, helped: Record<string, boolean>, note: string) => void; onClose: () => void }) {
  const [feeling, setFeeling] = useState<number | null>(initial?.feeling ?? null)
  const [helped, setHelped] = useState<Record<string, boolean>>(initial?.helped ?? {})
  const [note, setNote] = useState(initial?.note ?? '')
  const ready = feeling != null && views.every((v) => helped[v.entry.flipId] !== undefined)
  const choice = (on: boolean) =>
    `u-press flex h-40 flex-1 items-center justify-center rounded-12 border text-[14px] ${on ? 'border-[#331B04] bg-[#331B04] text-text-inverse' : 'border-[#E4E4E4] bg-surface-default text-text-primary'}`
  return (
    <Sheet label="Daily check-in" onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-24 overflow-y-auto px-20 pb-4">
        <fieldset className="flex flex-col gap-12">
          <legend className="mb-12 text-[16px] leading-[22px] text-text-primary">How are you feeling today?</legend>
          <div className="flex justify-between">
            {MOOD_FACES.map((src, i) => (
              <button key={src} type="button" aria-pressed={feeling === i + 1} aria-label={MOOD_LABELS[i]} onClick={() => setFeeling(i + 1)} className={`u-press flex size-56 items-center justify-center rounded-16 ${feeling === i + 1 ? 'bg-[#FFF1DB] ring-2 ring-[#FF881B]' : ''}`}>
                <img src={src} alt="" className="size-40" />
              </button>
            ))}
          </div>
        </fieldset>
        {views.map((v) => (
          <fieldset key={v.entry.flipId} className="flex flex-col gap-8">
            <legend className="mb-8 flex items-center gap-8 text-[16px] leading-[22px] text-text-primary">
              <span className="size-8 shrink-0 rounded-full" style={{ background: v.colour }} aria-hidden="true" />
              Did the {(v.title.split('→')[1] ?? v.title).trim()} session help?
            </legend>
            <div className="flex gap-8">
              <button type="button" aria-pressed={helped[v.entry.flipId] === true} onClick={() => setHelped({ ...helped, [v.entry.flipId]: true })} className={choice(helped[v.entry.flipId] === true)}>Yes</button>
              <button type="button" aria-pressed={helped[v.entry.flipId] === false} onClick={() => setHelped({ ...helped, [v.entry.flipId]: false })} className={choice(helped[v.entry.flipId] === false)}>No</button>
            </div>
          </fieldset>
        ))}
        <label className="flex flex-col gap-8">
          <span className="text-[16px] leading-[22px] text-text-primary">Note <span className="text-text-secondary">(optional)</span></span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={280} placeholder="Anything that got in the way, or helped" className="rounded-16 border border-[#D6D6D6] bg-surface-default px-12 py-10 text-[16px] font-light text-text-primary outline-none placeholder:text-[#626262]" />
        </label>
        <button type="button" disabled={!ready} onClick={() => feeling && onSave(feeling, helped, note.trim())} className="u-press h-48 w-full rounded-12 bg-[#331B04] text-[16px] text-text-inverse disabled:opacity-40">
          Check in and update my plans
        </button>
      </div>
    </Sheet>
  )
}
