import { ChevronLeft, ChevronRight, Expand, FlaskConical, Pause, Play, RotateCcw, Sparkles, Users, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SIM_FRAME_URL, SIM_READY, SIM_SCREEN, isFromFrame } from '../../sim/protocol'
import { RELEASES } from '../../versions/releases'
import { PageHeader } from '../components/ui'
import { SPEEDS, type AutoAction, type AutoState } from '../data/simulation/autoplay'
import { boardTabs, type SimTab } from '../data/simulation/simulation'
import type { SimScreen } from '../data/simulation/toThread'
import { IterationSelect } from './SimulationIterationSelect'
import { SummaryButton } from './SimulationSummary'
import { PHONE_COL, PHONE_SCALE, FRAME_W, TAB_META } from './simulationUi'

/**
 * J482 / U370: the shell every iteration shares, whichever coach ran it: the page header with the iteration list, the
 * tabs, the phone and the replay controls. The 1st to 8th (SimulationBoardPage) and the 9th and 10th
 * (SimulationAiIteration) both render these, so one format cannot drift from the other.
 */

export function BoardHeader({ value, onBoard, personasIt, summary, onSummary, description = '10 made-up people use Aurelia, chapter by chapter. Tap anyone to see their chat.' }: { value: string; onBoard?: (id: string) => void; personasIt?: string; summary: boolean; onSummary: () => void; description?: string }) {
  return (
      <PageHeader
        title="Simulation Board"
        eyebrow="Simulation"
        description={description}
        actions={
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-8">
            <IterationSelect value={value} onBoard={onBoard} />
            <span className="inline-flex items-center gap-4 rounded-full bg-adm-warning/18 px-8 py-2 text-11 font-medium text-adm-ink">
              <Sparkles size={11} aria-hidden="true" /> Simulated · not real users
            </span>
            <SummaryButton open={summary} onOpen={onSummary} />
            {RELEASES.personaSheet && (
              <Link to={`/admin/simulation/personas${personasIt ? `?it=${personasIt}` : ''}`} data-personas-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
                <Users size={13} aria-hidden="true" /> Personas
              </Link>
            )}
            {RELEASES.sim9b && (
              <Link to="/admin/simulation/9b" data-sim9b-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
                <FlaskConical size={13} aria-hidden="true" /> 9b · AI coach
              </Link>
            )}
            {RELEASES.sim9c && (
              <Link to="/admin/simulation/9c" data-sim9c-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
                <FlaskConical size={13} aria-hidden="true" /> 9c · AI personas
              </Link>
            )}
            {RELEASES.sim9d && (
              <Link to="/admin/simulation/9d" data-sim9d-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
                <FlaskConical size={13} aria-hidden="true" /> 9d · prompt-v3
              </Link>
            )}
          </div>
        }
      />
  )
}

/** The tabs come from the registry: every tab any iteration has a module on (U309). */
const TABS = boardTabs().map((id) => ({ id, ...TAB_META[id] }))

export function TabBar({ tab, setTab }: { tab: SimTab; setTab: (t: SimTab) => void }) {
  // U313 (J420, responsive): on a narrow screen the row scrolls inside itself, never the page.
  return (
    <div role="tablist" aria-label="Iteration views" className="sim-tabs -mx-16 mt-16 flex gap-4 overflow-x-auto border-b border-adm-line px-16 sm:mx-0 sm:px-0">
      {TABS.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          id={`sim-tab-${t.id}`}
          aria-selected={tab === t.id}
          aria-controls={`sim-panel-${t.id}`}
          onClick={() => setTab(t.id)}
          className={`-mb-px inline-flex h-40 shrink-0 items-center gap-6 whitespace-nowrap rounded-t-8 border-b-[3px] px-14 text-13 font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-s1 ${tab === t.id ? 'border-adm-brand-ink bg-adm-brand-soft text-adm-ink' : 'border-transparent text-adm-muted hover:bg-adm-hover hover:text-adm-ink'}`}
        >
          <t.icon size={15} aria-hidden="true" className={tab === t.id ? 'text-adm-brand-ink' : ''} /> {t.label}
        </button>
      ))}
    </div>
  )
}

function IconBtn({ label, icon: Icon, onClick, disabled }: { label: string; icon: LucideIcon; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-28 items-center justify-center rounded-8 border border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-adm-s1"
    >
      <Icon size={14} aria-hidden="true" />
    </button>
  )
}

/**
 * The phone: a device bezel around an iframe of /__sim/chat.html. The screen is posted on every
 * change; the frame says when it is ready, and posts back when a chapter marker is tapped.
 */
export function SimPhone({ screen, height, onOpen, overlay, label }: { screen: SimScreen; height: number; onOpen?: (ch: number) => void; overlay?: ReactNode; label: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [scale, setScale] = useState(PHONE_SCALE)
  const openRef = useRef(onOpen)
  useEffect(() => { openRef.current = onOpen }, [onOpen])
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || !isFromFrame(e.data)) return
      if (e.data.type === SIM_READY) setReady(true)
      else openRef.current?.(e.data.ch)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: SIM_SCREEN, screen }, window.location.origin)
  }, [ready, screen])
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setScale(Math.min(PHONE_SCALE, el.clientWidth / FRAME_W)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="mx-auto w-full rounded-[30px] border-[7px] border-[#1B1611] bg-[#1B1611] shadow-xl" style={{ colorScheme: 'light', maxWidth: PHONE_COL }}>
      <div ref={box} className="relative overflow-hidden rounded-[23px] bg-[#FFFDF8]" style={{ height: height * scale }}>
        <iframe
          ref={frame}
          title={label}
          src={SIM_FRAME_URL}
          data-sim-frame=""
          className="block origin-top-left border-0"
          style={{ width: FRAME_W, height, transform: `scale(${scale})` }}
        />
        {overlay}
      </div>
    </div>
  )
}
export function Controls({ s, act, n, max, total, persona, unit = 'chapter', last = s.idx >= Number(max) - 1 }: { s: AutoState; act: (a: AutoAction) => void; n: number; max: number | string; total: number; persona: string; unit?: 'chapter' | 'day'; last?: boolean }) {
  return (
    <div className="sticky top-[var(--staging-bar,0px)] z-10 -mx-14 flex flex-wrap items-center gap-6 border-y border-adm-line bg-adm-surface/95 px-14 py-6 backdrop-blur lg:static lg:mx-0 lg:rounded-8 lg:border lg:px-8">
      {s.playing ? <IconBtn label="Pause" icon={Pause} onClick={() => act({ t: 'pause' })} /> : <IconBtn label="Play" icon={Play} onClick={() => act({ t: 'play' })} />}
      <IconBtn label={`Replay this ${unit}`} icon={RotateCcw} onClick={() => act({ t: 'replay' })} />
      <IconBtn label={`Previous ${unit}`} icon={ChevronLeft} onClick={() => act({ t: 'go', idx: s.idx - 1 })} disabled={s.idx <= 0} />
      <span className="min-w-56 text-center text-12 tabular-nums text-adm-ink">{unit === 'day' ? 'Day' : 'Ch'} {n} of {max}</span>
      <IconBtn label={`Next ${unit}`} icon={ChevronRight} onClick={() => act({ t: 'go', idx: s.idx + 1 })} disabled={last} />
      <div role="radiogroup" aria-label="Speed" className="inline-flex rounded-8 border border-adm-line p-2">
        {SPEEDS.map((v) => (
          <button key={v} type="button" role="radio" aria-checked={s.speed === v} onClick={() => act({ t: 'speed', s: v })} className={`h-22 rounded-4 px-6 text-12 font-medium tabular-nums ${s.speed === v ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
            {v}×
          </button>
        ))}
      </div>
      <label className="inline-flex cursor-pointer items-center gap-6 text-12 font-medium text-adm-ink">
        <input type="checkbox" role="switch" checked={s.auto} onChange={(e) => act({ t: 'auto', on: e.target.checked })} className="peer sr-only" />
        <span className={`relative h-16 w-28 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-adm-s1 ${s.auto ? 'bg-adm-good' : 'bg-adm-axis'}`}>
          <span className={`absolute top-2 size-12 rounded-full bg-white transition-all ${s.auto ? 'left-14' : 'left-2'}`} />
        </span>
        Autoplay
      </label>
      <button type="button" onClick={() => act({ t: 'all' })} disabled={s.shown >= total && !s.playing} className="inline-flex h-28 items-center gap-4 rounded-8 border border-adm-line px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover disabled:opacity-40">
        <Expand size={13} aria-hidden="true" /> Show all
      </button>
      <span className="ml-auto text-12 tabular-nums text-adm-muted" aria-live="polite">
        {s.done ? unit === 'day' ? `End of ${persona}’s days` : `End of ${persona}’s journey` : s.countdown ? `Next ${unit} in ${s.countdown}…` : `${Math.min(s.shown, total)}/${total}`}
      </span>
    </div>
  )
}

