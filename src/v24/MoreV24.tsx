import { Bell, Check, ChevronRight, Play, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { reminderIcs, type Journey } from '../lib/journey'
import { cueAt, timeline } from '../v18/practice'
import { riskToday } from '../v18/store'
import { practice19 } from '../v19/brain'
import { readHealth19 } from '../v19/store'
import { NOW, NOW_FOR, NOW_MINUTES, REMINDER_TIMES, nowPractice, sayTime } from '../v20/care'
import { addMoment, readReminder, writeReminder } from '../v20/store'
import { flipOf, leftV24, nextV24 } from './chapter'
import { onboardingAnswers } from '../lib/onboarding'

/**
 * Design v24 (J524): the rest of care between chapters and the Play dock, in design 8's parts. The rules, the stores
 * and the words are design 20's (already reviewed); nothing here moves beyond what design 8 moves, and nothing sounds.
 * Origin, as recorded: the reminder and "something for right now" come from competitor research and the product
 * audit (J506, J494), not from a simulation; the dock comes from the app run (89 hard-reach taps on Play).
 */
const CHIP = 'text-style-body-small u-press inline-flex min-h-[44px] items-center gap-6 rounded-full border px-16'
const chip = (on: boolean) => `${CHIP} ${on ? 'border-gold-500 bg-gold-50 text-text-primary' : 'border-border-subtle bg-surface-default text-text-primary'}`
const CARD = 'rounded-24 border border-border-subtle bg-surface-default p-16'

function saveFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new File([text], name, { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

/** The calendar file for a time: the phone's own calendar rings, so nothing has to be sent from a server. */
function keepReminder(journey: Journey, time: string) {
  const flip = flipOf(journey.goal)
  writeReminder(time)
  saveFile('aurelia-reminder.ics', reminderIcs({ name: journey.name, time, remaining: Math.max(1, flip.shape.chapters - journey.checkIns.length), url: `${window.location.origin}/home` }), 'text/calendar')
}

/** Asked once, after the first chapter: a few times to tap, and a way past. After that it lives in Me. */
export function ReminderAskV24({ journey }: { journey: Journey }) {
  const [state, setState] = useState(readReminder)
  const [asked] = useState(() => readReminder().asked)
  if (asked || (state.asked && !state.time)) return null
  return (
    <section data-v24-reminder={state.time ?? 'ask'} aria-label="A reminder" className={CARD}>
      {state.time ? (
        <p role="status" className="text-style-body-small flex items-center gap-8 text-text-primary"><Check size={16} strokeWidth={3} aria-hidden="true" className="shrink-0 text-gold-700" />A reminder at {sayTime(state.time)} is in your calendar file. Open it to add it.</p>
      ) : (
        <>
          <h2 className="text-style-body flex items-center gap-8 font-medium text-text-primary"><Bell size={16} aria-hidden="true" className="shrink-0 text-gold-600" />Want a reminder for the next one?</h2>
          <div className="mt-12 flex flex-wrap items-center gap-8">
            {REMINDER_TIMES[flipOf(journey.goal).id].map((t) => (
              <button key={t} type="button" data-v24-time={t} data-v24-clear="" onClick={() => { keepReminder(journey, t); setState(readReminder()) }} className={chip(false)}>{sayTime(t)}</button>
            ))}
            <button type="button" data-v24-time="none" data-v24-clear="" onClick={() => { writeReminder(null); setState(readReminder()) }} className="text-style-body-small u-press min-h-[44px] px-12 text-text-secondary">No thanks</button>
          </div>
        </>
      )}
    </section>
  )
}

/** In Me: what is kept, and the same times to change it. */
export function ReminderRowV24({ journey }: { journey: Journey }) {
  const [state, setState] = useState(readReminder)
  const [open, setOpen] = useState(false)
  return (
    <div data-v24-reminder-row="">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left">
        <span className="text-style-body min-w-0 flex-1 text-text-primary">Reminder</span>
        <span className="text-style-body-small max-w-[55%] truncate text-text-secondary">{state.time ? `Every day at ${sayTime(state.time)}` : 'None'}</span>
        <ChevronRight size={16} aria-hidden="true" className={`shrink-0 text-gold-600 ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="flex flex-wrap items-center gap-8 pb-12">
          {REMINDER_TIMES[flipOf(journey.goal).id].map((t) => (
            <button key={t} type="button" data-v24-time={t} data-v24-clear="" aria-pressed={state.time === t} onClick={() => { keepReminder(journey, t); setState(readReminder()) }} className={chip(state.time === t)}>
              {state.time === t && <Check size={14} strokeWidth={3} aria-hidden="true" className="text-gold-700" />}
              {sayTime(t)}
            </button>
          ))}
          <button type="button" data-v24-time="none" data-v24-clear="" onClick={() => { writeReminder(null); setState(readReminder()) }} className="text-style-body-small u-press min-h-[44px] px-12 text-text-secondary">None</button>
          <p className="text-style-body-small w-full text-text-secondary">A new time gives a new calendar file. Remove the old one in your calendar.</p>
        </div>
      )}
    </div>
  )
}

/** One quiet line on Create that opens three short helps. They are not chapters: nothing is counted or asked after. */
export function NowLinkV24({ journey }: { journey: Journey }) {
  const [health] = useState(readHealth19)
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<string | null>(null)
  const helps = NOW_FOR[flipOf(journey.goal).id].map((id) => ({ ...NOW.find((n) => n.id === id)!, type: nowPractice(id, health) })).filter((h): h is typeof h & { type: string } => !!h.type)
  const close = () => { setOpen(false); setType(null) }
  const sheet = open && !type
  useEffect(() => {
    if (!sheet) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (setOpen(false), setType(null))
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [sheet])
  // On a day when something typed read as risk, people come first: nothing else is offered.
  if (!helps.length || riskToday()) return null
  return (
    <>
      <button type="button" data-v24-now="" data-v24-clear="" onClick={() => setOpen(true)} className="text-style-body-small u-press mx-auto mt-4 flex min-h-[44px] items-center gap-6 px-12 text-text-secondary">Something for right now<ChevronRight size={16} aria-hidden="true" /></button>
      {sheet && createPortal(
        <div data-v24-now-sheet="" className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
          <div aria-hidden="true" onClick={close} className="absolute inset-0 bg-black/30" />
          <div role="dialog" aria-modal="true" aria-labelledby="v24-now-title" className="relative w-full max-w-[520px] rounded-t-24 bg-surface-default px-20 pb-32 pt-16 text-text-primary lg:rounded-24">
            <div className="flex items-start justify-between gap-12">
              <h2 id="v24-now-title" className="text-style-title font-semibold text-text-primary">What is it right now?</h2>
              <button type="button" aria-label="Close" onClick={close} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary"><X size={18} aria-hidden="true" /></button>
            </div>
            <p className="text-style-body-small mt-4 text-text-secondary">{NOW_MINUTES} minutes, line by line. It does not count as a chapter.</p>
            <ul className="mt-16 flex flex-col gap-8">
              {helps.map((h) => (
                <li key={h.id}>
                  <button type="button" data-v24-now-go={h.id} onClick={() => setType(h.type)} className="text-style-body u-press flex min-h-[56px] w-full items-center justify-between rounded-16 border border-border-subtle bg-surface-default px-16 text-left text-text-primary">{h.label}<ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>,
        document.body,
      )}
      {type && <NowPlayerV24 type={type} onClose={close} />}
    </>
  )
}

/** Three minutes, line by line, on its own clock. Through a portal: the page animates with a transform (CLAUDE.md). */
function NowPlayerV24({ type, onClose }: { type: string; onClose: () => void }) {
  const practice = useMemo(() => practice19(type, readHealth19())!, [type])
  const { cues, total } = useMemo(() => timeline(practice, NOW_MINUTES), [practice])
  const [t, setT] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const done = t >= total
  useEffect(() => {
    ref.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  useEffect(() => {
    if (done) return
    let last = Date.now()
    // The step is worked out before React is asked: an updater runs later, when `last` has already moved on.
    const id = window.setInterval(() => { const now = Date.now(), step = (now - last) / 1000; last = now; setT((x) => Math.min(total, x + step)) }, 250)
    return () => window.clearInterval(id)
  }, [done, total])
  useEffect(() => {
    if (done) addMoment(type)
  }, [done, type])
  const cue = cueAt(cues, Math.min(t, total - 0.01))
  return createPortal(
    <div data-v24-now-player={done ? 'done' : 'play'} className="fixed inset-0 z-50 flex flex-col bg-surface-default px-20 pb-32 pt-[calc(var(--staging-bar,0px)+16px)] text-text-primary">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={practice.name} tabIndex={-1} className="mx-auto flex w-full max-w-[520px] flex-1 flex-col outline-none">
        <header className="flex items-center justify-between gap-12">
          <p className="text-style-label text-text-secondary">Right now · {NOW_MINUTES} min</p>
          <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary"><X size={18} aria-hidden="true" /></button>
        </header>
        <h2 className="text-style-title mt-24 font-semibold text-text-primary">{practice.name}</h2>
        <p aria-live="polite" className="text-style-title mt-32 min-h-[84px] text-balance text-text-primary">{done ? 'That is it. Nothing more to do.' : cue.say}</p>
        <div className="mt-auto pt-24">
          <div role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(t)} className="h-4 overflow-hidden rounded-full bg-neutral-200">
            <div className="v8-cta h-full rounded-full" style={{ width: `${(t / total) * 100}%` }} />
          </div>
          {done ? (
            <button type="button" data-v24-now-done="" onClick={onClose} className="v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center rounded-full font-medium">Done</button>
          ) : (
            <p className="text-style-body-small mt-8 text-text-secondary">{leftV24(total - t)}</p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

/**
 * Play in thumb reach on Create, on a phone tall enough that the card at the top is out of reach (740px and up,
 * motion.css): one button above the tabs with the chapter's number. While it shows, the floating ask button is not
 * shown (one floating thing at a time) and the card above keeps its words and loses its own button. On a shorter
 * phone the card is in reach and keeps its button, and there is no dock. That is a rule of the screen's height, so
 * nothing moves while a person scrolls. The dock steps aside while something is being typed. One tap plays.
 */
export function PlayDockV24({ journey, begin }: { journey: Journey; begin: (minutes?: number) => void }) {
  const next = useMemo(() => nextV24(journey, onboardingAnswers()?.length ?? 10), [journey])
  const [typing, setTyping] = useState(false)
  const risk = next.state === 'risk'
  useEffect(() => {
    if (risk) return
    const typed = () => setTyping(document.activeElement instanceof HTMLElement && document.activeElement.matches('input, textarea, [contenteditable="true"]'))
    typed()
    document.addEventListener('focusin', typed)
    document.addEventListener('focusout', typed)
    document.documentElement.setAttribute('data-v24-dock', '')
    return () => {
      document.removeEventListener('focusin', typed)
      document.removeEventListener('focusout', typed)
      document.documentElement.removeAttribute('data-v24-dock')
    }
  }, [risk])
  if (risk) return null
  const carry = next.state === 'carry'
  const show = !typing
  return createPortal(
    <div data-v24-dock-bar={show ? 'on' : 'off'} className={`u-play-dock lg:hidden ${show ? '' : 'pointer-events-none invisible'}`}>
      <button type="button" data-v24-dock-play="" tabIndex={show ? undefined : -1} onClick={() => begin(carry ? next.minutes : undefined)} className="v8-cta text-style-body u-press flex min-h-[52px] w-full items-center justify-center gap-8 rounded-full font-medium shadow-lg">
        <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        {carry ? `Carry on with chapter ${next.n}` : `Play chapter ${next.n}`}
      </button>
    </div>,
    document.body,
  )
}
