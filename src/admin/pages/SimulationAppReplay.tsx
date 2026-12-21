import { ChevronRight, CirclePause, Clock, Hand, MonitorSmartphone, Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { APP_DONE, APP_FRAME_URL, APP_GO, APP_LOAD, APP_READY, isFromAppFrame } from '../../sim/app/protocol'
import { REPLAY_SPEEDS, buildSteps, clockAt, screenName, stepDelay, type ReplayLog } from '../../sim/app/replay'
import dryRun from '../../sim/app/samples/dry-run.json'

/**
 * The Simulation Board's App phone (U343, J450): the real v15 app in /__sim/app.html, driven step
 * by step from an event log in the click-insights schema, with the log beside it in sync.
 * Preparation only: it replays the J449 dry run until a real app-exploration iteration exists
 * (docs/simulation/app-explore/REPLAY.md says how those logs plug in).
 */
const FRAME_W = 402
const FRAME_H = 874
const SCALE = 0.7
const COL = Math.round(FRAME_W * SCALE) + 14

const LOG = dryRun as ReplayLog

export function AppReplay({ log = LOG }: { log?: ReplayLog }) {
  const steps = useMemo(() => buildSteps(log), [log])
  const frame = useRef<HTMLIFrameElement>(null)
  const [gen, setGen] = useState(0)
  const [ready, setReady] = useState(false)
  const [shown, setShown] = useState(-1)
  const [reached, setReached] = useState(-1)
  const [busy, setBusy] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(1)
  const [route, setRoute] = useState('')
  const [found, setFound] = useState<Record<number, string>>({})
  const target = useRef(-1)

  const post = useCallback((m: unknown) => frame.current?.contentWindow?.postMessage(m, window.location.origin), [])

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || !isFromAppFrame(e.data)) return
      if (e.data.type === APP_READY) {
        post({ type: APP_LOAD, steps })
        setReady(true)
        if (target.current >= 0) { setBusy(true); post({ type: APP_GO, to: target.current, fast: true }) }
      } else if (e.data.type === APP_DONE) {
        const { at, route: r, found: f } = e.data
        setReached(at)
        setRoute(r)
        if (f) setFound((m) => ({ ...m, [at]: f }))
        setBusy(false)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [post, steps])

  /** Show step `n`: forward runs the steps in the frame; back reloads the frame and replays fast. */
  const go = useCallback((n: number) => {
    const to = Math.max(-1, Math.min(steps.length - 1, n))
    target.current = to
    setShown(to)
    if (to < reached || to < 0) {
      setReady(false)
      setReached(-1)
      setRoute('')
      setBusy(to >= 0)
      setGen((g) => g + 1)
      return
    }
    if (to > reached && ready) { setBusy(true); post({ type: APP_GO, to, fast: false }) }
  }, [post, reached, ready, steps.length])

  // The clock: the next step once the frame has finished this one.
  useEffect(() => {
    if (!playing || busy || !ready || reached !== shown) return
    const id = setTimeout(() => (shown >= steps.length - 1 ? setPlaying(false) : go(shown + 1)), shown < 0 ? 300 : stepDelay(steps, shown, speed))
    return () => clearTimeout(id)
  }, [playing, busy, ready, reached, shown, steps, speed, go])

  const cur = shown >= 0 ? steps[shown] : undefined
  const listRef = useRef<HTMLOListElement>(null)
  useEffect(() => {
    listRef.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest' })
  }, [shown])

  return (
    <div className="grid gap-12 lg:grid-cols-[var(--sim-phone)_minmax(0,1fr)]" style={{ ['--sim-phone' as string]: `${COL}px` }} data-app-replay="">
      <div className="min-w-0">
        <p className="mb-6 rounded-8 border border-dashed border-[#B86E00]/50 bg-[#FFF6E5] px-8 py-4 text-12 font-semibold text-[#8A5200]">
          Preparation · dry run, not an iteration
        </p>
        <div className="mb-6 flex items-center justify-between gap-8 px-4">
          <span className="inline-flex items-center gap-4 rounded-full bg-adm-ink px-8 py-2 text-12 font-semibold tabular-nums text-adm-surface" aria-label={`Clock: ${clockAt(log, cur)}`}>
            <Clock size={12} aria-hidden="true" /> {cur ? clockAt(log, cur) : clockAt(log, steps[0])}
          </span>
          <span aria-live="polite" className="min-w-0 truncate text-12 font-semibold text-[#B86E00]" data-app-screen={route}>
            {route ? (cur?.view ?? screenName(route)) : ready ? 'Ready' : 'Loading the app…'}
          </span>
        </div>
        <div className="mx-auto w-full rounded-[30px] border-[7px] border-[#1B1611] bg-[#1B1611] shadow-xl" style={{ colorScheme: 'light', maxWidth: COL }}>
          <div className="relative overflow-hidden rounded-[23px] bg-[#FFFDF8]" style={{ height: FRAME_H * SCALE }}>
            <iframe
              key={gen}
              ref={frame}
              title={`${log.persona?.name ?? 'Persona'}: the Aurelia app, replayed`}
              src={APP_FRAME_URL}
              data-sim-app-frame=""
              tabIndex={-1}
              className="pointer-events-none block origin-top-left border-0"
              style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${SCALE})` }}
            />
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-8 flex flex-wrap items-center gap-6 rounded-8 border border-adm-line px-8 py-6">
          <Btn label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)} disabled={!ready && shown < 0} icon={playing ? Pause : Play} />
          <Btn label="Step" onClick={() => { setPlaying(false); go(shown + 1) }} disabled={busy || shown >= steps.length - 1} icon={SkipForward} />
          <Btn label="Restart" onClick={() => { setPlaying(false); go(-1) }} icon={RotateCcw} />
          <div role="radiogroup" aria-label="Replay speed" className="inline-flex rounded-8 border border-adm-line p-2">
            {REPLAY_SPEEDS.map((v) => (
              <button key={v} type="button" role="radio" aria-checked={speed === v} onClick={() => setSpeed(v)} className={`h-22 rounded-4 px-6 text-12 font-medium tabular-nums ${speed === v ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
                {v}×
              </button>
            ))}
          </div>
          <span className="ml-auto text-12 tabular-nums text-adm-muted" aria-live="polite" data-app-step={shown}>
            {busy ? 'Working…' : `${shown + 1}/${steps.length}`}
          </span>
        </div>
        <p className="mb-6 text-12 text-adm-muted">
          {log.persona?.name ?? 'The persona'} · {log.persona?.need ?? ''} · design v{log.uiVersion ?? 15} · {steps.filter((s) => s.kind === 'tap').length} taps. The phone is the real app, not a drawing; taps land on the element with the same name the explorer read. Click a line to jump there.
        </p>
        <ol ref={listRef} className="max-h-[560px] overflow-y-auto rounded-8 border border-adm-line" aria-label="App events, in order">
          {steps.map((s) => {
            const on = s.i === shown
            const Icon = s.kind === 'tap' ? Hand : s.kind === 'wait' ? CirclePause : s.kind === 'open' ? MonitorSmartphone : ChevronRight
            return (
              <li key={s.i} aria-current={on ? 'step' : undefined} className={`border-b border-adm-line last:border-0 ${s.i > shown ? 'opacity-45' : ''} ${on ? 'bg-[#FFF6E5]' : ''}`}>
                <button type="button" onClick={() => { setPlaying(false); go(s.i) }} className="flex w-full items-start gap-8 px-8 py-6 text-left hover:bg-adm-hover">
                  <span className="w-40 shrink-0 text-12 tabular-nums text-adm-muted">{clockAt(log, s)}</span>
                  <Icon size={13} aria-hidden="true" className="mt-2 shrink-0 text-[#B86E00]" />
                  <span className="min-w-0 flex-1 text-12 text-adm-ink">
                    <span className="mr-4 text-[11px] font-semibold uppercase tracking-[0.04em] text-adm-muted">{s.kind === 'open' ? 'screen' : s.kind}</span>
                    {s.line}
                    {s.kind === 'tap' && <span className="text-adm-muted"> · {screenName(s.page)}{s.to ? ` → ${screenName(s.to)}` : ''}</span>}
                    {s.why && <span className="block text-adm-muted">Why: {s.why}</span>}
                    {found[s.i] && found[s.i] !== 'name' && <span className="block text-adm-critical">Tap found by {found[s.i] === 'point' ? 'position, not name' : 'nothing: missed'}</span>}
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
