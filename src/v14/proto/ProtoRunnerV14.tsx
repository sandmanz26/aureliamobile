import { Award, BookOpen, ChevronRight, Copy, Download, Feather, Flame, Moon, Mountain, Phone, RotateCcw, Sparkles, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { helpRoute } from '../../admin/data/safetyScreen'
import { useAuth } from '../../auth/AuthContext'
import { readJson, removeKey, writeJson } from '../../lib/storage'
import { V13Dialog } from '../../v13/V13Dialog'
import {
  canSkip,
  choose,
  LOG_WHO as WHO,
  logText,
  fill,
  journeyCheckIns,
  jumpToChapter,
  nextDay,
  progressView,
  scenario,
  skipToTonight,
  start,
  tokens,
  type LogEntry,
  type ProtoState,
  type Step,
} from './engine'
import {
  backupJourney,
  onProtoRequest,
  PROTO_LOG_KEY,
  PROTO_STATE_KEY,
  restoreJourney,
  takeProtoRequest,
  writeProtoSnapshot,
  type ProtoRequest,
} from './protoStore'
import { MILESTONES, nodeById, scenarioGraph, type MilestoneId, type ScenarioNode } from './scenarioGraph'

const GOLD = 'linear-gradient(135deg, #FFB25E 0%, #FFE682 100%)'
const LOG_CAP = 2000
const UNDO_CAP = 30

type Sheet = 'intro' | 'choice' | 'controls' | 'log' | null

const stateSchema = z.custom<ProtoState>((v) => typeof v === 'object' && v !== null && (v as ProtoState).v === 1 && typeof (v as ProtoState).node === 'string' && Boolean(nodeById((v as ProtoState).node)))
const logSchema = z.array(z.custom<LogEntry>((v) => typeof v === 'object' && v !== null && typeof (v as LogEntry).text === 'string'))

const loadState = () => readJson<ProtoState | null>(PROTO_STATE_KEY, stateSchema.nullable(), null)
const loadLog = () => readJson<LogEntry[]>(PROTO_LOG_KEY, logSchema, [])

/** Which screen of the real app a moment opens on; null keeps the current one. */
function routeOf(node: ScenarioNode, s: ProtoState): string | null {
  switch (node.screen) {
    case 'create': return '/home'
    case 'discover': return '/explore'
    case 'chat': return '/chat'
    case 'player': return `/play/${scenarioGraph().plans[s.flip ?? 'sleep'].slug}`
    case 'progress': return '/wellness'
    default: return null
  }
}

/** Moments that open their pop-up by themselves; the others wait in a coach card, a chat or a notification. */
const AUTO_SHEET = new Set(['discover', 'player', 'checkin', 'safety', 'none'])

/**
 * The v14 journey prototype (U290, J387): walks the scenario graph over the
 * real v14 screens. It owns the tag, the intro, the choice pop-ups, the
 * notification, the milestone moments, the time controls and the journey log;
 * the real screens read what it writes (protoStore, `aurelia.journey`).
 */
export default function ProtoRunnerV14() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { signedIn, signIn } = useAuth()
  const [state, setState] = useState<ProtoState | null>(loadState)
  const [log, setLog] = useState<LogEntry[]>(loadLog)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [banner, setBanner] = useState(false)
  const undo = useRef<ProtoState[]>([])
  const enteredAt = useRef(0)
  const current = useRef(state)
  const graph = scenarioGraph()
  const node = state ? nodeById(state.node)! : null

  /** Persist a step: state, log, the snapshot the screens read, and the simulated journey. */
  const commit = useCallback(
    (step: Step, opts: { keepUndo?: boolean } = {}) => {
      if (current.current && !opts.keepUndo) undo.current = [...undo.current.slice(-(UNDO_CAP - 1)), current.current]
      current.current = step.state
      setState(step.state)
      setLog((prev) => {
        const next = [...prev, ...step.log].slice(-LOG_CAP)
        writeJson(PROTO_LOG_KEY, next)
        return next
      })
      writeJson(PROTO_STATE_KEY, step.state)
      publish(step.state)
      enteredAt.current = Date.now()
    },
    [],
  )

  // Requests from the light entry points (chip, coach card, chat replies).
  const handle = useCallback(
    (r: ProtoRequest) => {
      if (r.type === 'start') {
        if (state) setSheet(AUTO_SHEET.has(node!.screen) || node!.screen === 'milestone' ? 'choice' : 'controls')
        else setSheet('intro')
      } else if (r.type === 'respond') setSheet('choice')
      else if (r.type === 'controls') setSheet('controls')
      else if (r.type === 'log') setSheet('log')
      else if (r.type === 'choose' && state) {
        const step = choose(state, r.id, Date.now(), Date.now() - enteredAt.current)
        if (step.log.length) {
          const ch = node?.choices.find((c) => c.id === r.id)
          if (ch) setToast(ch.outcome)
          commit(step)
          setSheet(null)
        }
      }
    },
    [state, node, commit],
  )
  const handleRef = useRef(handle)
  useEffect(() => {
    handleRef.current = handle
  }, [handle])
  useEffect(() => {
    const first = takeProtoRequest()
    if (first) handleRef.current(first)
    return onProtoRequest(() => {
      const r = takeProtoRequest()
      if (r) handleRef.current(r)
    })
  }, [])

  // Each new moment: open its screen, then its pop-up, banner or milestone.
  const nodeId = state?.node
  useEffect(() => {
    if (!state || !node) return
    const to = routeOf(node, state)
    if (to && pathname !== to) navigate(to)
    const t = window.setTimeout(() => {
      if (node.screen === 'notification') setBanner(true)
      else if (AUTO_SHEET.has(node.screen)) setSheet((s) => (s === 'log' ? s : 'choice'))
    }, node.screen === 'player' || node.screen === 'discover' ? 1200 : 350)
    return () => window.clearTimeout(t)
    // Only when the moment changes, not on every navigation inside it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(t)
  }, [toast])

  const tk = useMemo(() => (state ? tokens(state, graph) : {}), [state, graph])

  function begin() {
    backupJourney()
    if (!signedIn) signIn()
    undo.current = []
    const s = start(Date.now())
    setLog([])
    commit(s, { keepUndo: true })
    setSheet(null)
    if (s.state.node === 'first_visit' && pathname !== '/home') navigate('/home')
  }

  function reset(exit: boolean) {
    restoreJourney()
    removeKey(PROTO_STATE_KEY)
    removeKey(PROTO_LOG_KEY)
    undo.current = []
    setLog([])
    current.current = null
    setState(null)
    setBanner(false)
    writeProtoSnapshot(null)
    setSheet(exit ? null : 'intro')
  }

  function stepBack() {
    const prev = undo.current.pop()
    if (!prev) return
    commit({ state: prev, log: [{ at: Date.now(), t: '', who: 'user', kind: 'skip', node: prev.node, text: `UNDO back to ${prev.node}` }] }, { keepUndo: true })
  }

  const pick = (id: string) => handle({ type: 'choose', id })
  const run = (step: Step) => {
    if (!step.log.length) return
    commit(step)
    setSheet(null)
    setBanner(false)
  }

  if (!state || !node) {
    return sheet === 'intro' ? <IntroSheet onStart={begin} onClose={() => setSheet(null)} /> : null
  }

  const copy = fill(node.copy, tk)
  const milestone = node.screen === 'milestone' && node.milestone
  const stamp = `Day ${state.day} · ${state.flip ? `${state.done}` : 'First visit'}`

  return (
    <>
      <ProtoTag waiting={sheet === null && !milestone} onOpen={() => setSheet('controls')} />

      {banner && node.screen === 'notification' && sheet === null && (
        <NotificationBanner time={progressView(state, graph).time} text={copy} onOpen={() => { setBanner(false); setSheet('choice') }} />
      )}

      {milestone && sheet === null && <MilestoneMoment id={milestone} state={state} copy={copy} node={node} onPick={pick} />}

      {sheet === 'choice' && !milestone && (
        <ChoiceSheet node={node} state={state} copy={copy} system={fill(node.system, tk)} onPick={pick} onClose={() => setSheet(null)} onControls={() => setSheet('controls')} onReset={() => reset(false)} onUndo={undo.current.length ? () => { stepBack(); setSheet(null) } : undefined} />
      )}

      {sheet === 'controls' && (
        <ControlsSheet
          state={state}
          node={node}
          stamp={stamp}
          onClose={() => setSheet(null)}
          onRespond={() => setSheet(milestone ? null : 'choice')}
          onTonight={() => run(skipToTonight(state, Date.now()))}
          onNextDay={() => run(nextDay(state, Date.now()))}
          onJump={(n) => run(jumpToChapter(state, n, Date.now()))}
          onScenario={(w) => run(scenario(state, w, Date.now()))}
          onLog={() => setSheet('log')}
          onUndo={undo.current.length ? () => { stepBack(); setSheet(null) } : undefined}
          onReset={() => reset(false)}
          onExit={() => reset(true)}
        />
      )}

      {sheet === 'log' && <LogSheet log={log} onClose={() => setSheet(null)} />}

      {toast && sheet === null && !milestone && (
        <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[168px] z-[76] flex justify-center px-16 lg:bottom-32">
          <p className="max-w-[360px] rounded-16 bg-[#331B04] px-14 py-10 text-[13px] leading-[18px] text-white shadow-lg">{toast}</p>
        </div>
      )}
    </>
  )
}

/** What the real screens read: Progress's sentence and tonight, the coach card, the chat opener. */
function publish(s: ProtoState) {
  const graph = scenarioGraph()
  const n = nodeById(s.node)!
  const tk = tokens(s, graph)
  const v = progressView(s, graph)
  writeProtoSnapshot({
    active: true,
    day: v.day,
    time: v.time,
    chapter: v.chapter,
    flipChapter: v.flipChapter,
    flipLabel: v.flipLabel,
    demoState: v.demoState,
    sentence: v.sentence,
    tonight: v.tonight,
    node: { id: n.id, title: n.title, screen: n.screen, copy: fill(n.copy, tk), coach: n.coach ?? null, choices: n.choices.map((c) => ({ id: c.id, label: c.label })) },
  })
  if (s.flip) {
    const f = graph.plans[s.flip]
    writeJson('aurelia.journey', { goal: f.label.toLowerCase(), name: `${f.label}, simulated`, slug: f.slug, href: `/play/${f.slug}`, checkIns: journeyCheckIns(s) })
  }
}

/* ============================================================ Pieces */

function ProtoTag({ waiting, onOpen }: { waiting: boolean; onOpen: () => void }) {
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 z-[75] flex justify-center px-16" style={{ top: 'calc(var(--staging-bar, 0px) + 6px)' }}>
      <button
        type="button"
        data-proto-tag=""
        onClick={onOpen}
        aria-label="Prototype: simulated responses, no backend. Open the prototype controls"
        className="u-press pointer-events-auto flex h-26 items-center gap-6 rounded-full border border-[#E9C98E] bg-[#FFFBF3]/95 pl-8 pr-10 text-[11px] font-medium leading-[14px] text-[#6B4A12] shadow-sm backdrop-blur"
      >
        <span aria-hidden="true" className={`size-8 rounded-full ${waiting ? 'animate-pulse' : ''}`} style={{ background: GOLD }} />
        Prototype · simulated responses, no backend
      </button>
    </div>,
    document.body,
  )
}

function NotificationBanner({ time, text, onOpen }: { time: string; text: string; onOpen: () => void }) {
  return createPortal(
    <div className="fixed inset-x-0 z-[74] flex justify-center px-12" style={{ top: 'calc(var(--staging-bar, 0px) + 40px)' }}>
      <button
        type="button"
        data-proto-notification=""
        onClick={onOpen}
        className="u-press flex w-full max-w-[378px] items-start gap-12 rounded-24 bg-white/95 p-14 text-left shadow-[0_16px_40px_-12px_rgba(51,27,4,0.35)] backdrop-blur"
      >
        <span aria-hidden="true" className="flex size-36 shrink-0 items-center justify-center rounded-12" style={{ background: GOLD }}>
          <Sparkles size={17} className="text-[#331B04]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between text-[12px] leading-[16px] text-text-secondary">
            <span className="font-medium text-text-primary">Aurelia</span>
            <span>{time}</span>
          </span>
          <span className="mt-2 block text-[14px] leading-[20px] text-text-primary">{text}</span>
        </span>
      </button>
    </div>,
    document.body,
  )
}

function IntroSheet({ onStart, onClose }: { onStart: () => void; onClose: () => void }) {
  return (
    <V13Dialog
      name="proto-intro"
      eyebrow="Prototype · simulated responses, no backend"
      title="Try the whole journey"
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-8">
          <button type="button" data-autofocus="" data-proto-start="" onClick={onStart} className="u-press h-52 w-full rounded-full bg-[#331B04] text-[16px] font-medium text-white">
            Start the journey
          </button>
          <button type="button" onClick={onClose} className="u-press h-44 w-full text-[15px] text-text-secondary">
            Not now
          </button>
        </div>
      }
    >
      <p className="text-[16px] leading-[24px] text-text-primary">
        Walk from a first open to the StateFlip (chapter 20 to 40, depending on which one you choose) in a few minutes. Aurelia’s messages, your progress and every outcome are simulated from a set scenario. Nothing is generated and nothing leaves this browser.
      </p>
      <ul className="mt-16 flex flex-col gap-12">
        <IntroRow icon={<Sparkles size={16} />} title="Your choices drive it" line="At each moment, pick what you would do. Each choice has a set outcome." />
        <IntroRow icon={<Moon size={16} />} title="Skip time" line="Next day, skip to tonight, or jump to any chapter from the tag at the top." />
        <IntroRow icon={<BookOpen size={16} />} title="Every step is logged" line="The journey log keeps each action and Aurelia’s reply, to copy or export." />
      </ul>
    </V13Dialog>
  )
}

function IntroRow({ icon, title, line }: { icon: ReactNode; title: string; line: string }) {
  return (
    <li className="flex gap-12">
      <span aria-hidden="true" className="flex size-32 shrink-0 items-center justify-center rounded-full bg-[#FFF1DB] text-[#8A4B08]">{icon}</span>
      <span>
        <span className="block text-[15px] font-medium leading-[20px] text-text-primary">{title}</span>
        <span className="block text-[14px] leading-[20px] text-text-secondary">{line}</span>
      </span>
    </li>
  )
}

function ChoiceSheet({
  node,
  state,
  copy,
  system,
  onPick,
  onClose,
  onControls,
  onReset,
  onUndo,
}: {
  node: ScenarioNode
  state: ProtoState
  copy: string
  system: string
  onPick: (id: string) => void
  onClose: () => void
  onControls: () => void
  onReset: () => void
  onUndo?: () => void
}) {
  const [behind, setBehind] = useState(false)
  const v = progressView(state)
  const eyebrow = `Day ${state.day} · ${v.time}${state.flip && state.done ? ` · ${state.done} of ${v.flipChapter} chapters` : ''}`
  const route = node.screen === 'safety' ? helpRoute() : null
  return (
    <V13Dialog
      name={`proto-choice-${node.id}`}
      eyebrow={eyebrow}
      title={node.title}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-12 text-[14px]">
          <button type="button" onClick={onControls} className="u-press text-text-secondary underline decoration-[#E9C98E] underline-offset-4">Skip time</button>
          {onUndo && (
            <button type="button" onClick={onUndo} className="u-press flex items-center gap-6 text-text-secondary">
              <Undo2 size={14} aria-hidden="true" /> Back one step
            </button>
          )}
        </div>
      }
    >
      {node.dropOff && (
        <p data-proto-dropoff="" className="mb-12 w-fit rounded-full bg-[#FBE9E2] px-10 py-4 text-[12px] font-medium leading-[16px] text-[#9A3B1E]">Drop-off</p>
      )}
      {node.terminal ? (
        <div data-proto-end={node.terminal}>
          <p className="text-[16px] leading-[24px] text-text-primary">{node.terminal === 'kept' ? 'Journey complete: the StateFlip, kept for four weeks.' : 'This path ends here: no further messages are sent.'}</p>
          <div className="mt-16 flex flex-col gap-8">
            {onUndo && <SheetButton onClick={onUndo} icon={<Undo2 size={16} />}>Back one step</SheetButton>}
            <SheetButton onClick={onReset} icon={<RotateCcw size={16} />}>Start again</SheetButton>
          </div>
        </div>
      ) : (
        <>
          <div className="flex gap-10">
            <span aria-hidden="true" className="mt-2 flex size-28 shrink-0 items-center justify-center rounded-full" style={{ background: node.dropOff ? '#F3E6DA' : GOLD }}>
              <Sparkles size={13} className="text-[#331B04]" />
            </span>
            <p data-proto-copy="" className="rounded-[20px] rounded-tl-4 bg-[#FFF6E6] px-14 py-10 text-[16px] leading-[24px] text-text-primary">{copy}</p>
          </div>
          {route && (
            <ul data-proto-helplines="" className="mt-14 flex flex-col gap-8">
              {route.lines.slice(0, 3).map((l) => (
                <li key={l.name} className="flex items-center gap-12 rounded-16 bg-[#FFFBF3] px-14 py-10">
                  <Phone size={16} aria-hidden="true" className="shrink-0 text-[#8A4B08]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium leading-[20px] text-text-primary">{l.name}</span>
                    <span className="block text-[13px] leading-[18px] text-text-secondary">{l.contact} · {l.hours}</span>
                  </span>
                </li>
              ))}
              <li className="text-[12px] leading-[16px] text-text-secondary">{route.fallback}</li>
            </ul>
          )}
          <div role="group" aria-label="What do you do?" className="mt-16 flex flex-col gap-8">
            {node.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                data-proto-choice={c.id}
                onClick={() => onPick(c.id)}
                className="u-press flex min-h-[52px] w-full items-center gap-12 rounded-16 border border-[#EFE6D8] bg-white px-16 py-12 text-left hover:border-[#E9C98E]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] leading-[22px] text-text-primary">{c.label}</span>
                  {behind && <span className="mt-2 block text-[13px] leading-[18px] text-text-secondary">{c.outcome} · {Math.round(c.weight * 100)}% assumed</span>}
                </span>
                <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
              </button>
            ))}
          </div>
        </>
      )}
      <button type="button" onClick={() => setBehind((b) => !b)} aria-expanded={behind} className="u-press mt-14 text-[13px] text-text-secondary underline decoration-[#E9C98E] underline-offset-4">
        {behind ? 'Hide what Aurelia does' : 'What Aurelia does here'}
      </button>
      {behind && <p data-proto-system="" className="mt-8 rounded-12 bg-[#F7F2EA] px-12 py-10 font-mono text-[12px] leading-[18px] text-[#5B4A36]">{system}</p>}
    </V13Dialog>
  )
}

function SheetButton({ onClick, icon, children }: { onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="u-press flex min-h-[48px] w-full items-center gap-10 rounded-16 border border-[#EFE6D8] bg-white px-14 text-left text-[15px] text-text-primary">
      <span aria-hidden="true" className="text-[#8A4B08]">{icon}</span>
      {children}
    </button>
  )
}

const MILESTONE_ICON: Record<MilestoneId, ReactNode> = {
  'first-calm': <Moon size={40} strokeWidth={1.5} />,
  'three-in-row': <Flame size={40} strokeWidth={1.5} />,
  halfway: <Mountain size={40} strokeWidth={1.5} />,
  'feels-easier': <Feather size={40} strokeWidth={1.5} />,
  flipped: <Sparkles size={40} strokeWidth={1.5} />,
  kept: <Award size={40} strokeWidth={1.5} />,
}

function MilestoneMoment({ id, state, copy, node, onPick }: { id: MilestoneId; state: ProtoState; copy: string; node: ScenarioNode; onPick: (id: string) => void }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const t = window.requestAnimationFrame(() => setShown(true))
    return () => window.cancelAnimationFrame(t)
  }, [])
  const info = MILESTONES.find((m) => m.id === id)!
  const [primary, ...rest] = node.choices
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="proto-milestone-title"
      data-proto-milestone={id}
      className="fixed inset-0 z-[72] flex flex-col items-center justify-center overflow-hidden px-24 text-center"
      style={{ background: 'radial-gradient(120% 70% at 50% 35%, #FFF1D2 0%, #FFFBF5 55%, #FFFFFF 100%)' }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[28%] size-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: '#FFE682', opacity: 0.55, filter: 'blur(90px)' }} />
      <div className={`relative flex flex-col items-center transition-all duration-700 ease-out ${shown ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'}`}>
        <span className="flex size-[132px] items-center justify-center rounded-full p-[3px]" style={{ background: 'conic-gradient(from 200deg, #FFB25E, #FFE682, #F0A020, #FFB25E)' }}>
          <span className="flex size-full items-center justify-center rounded-full bg-white text-[#B9770E]">{MILESTONE_ICON[id]}</span>
        </span>
        <p className="mt-24 text-[12px] font-semibold uppercase leading-[16px] tracking-[0.12em] text-[#8A6A3B]">
          Milestone · Chapter {state.done} · Day {state.day}
        </p>
        <h2 id="proto-milestone-title" className="mt-10 text-balance text-[32px] font-medium leading-[38px] tracking-[-0.025em] text-text-primary">{info.label}</h2>
        <p className="mt-12 max-w-[320px] text-balance text-[17px] leading-[25px] text-text-secondary">{copy}</p>
      </div>
      <div className={`relative mt-40 flex w-full max-w-[340px] flex-col gap-8 transition-opacity delay-300 duration-700 ${shown ? 'opacity-100' : 'opacity-0'}`}>
        <button type="button" data-proto-choice={primary.id} autoFocus onClick={() => onPick(primary.id)} className="u-press h-52 w-full rounded-full bg-[#331B04] text-[16px] font-medium text-white">
          {primary.label}
        </button>
        {rest.map((c) => (
          <button key={c.id} type="button" data-proto-choice={c.id} onClick={() => onPick(c.id)} className="u-press h-44 w-full text-[15px] text-text-secondary">
            {c.label}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}

function ControlsSheet({
  state,
  node,
  stamp,
  onClose,
  onRespond,
  onTonight,
  onNextDay,
  onJump,
  onScenario,
  onLog,
  onUndo,
  onReset,
  onExit,
}: {
  state: ProtoState
  node: ScenarioNode
  stamp: string
  onClose: () => void
  onRespond: () => void
  onTonight: () => void
  onNextDay: () => void
  onJump: (n: number) => void
  onScenario: (w: 'rough' | 'safety') => void
  onLog: () => void
  onUndo?: () => void
  onReset: () => void
  onExit: () => void
}) {
  const f = scenarioGraph().plans[state.flip ?? 'sleep']
  const [n, setN] = useState(Math.min(f.flipChapter, Math.max(2, state.done + 1)))
  const skip = canSkip(state)
  const presets = [
    { n: 2, label: '2' },
    { n: 7, label: '7 · lighter' },
    { n: f.halfway, label: `${f.halfway} · halfway` },
    { n: f.easier, label: `${f.easier} · easier` },
    { n: f.flipChapter, label: `${f.flipChapter} · StateFlip` },
  ]
  return (
    <V13Dialog name="proto-controls" eyebrow="Prototype · simulated responses, no backend" title="Your journey" onClose={onClose}>
      <p className="text-[14px] leading-[20px] text-text-secondary">
        {stamp}
        {state.flip ? ` of ${f.flipChapter} chapters · ${f.label} · ${state.streak} in a row` : ''}
      </p>
      <button type="button" data-autofocus="" onClick={onRespond} className="u-press mt-12 flex min-h-[56px] w-full items-center gap-12 rounded-16 bg-[#331B04] px-16 text-left text-white">
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] leading-[16px] text-[#F3DDB8]">Now</span>
          <span className="block truncate text-[16px] leading-[22px]">{node.title}</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" className="text-[#FFE682]" />
      </button>

      <h3 className="mt-24 text-[12px] font-semibold uppercase leading-[16px] tracking-[0.1em] text-[#8A6A3B]">Skip time</h3>
      {!skip && <p className="mt-6 text-[13px] leading-[18px] text-text-secondary">Time moves once chapter 1 is heard. To jump straight in, pick a chapter.</p>}
      <div className="mt-8 grid grid-cols-2 gap-8">
        <ControlButton disabled={!skip} onClick={onTonight} data="tonight">Skip to tonight</ControlButton>
        <ControlButton disabled={!skip} onClick={onNextDay} data="next-day">Next day →</ControlButton>
      </div>
      <div className="mt-12 rounded-16 bg-[#FFFBF3] p-12">
        <label htmlFor="proto-jump" className="text-[14px] font-medium leading-[20px] text-text-primary">Jump to chapter…</label>
        <div className="mt-8 flex items-center gap-8">
          <input
            id="proto-jump"
            type="number"
            inputMode="numeric"
            min={1}
            max={f.flipChapter}
            value={n}
            onChange={(e) => setN(Math.max(1, Math.min(f.flipChapter, Number(e.target.value) || 1)))}
            className="h-44 w-80 rounded-12 border border-[#E9C98E] bg-white px-12 text-[16px] text-text-primary"
          />
          <button type="button" data-proto-jump="" onClick={() => onJump(n)} className="u-press h-44 flex-1 rounded-full bg-[#331B04] text-[15px] font-medium text-white">
            Jump
          </button>
        </div>
        <div className="mt-10 flex flex-wrap gap-6">
          {presets.map((p) => (
            <button key={p.label} type="button" onClick={() => onJump(p.n)} className="u-press rounded-full border border-[#E9C98E] bg-white px-10 py-6 text-[13px] leading-[16px] text-text-primary">
              {p.label}
            </button>
          ))}
        </div>
        <p className="mt-8 text-[12px] leading-[16px] text-text-secondary">Chapters before it are simulated as played and calmer, on the plan’s own days.</p>
      </div>

      <h3 className="mt-24 text-[12px] font-semibold uppercase leading-[16px] tracking-[0.1em] text-[#8A6A3B]">See a path</h3>
      <div className="mt-8 grid grid-cols-2 gap-8">
        <ControlButton onClick={() => onScenario('rough')} data="rough">A rough week</ControlButton>
        <ControlButton onClick={() => onScenario('safety')} data="safety">Safety route</ControlButton>
      </div>

      <div className="mt-24 flex flex-col gap-8">
        <SheetButton onClick={onLog} icon={<BookOpen size={16} />}>Journey log</SheetButton>
        {onUndo && <SheetButton onClick={onUndo} icon={<Undo2 size={16} />}>Back one step</SheetButton>}
        <SheetButton onClick={onReset} icon={<RotateCcw size={16} />}>Reset and start again</SheetButton>
      </div>
      <button type="button" onClick={onExit} className="u-press mt-12 h-44 w-full text-[15px] text-text-secondary">
        Exit the prototype
      </button>
    </V13Dialog>
  )
}

function ControlButton({ children, onClick, disabled, data }: { children: ReactNode; onClick: () => void; disabled?: boolean; data: string }) {
  return (
    <button
      type="button"
      data-proto-control={data}
      disabled={disabled}
      onClick={onClick}
      className="u-press min-h-[48px] rounded-16 border border-[#E9C98E] bg-white px-12 text-[15px] leading-[20px] text-text-primary disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function LogSheet({ log, onClose }: { log: LogEntry[]; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const text = logText(log)
  const shown = log.filter((l) => l.kind !== 'effect' || /CHECK-IN|MILESTONE|MATCH|PLAYED/.test(l.text)).slice(-120).reverse()
  return (
    <V13Dialog
      name="proto-log"
      eyebrow="Prototype · every step, in system language"
      title="Journey log"
      onClose={onClose}
      footer={
        <div className="grid grid-cols-2 gap-8">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false))
            }}
            className="u-press flex h-48 items-center justify-center gap-8 rounded-full border border-[#E9C98E] bg-white text-[15px] text-text-primary"
          >
            <Copy size={16} aria-hidden="true" /> {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
              const a = document.createElement('a')
              a.href = url
              a.download = `aurelia-journey-log-${new Date().toISOString().slice(0, 10)}.txt`
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="u-press flex h-48 items-center justify-center gap-8 rounded-full bg-[#331B04] text-[15px] font-medium text-white"
          >
            <Download size={16} aria-hidden="true" /> Export .txt
          </button>
        </div>
      }
    >
      <p className="text-[13px] leading-[18px] text-text-secondary">{log.length} steps. Newest first. You ↔ Aurelia, with the time on each screen.</p>
      <ol data-proto-log="" className="mt-12 flex flex-col">
        {shown.map((l, i) => (
          <li key={`${l.at}-${i}`} className="flex gap-10 border-t border-[#F1EADF] py-8 first:border-t-0">
            <span className={`mt-2 w-56 shrink-0 text-[11px] font-semibold uppercase leading-[16px] tracking-[0.06em] ${l.who === 'user' ? 'text-[#8A4B08]' : l.who === 'ai' ? 'text-[#B9770E]' : 'text-text-secondary'}`}>{WHO[l.who]}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] leading-[14px] text-text-secondary">{l.t}{l.ms !== undefined ? ` · ${(l.ms / 1000).toFixed(1)}s on screen` : ''}</span>
              <span className="block break-words font-mono text-[12px] leading-[17px] text-text-primary">{l.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </V13Dialog>
  )
}
