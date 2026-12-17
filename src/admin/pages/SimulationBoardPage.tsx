import {
  Blocks,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChartColumn,
  CircleCheck,
  Expand,
  Keyboard,
  LifeBuoy,
  Lightbulb,
  MessageCircleOff,
  MessageCircleQuestionMark,
  PenLine,
  SendHorizontal,
  SlidersHorizontal,
  CloudRain,
  Compass,
  Gauge,
  HeartPulse,
  Image as ImageIcon,
  Info,
  LayoutList,
  LogOut,
  MessageCircle,
  Mic,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  Route,
  ScrollText,
  ShieldAlert,
  SkipForward,
  Sparkles,
  SquareStack,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import aureliaMark from '../../assets/aurelia-mark.png'
import { PageHeader } from '../components/ui'
import {
  FLIP_CHAPTER,
  GOALS,
  ITERATIONS,
  NEXT_ITERATION,
  OUTCOMES,
  OUTCOME_ORDER,
  STAGES,
  STEP_LABEL,
  akpCounts,
  akpsReceived,
  findings,
  outcomeCounts,
  reasonFor,
  thread,
  timeline,
  type Chapter,
  type Dim,
  type Goal,
  type LogEntry,
  type Outcome,
  type Persona,
  type SimData,
  type Step,
  type StepState,
} from '../data/simulation/simulation'
import { SPEEDS, prefersReducedMotion, useAutoplay, type AutoAction, type AutoState } from '../data/simulation/autoplay'

/**
 * Admin → Simulation Board (U292, J398): the main place to read a simulation iteration.
 * Summary on top (outcome bar, what we learnt), then a master–detail: a dense persona list on the
 * left and, on the right, the persona's 40-chapter timeline, a phone that replays the chapter's chat
 * and the "Behind the scenes" list numbered to match. The data is lazy-loaded per iteration.
 */

const OUTCOME_ICON: Record<Outcome, LucideIcon> = { flip: CircleCheck, care: ShieldAlert, drop: LogOut }
const OUTCOME_BG: Record<Outcome, string> = { flip: 'bg-adm-good', care: 'bg-adm-gold', drop: 'bg-adm-axis' }
const OUTCOME_TEXT: Record<Outcome, string> = { flip: 'text-adm-good-ink', care: 'text-adm-serious-ink', drop: 'text-adm-ink-2' }
const OUTCOME_SHORT: Record<Outcome, string> = { flip: 'Goal', care: 'Safety', drop: 'Stopped' }
const GOAL_ICON: Record<Goal, LucideIcon> = { sleep: Moon, stress: Wind, anxiety: HeartPulse, 'low-mood': CloudRain }
const DIM_ICON: Record<Dim, LucideIcon> = { Script: ScrollText, Voice: Mic, Music: Music, Image: ImageIcon }
const AGENT_ICON: Record<string, LucideIcon> = {
  'State & Context': Compass,
  'Front coach': MessageCircle,
  'Arc & Pacing': Route,
  'Flip Evaluator': Gauge,
  'AKP & Lego': Blocks,
}
const STEP_BG: Record<StepState, string> = {
  played: 'bg-adm-good',
  low: 'bg-adm-gold',
  missed: 'bg-adm-critical',
  flip: 'bg-adm-brand-ink',
  future: 'bg-adm-line',
}

/* ------------------------------------------------------------- small parts */

function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={`What “${label}” means`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className="inline-flex size-16 items-center justify-center rounded-full text-adm-muted hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1"
      >
        <Info size={13} aria-hidden="true" />
      </button>
      {open && (
        <span role="tooltip" className="absolute left-1/2 top-20 z-20 w-[220px] -translate-x-1/2 rounded-8 border border-adm-line bg-adm-surface px-10 py-8 text-12 leading-[1.45] text-adm-ink shadow-lg">
          {children}
        </span>
      )}
    </span>
  )
}

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string; icon: LucideIcon }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-8 border border-adm-line bg-adm-surface p-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`inline-flex h-26 items-center gap-6 rounded-4 px-10 text-12 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${value === o.id ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}
        >
          <o.icon size={13} aria-hidden="true" />
          {o.label}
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

/* ---------------------------------------------------------------- summary */

function OutcomeBar({ d, onPick }: { d: SimData; onPick: (id: string) => void }) {
  const counts = outcomeCounts(d)
  const sorted = OUTCOME_ORDER.flatMap((o) => d.personas.filter((p) => p.end.outcome === o))
  return (
    <div className="min-w-0">
      <div className="flex h-24 gap-2 overflow-hidden rounded-8" role="list" aria-label="Outcome of each of the 10 people">
        {sorted.map((p) => (
          <button
            key={p.id}
            role="listitem"
            type="button"
            onClick={() => onPick(p.id)}
            title={`${p.name}: ${OUTCOMES[p.end.outcome].label}`}
            aria-label={`${p.name}: ${OUTCOMES[p.end.outcome].label}`}
            className={`flex-1 text-[10px] font-semibold text-white/90 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-adm-s1 ${OUTCOME_BG[p.end.outcome]}`}
          >
            {p.name[0]}
          </button>
        ))}
      </div>
      <ul className="mt-8 flex flex-wrap gap-x-16 gap-y-4 text-12 text-adm-ink">
        {OUTCOME_ORDER.map((o) => {
          const Icon = OUTCOME_ICON[o]
          return (
            <li key={o} className="inline-flex items-center gap-4">
              <Icon size={14} className={OUTCOME_TEXT[o]} aria-hidden="true" />
              <b className="tabular-nums">{counts[o]}</b> {OUTCOMES[o].label}
              <InfoTip label={OUTCOMES[o].label}>{OUTCOMES[o].def}</InfoTip>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Learnt({ d, onCite }: { d: SimData; onCite: (persona: string, ch: number) => void }) {
  const F = useMemo(() => findings(d), [d])
  return (
    <div>
      <ul className="grid gap-8 sm:grid-cols-3">
        {F.map((f) => (
          <li key={f.value} className="rounded-8 border border-adm-line bg-adm-surface px-12 py-10">
            <p className="text-[22px] font-semibold leading-none tracking-[-0.02em] text-adm-ink tabular-nums">{f.value}</p>
            <p className="mt-4 text-12 leading-[1.4] text-adm-ink-2">{f.line}</p>
            <p className="mt-6 flex flex-wrap gap-4">
              {f.cites.map((c) => (
                <button
                  key={c.persona + c.ch}
                  type="button"
                  onClick={() => onCite(c.persona, c.ch)}
                  className="rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-info-ink hover:bg-adm-s1/15 focus-visible:outline-2 focus-visible:outline-adm-s1"
                >
                  {c.name} · ch {c.ch}
                </button>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex items-start gap-6 text-12 text-adm-ink">
        <SkipForward size={14} className="mt-2 shrink-0 text-adm-brand-ink" aria-hidden="true" />
        {NEXT_ITERATION}
      </p>
    </div>
  )
}

/* ----------------------------------------------------------- persona list */

function PersonaList({ d, selected, onSelect }: { d: SimData; selected: string; onSelect: (id: string) => void }) {
  const [out, setOut] = useState<Outcome | 'all'>('all')
  const [goal, setGoal] = useState<Goal | 'all'>('all')
  const list = d.personas.filter((p) => (out === 'all' || p.end.outcome === out) && (goal === 'all' || p.flip === goal))
  const chip = (on: boolean) =>
    `inline-flex h-24 items-center gap-4 rounded-full border px-8 text-11 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover'}`
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap gap-4" role="group" aria-label="Filter by outcome">
        <button type="button" aria-pressed={out === 'all'} className={chip(out === 'all')} onClick={() => setOut('all')}>All</button>
        {OUTCOME_ORDER.map((o) => {
          const Icon = OUTCOME_ICON[o]
          return (
            <button key={o} type="button" aria-pressed={out === o} title={OUTCOMES[o].label} className={chip(out === o)} onClick={() => setOut(out === o ? 'all' : o)}>
              <Icon size={12} aria-hidden="true" />
              {OUTCOME_SHORT[o]}
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4" role="group" aria-label="Filter by goal">
        {(Object.keys(GOALS) as Goal[]).map((g) => {
          const Icon = GOAL_ICON[g]
          return (
            <button key={g} type="button" aria-pressed={goal === g} className={chip(goal === g)} onClick={() => setGoal(goal === g ? 'all' : g)}>
              <Icon size={12} aria-hidden="true" />
              {GOALS[g]}
            </button>
          )
        })}
      </div>
      <ul className="mt-8 divide-y divide-adm-line overflow-hidden rounded-8 border border-adm-line bg-adm-surface" aria-label="Personas">
        {list.map((p) => {
          const G = GOAL_ICON[p.flip]
          const O = OUTCOME_ICON[p.end.outcome]
          const on = p.id === selected
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-current={on ? 'true' : undefined}
                onClick={() => onSelect(p.id)}
                className={`grid w-full grid-cols-[16px_1fr_auto] items-center gap-x-8 px-10 py-6 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-s1 ${on ? 'bg-adm-brand-soft' : 'hover:bg-adm-hover'}`}
              >
                <G size={14} className="text-adm-ink-2" aria-label={GOALS[p.flip]} />
                <span className="min-w-0">
                  <span className="flex items-baseline gap-6">
                    <span className="text-13 font-semibold text-adm-ink">{p.name}</span>
                    <span className="truncate text-11 text-adm-muted">{reasonFor(p)}</span>
                  </span>
                  <span className="mt-2 flex items-center gap-6">
                    <span className="h-4 flex-1 overflow-hidden rounded-full bg-adm-line">
                      <span className={`block h-full ${OUTCOME_BG[p.end.outcome]}`} style={{ width: `${(100 * p.end.ch) / FLIP_CHAPTER}%` }} />
                    </span>
                    <span className="text-[10px] tabular-nums text-adm-muted">{p.end.ch}/40</span>
                  </span>
                </span>
                <O size={15} className={OUTCOME_TEXT[p.end.outcome]} aria-label={OUTCOMES[p.end.outcome].label} />
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li className="px-10 py-8 text-12 text-adm-muted">No one matches both filters.</li>}
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------- persona detail */

function PersonaHeader({ p }: { p: Persona }) {
  const G = GOAL_ICON[p.flip]
  const O = OUTCOME_ICON[p.end.outcome]
  return (
    <div className="flex flex-wrap items-start gap-x-14 gap-y-6">
      <div className="min-w-0 flex-1">
        <h2 className="flex flex-wrap items-center gap-x-8 text-[17px] font-semibold text-adm-ink">
          {p.name}
          <span className="text-12 font-normal text-adm-ink-2">{p.age} · {p.job}</span>
        </h2>
        <p className="mt-2 flex items-start gap-6 text-12 text-adm-ink-2">
          <G size={14} className="mt-1 shrink-0" aria-hidden="true" />
          <span><b className="font-semibold text-adm-ink">{p.plan.title}</b> · {p.start}</span>
        </p>
        <p className="mt-4 flex flex-wrap gap-4">
          {p.traits.map((t) => (
            <span key={t} className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2">{t}</span>
          ))}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2 text-12">
        <span className={`inline-flex items-center gap-4 font-semibold ${OUTCOME_TEXT[p.end.outcome]}`}>
          <O size={14} aria-hidden="true" /> {OUTCOMES[p.end.outcome].label}
          <InfoTip label="this outcome">{p.end.rule}</InfoTip>
        </span>
        <span className="text-adm-ink-2">{reasonFor(p)} · ch {p.end.ch}/40</span>
        <span className="text-adm-ink-2"><b className="text-adm-ink tabular-nums">{akpsReceived(p)}</b> AKPs received</span>
      </div>
    </div>
  )
}

function Timeline({ p, current, onPick }: { p: Persona; current: number; onPick: (n: number) => void }) {
  const t = useMemo(() => timeline(p), [p])
  return (
    <div>
      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(40, minmax(0, 1fr))' }}>
        {STAGES.map((s) => (
          <span
            key={s.id}
            className="truncate rounded-2 bg-adm-hover px-2 text-center text-[10px] font-medium text-adm-ink-2"
            style={{ gridColumn: `${s.from} / ${s.to + 1}` }}
          >
            {s.label} {s.from}–{s.to}
          </span>
        ))}
        {t.map((st, i) => {
          const n = i + 1
          const reachable = st !== 'future'
          return (
            <button
              key={n}
              type="button"
              disabled={!reachable}
              onClick={() => onPick(n)}
              aria-label={`Chapter ${n}: ${STEP_LABEL[st]}`}
              aria-current={n === current ? 'step' : undefined}
              title={`Ch ${n} · ${STEP_LABEL[st]}`}
              className={`h-18 rounded-2 focus-visible:outline-2 focus-visible:outline-adm-s1 ${STEP_BG[st]} ${n === current ? 'ring-2 ring-adm-ink ring-offset-1' : ''} ${reachable ? 'hover:opacity-75' : 'cursor-default opacity-60'}`}
            />
          )
        })}
      </div>
      <ul className="mt-6 flex flex-wrap gap-x-12 gap-y-2 text-11 text-adm-ink-2">
        {(['played', 'low', 'missed', 'flip', 'future'] as StepState[]).map((s) => (
          <li key={s} className="inline-flex items-center gap-4">
            <span className={`size-8 rounded-2 ${STEP_BG[s]}`} aria-hidden="true" />
            {STEP_LABEL[s]}
          </li>
        ))}
      </ul>
    </div>
  )
}

function AkpSummary({ c }: { c: Chapter }) {
  const [open, setOpen] = useState(false)
  const counts = akpCounts(c.akps)
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex flex-wrap items-center gap-8 rounded-8 px-4 py-2 text-12 text-adm-ink hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1"
      >
        <span className="font-semibold">AKPs</span>
        {(Object.keys(counts) as Dim[]).map((dim) => {
          const I = DIM_ICON[dim]
          return (
            <span key={dim} className="inline-flex items-center gap-2" title={dim}>
              <I size={13} aria-label={dim} className="text-adm-ink-2" />
              <span className="tabular-nums">{counts[dim]}</span>
            </span>
          )
        })}
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="mt-4 flex flex-wrap gap-4">
          {c.akps.map((a) => {
            const I = DIM_ICON[a.dim]
            return (
              <span key={a.id + a.src} className="inline-flex items-center gap-4 rounded-full border border-adm-line px-8 py-2 text-11 text-adm-ink" title={`source: ${a.src ?? ''}`}>
                <I size={11} aria-hidden="true" />
                <code className="text-[10px] text-adm-ink-2">{a.id}</code> {a.name}
              </span>
            )
          })}
          {c.akps.length <= 4 && (
            <span className="text-11 italic text-adm-muted">Per-chapter AKP graph: not in AI brain data yet (only sleep chapter 1 has one); the StateFlip’s kit is used.</span>
          )}
        </div>
      )}
    </div>
  )
}

function ChapterLine({ p, c }: { p: Persona; c: Chapter }) {
  const lead = c.steered.lead ?? c.brain.lead
  return (
    <div className="flex flex-wrap items-center gap-x-12 gap-y-4 text-12 text-adm-ink-2">
      <span className="text-13 font-semibold text-adm-ink">Ch {c.n}</span>
      <span><b className="font-semibold text-adm-ink">{lead}</b>{c.steered.lead && <span title={`Steered from ${c.brain.lead}`}> (steered)</span>}</span>
      <span>{c.play.minutes} min · {c.brain.kind} · day {c.brain.day} · {c.brain.layer}</span>
      <span title="The business owner's chapter this brain chapter maps to">
        BO ch {c.bo.bo}{c.bo.repeat ? ' (repeat)' : ''} · {c.boTitle}
      </span>
      <AkpSummary c={c} />
      <span className="sr-only">{p.name}</span>
    </div>
  )
}

/* -------------------------------------------------------------- the phone */

/* The phone copies the app's own chat (ChatMessageItem, ChatHeader): Aurelia's text flush left in
   body-small, the person's reply as the gold-gradient bubble with the pointed bottom-right corner.
   A tiny label above each Aurelia message names the action, so the type is readable at a glance. */

const USER_BUBBLE = { background: 'linear-gradient(135deg, #FFE270, #FF993B)' }
const SIM_CSS = `@keyframes sim-drop{from{transform:translateY(-120%);opacity:0}}@keyframes sim-in{from{opacity:0;transform:translateY(6px)}}
.sim-in{animation:sim-in 260ms cubic-bezier(.22,1,.36,1)}.sim-drop{animation:sim-drop 380ms cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion: reduce){.sim-in,.sim-drop{animation:none}}`

const ACTION: Record<string, { label: string; icon: LucideIcon }> = {
  typed: { label: 'Asks · typed', icon: PenLine },
  chips: { label: 'Asks', icon: MessageCircleQuestionMark },
  confirm: { label: 'Confirms', icon: CircleCheck },
  rating: { label: 'Check-in', icon: Gauge },
  say: { label: 'Says', icon: MessageCircle },
  next: { label: 'Up next', icon: SkipForward },
  change: { label: 'Offers a tweak', icon: SlidersHorizontal },
  data: { label: 'Insight', icon: ChartColumn },
  insight: { label: 'Insight', icon: Lightbulb },
  flip: { label: 'StateFlip', icon: Sparkles },
}

function ActionTag({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="mb-2 inline-flex items-center gap-4 text-[12px] font-semibold leading-[16px] tracking-[0.02em] text-[#B86E00]">
      <Icon size={12} aria-hidden="true" /> {label}
    </span>
  )
}

/** What the person did with an Aurelia message, once their reply is on screen. */
type ReplyState = { shown: boolean; text: string | null }

function Bubble({ s, name, reply, active, live, speed }: { s: Step; name: string; reply: ReplyState; active: boolean; live: boolean; speed: number }) {
  switch (s.k) {
    case 'ai':
      return <AiMessage e={s.e} n={s.n} active={active} reply={reply} />
    case 'user':
      return s.kind === 'typed' && live ? <TypedReply text={s.text} speed={speed} /> : <UserBubble text={s.text} typed={s.kind === 'typed'} />
    case 'silent':
      return (
        <p className="sim-in flex items-center justify-center gap-6 py-2 text-[13px] text-text-secondary">
          <MessageCircleOff size={13} aria-hidden="true" /> {name} didn’t answer
        </p>
      )
    case 'reminder':
      return <Notification text={s.text} />
    case 'player':
      return <PlayerCard s={s} live={live} speed={speed} />
    case 'steer':
      return s.change === 'referral' ? (
        <div className="sim-in rounded-16 border border-[#F3D9B1] bg-[#FFF7EA] px-14 py-12 text-text-primary">
          <ActionTag icon={LifeBuoy} label="Safety" />
          <p className="text-[14px] leading-[20px]">{s.text}</p>
          <span className="mt-10 inline-flex h-36 items-center gap-6 rounded-full bg-text-primary px-16 text-[13px] font-semibold text-surface-default">
            <LifeBuoy size={14} aria-hidden="true" /> Get help
          </span>
        </div>
      ) : (
        <div className="sim-in">
          <ActionTag icon={Route} label="Adjusts the plan" />
          <p className="rounded-12 bg-background-elevated px-12 py-8 text-[13px] leading-[18px] text-text-primary">{s.text}</p>
        </div>
      )
    case 'end':
      return <EndCard outcome={s.outcome} text={s.text} />
  }
}

function UserBubble({ text, typed }: { text: string; typed?: boolean }) {
  return (
    <div className="sim-in flex flex-col items-end">
      <p className="text-style-body-small max-w-[85%] rounded-tl-16 rounded-tr-16 rounded-bl-16 px-16 py-10 text-text-strong" style={USER_BUBBLE}>{text}</p>
      {typed && <span className="mt-2 inline-flex items-center gap-4 text-[12px] text-text-secondary"><Keyboard size={12} aria-hidden="true" /> typed</span>}
    </div>
  )
}

/** A typed reply: the words appear in the composer, then it is sent as a bubble. */
function TypedReply({ text, speed }: { text: string; speed: number }) {
  const [sent, setSent] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setSent(true), 900 / speed)
    return () => window.clearTimeout(id)
  }, [speed])
  if (sent) return <UserBubble text={text} typed />
  return (
    <div className="sim-in flex items-center gap-8 rounded-full border border-border-subtle bg-surface-default py-6 pl-14 pr-6">
      <span className="min-w-0 flex-1 truncate text-[14px] text-text-primary">{text}<span className="ml-1 inline-block h-14 w-1 animate-pulse bg-text-primary align-middle" /></span>
      <span className="flex size-30 items-center justify-center rounded-full bg-text-primary text-surface-default"><SendHorizontal size={14} aria-hidden="true" /></span>
    </div>
  )
}

function Notification({ text, floating }: { text: string; floating?: boolean }) {
  const day = /\(day (\d+)\)/.exec(text)?.[1]
  const body = text.replace(/\s*\(day \d+\)/, '')
  return (
    <div className={`${floating ? 'sim-drop shadow-lg' : 'sim-in'} flex items-start gap-10 rounded-16 border border-border-subtle bg-surface-default/95 px-12 py-10 backdrop-blur`}>
      <img src={aureliaMark} alt="" className="mt-2 size-24 rounded-8" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between text-[12px] text-text-secondary">
          <b className="font-semibold text-text-primary">Aurelia · Reminder</b>
          {day && <span>Day {day}</span>}
        </span>
        <span className="block text-[13px] leading-[18px] text-text-primary">{body}</span>
      </span>
    </div>
  )
}

function PlayerCard({ s, live, speed }: { s: Extract<Step, { k: 'player' }>; live: boolean; speed: number }) {
  const [fill, setFill] = useState(!live)
  useEffect(() => {
    if (!live) return
    const id = window.requestAnimationFrame(() => setFill(true))
    return () => window.cancelAnimationFrame(id)
  }, [live])
  const note = s.ok
    ? `Played on day ${s.day}${s.tries > 1 ? ` · after ${s.tries - 1} reminder${s.tries > 2 ? 's' : ''}` : ''}`
    : `Not played · ${s.tries} day${s.tries > 1 ? 's' : ''} waiting`
  return (
    <div className="sim-in">
      <ActionTag icon={Play} label="Plays chapter" />
      <div className={`rounded-16 p-12 ${s.ok ? 'bg-text-primary text-surface-default' : 'border border-dashed border-border-subtle text-text-secondary'}`}>
        <div className="flex items-center gap-10">
          <span className={`flex size-36 shrink-0 items-center justify-center rounded-full ${s.ok ? 'bg-[#FFE270] text-text-strong' : 'bg-background-elevated'}`}>
            {s.ok ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">{s.lead}</span>
            <span className="block text-[13px] opacity-80">{s.minutes} min · {note}</span>
          </span>
        </div>
        {s.ok && (
          <span className="mt-10 block h-4 overflow-hidden rounded-full bg-white/20">
            <span
              className="block h-full rounded-full bg-[#FFE270] transition-[width] ease-linear"
              style={{ width: fill ? '100%' : '0%', transitionDuration: live ? `${1100 / speed}ms` : '0ms' }}
            />
          </span>
        )}
      </div>
    </div>
  )
}

function EndCard({ outcome, text }: { outcome: Outcome; text: string }) {
  const Icon = OUTCOME_ICON[outcome]
  const tone = outcome === 'flip' ? 'bg-[#FFF6D6] border-[#F5DC8A]' : outcome === 'care' ? 'bg-[#FFF7EA] border-[#F3D9B1]' : 'bg-background-elevated border-border-subtle'
  return (
    <div className={`sim-in rounded-16 border px-14 py-14 text-center ${tone}`}>
      <Icon size={22} className="mx-auto text-text-primary" aria-hidden="true" />
      <p className="mt-6 text-[15px] font-semibold text-text-primary">{outcome === 'flip' ? 'Journey complete' : outcome === 'care' ? 'Plan paused for safety' : 'Journey ended'}</p>
      <p className="mt-2 text-[13px] leading-[18px] text-text-secondary">{text}</p>
    </div>
  )
}

function AiMessage({ e, n, active, reply }: { e: LogEntry; n: number; active: boolean; reply: ReplyState }) {
  const tag = ACTION[e.ui] ?? ACTION.say
  const chosen = reply.shown ? reply.text : null
  return (
    <div className={`sim-in -mx-6 rounded-12 px-6 py-4 pr-24 transition-colors ${active ? 'bg-[#FFF8E6]' : ''}`} data-step={n}>
      <ActionTag icon={tag.icon} label={tag.label} />
      <p className="text-style-body-small text-text-primary">
        <span className="mr-4 inline-flex size-16 items-center justify-center rounded-full bg-background-elevated align-[1px] text-[10px] font-bold text-text-secondary" title="Matches Behind the scenes">{n}</span>
        {e.text}
      </p>
      {e.ui === 'confirm' && (
        <div className="mt-8 flex gap-8">
          {(e.opts ?? ['Ready', 'Not now']).map((o, i) => {
            const on = chosen === o
            return (
              <span key={o} aria-pressed={on} className={`inline-flex h-36 flex-1 items-center justify-center rounded-full text-[14px] font-semibold transition-all ${on ? 'scale-[0.97] bg-text-primary text-surface-default shadow-inner' : i === 0 ? 'border border-text-primary text-text-primary' : 'border border-border-subtle text-text-secondary'}`}>
                {o}
              </span>
            )
          })}
        </div>
      )}
      {e.ui !== 'confirm' && (e.opts || e.offer) && (
        <div className="mt-8 flex flex-wrap gap-6">
          {(e.opts ?? [...(e.offer ?? []).map((o) => o.label), 'Keep as is']).map((o) => <Chipish key={o} label={o} on={chosen === o} />)}
        </div>
      )}
      {e.ui === 'chips' && !e.opts && chosen && <div className="mt-8"><Chipish label={chosen} on /></div>}
      {e.ui === 'typed' && !reply.shown && (
        <div className="mt-8 flex items-center gap-8 rounded-full border border-border-subtle px-14 py-8 text-[13px] text-text-secondary">
          <PenLine size={13} aria-hidden="true" /> Type your answer…
        </div>
      )}
      {e.ui === 'rating' && e.checkin && <RatingScale before={e.checkin.before} after={reply.shown && reply.text ? e.checkin.after : null} />}
      {e.card && (
        <div className="mt-8 rounded-16 border border-border-subtle bg-surface-default px-14 py-12 shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
          <span className="mb-6 flex items-center gap-6 text-[14px] font-semibold text-text-primary">
            {e.card.kind === 'data' ? <ChartColumn size={15} aria-hidden="true" /> : <Lightbulb size={15} aria-hidden="true" />}
            {e.card.kind === 'data' ? 'Your check-ins' : 'What helped'}
          </span>
          {e.card.rows?.map((r) => (
            <span key={r.id} className="flex justify-between border-t border-border-subtle py-4 text-[13px] text-text-primary">
              <span className="truncate">{r.name}</span><b className="tabular-nums">+{r.avg} · {r.n}×</b>
            </span>
          ))}
          {e.card.lines.map((l) => <span key={l} className="block text-[13px] leading-[18px] text-text-secondary">{l}</span>)}
        </div>
      )}
      {e.ui === 'flip' && (
        <p className="mt-8 inline-flex items-center gap-4 rounded-full bg-[#FFE270] px-12 py-6 text-[13px] font-semibold text-text-strong"><CircleCheck size={13} aria-hidden="true" /> StateFlip reached</p>
      )}
    </div>
  )
}

function RatingScale({ before, after }: { before: number; after: number | null }) {
  return (
    <div className="mt-8">
      <div className="grid grid-cols-11 gap-2" aria-label={after == null ? 'Mood scale 0–10, not answered' : `Mood ${before} before, ${after} after`}>
        {Array.from({ length: 11 }, (_, v) => (
          <span
            key={v}
            className={`flex h-26 items-center justify-center rounded-4 text-[12px] tabular-nums transition-colors ${after === v ? 'bg-text-primary font-bold text-surface-default' : after != null && before === v ? 'border border-text-primary text-text-primary' : 'bg-background-elevated text-text-secondary'}`}
          >
            {v}
          </span>
        ))}
      </div>
      {after != null && <p className="mt-4 text-[12px] text-text-secondary">Before <b className="text-text-primary">{before}</b> → after <b className="text-text-primary">{after}</b></p>}
    </div>
  )
}

function Chipish({ label, on }: { label: string; on: boolean }) {
  return (
    <span className={`rounded-full border px-12 py-6 text-[13px] transition-colors ${on ? 'border-text-primary bg-text-primary font-semibold text-surface-default' : 'border-border-subtle bg-surface-default text-text-secondary'}`}>
      {label}
    </span>
  )
}

function Typing() {
  return (
    <span className="inline-flex w-fit gap-4 rounded-full bg-background-elevated px-12 py-10" aria-label="Aurelia is typing">
      {[0, 1, 2].map((i) => <span key={i} className="size-5 animate-pulse rounded-full bg-text-secondary" style={{ animationDelay: `${i * 150}ms` }} />)}
    </span>
  )
}

/** Steps for one chapter as the phone shows them: the thread, plus a closing card on a StateFlip. */
function stepsOf(p: Persona, c: Chapter): Step[] {
  const s = thread(p, c)
  if (c.n === p.end.ch && p.end.outcome === 'flip') s.push({ k: 'end', outcome: 'flip', text: `${p.name} played all ${FLIP_CHAPTER} chapters and reached the StateFlip.` })
  return s
}

function replyFor(steps: Step[], i: number, shown: number): ReplyState {
  const nx = steps[i + 1]
  if (!nx || (nx.k !== 'user' && nx.k !== 'silent')) return { shown: false, text: null }
  return { shown: shown > i + 1, text: nx.k === 'user' ? nx.text : null }
}

function PhoneHeader({ c }: { c: Chapter }) {
  return (
    <div className="flex items-center gap-10 border-b border-border-subtle bg-surface-default px-14 py-10">
      <img src={aureliaMark} alt="" className="size-32 rounded-full" />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-[18px] text-text-primary">Aurelia</span>
        <span className="block truncate text-[13px] leading-[16px] text-text-secondary">Chapter {c.n} · {c.steered.lead ?? c.brain.lead}</span>
      </span>
      <span className="shrink-0 rounded-full bg-background-elevated px-8 py-2 text-[12px] text-text-secondary">Day {c.brain.day}</span>
    </div>
  )
}

function Phone({ header, children, overlay, tall, scrollRef }: { header: ReactNode; children: ReactNode; overlay?: ReactNode; tall?: boolean; scrollRef?: Ref<HTMLDivElement> }) {
  return (
    <div className="mx-auto w-full max-w-[380px] rounded-[36px] border-[7px] border-adm-ink bg-adm-ink shadow-xl">
      <div className="relative overflow-hidden rounded-[29px] bg-surface-default" style={{ fontFamily: 'Mulish, sans-serif' }}>
        <div className="flex h-24 items-center justify-center bg-surface-default"><span className="h-5 w-64 rounded-full bg-adm-ink/80" /></div>
        {header}
        <div ref={scrollRef} aria-live="polite" className={`flex flex-col gap-10 overflow-y-auto px-16 pb-16 pt-12 ${tall ? 'h-[min(78vh,760px)]' : 'h-[min(64vh,540px)]'}`}>
          {children}
        </div>
        {overlay}
      </div>
    </div>
  )
}

/* ------------------------------------------------------- the replay player */

function Controls({ s, act, c, max, total, persona }: { s: AutoState; act: (a: AutoAction) => void; c: Chapter; max: number; total: number; persona: string }) {
  return (
    <div className="sticky top-[var(--staging-bar,0px)] z-10 -mx-14 flex flex-wrap items-center gap-6 border-y border-adm-line bg-adm-surface/95 px-14 py-6 backdrop-blur lg:static lg:mx-0 lg:rounded-8 lg:border lg:px-8">
      {s.playing ? <IconBtn label="Pause" icon={Pause} onClick={() => act({ t: 'pause' })} /> : <IconBtn label="Play" icon={Play} onClick={() => act({ t: 'play' })} />}
      <IconBtn label="Replay this chapter" icon={RotateCcw} onClick={() => act({ t: 'replay' })} />
      <IconBtn label="Previous chapter" icon={ChevronLeft} onClick={() => act({ t: 'go', idx: s.idx - 1 })} disabled={s.idx <= 0} />
      <span className="min-w-56 text-center text-12 tabular-nums text-adm-ink">Ch {c.n} of {max}</span>
      <IconBtn label="Next chapter" icon={ChevronRight} onClick={() => act({ t: 'go', idx: s.idx + 1 })} disabled={s.idx >= max - 1} />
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
        {s.done ? `End of ${persona}’s journey` : s.countdown ? `Next chapter in ${s.countdown}…` : `${Math.min(s.shown, total)}/${total}`}
      </span>
    </div>
  )
}

function ChapterSim({ p, c, s, act, steps, next, max }: { p: Persona; c: Chapter; s: AutoState; act: (a: AutoAction) => void; steps: Step[]; next?: Chapter; max: number }) {
  const visible = steps.slice(0, s.shown)
  const lastAi = [...visible].reverse().find((x) => x.k === 'ai')
  const activeN = lastAi && lastAi.k === 'ai' ? lastAi.n : 0
  const aiSteps = steps.filter((x): x is Extract<Step, { k: 'ai' }> => x.k === 'ai')
  const scroller = useRef<HTMLDivElement>(null)
  const latest = visible[visible.length - 1]
  const typing = s.playing && !s.countdown && steps[s.shown]?.k === 'ai'
  useEffect(() => {
    const el = scroller.current
    if (el && s.playing) el.scrollTop = el.scrollHeight
  }, [s.shown, s.playing, typing])
  const jumpTo = (n: number) => {
    const i = steps.findIndex((x) => x.k === 'ai' && x.n === n)
    if (i >= 0) act({ t: 'jump', shown: i + 1 })
  }
  const overlay = (
    <>
      {s.playing && latest?.k === 'reminder' && (
        <div className="absolute inset-x-8 top-28 z-10"><Notification text={latest.text} floating /></div>
      )}
      {s.countdown > 0 && next && (
        <div className="absolute inset-x-12 bottom-12 z-10 flex items-center gap-10 rounded-16 bg-adm-ink/92 px-14 py-10 text-white shadow-lg sim-in">
          <span className="flex size-32 shrink-0 items-center justify-center rounded-full border-2 border-[#FFE270] text-[15px] font-bold tabular-nums">{s.countdown}</span>
          <span className="min-w-0 flex-1 text-[13px] leading-[17px]">
            <span className="block text-white/70">Next · Chapter {next.n} of {max}</span>
            <b className="block truncate">{next.steered.lead ?? next.brain.lead}</b>
          </span>
          <button type="button" onClick={() => act({ t: 'go', idx: s.idx + 1 })} className="rounded-full bg-white/15 px-10 py-4 text-[12px] font-semibold hover:bg-white/25">Go now</button>
        </div>
      )}
    </>
  )
  return (
    <div className="grid gap-12 lg:grid-cols-[380px_minmax(0,1fr)]">
      <Phone header={<PhoneHeader c={c} />} overlay={overlay} scrollRef={scroller}>
        {visible.map((x, i) => (
          <Bubble
            key={`${c.n}-${i}`}
            s={x}
            name={p.name}
            reply={replyFor(steps, i, s.shown)}
            active={s.playing && x.k === 'ai' && x.n === activeN}
            live={s.playing && i === visible.length - 1}
            speed={s.speed}
          />
        ))}
        {typing && <Typing />}
      </Phone>
      <BehindScenes items={aiSteps} upTo={s.shown >= steps.length ? Infinity : activeN} active={activeN} chapter={c} onJump={jumpTo} />
    </div>
  )
}

/* ------------------------------------------------------ behind the scenes */

function BehindScenes({ items, upTo, active, chapter, onJump }: { items: { n: number; e: LogEntry }[]; upTo: number; active: number; chapter: Chapter; onJump: (n: number) => void }) {
  const akpName = useMemo(() => new Map(chapter.akps.map((a) => [a.id, a.name])), [chapter])
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const ol = list.current
    const li = ol?.querySelector<HTMLElement>(`[data-bts="${active}"]`)
    if (!ol || !li || ol.scrollHeight <= ol.clientHeight) return
    const top = li.offsetTop - ol.offsetTop
    if (top < ol.scrollTop || top + li.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTo?.({ top: Math.max(0, top - 24), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [active])
  const cur = items.find((x) => x.n === active)
  return (
    <section aria-label="Behind the scenes" className="min-w-0">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">Behind the scenes</h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-4 text-12 font-medium text-adm-info-ink lg:hidden">
          {open ? 'Show current only' : `All ${items.length + 1} steps`}
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      <ol ref={list} className="relative divide-y divide-adm-line rounded-8 border border-adm-line bg-adm-surface lg:max-h-[620px] lg:overflow-y-auto">
        {items.map(({ n, e }) => (
          <BtsItem key={n} n={n} e={e} dim={n > upTo} active={n === active} akpName={akpName} chapter={chapter} onJump={onJump} hideMobile={!open && n !== (cur?.n ?? items[0]?.n)} />
        ))}
        <li className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
          <Play size={13} className="mt-2 shrink-0" aria-hidden="true" />
          <span><b className="text-adm-ink">Player</b> · play chance {chapter.play.p}, {chapter.play.attempts.map((a) => `day ${a.day}: roll ${a.roll} ${a.ok ? '✓' : '✗'}`).join(', ')}</span>
        </li>
        {chapter.steer && (
          <li className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
            <Gauge size={13} className="mt-2 shrink-0" aria-hidden="true" />
            <span><b className="text-adm-ink">Brain steer()</b> · {chapter.steer.change}{chapter.steer.why ? ` · ${chapter.steer.why}` : ''}</span>
          </li>
        )}
      </ol>
    </section>
  )
}

function BtsItem({ n, e, dim, active, akpName, chapter, onJump, hideMobile }: { n: number; e: LogEntry; dim: boolean; active: boolean; akpName: Map<string, string>; chapter: Chapter; onJump: (n: number) => void; hideMobile: boolean }) {
  const [open, setOpen] = useState(false)
  const Icon = AGENT_ICON[e.agent] ?? MessageCircle
  const bo = useContext(BoContext).get(e.id)
  return (
    <li data-bts={n} className={`px-10 py-6 transition-[opacity,background-color] ${hideMobile ? 'hidden lg:block' : ''} ${dim ? 'opacity-35' : ''} ${active ? 'bg-[#FFF8E6]' : ''}`}>
      <div className="flex items-start gap-8">
        <button type="button" onClick={() => onJump(n)} aria-label={`Replay to message ${n}`} title="Jump the replay to this message" className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[10px] font-bold text-adm-ink-2 hover:bg-adm-ink hover:text-adm-surface focus-visible:outline-2 focus-visible:outline-adm-s1">{n}</button>
        <button type="button" onClick={() => onJump(n)} className="min-w-0 flex-1 text-left text-12 leading-[1.45] focus-visible:outline-2 focus-visible:outline-adm-s1">
          <span className="inline-flex items-center gap-4 font-semibold text-adm-ink"><Icon size={13} aria-hidden="true" />{e.agent}</span>
          <code className="ml-6 rounded-4 bg-adm-hover px-4 text-[10px] text-adm-ink-2">BO {e.id}</code>
          {e.akps.length > 0 && <span className="ml-6 text-[10px] text-adm-muted">{e.akps.length} AKP</span>}
          <span className="block text-adm-ink-2">{bo?.rationale ?? ''}</span>
        </button>
        <button type="button" aria-expanded={open} aria-label={`Details for message ${n}`} onClick={() => setOpen((o) => !o)} className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-4 text-adm-muted hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <dl className="ml-28 mt-4 grid grid-cols-[84px_minmax(0,1fr)] gap-x-8 gap-y-2 text-11 leading-[1.45] text-adm-ink-2">
          <dt className="text-adm-muted">Action</dt><dd className="text-adm-ink">{bo?.action ?? '—'}</dd>
          <dt className="text-adm-muted">UI element</dt><dd>{e.ui}{bo?.uiux ? ` · ${bo.uiux}` : ''}</dd>
          <dt className="text-adm-muted">AKPs used</dt>
          <dd>{e.akps.length ? e.akps.map((id) => `${id} ${akpName.get(id) ?? ''}`.trim()).join(' · ') : 'none'}</dd>
          {e.swap && (<><dt className="text-adm-muted">Swap</dt><dd>{e.swap.dim}: {e.swap.id} {e.swap.name}</dd></>)}
          <dt className="text-adm-muted">System</dt><dd><code className="text-[10px]">{e.sys}</code></dd>
          {e.reply && e.reply.kind !== 'n/a' && (<><dt className="text-adm-muted">Rule</dt><dd>{e.reply.rule}</dd><dt className="text-adm-muted">Roll</dt><dd className="tabular-nums">{e.reply.roll} vs {e.reply.thr}</dd></>)}
          <dt className="sr-only">Chapter</dt><dd className="sr-only">{chapter.n}</dd>
        </dl>
      )}
    </li>
  )
}

/* The business owner's action rows by id, for the Behind-the-scenes details. */
const BoContext = createContext<Map<string, SimData['coverage'][number]>>(new Map())

/* ---------------------------------------------------------- all chapters */

/** Every chapter's thread, fully expanded in one phone, like scrolling the real chat history. */
function AllChapters({ p, onOpen }: { p: Persona; onOpen: (n: number) => void }) {
  const states = useMemo(() => timeline(p), [p])
  return (
    <Phone
      tall
      header={
        <div className="flex items-center gap-10 border-b border-border-subtle bg-surface-default px-14 py-10">
          <img src={aureliaMark} alt="" className="size-32 rounded-full" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold leading-[18px] text-text-primary">Aurelia</span>
            <span className="block truncate text-[13px] leading-[16px] text-text-secondary">{p.name} · all {p.chapters.length} chapters</span>
          </span>
        </div>
      }
    >
      {p.chapters.map((c) => {
        const steps = stepsOf(p, c)
        return (
          <section key={c.n} id={`sim-ch-${c.n}`} aria-label={`Chapter ${c.n}`} className="flex flex-col gap-10">
            <button type="button" onClick={() => onOpen(c.n)} title="Open this chapter in the per-chapter replay" className="sticky top-0 z-[1] -mx-16 flex items-center gap-8 bg-surface-default/95 px-16 py-6 text-[13px] text-text-secondary backdrop-blur hover:text-text-primary">
              <span className="h-px flex-1 bg-border-subtle" />
              <span className={`size-8 shrink-0 rounded-2 ${STEP_BG[states[c.n - 1]]}`} aria-label={STEP_LABEL[states[c.n - 1]]} />
              <b className="font-semibold text-text-primary">Chapter {c.n}</b> · Day {c.brain.day}
              <span className="h-px flex-1 bg-border-subtle" />
            </button>
            {steps.map((x, i) => <Bubble key={i} s={x} name={p.name} reply={replyFor(steps, i, steps.length)} active={false} live={false} speed={1} />)}
          </section>
        )
      })}
    </Phone>
  )
}

/* ------------------------------------------------------- how it was built */

function HowBuilt({ d, p }: { d: SimData; p: Persona }) {
  const plan = d.plans[p.flip]
  const covered = d.coverage.filter((c) => Object.values(c.planned).every((x) => x.length)).length
  const reached = d.coverage.filter((c) => c.reached.length).length
  return (
    <details className="rounded-8 border border-adm-line bg-adm-surface px-12 py-8">
      <summary className="cursor-pointer text-13 font-semibold text-adm-ink">How this was built</summary>
      <div className="mt-8 grid gap-12 text-12 leading-[1.5] text-adm-ink-2 lg:grid-cols-2">
        <div>
          <h4 className="font-semibold text-adm-ink">Real, simulated, assumed</h4>
          <ul className="mt-2 list-disc pl-16">
            <li><b>Real:</b> the AI brain’s chapter plans, lead practices, AKP kits, steer() and the 2-day tolerance; the business owner’s 100 actions.</li>
            <li><b>Simulated:</b> the 10 people, their replies, check-in scores and play days (seeded rolls, seed “iter1”).</li>
            <li><b>Assumed:</b> talk, tap and play chances per person, and the message wording per action.</li>
          </ul>
          <h4 className="mt-8 font-semibold text-adm-ink">20 → 40 chapters</h4>
          <p>Each of the business owner’s stages (Mood 1–7, Habit 8–14, Skill 15–20) goes on the brain’s stage of the same name; extra brain chapters repeat the one before (deloads first). His chapter 20 always lands on 40. Strip for {GOALS[p.flip].toLowerCase()}:</p>
          <div className="mt-4 grid gap-1" style={{ gridTemplateColumns: 'repeat(40, minmax(0, 1fr))' }} aria-label="Business-owner chapter for each brain chapter">
            {Array.from({ length: 40 }, (_, i) => {
              const m = plan.map[String(i + 1)]
              return (
                <span key={i} title={`Brain ${i + 1} → BO ${m?.bo}${m?.repeat ? ' (repeat)' : ''}`} className={`flex h-16 items-center justify-center text-[8px] tabular-nums ${m?.repeat ? 'bg-adm-hover text-adm-muted' : 'bg-adm-brand-soft text-adm-ink'}`}>
                  {m?.bo}
                </span>
              )
            })}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-adm-ink">Coverage of actions 001–100</h4>
          <p><b className="text-adm-ink">{covered}/100</b> land on a brain chapter for every StateFlip; <b className="text-adm-ink">{reached}/100</b> were reached by at least one person in this run.</p>
          <div className="mt-4 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1" aria-label="Actions reached">
            {d.coverage.map((c) => (
              <span key={c.id} title={`${c.id} · ${c.action} · reached by ${c.reached.length}`} className={`h-10 ${c.reached.length ? 'bg-adm-good' : 'bg-adm-line'}`} style={{ opacity: c.reached.length ? 0.35 + c.reached.length / 15 : 1 }} />
            ))}
          </div>
          <h4 className="mt-8 font-semibold text-adm-ink">AI brain sources</h4>
          <ul className="mt-2 space-y-2">
            {Object.entries(d.brainSources).map(([k, v]) => (
              <li key={k}><code className="text-[10px] text-adm-ink">{k}</code> · {v.split(':')[0]}</li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  )
}

/* ------------------------------------------------------------------ page */

/** One persona: header, timeline, and the replay (per chapter, autoplaying) or the whole history. */
function PersonaDetail({ p, startCh, view, setView }: { p: Persona; startCh: number; view: 'one' | 'all'; setView: (v: 'one' | 'all') => void }) {
  const chapters = useMemo(() => p.chapters.map((c) => stepsOf(p, c)), [p])
  const startIdx = Math.max(0, p.chapters.findIndex((c) => c.n === startCh))
  const { s, act } = useAutoplay(chapters, startIdx, view === 'one')
  const c = p.chapters[s.idx] ?? p.chapters[0]
  const max = p.chapters.length

  useEffect(() => {
    if (view !== 'one') return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.key === 'ArrowLeft') act({ t: 'go', idx: s.idx - 1 })
      if (e.key === 'ArrowRight') act({ t: 'go', idx: s.idx + 1 })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, s.idx, act])

  /** Picking a chapter by hand is an interaction: the replay pauses and shows that chapter whole. */
  const openChapter = (n: number) => {
    act({ t: 'pause' })
    act({ t: 'go', idx: p.chapters.findIndex((x) => x.n === n) })
    setView('one')
  }

  return (
    <>
      <PersonaHeader p={p} />
      <Timeline p={p} current={view === 'one' ? c.n : 0} onPick={openChapter} />
      <div className="flex flex-wrap items-center justify-between gap-8 border-t border-adm-line pt-10">
        <Seg
          label="View"
          value={view}
          onChange={(v) => { if (v === 'all') act({ t: 'pause' }); setView(v) }}
          options={[
            { id: 'one', label: 'Per chapter', icon: SquareStack },
            { id: 'all', label: 'All chapters · show all', icon: LayoutList },
          ]}
        />
      </div>
      {view === 'one' ? (
        <>
          <ChapterLine p={p} c={c} />
          <Controls s={s} act={act} c={c} max={max} total={chapters[s.idx]?.length ?? 0} persona={p.name} />
          <ChapterSim p={p} c={c} s={s} act={act} steps={chapters[s.idx] ?? []} next={p.chapters[s.idx + 1]} max={max} />
        </>
      ) : (
        <AllChapters p={p} onOpen={openChapter} />
      )}
    </>
  )
}

function Board({ d, iterationLabel }: { d: SimData; iterationLabel: string }) {
  const [sel, setSel] = useState({ pid: d.personas[0].id, ch: 1, nonce: 0 })
  const p = d.personas.find((x) => x.id === sel.pid) ?? d.personas[0]
  const [view, setView] = useState<'one' | 'all'>('one')
  const detailRef = useRef<HTMLDivElement>(null)
  const byId = useMemo(() => new Map(d.coverage.map((c) => [c.id, c])), [d])

  const pick = (id: string, ch = 1) => {
    setSel((x) => ({ pid: id, ch, nonce: x.nonce + 1 }))
    setView('one')
    detailRef.current?.scrollIntoView?.({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <BoContext.Provider value={byId}>
    <style>{SIM_CSS}</style>
    <div className="mt-16 space-y-16">
      <section aria-label="Iteration summary" className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div>
          <h2 className="mb-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">{iterationLabel} · outcome of 10 people</h2>
          <OutcomeBar d={d} onPick={(id) => pick(id)} />
        </div>
        <div>
          <h2 className="mb-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">What we learnt</h2>
          <Learnt d={d} onCite={(id, ch) => pick(id, ch)} />
        </div>
      </section>

      <section aria-label="Personas and their chats" className="grid gap-16 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-[calc(var(--staging-bar,0px)+16px)] lg:self-start">
          <PersonaList d={d} selected={p.id} onSelect={(id) => pick(id)} />
        </aside>
        <div ref={detailRef} className="min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] space-y-12 rounded-12 border border-adm-line bg-adm-surface p-14">
          <PersonaDetail key={`${p.id}-${sel.nonce}`} p={p} startCh={sel.ch} view={view} setView={setView} />
        </div>
      </section>

      <HowBuilt d={d} p={p} />
    </div>
    </BoContext.Provider>
  )
}

export function SimulationBoardPage() {
  const [itId, setItId] = useState(ITERATIONS[0].id)
  const it = ITERATIONS.find((x) => x.id === itId) ?? ITERATIONS[0]
  const [data, setData] = useState<{ id: string; d: SimData } | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let live = true
    it.load().then((d) => { if (live) setData({ id: it.id, d }) }, () => { if (live) setError(true) })
    return () => { live = false }
  }, [it])
  return (
    <div>
      <PageHeader
        title="Simulation Board"
        eyebrow="Simulation"
        description="10 made-up people run through every chapter of the AI brain’s plan with the business owner’s 100 actions: what Aurelia said, what they replied, and why."
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <label className="sr-only" htmlFor="sim-iteration">Iteration</label>
            <select id="sim-iteration" value={itId} onChange={(e) => setItId(e.target.value)} className="h-30 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink">
              {ITERATIONS.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.ran}</option>)}
            </select>
            <span className="inline-flex items-center gap-4 rounded-full bg-adm-warning/18 px-8 py-2 text-11 font-medium text-adm-ink">
              <Sparkles size={11} aria-hidden="true" /> Simulated · not real users
            </span>
          </div>
        }
      />
      {error ? (
        <p className="mt-16 text-13 text-adm-critical-ink">The iteration data could not be loaded.</p>
      ) : data && data.id === it.id ? (
        <Board d={data.d} iterationLabel={it.label} />
      ) : (
        <p className="mt-16 text-13 text-adm-muted">Loading {it.label}…</p>
      )}
    </div>
  )
}
