import { Bell, Check, ChevronRight, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { reminderIcs, type CheckIn } from '../lib/journey'
import { flipName, type KickFlip } from '../v15/kickstart'
import { dayIndex } from '../v15/milestones'
import { logEvent } from '../v15/store'
import { cueAt, leftWords, timeline } from '../v18/practice'
import { feel, play } from '../v18/sound'
import { readPlays } from '../v18/store'
import { practice19 } from '../v19/brain'
import { readHealth19, readKinds } from '../v19/store'
import { NIGHT_WORDS, NOW, NOW_FOR, NOW_MINUTES, REMINDER_TIMES, askNight, feelingWords, nowPractice, sayTime, thisWeek } from './care'
import { addMoment, addNight, addWord, readNights, readReminder, readWords, writeReminder } from './store'

/**
 * Design v20 (J506): the six things v20 adds to v19's screens, as small parts those screens place. Why each exists is
 * in docs/design/v20-research-and-roast.md. `dark` = on the player's dusk; otherwise on the light pages.
 */
const INK = 'text-[#331B04]'
const SOFT = 'text-[#6B5A49]'
const CREAM = 'text-[#FFF6E6]'
const DIM = 'text-[#D9C7A8]'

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

/* ------------------------------------------------------------------ C1 · the reminder */
/** The calendar file for a time: the phone's own calendar rings, so nothing has to be sent from a server. */
function keepReminder(flip: KickFlip, time: string, done: number) {
  writeReminder(time)
  logEvent('feat.use', { f: 'v20.reminder', t: time })
  saveFile('aurelia-reminder.ics', reminderIcs({ name: flipName(flip), time, remaining: Math.max(1, flip.shape.chapters - done), url: `${window.location.origin}/home` }), 'text/calendar')
}

/** Asked once, after the first chapter: four times, one tap. */
export function ReminderAskV20({ flip, done, dark = false }: { flip: KickFlip; done: number; dark?: boolean }) {
  const [state, setState] = useState(readReminder)
  // Asked once. After that it lives in Me; the line that it was kept shows only where it was just chosen.
  const [asked] = useState(() => readReminder().asked)
  if (asked || (state.asked && !state.time)) return null
  return (
    <div data-v20-reminder={state.time ?? 'ask'} className={`w-full rounded-24 px-18 py-14 text-left ${dark ? 'bg-white/8' : 'v18-card'}`}>
      {state.time ? (
        <p role="status" className={`flex items-center gap-10 text-[15px] leading-[22px] ${dark ? CREAM : INK}`}><Check size={16} strokeWidth={3} aria-hidden="true" className="shrink-0 text-[#F2B705]" />A reminder at {sayTime(state.time)} is in your calendar file. Open it to add it.</p>
      ) : (
        <>
          <p className={`flex items-center gap-8 text-[15px] font-medium leading-[22px] ${dark ? CREAM : INK}`}><Bell size={16} aria-hidden="true" className="shrink-0 text-[#F2B705]" />Want a reminder for the next one?</p>
          <div className="mt-10 flex flex-wrap gap-8">
            {REMINDER_TIMES[flip.id].map((t) => (
              <button key={t} type="button" data-v20-time={t} onClick={() => (feel('choose'), keepReminder(flip, t, done), setState(readReminder()))} className={`u-press min-h-[44px] rounded-full px-14 text-[15px] font-medium ${dark ? 'bg-white/12 text-[#FFF6E6]' : 'border border-[#EADFCF] bg-white text-[#331B04]'}`}>{sayTime(t)}</button>
            ))}
            <button type="button" data-v20-time="none" onClick={() => (writeReminder(null), setState(readReminder()))} className={`u-press min-h-[44px] px-10 text-[15px] ${dark ? DIM : SOFT}`}>No thanks</button>
          </div>
        </>
      )}
    </div>
  )
}

/** In Me: what is kept, and the same four times to change it. */
export function ReminderRowV20({ flip, done }: { flip: KickFlip | null; done: number }) {
  const [state, setState] = useState(readReminder)
  const [open, setOpen] = useState(false)
  if (!flip) return null
  return (
    <>
      <button type="button" data-v20-reminder-row="" aria-expanded={open} onClick={() => setOpen(!open)} className="u-press flex w-full items-center gap-14 border-b border-border-subtle px-16 py-14 text-left last:border-b-0">
        <span className="flex size-24 shrink-0 items-center justify-center text-icon-default"><Bell size={22} strokeWidth={1.5} /></span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-style-body text-text-primary">Reminder</span>
          <span className="text-style-caption text-text-secondary">{state.time ? `Every day at ${sayTime(state.time)}, in your calendar` : 'None'}</span>
        </span>
        <ChevronRight size={18} className={`shrink-0 text-icon-default transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="flex flex-wrap gap-8 border-b border-border-subtle px-16 py-12">
          {REMINDER_TIMES[flip.id].map((t) => (
            <button key={t} type="button" data-v20-time={t} aria-pressed={state.time === t} onClick={() => (keepReminder(flip, t, done), setState(readReminder()))} className={`u-press min-h-[44px] rounded-full border px-14 text-[15px] font-medium text-[#331B04] ${state.time === t ? 'border-[#F2B705] bg-[#FFF3D1]' : 'border-[#EADFCF] bg-white'}`}>{sayTime(t)}</button>
          ))}
          <button type="button" data-v20-time="none" onClick={() => (writeReminder(null), setState(readReminder()))} className="u-press min-h-[44px] px-10 text-[15px] text-[#6B5A49]">None</button>
          <p className="w-full text-[13px] leading-[18px] text-[#6B5A49]">A new time gives a new calendar file. Remove the old one in your calendar.</p>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ C2 · right now */
/** One quiet line on Today that opens three short helps. They are not chapters: nothing is counted or asked after. */
export function NowLinkV20({ flip }: { flip: KickFlip }) {
  const [health] = useState(readHealth19)
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<string | null>(null)
  const helps = NOW_FOR[flip.id].map((id) => ({ ...NOW.find((n) => n.id === id)!, type: nowPractice(id, health) })).filter((h): h is typeof h & { type: string } => !!h.type)
  const close = () => { setOpen(false); setType(null) }
  if (!helps.length) return null
  return (
    <>
      <button type="button" data-v20-now="" onClick={() => (feel('tap', 6), setOpen(true))} className={`u-press mx-auto mt-4 flex min-h-[44px] items-center gap-6 px-12 text-[15px] ${SOFT}`}>Something for right now<ChevronRight size={16} aria-hidden="true" /></button>
      {open && !type && createPortal(
        <div data-v20-now-sheet="" className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
          <button type="button" aria-label="Close" onClick={close} className="absolute inset-0 bg-[#331B04]/40" />
          <div role="dialog" aria-modal="true" aria-labelledby="v20-now-title" className="relative w-full max-w-[520px] rounded-t-[28px] bg-[#FFFBF5] px-20 pb-[max(24px,env(safe-area-inset-bottom))] pt-18 lg:rounded-[28px] lg:pb-24">
            <div className="flex items-start justify-between gap-12">
              <h2 id="v20-now-title" className="text-[24px] font-light leading-[30px] tracking-[-0.01em] text-[#331B04]">What is it right now?</h2>
              <button type="button" aria-label="Close" onClick={close} className="u-press -mr-8 -mt-4 flex size-44 shrink-0 items-center justify-center rounded-full text-[#6B5A49]"><X size={20} /></button>
            </div>
            <p className="mt-6 text-[15px] leading-[22px] text-[#6B5A49]">{NOW_MINUTES} minutes, line by line. It does not count as a chapter.</p>
            <ul className="mt-14 flex flex-col gap-8">
              {helps.map((h) => (
                <li key={h.id}>
                  <button type="button" data-v20-now-go={h.id} onClick={() => (feel('begin', 10), logEvent('feat.use', { f: 'v20.now', s: h.id }), setType(h.type))} className="u-press flex min-h-[56px] w-full items-center justify-between rounded-24 border border-[#EADFCF] bg-white px-18 text-left text-[17px] text-[#331B04]">{h.label}<ChevronRight size={18} aria-hidden="true" className="text-[#A0611A]" /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>,
        document.body,
      )}
      {type && <NowPlayerV20 type={type} onClose={close} />}
    </>
  )
}

/** Three minutes, line by line, on its own clock. Through a portal: Today animates with a transform (CLAUDE.md). */
function NowPlayerV20({ type, onClose }: { type: string; onClose: () => void }) {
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
    if (!done) return
    addMoment(type)
    play('rest')
  }, [done, type])
  const cue = cueAt(cues, Math.min(t, total - 0.01))
  return createPortal(
    <div data-v20-now-player={done ? 'done' : 'play'} className="fixed inset-0 z-50 flex flex-col bg-[#1E1308] px-24 pb-[max(24px,env(safe-area-inset-bottom))] pt-[calc(var(--staging-bar,0px)+16px)]">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={practice.name} tabIndex={-1} className="mx-auto flex w-full max-w-[520px] flex-1 flex-col outline-none">
        <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-44 items-center justify-center rounded-full bg-white/10 text-[#FFF6E6]"><X size={20} /></button>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className={`text-[14px] leading-[20px] ${DIM}`}>{practice.name}</p>
          <p key={done ? 'done' : cue.say} aria-live="polite" className={`mt-16 min-h-[96px] max-w-[22ch] text-[26px] font-light leading-[33px] tracking-[-0.01em] ${CREAM}`}>{done ? 'That is it. Nothing more to do.' : cue.say}</p>
        </div>
        {done ? (
          <button type="button" data-v20-now-done="" onClick={onClose} className="u-press h-56 w-full rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04]">Done</button>
        ) : (
          <>
            <span className="h-4 w-full overflow-hidden rounded-full bg-white/16" aria-hidden="true"><span className="v18-gold block h-full rounded-full" style={{ width: `${(t / total) * 100}%` }} /></span>
            <p className={`mt-10 text-center text-[14px] leading-[20px] ${DIM}`}>{leftWords(total - t)}</p>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

/* ------------------------------------------------------------------ C3 · a word after the scale */
/** Six words that fit the answer. One tap, or none: the chapter counts all the same. */
export function WordsV20({ mood, at }: { mood: number; at: number }) {
  const [word, setWord] = useState<string | null>(null)
  return (
    <div data-v20-words={word ?? ''} className="w-full">
      <p className={`text-[14px] leading-[20px] ${DIM}`}>{word ? 'Kept. Only you see it.' : 'Is there a word for it? Only if you like.'}</p>
      <ul className="mt-8 flex flex-wrap justify-center gap-8">
        {feelingWords(mood).map((w) => (
          <li key={w}>
            <button type="button" data-v20-word={w} aria-pressed={word === w} onClick={() => (feel('tap', 6), addWord(at, w), setWord(w))} className={`u-press min-h-[44px] rounded-full px-14 text-[15px] ${word === w ? 'bg-[#FFF6E6] font-medium text-[#331B04]' : 'bg-white/10 text-[#FFF6E6]'}`}>{w}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ C4 · how was the night */
/** In the morning after a sleep chapter: one tap. A sleep plan should know how the nights go. */
export function NightV20({ flip, checkIns }: { flip: KickFlip; checkIns: CheckIn[] }) {
  const [now] = useState(() => Date.now())
  const [said, setSaid] = useState<number | null>(null)
  const [ask] = useState(() => askNight({ kick: flip.id, hour: new Date(now).getHours(), now, played: [...checkIns.map((c) => c.at), ...readPlays().map((p) => p.at)], answered: readNights().map((n) => n.day) }))
  if (!ask) return null
  const answer = (n: number) => { addNight(dayIndex(now), n); logEvent('feat.use', { f: 'v20.night', n }); setSaid(n) }
  return (
    <div data-v20-night={said ?? 'ask'} className="v18-card mt-16 rounded-24 px-18 py-14">
      {said === null ? (
        <>
          <p className={`text-[16px] font-medium leading-[22px] ${INK}`}>How was the night?</p>
          <div className="mt-10 flex flex-wrap gap-8">
            {NIGHT_WORDS.map((w, i) => (
              <button key={w} type="button" data-v20-night-is={i + 1} onClick={() => (feel('tap', 6), answer(i + 1))} className="u-press min-h-[44px] rounded-full border border-[#EADFCF] bg-white px-16 text-[15px] font-medium text-[#331B04]">{w}</button>
            ))}
            <button type="button" onClick={() => answer(0)} className={`u-press min-h-[44px] px-10 text-[15px] ${SOFT}`}>Skip</button>
          </div>
        </>
      ) : (
        <p role="status" className={`text-[15px] leading-[22px] ${SOFT}`}>{said === 1 ? 'A rough one. Thank you for saying. It is in your week.' : said === 0 ? 'Fine. Not asked again today.' : 'Noted. It is in your week.'}</p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ C6 · this week */
export function WeekV20({ checkIns, example }: { checkIns: CheckIn[]; example: boolean }) {
  const [w] = useState(() => thisWeek({ now: Date.now(), checkIns, unanswered: readPlays().map((p) => p.at), words: readWords(), nights: readNights(), kinds: readKinds() }))
  return (
    <section data-v20-week="" aria-labelledby="v20-week" className="v18-card v18-in mt-24 rounded-24 px-18 py-16">
      <p className="flex items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#A0611A]">
        This week
        {example && <span className="rounded-full bg-[#F3EADB] px-8 py-1 text-[11px] font-medium tracking-[0.04em] text-[#75644F]">Example</span>}
      </p>
      <h3 id="v20-week" className="sr-only">This week</h3>
      <ul className="mt-8 flex flex-col gap-6">
        {w.lines.map((l, i) => (
          <li key={l} className={`text-[15px] leading-[22px] ${i === 0 ? `font-medium ${INK}` : SOFT}`}>{l}</li>
        ))}
      </ul>
    </section>
  )
}
