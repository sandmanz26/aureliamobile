import {
  Bell,
  Blocks,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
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
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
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

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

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

function Bubble({ s, active }: { s: Step; active: boolean }) {
  switch (s.k) {
    case 'ai':
      return <AiMessage e={s.e} n={s.n} active={active} />
    case 'user':
      return (
        <div className="flex justify-end">
          <p className="text-style-body-small max-w-[240px] rounded-tl-16 rounded-tr-16 rounded-bl-16 px-14 py-8 text-text-strong" style={{ background: 'linear-gradient(135deg, #FFE270, #FF993B)' }}>
            {s.text}
          </p>
        </div>
      )
    case 'silent':
      return <p className="text-right text-[11px] italic text-text-secondary">no reply</p>
    case 'reminder':
      return (
        <p className="mx-auto flex max-w-[260px] items-center gap-6 rounded-12 bg-background-elevated px-10 py-6 text-[11px] text-text-secondary">
          <Bell size={12} aria-hidden="true" /> {s.text}
        </p>
      )
    case 'player':
      return (
        <div className={`flex items-center gap-10 rounded-16 p-10 ${s.ok ? 'bg-text-primary text-surface-default' : 'border border-dashed border-border-subtle text-text-secondary'}`}>
          <span className={`flex size-32 shrink-0 items-center justify-center rounded-full ${s.ok ? 'bg-surface-default text-text-primary' : 'bg-background-elevated'}`}>
            <Play size={14} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold">{s.lead}</span>
            <span className="block text-[11px] opacity-80">
              {s.minutes} min · {s.ok ? `played day ${s.day}${s.tries > 1 ? ` after ${s.tries - 1} reminder${s.tries > 2 ? 's' : ''}` : ''}` : `not played (${s.tries} days)`}
            </span>
          </span>
        </div>
      )
    case 'steer':
      return (
        <div className={`rounded-12 px-12 py-8 text-[12px] leading-[17px] ${s.change === 'referral' ? 'bg-[#FFF4E0] text-text-primary' : 'bg-background-elevated text-text-primary'}`}>
          {s.change === 'referral' && <ShieldAlert size={13} className="mb-2 inline text-[#B86E00]" aria-label="Safety" />} {s.text}
        </div>
      )
    case 'end':
      return (
        <p className="flex items-center justify-center gap-6 text-[11px] font-semibold text-text-secondary">
          {s.outcome === 'care' ? <ShieldAlert size={12} aria-hidden="true" /> : <LogOut size={12} aria-hidden="true" />} {s.text}
        </p>
      )
  }
}

function AiMessage({ e, n, active }: { e: LogEntry; n: number; active: boolean }) {
  return (
    <div className={`rounded-8 pr-24 ${active ? 'bg-[#FFF8E6]' : ''}`}>
      <p className="text-style-body-small text-text-primary">
        <span className="mr-4 inline-flex size-16 items-center justify-center rounded-full bg-background-elevated align-[1px] text-[9px] font-bold text-text-secondary">{n}</span>
        {e.text}
      </p>
      {e.opts && (
        <div className="mt-6 flex flex-wrap gap-6">
          {e.opts.map((o) => <Chipish key={o} label={o} on={e.reply?.t === o} />)}
        </div>
      )}
      {e.offer && (
        <div className="mt-6 flex flex-wrap gap-6">
          {[...e.offer.map((o) => o.label), 'Keep as is'].map((o) => <Chipish key={o} label={o} on={e.reply?.t === o} />)}
        </div>
      )}
      {e.ui === 'chips' && e.reply?.t && !e.opts && (
        <div className="mt-6"><Chipish label={e.reply.t} on /></div>
      )}
      {e.ui === 'rating' && e.checkin && (
        <div className="mt-6 inline-flex items-center gap-8 rounded-12 border border-border-subtle bg-surface-default px-10 py-6 text-[12px] text-text-primary">
          Mood <b>{e.checkin.before}</b> → <b>{e.checkin.after}</b> <span className="text-text-secondary">/10</span>
        </div>
      )}
      {e.card && (
        <div className="mt-6 rounded-12 border border-border-subtle bg-surface-default px-10 py-8 text-[11px] leading-[15px] text-text-secondary">
          <span className="mb-2 flex items-center gap-4 font-semibold text-text-primary"><Sparkles size={11} aria-hidden="true" />{e.card.kind === 'data' ? 'Your check-ins' : 'What helped'}</span>
          {e.card.rows?.map((r) => <span key={r.id} className="block">{r.name}: +{r.avg} over {r.n}</span>)}
          {e.card.lines.map((l) => <span key={l} className="block">{l}</span>)}
        </div>
      )}
      {e.ui === 'flip' && (
        <p className="mt-6 inline-flex items-center gap-4 rounded-full bg-[#FFE270] px-10 py-4 text-[11px] font-semibold text-text-strong"><CircleCheck size={12} aria-hidden="true" /> StateFlip reached</p>
      )}
    </div>
  )
}

function Chipish({ label, on }: { label: string; on: boolean }) {
  return (
    <span className={`rounded-full border px-10 py-4 text-[12px] ${on ? 'border-text-primary bg-text-primary text-surface-default' : 'border-border-subtle bg-surface-default text-text-secondary'}`}>
      {label}
    </span>
  )
}

function Typing() {
  return (
    <span className="inline-flex gap-4 rounded-full bg-background-elevated px-10 py-8" aria-label="Aurelia is typing">
      {[0, 1, 2].map((i) => <span key={i} className="size-4 animate-pulse rounded-full bg-text-secondary" style={{ animationDelay: `${i * 150}ms` }} />)}
    </span>
  )
}

const delayFor = (s: Step) => (s.k === 'ai' ? Math.min(1600, 450 + s.e.text.length * 12) : s.k === 'user' ? 700 : 500)

function useReplay(steps: Step[]) {
  const [shown, setShown] = useState(steps.length)
  const [run, setRun] = useState(false)
  const playing = run && shown < steps.length
  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(() => setShown((x) => x + 1), delayFor(steps[shown]))
    return () => window.clearTimeout(id)
  }, [playing, shown, steps])
  const play = useCallback(() => {
    if (reducedMotion()) { setShown(steps.length); return }
    setShown((x) => (x >= steps.length ? 0 : x))
    setRun(true)
  }, [steps.length])
  return {
    shown,
    playing,
    typing: playing && steps[shown]?.k === 'ai',
    play,
    pause: () => setRun(false),
    all: () => { setRun(false); setShown(steps.length) },
    restart: () => {
      if (reducedMotion()) { setShown(steps.length); return }
      setShown(0)
      setRun(true)
    },
  }
}

function ChapterSim({ p, c, replay }: { p: Persona; c: Chapter; replay: boolean }) {
  const steps = useMemo(() => thread(p, c), [p, c])
  const r = useReplay(steps)
  const visible = steps.slice(0, r.shown)
  const lastAi = [...visible].reverse().find((s) => s.k === 'ai')
  const activeN = lastAi && lastAi.k === 'ai' ? lastAi.n : 0
  const aiSteps = steps.filter((s): s is Extract<Step, { k: 'ai' }> => s.k === 'ai')
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scroller.current
    if (el && r.playing) el.scrollTop = el.scrollHeight
  }, [r.shown, r.playing])
  return (
    <div className="grid gap-12 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div>
        {replay && (
          <div className="mb-6 flex items-center gap-4">
            {r.playing ? <IconBtn label="Pause" icon={Pause} onClick={r.pause} /> : <IconBtn label="Play the chapter message by message" icon={Play} onClick={r.play} />}
            <IconBtn label="Replay from the start" icon={RotateCcw} onClick={r.restart} />
            <IconBtn label="Show all messages" icon={SkipForward} onClick={r.all} disabled={r.shown >= steps.length} />
            <span className="ml-4 text-11 tabular-nums text-adm-muted">{r.shown}/{steps.length}</span>
          </div>
        )}
        <div className="mx-auto w-full max-w-[340px] rounded-[32px] border-[6px] border-adm-ink bg-adm-ink">
          <div className="flex items-center justify-between rounded-t-[26px] bg-surface-default px-14 pb-6 pt-10 text-[11px] text-text-secondary">
            <span className="font-semibold text-text-primary">Aurelia</span>
            <span>Ch {c.n} · day {c.brain.day}</span>
          </div>
          <div ref={scroller} aria-live="polite" className="flex h-[440px] flex-col gap-8 overflow-y-auto rounded-b-[26px] bg-surface-default px-14 pb-14" style={{ fontFamily: 'Mulish, sans-serif' }}>
            {visible.map((s, i) => <Bubble key={i} s={s} active={replay && r.playing && s.k === 'ai' && s.n === activeN} />)}
            {r.typing && <Typing />}
          </div>
        </div>
      </div>
      <BehindScenes items={aiSteps} upTo={replay ? activeN : Infinity} active={r.playing ? activeN : 0} chapter={c} />
    </div>
  )
}

/* ------------------------------------------------------ behind the scenes */

function BehindScenes({ items, upTo, active, chapter }: { items: { n: number; e: LogEntry }[]; upTo: number; active: number; chapter: Chapter }) {
  const akpName = useMemo(() => new Map(chapter.akps.map((a) => [a.id, a.name])), [chapter])
  return (
    <section aria-label="Behind the scenes" className="min-w-0">
      <h3 className="mb-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">Behind the scenes</h3>
      <ol className="divide-y divide-adm-line rounded-8 border border-adm-line bg-adm-surface">
        {items.map(({ n, e }) => (
          <BtsItem key={n} n={n} e={e} dim={n > upTo} active={n === active} akpName={akpName} chapter={chapter} />
        ))}
        <li className="flex items-start gap-8 px-10 py-6 text-12 text-adm-ink-2">
          <Play size={13} className="mt-2 shrink-0" aria-hidden="true" />
          <span><b className="text-adm-ink">Player</b> · play chance {chapter.play.p}, {chapter.play.attempts.map((a) => `day ${a.day}: roll ${a.roll} ${a.ok ? '✓' : '✗'}`).join(', ')}</span>
        </li>
        {chapter.steer && (
          <li className="flex items-start gap-8 px-10 py-6 text-12 text-adm-ink-2">
            <Gauge size={13} className="mt-2 shrink-0" aria-hidden="true" />
            <span><b className="text-adm-ink">Brain steer()</b> · {chapter.steer.change}{chapter.steer.why ? ` · ${chapter.steer.why}` : ''}</span>
          </li>
        )}
      </ol>
    </section>
  )
}

function BtsItem({ n, e, dim, active, akpName, chapter }: { n: number; e: LogEntry; dim: boolean; active: boolean; akpName: Map<string, string>; chapter: Chapter }) {
  const [open, setOpen] = useState(false)
  const Icon = AGENT_ICON[e.agent] ?? MessageCircle
  const bo = useContext(BoContext).get(e.id)
  return (
    <li className={`px-10 py-6 transition-opacity ${dim ? 'opacity-35' : ''} ${active ? 'bg-[#FFF8E6]' : ''}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-start gap-8 text-left focus-visible:outline-2 focus-visible:outline-adm-s1">
        <span className="mt-1 inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[9px] font-bold text-adm-ink-2">{n}</span>
        <span className="min-w-0 flex-1 text-12 leading-[1.45]">
          <span className="inline-flex items-center gap-4 font-semibold text-adm-ink"><Icon size={13} aria-hidden="true" />{e.agent}</span>
          <code className="ml-6 rounded-4 bg-adm-hover px-4 text-[10px] text-adm-ink-2">BO {e.id}</code>
          {e.akps.length > 0 && <span className="ml-6 text-[10px] text-adm-muted">{e.akps.length} AKP</span>}
          <span className="block text-adm-ink-2">{bo?.rationale ?? ''}</span>
        </span>
        <ChevronDown size={13} className={`mt-2 shrink-0 text-adm-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <dl className="ml-24 mt-4 grid grid-cols-[84px_minmax(0,1fr)] gap-x-8 gap-y-2 text-11 leading-[1.45] text-adm-ink-2">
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

function AllChapters({ p, openN }: { p: Persona; openN: number }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([openN]))
  const states = useMemo(() => timeline(p), [p])
  const toggle = (n: number) => setOpen((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x })
  return (
    <div>
      <div className="mb-6 flex gap-6">
        <button type="button" className="text-12 font-medium text-adm-info-ink hover:underline" onClick={() => setOpen(new Set(p.chapters.map((c) => c.n)))}>Open all</button>
        <button type="button" className="text-12 font-medium text-adm-info-ink hover:underline" onClick={() => setOpen(new Set())}>Close all</button>
      </div>
      <ul className="max-h-[900px] divide-y divide-adm-line overflow-y-auto rounded-8 border border-adm-line bg-adm-surface">
        {p.chapters.map((c) => (
          <li key={c.n} id={`sim-ch-${c.n}`}>
            <button type="button" aria-expanded={open.has(c.n)} onClick={() => toggle(c.n)} className="flex w-full items-center gap-8 px-10 py-6 text-left text-12 hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-s1">
              <span className={`size-8 shrink-0 rounded-2 ${STEP_BG[states[c.n - 1]]}`} aria-label={STEP_LABEL[states[c.n - 1]]} />
              <b className="w-40 shrink-0 text-adm-ink">Ch {c.n}</b>
              <span className="min-w-0 flex-1 truncate text-adm-ink-2">{c.steered.lead ?? c.brain.lead} · {c.play.minutes} min · day {c.brain.day}</span>
              <span className="hidden text-11 text-adm-muted sm:inline">{c.answered}/{c.asked} replies</span>
              <ChevronDown size={13} className={`shrink-0 transition-transform ${open.has(c.n) ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {open.has(c.n) && (
              <div className="border-t border-adm-line px-10 py-10">
                <ChapterLine p={p} c={c} />
                <div className="mt-8"><ChapterSim p={p} c={c} replay={false} /></div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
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

function Board({ d, iterationLabel }: { d: SimData; iterationLabel: string }) {
  const [pid, setPid] = useState(d.personas[0].id)
  const p = d.personas.find((x) => x.id === pid) ?? d.personas[0]
  const [chN, setChN] = useState(1)
  const [view, setView] = useState<'one' | 'all'>('one')
  const detailRef = useRef<HTMLDivElement>(null)
  const byId = useMemo(() => new Map(d.coverage.map((c) => [c.id, c])), [d])

  const c = p.chapters.find((x) => x.n === chN) ?? p.chapters[0]
  const max = p.chapters.length
  const go = useCallback((n: number) => setChN(Math.max(1, Math.min(max, n))), [max])

  const pick = (id: string, ch = 1) => {
    setPid(id)
    setChN(ch)
    setView('one')
    detailRef.current?.scrollIntoView?.({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  useEffect(() => {
    if (view !== 'one') return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.key === 'ArrowLeft') go(chN - 1)
      if (e.key === 'ArrowRight') go(chN + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, chN, go])

  return (
    <BoContext.Provider value={byId}>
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
          <PersonaHeader p={p} />
          <Timeline p={p} current={view === 'one' ? c.n : 0} onPick={(n) => { setChN(n); setView('one') }} />
          <div className="flex flex-wrap items-center justify-between gap-8 border-t border-adm-line pt-10">
            <Seg
              label="View"
              value={view}
              onChange={setView}
              options={[
                { id: 'one', label: 'Per chapter', icon: SquareStack },
                { id: 'all', label: 'All chapters', icon: LayoutList },
              ]}
            />
            {view === 'one' && (
              <div className="flex items-center gap-4">
                <IconBtn label="Previous chapter" icon={ChevronLeft} onClick={() => go(c.n - 1)} disabled={c.n <= 1} />
                <span className="w-64 text-center text-12 tabular-nums text-adm-ink">Ch {c.n} of {max}</span>
                <IconBtn label="Next chapter" icon={ChevronRight} onClick={() => go(c.n + 1)} disabled={c.n >= max} />
              </div>
            )}
          </div>
          {view === 'one' ? (
            <>
              <ChapterLine p={p} c={c} />
              <ChapterSim key={`${p.id}-${c.n}`} p={p} c={c} replay />
            </>
          ) : (
            <AllChapters key={p.id} p={p} openN={c.n} />
          )}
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
