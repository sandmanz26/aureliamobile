import { Hand, MessageCircle, MonitorSmartphone, Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { APP_DONE, APP_FRAME_URL, APP_GO, APP_LOAD, APP_READY, isFromAppFrame } from '../../sim/app/protocol'
import { appSteps, daysOf, mergeTimeline, type AppRunSample, type ChatMark, type MergedEntry } from '../../sim/app/merged'
import { dayLabel, hhmm } from '../data/simulation/timeline'

/**
 * J457 / U350: the Simulation Board's phone for an app-exploration run. One person's merged timeline (app events from
 * the run, chat steps from the iteration's own thread) on one clock; the phone switches by itself between the real
 * app (/__sim/app.html, the v15 app in a sandbox) and the chat phone (/__sim/chat.html, rendered by the board as for
 * any chat-only run). Only shown when an app-exploration run is selected (`?app=`); chat-only runs are unchanged.
 */
const FRAME_W = 402
const FRAME_H = 874
const SCALE = 0.7
const COL = Math.round(FRAME_W * SCALE) + 14

export function MergedReplay({ run, pid, name, chat, renderChat }: {
  run: AppRunSample
  pid: string
  name: string
  /** The chat steps of this person, stamped, in thread order. */
  chat: ChatMark[]
  /** The board's own chat phone for (chapter, steps shown). */
  renderChat: (ch: number, shown: number) => ReactNode
}) {
  const person = run.persons[pid]
  const all = useMemo(() => mergeTimeline(person?.events ?? [], chat.filter((c) => c.day <= run.days)), [person, chat, run.days])
  const days = useMemo(() => daysOf(all), [all])
  const [day, setDay] = useState(days[0] ?? 1)
  const entries = useMemo(() => all.filter((x) => x.day === day), [all, day])
  const dayEvents = useMemo(() => (person?.events ?? []).filter((e) => e.day === day), [person, day])
  const { steps } = useMemo(() => appSteps(dayEvents, true), [dayEvents])
  const local = useMemo(() => { const m = new Map<MergedEntry, number>(); const idx = appSteps(dayEvents, true).index; for (const x of entries) if (x.surface === 'app') m.set(x, idx.get(x.ev) ?? -1); return m }, [entries, dayEvents])
  const [shown, setShown] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  const [gen, setGen] = useState(0)
  const [ready, setReady] = useState(false)
  const [reached, setReached] = useState(-1)
  const target = useRef(-1)
  const post = useCallback((m: unknown) => frame.current?.contentWindow?.postMessage(m, window.location.origin), [])

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || !isFromAppFrame(e.data)) return
      if (e.data.type === APP_READY) { post({ type: APP_LOAD, steps }); setReady(true); if (target.current >= 0) post({ type: APP_GO, to: target.current, fast: true }) }
      else if (e.data.type === APP_DONE) setReached(e.data.at)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [post, steps])

  const cur = shown >= 0 ? entries[shown] : undefined
  const lastChat = useMemo(() => { for (let i = shown; i >= 0; i--) { const x = entries[i]; if (x?.surface === 'chat') return x } return undefined }, [entries, shown])
  /** The app step the phone must be on when entry `i` is shown. */
  const appStepAt = useCallback((i: number) => { let k = -1; for (let j = 0; j <= i; j++) { const x = entries[j]; if (x?.surface === 'app') k = local.get(x) ?? k } return k }, [entries, local])
  /** Show entry `i`. Going back on the app reloads the frame and replays fast up to the step (same clean start). */
  const goTo = useCallback((i: number) => {
    const k = appStepAt(i)
    target.current = k
    if (k >= 0 && k < reached) { setReady(false); setReached(-1); setGen((g) => g + 1) }
    setShown(i)
  }, [appStepAt, reached])
  const appAt = useMemo(() => appStepAt(shown), [appStepAt, shown])
  const pickDay = (d: number) => { setDay(d); setShown(-1); setPlaying(false); setReached(-1); setReady(false); target.current = -1; setGen((g) => g + 1) }
  useEffect(() => {
    if (appAt >= 0 && ready && appAt > reached) post({ type: APP_GO, to: appAt, fast: false })
  }, [appAt, ready, reached, post])
  useEffect(() => {
    if (!playing) return
    const waiting = cur?.surface === 'app' && appAt > reached
    const id = setTimeout(() => { if (shown >= entries.length - 1) setPlaying(false); else if (!waiting) goTo(shown + 1) }, waiting ? 250 : 1100)
    return () => clearTimeout(id)
  }, [playing, shown, entries.length, cur, appAt, reached, goTo])

  const surface: 'app' | 'chat' = cur?.surface ?? entries[0]?.surface ?? 'app'
  if (!person) return <p className="text-12 text-adm-muted">No app events for {name} in this run.</p>
  return (
    <div className="grid gap-12 lg:grid-cols-[var(--sim-phone)_minmax(0,1fr)]" style={{ ['--sim-phone' as string]: `${COL}px` }} data-merged-replay="" data-surface={surface}>
      <div className="min-w-0">
        <div className="mb-6 flex items-center justify-between gap-8 px-4">
          <span className="inline-flex items-center gap-4 rounded-full bg-adm-ink px-8 py-2 text-12 font-semibold tabular-nums text-adm-surface">
            {dayLabel(day)} · {cur ? hhmm(cur.minute) : '—'}
          </span>
          <span className="inline-flex items-center gap-4 text-12 font-semibold text-[#B86E00]" data-phone-surface={surface}>
            {surface === 'app' ? <MonitorSmartphone size={12} aria-hidden="true" /> : <MessageCircle size={12} aria-hidden="true" />}
            {surface === 'app' ? 'The app' : 'The chat'}
          </span>
        </div>
        <div className={surface === 'app' ? '' : 'hidden'} aria-hidden={surface !== 'app'}>
          <div className="mx-auto w-full rounded-[30px] border-[7px] border-[#1B1611] bg-[#1B1611] shadow-xl" style={{ colorScheme: 'light', maxWidth: COL }}>
            <div className="relative overflow-hidden rounded-[23px] bg-[#FFFDF8]" style={{ height: FRAME_H * SCALE }}>
              <iframe key={`${gen}-${day}`} ref={frame} title={`${name}: the Aurelia app, replayed`} src={APP_FRAME_URL} data-sim-app-frame="" tabIndex={-1}
                className="pointer-events-none block origin-top-left border-0" style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${SCALE})` }} />
            </div>
          </div>
        </div>
        {surface === 'chat' && lastChat?.surface === 'chat' && renderChat(lastChat.ch, lastChat.shown)}
      </div>
      <div className="min-w-0">
        <div className="mb-8 flex flex-wrap items-center gap-6 rounded-8 border border-adm-line px-8 py-6">
          <Btn label={playing ? 'Pause' : 'Play'} icon={playing ? Pause : Play} onClick={() => setPlaying((x) => !x)} />
          <Btn label="Step" icon={SkipForward} onClick={() => { setPlaying(false); goTo(Math.min(entries.length - 1, shown + 1)) }} disabled={shown >= entries.length - 1} />
          <Btn label="Restart" icon={RotateCcw} onClick={() => { setPlaying(false); goTo(-1) }} />
          <label className="ml-auto inline-flex items-center gap-4 text-12 text-adm-ink-2">
            Day
            <select value={day} onChange={(e) => pickDay(Number(e.target.value))} className="h-26 rounded-8 border border-adm-line bg-adm-surface px-6 text-12" data-merged-day="">
              {days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
            </select>
          </label>
          <span className="text-12 tabular-nums text-adm-muted" data-merged-step={shown}>{shown + 1}/{entries.length}</span>
        </div>
        <p className="mb-6 text-12 text-adm-muted">
          {name} · {person.policy.mbti ?? ''} · {person.sessions.length} app sessions in {run.days} days. App and chat on one clock; at the same minute the app comes first. The phone switches between the real app and the chat by itself.
        </p>
        <ol className="max-h-[560px] overflow-y-auto rounded-8 border border-adm-line" aria-label="App and chat, in order">
          {entries.map((x, i) => {
            const Icon = x.surface === 'chat' ? MessageCircle : x.ev.type === 'tap' ? Hand : MonitorSmartphone
            return (
              <li key={i} aria-current={i === shown ? 'step' : undefined} className={`border-b border-adm-line last:border-0 ${i > shown ? 'opacity-45' : ''} ${i === shown ? 'bg-[#FFF6E5]' : ''}`}>
                <button type="button" onClick={() => { setPlaying(false); goTo(i) }} className="flex w-full items-start gap-8 px-8 py-6 text-left hover:bg-adm-hover" data-merged-entry={x.surface}>
                  <span className="w-40 shrink-0 text-12 tabular-nums text-adm-muted">{hhmm(x.minute)}</span>
                  <Icon size={13} aria-hidden="true" className="mt-2 shrink-0 text-[#B86E00]" />
                  <span className="min-w-0 flex-1 text-12 text-adm-ink">
                    <span className="mr-4 text-[11px] font-semibold uppercase tracking-[0.04em] text-adm-muted">{x.surface}</span>
                    {x.line}
                    {x.surface === 'app' && x.ev.why && <span className="block text-adm-muted">Why: {x.ev.why}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function Btn({ label, onClick, disabled, icon: Icon }: { label: string; onClick: () => void; disabled?: boolean; icon: typeof Play }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="inline-flex h-28 items-center gap-4 rounded-8 border border-adm-line px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover disabled:opacity-40">
      <Icon size={13} aria-hidden="true" /> {label}
    </button>
  )
}
