import {
  Activity,
  Bell,
  CalendarDays,
  CircleDollarSign,
  CircleAlert,
  Bot,
  Coins,
  Users,
  FlaskConical,
  Database,
  ListChecks,
  Watch,
  Clock,
  Hammer,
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
  SlidersHorizontal,
  CloudRain,
  Compass,
  Gauge,
  HeartPulse,
  Image as ImageIcon,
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
  Scale,
  ScrollText,
  ShieldAlert,
  Sigma,
  SkipForward,
  Sparkles,
  SquareStack,
  Target,
  Wind,
  type LucideIcon,
  IdCard,
} from 'lucide-react'
import { Suspense, createContext, lazy, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { PageHeader } from '../components/ui'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AgentGraph, DataUsed, GoalsVsRun, InfoTip, Predictions, RealtimeLog } from './SimulationTabs'
import { AiIdeas, NextIteration, ScoreAndCost, SessionWellnessMap } from './SimulationScore'
import { OwnerMetrics } from './SimulationOwnerMetrics'
import { CoverageCard, HeadroomCard, WhyCard } from './SimulationLibrary'
import { reportOf } from '../data/simulation/libraryReport'
import { LearningTab, LoopMathTab, VelocityDensity } from './SimulationLearning'
import { IterationChangesBlock, IterationScope, IterationValues, Mod, NotMeasured } from './SimulationRegistry'
import { Caveats, RealityNote, VerdictHeader } from './SimulationVerdict'
import { LifeViewCard, WayBackCard } from './SimulationChain'
import { Disclosure, SimSection } from './SimulationSection'
import { SIM_CARD, SIM_H3, SIM_H4, SIM_LABEL, SIM_TAB, SIM_TILE } from './simulationUi'
import { FeatureNeeds, TopNeedLine } from './SimulationNeeds'
import { ExpectedActual, IdeasVsBaseline, VsBaseline } from './SimulationCompare'
import { PilotNextStep } from './SimulationPilotStep'
import { PersonaPsych, PsychCoverageLine } from './SimulationPsych'
import { HeaderTrend } from './SimulationTrend'
import { trendFixture as makeTrendFixture } from '../data/simulation/trendFixture'
import { BUILD } from '../../lib/build'
import { ProgressSummarySheet, SummaryButton } from './SimulationSummary'
import { RELEASES } from '../../versions/releases'
import { Ablations, ImprovementVerdict, InsightAgentScore, LifeEvents, PoolDiagnosis, ReplyVariety, SafetyLine } from './SimulationThird'
import { personaIdeas, scoredMoments } from '../data/simulation/sessionScore'
import { runLoop } from '../data/simulation/predictionLoop'
import {
  GOALS,
  DEFAULT_ITERATION,
  ITERATIONS,
  TAB_ORDER,
  boardTabs,
  resolveIterationId,
  displayRunName,
  tabMeasured,
  hasModule,
  type IterationEntry,
  type SimTab,
  OUTCOMES,
  OUTCOME_ORDER,
  STEP_LABEL,
  planLength,
  planOf,
  stagesFor,
  akpCounts,
  akpsReceived,
  outcomeCounts,
  reasonFor,
  thread,
  timeline,
  type BrainDecision,
  type Chapter,
  type Dim,
  type Goal,
  type LogEntry,
  type ChangeSheet,
  type Outcome,
  type Persona,
  type SimData,
  type StepState,
} from '../data/simulation/simulation'
import { DECISION_LABEL, dataEffect, decisionTally, sheetTally, findingsB, fmtCounts, typedRate } from '../data/simulation/seriesB'
import { SPEEDS, prefersReducedMotion, useAutoplay, type AutoAction, type AutoState } from '../data/simulation/autoplay'
import { dayLabel, offerDay, routineOf, stampChapter } from '../data/simulation/timeline'
import type { AppRunSample, ChatMark } from '../../sim/app/merged'
import { BUILD_AGENTS, BUILD_LABEL, clockAt, toAllScreen, toScreen, withBuilds, type SimScreen, type SimStep } from '../data/simulation/toThread'
import { SIM_FRAME_URL, SIM_READY, SIM_SCREEN, isFromFrame } from '../../sim/protocol'
import { HeldNotesCard } from './SimulationHeldNotes'

/**
 * Admin → Simulation Board (U292, J398): the main place to read a simulation iteration.
 * Summary on top (outcome bar, what we learnt), then a master–detail: a dense persona list on the
 * left and, on the right, the persona's timeline (the bad state's own plan), a phone that replays the chapter's chat
 * and the "Behind the scenes" list numbered to match. The data is lazy-loaded per iteration.
 */

/** U313: the headline values each Results group shows (ids in iterationValues.ts). */
const PEOPLE_VALUES = ['stateflips', 'felt-uplift', 'mood-uplift', 'typed-answered', 'insights-seen']
const AI_VALUES = ['goal-score', 'prediction', 'distinct-akps']
const COST_VALUES = ['cost-chapter', 'uplift-dollar']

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
      <ul className="mt-12 flex flex-wrap gap-x-20 gap-y-6 text-13 text-adm-ink">
        {OUTCOME_ORDER.map((o) => {
          const Icon = OUTCOME_ICON[o]
          return (
            <li key={o} className="inline-flex items-center gap-6">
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
  const v = useMemo(() => findingsB(d), [d])
  return (
    <div>
      <ul className="grid gap-12 sm:grid-cols-3">
        {v.findings.map((f) => (
          <li key={f.value + f.short} data-sim-finding className={`${SIM_TILE} flex min-w-0 flex-col gap-6`}>
            <p className="text-[22px] font-semibold leading-none tracking-[-0.02em] text-adm-ink tabular-nums">{f.value}</p>
            <p className="flex items-center gap-4 text-12 leading-[1.45] text-adm-ink-2">
              {f.short}
              <InfoTip label={f.short}>{f.line}</InfoTip>
            </p>
            <p className="flex flex-wrap gap-6">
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
      <p className="mt-12 flex items-center gap-6 text-13 text-adm-ink">
        <SkipForward size={14} className="shrink-0 text-adm-brand-ink" aria-hidden="true" />
        <span data-sim-next>{v.nextShort}</span>
        <InfoTip label="the next change">{v.next}</InfoTip>
      </p>
    </div>
  )
}

/* ------------------------------------------------- Series B: data sources */

/** A connected source as a small icon (generic, never a brand mark). Paused shows struck through. */
const SOURCE_ICON: Record<string, LucideIcon> = { 'apple-health': Watch, 'health-connect': Activity, garmin: Watch, todoist: ListChecks, 'google-calendar': CalendarDays }
const SOURCE_NAME: Record<string, string> = { 'apple-health': 'Apple Health', 'health-connect': 'Health Connect', garmin: 'Garmin Connect', todoist: 'Todoist', 'google-calendar': 'Google Calendar' }
const sourceName = (id: string) => SOURCE_NAME[id] ?? id

function SourceIcons({ p }: { p: Persona }) {
  if (!p.consent) return null
  const ids = Object.keys(p.consent)
  return (
    <p data-sim-sources className="mt-4 flex flex-wrap items-center gap-4 text-11 text-adm-ink-2">
      <Database size={12} className="shrink-0 text-adm-muted" aria-hidden="true" />
      {ids.length === 0 && <span className="rounded-full bg-adm-hover px-8 py-2">No data sources</span>}
      {ids.map((id) => {
        const I = SOURCE_ICON[id] ?? Database
        const paused = p.consent![id] !== 'connected'
        return (
          <span key={id} title={`${sourceName(id)} · ${p.consent![id]}`} className={`inline-flex items-center gap-4 rounded-full border px-6 py-2 ${paused ? 'border-dashed border-adm-line text-adm-muted line-through' : 'border-adm-line text-adm-ink'}`}>
            <I size={12} aria-hidden="true" /> {sourceName(id)}{paused ? ` · ${p.consent![id]}` : ''}
          </span>
        )
      })}
      {p.syncGap && <span className="text-adm-muted">· syncs on day-shift weeks only</span>}
      {p.sourcesWhy && <InfoTip label="why these sources">{p.sourcesWhy} (Our assumption.)</InfoTip>}
      <span className="rounded-full bg-adm-warning/18 px-6 font-medium text-adm-ink">assumed</span>
    </p>
  )
}

const DECISION_ICON: Record<string, LucideIcon> = { insight: Lightbulb, 'dose-down': Gauge, reminder: Bell, missing: MessageCircleQuestionMark, 'already-ok': CircleCheck }

/** Series B summary: one big number per card, a few words, and the full sentence behind the ⓘ. */
function SeriesBSummary({ d, onPick }: { d: SimData; onPick: (id: string, ch?: number) => void }) {
  const tally = useMemo(() => decisionTally(d), [d])
  const typed = useMemo(() => typedRate(d), [d])
  const eff = useMemo(() => dataEffect(d), [d])
  const sheets = useMemo(() => sheetTally(d), [d])
  const total = tally.reduce((t, x) => t + x.fired, 0)
  const head = SIM_LABEL
  return (
    <section aria-label="Data-source summary" data-sim-seriesb className="flex min-w-0 flex-col gap-12">
    <h3 className={SIM_H3}><Database size={15} aria-hidden="true" className="text-adm-muted" /> Data sources at work · seed iter1</h3>
    <div className={`${SIM_CARD} grid gap-20 lg:grid-cols-4`}>
      <div className="min-w-0">
        <p className={head}><Keyboard size={12} aria-hidden="true" /> Typed answers</p>
        <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{typed.all ? Math.round((100 * typed.ok) / typed.all) : 0}%</p>
        <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
          of typed questions answered
          <InfoTip label="Typed answers"><span className="tabular-nums">{typed.ok}/{typed.all} typed questions answered, of which the brain’s missing-data asks {typed.asks[0]}/{typed.asks[1]}.</span></InfoTip>
        </p>
      </div>
      <div className="min-w-0">
        <p className={head}><Database size={12} aria-hidden="true" /> Brain decisions</p>
        <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{total}</p>
        <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-12 text-adm-ink-2" data-sim-decisions>
          {tally.map((x) => {
            const I = DECISION_ICON[x.type] ?? Database
            return (
              <li key={x.type} className="inline-flex items-center gap-4">
                <I size={12} aria-hidden="true" />
                {DECISION_LABEL[x.type]} <b className="tabular-nums text-adm-ink">{x.fired}</b>
                <InfoTip label={DECISION_LABEL[x.type]}>
                  <span className="tabular-nums">{x.fired} fired · {x.shown} reached the person</span>
                  {x.personas.length > 0 && <span className="block text-adm-muted">{x.personas.join(', ')}</span>}
                </InfoTip>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="min-w-0" data-sim-sheets>
        <p className={head}><SlidersHorizontal size={12} aria-hidden="true" /> Change sheet</p>
        <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{sheets.diagnosis.added + sheets.experiments.added} of {sheets.diagnosis.shown + sheets.experiments.shown}</p>
        <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
          suggestions added
          <InfoTip label="Change sheet">
            <span className="block tabular-nums">Sheet offered {sheets.offered} times, opened {sheets.opened}.</span>
            <span className="block tabular-nums">From diagnosis: {sheets.diagnosis.added} of {sheets.diagnosis.shown} added.</span>
            <span className="block tabular-nums">Experiments: {sheets.experiments.added} of {sheets.experiments.shown} added.</span>
            <span className="block">Suggestions come from the chapter’s own AKPs. No % shown: the brain has no measured effect yet. Who adds what is our assumption (seeded).</span>
            <span className="block">Outcomes: same as before ({d.personas.length} of {d.personas.length} unchanged). No rule yet links what is in a build to playing it.</span>
          </InfoTip>
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-12 text-adm-ink-2">
          <li className="inline-flex items-center gap-4"><Lightbulb size={12} aria-hidden="true" /> Diagnosis <b className="tabular-nums text-adm-ink">{sheets.diagnosis.added}/{sheets.diagnosis.shown}</b></li>
          <li className="inline-flex items-center gap-4"><Sparkles size={12} aria-hidden="true" /> Experiment <b className="tabular-nums text-adm-ink">{sheets.experiments.added}/{sheets.experiments.shown}</b></li>
        </ul>
      </div>
      {eff && (
        <div className="min-w-0">
          <p className={head}><Activity size={12} aria-hidden="true" /> Data-source effect</p>
          <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-effect>{eff.changed.length} of {d.personas.length}</p>
          <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
            outcomes changed with data
            <InfoTip label="Data-source effect">
              <span className="block tabular-nums">Without data {fmtCounts(eff.control)} → with data {fmtCounts(eff.run)} (goal/safety/stopped){eff.changed.length ? `: ${eff.changed.map((x) => x.name).join(', ')}` : ''}.</span>
              <span className="block tabular-nums">Chapters played {eff.played.control} → {eff.played.run}. Play chance or length changed in {eff.chapters.length} chapters (below).</span>
              <span className="block text-adm-muted">{displayRunName(d.control?.label ?? '')}</span>
            </InfoTip>
          </p>
          <p className="mt-4 flex flex-wrap gap-4">
            {eff.chapters.map((x) => (
              <button key={x.id + x.ch} type="button" title={x.why} onClick={() => onPick(x.id, x.ch)} className="rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-info-ink hover:bg-adm-s1/15 focus-visible:outline-2 focus-visible:outline-adm-s1">
                {x.name} · ch {x.ch}
              </button>
            ))}
          </p>
        </div>
      )}
    </div>
    </section>
  )
}

/** Behind the scenes, Series B: the brain’s data-source decisions for this chapter, each with its rule id and the values that caused it. */
function BrainDecisions({ c, open }: { c: Chapter; open: boolean }) {
  const data = c.data
  if (!data) return null
  return (
    <li data-sim-brain className={`px-10 py-6 text-12 text-adm-ink-2 ${open ? 'block' : 'hidden lg:block'}`}>
      <p className="flex flex-wrap items-center gap-6">
        <Database size={13} className="shrink-0" aria-hidden="true" />
        <b className="text-adm-ink">Brain · data sources</b>
        <span className="text-adm-muted">{data.used.length ? `${data.used.length} used` : 'no data'} · {data.decisions.length} decision{data.decisions.length === 1 ? '' : 's'}</span>
        <InfoTip label="Brain · data sources">Day {data.day} ({data.date}) · used {data.used.length ? data.used.map(sourceName).join(', ') : 'nothing'}{data.ignored.length ? ` · ignored (consent) ${data.ignored.map(sourceName).join(', ')}` : ''}.</InfoTip>
      </p>
      {data.decisions.length === 0 ? (
        <p className="ml-19 mt-2 text-adm-muted">No decision fired.</p>
      ) : (
        <ul className="ml-19 mt-4 space-y-4">
          {data.decisions.map((x, i) => <DecisionItem key={i} x={x} />)}
        </ul>
      )}
    </li>
  )
}

function DecisionItem({ x }: { x: BrainDecision }) {
  const [open, setOpen] = useState(false)
  return (
    <li data-sim-decision={x.type} className="rounded-4 border border-adm-line px-8 py-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-start gap-6 text-left focus-visible:outline-2 focus-visible:outline-adm-s1">
        <span className="min-w-0 flex-1">
          <span className="font-semibold text-adm-ink">{DECISION_LABEL[x.type]}</span>
          <code className="ml-6 rounded-4 bg-adm-hover px-4 text-[10px] text-adm-ink-2">rule {x.rule}</code>
          {!x.shown && <span className="ml-6 text-[10px] text-adm-muted">not shown</span>}
          <span className="block truncate">{x.effect}</span>
        </span>
        <ChevronDown size={13} className={`mt-2 shrink-0 text-adm-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="mt-4 text-11">
          <p className="text-adm-ink">{x.text}</p>
          <p className="text-adm-ink">Effect: {x.effect}</p>
          <p className="text-adm-muted">{x.label}{x.trigger ? ` · trigger: ${x.trigger}` : ''}{x.selfReport ? ` · ${x.selfReport}` : ''}{x.stale?.length ? ` · silent: ${x.stale.map(sourceName).join(', ')}` : ''}</p>
          {x.values.length > 0 ? (
            <div className="mt-2 max-w-full overflow-x-auto">
            <table className="w-full text-left tabular-nums">
              <thead className="text-adm-muted"><tr><th className="font-medium">Signal</th><th className="font-medium">Source</th><th className="font-medium">Day</th><th className="font-medium">Value</th></tr></thead>
              <tbody>
                {x.values.map((v, i) => (
                  <tr key={i} className="border-t border-adm-line"><td>{v.signal}</td><td>{sourceName(v.source)}</td><td>{v.day.slice(5)}</td><td>{v.value}{v.clock ? ` · ${v.clock}` : ''}</td></tr>
                ))}
              </tbody>
            </table>
            </div>
          ) : (
            <p className="mt-2 text-adm-muted">No usable reading in the window: that absence is the cause.</p>
          )}
          <p className="mt-2 text-[10px] text-adm-muted">Simulated signals (personaSignals.ts); rule from signalRules.ts, thresholds flagged needsReview.</p>
        </div>
      )}
    </li>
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
                      <span className={`block h-full ${OUTCOME_BG[p.end.outcome]}`} style={{ width: `${(100 * p.end.ch) / planLength(p)}%` }} />
                    </span>
                    <span className="text-[10px] tabular-nums text-adm-muted">{p.end.ch}/{planLength(p)}</span>
                  </span>
                </span>
                <O size={15} className={OUTCOME_TEXT[p.end.outcome]} aria-label={OUTCOMES[p.end.outcome].label} />
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li className="px-10 py-8 text-12 text-adm-muted">No one matches both filters.</li>}
      </ul>
      <PsychCoverageLine />
    </div>
  )
}

/* ---------------------------------------------------------- persona detail */

function PersonaHeader({ p, onSheet }: { p: Persona; onSheet?: () => void }) {
  const G = GOAL_ICON[p.flip]
  const O = OUTCOME_ICON[p.end.outcome]
  return (
    <div className="flex flex-wrap items-start gap-x-14 gap-y-6">
      <div className="min-w-0 flex-1">
        <h3 className="flex flex-wrap items-baseline gap-x-8 text-[18px] font-semibold leading-[1.3] text-adm-ink">
          {p.name}
          <span className="text-13 font-normal text-adm-ink-2">{p.age} · {p.job}</span>
        </h3>
        <p className="mt-2 flex items-start gap-6 text-12 text-adm-ink-2">
          <G size={14} className="mt-1 shrink-0" aria-hidden="true" />
          <span><b className="font-semibold text-adm-ink">{p.plan.title}</b> · {p.start}</span>
        </p>
        <p className="mt-4 flex items-start gap-6 text-12 text-adm-ink-2">
          <Clock size={14} className="mt-1 shrink-0" aria-hidden="true" />
          <span>{routineOf(p).summary} <span className="rounded-full bg-adm-warning/18 px-6 text-11 font-medium text-adm-ink">assumed routine</span></span>
        </p>
        {p.badState && <BadStateChips p={p} />}
        <SourceIcons p={p} />
        <p className="mt-4 flex flex-wrap gap-4">
          {p.traits.map((t) => (
            <span key={t} className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2">{t}</span>
          ))}
        </p>
        <PersonaPsych id={p.id} />
        {p.voice && (
          <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
            <span className="font-medium text-adm-ink">Voice</span> {p.voice.line}
            <InfoTip label="voice">
              {Object.entries(p.voice.profile).map(([k, v]) => <span key={k} className="block"><b className="font-semibold">{k}</b>: {v}</span>)}
              <span className="mt-4 block text-adm-muted">Written as a real person types: neutral, no thanks or app praise, no coach words.</span>
            </InfoTip>
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2 text-12">
        <span className={`inline-flex items-center gap-4 font-semibold ${OUTCOME_TEXT[p.end.outcome]}`}>
          <O size={14} aria-hidden="true" /> {OUTCOMES[p.end.outcome].label}
          <InfoTip label="this outcome">{p.end.rule}</InfoTip>
        </span>
        <span className="text-adm-ink-2">{reasonFor(p)} · ch {p.end.ch}/{planLength(p)}</span>
        <span className="text-adm-ink-2"><b className="text-adm-ink tabular-nums">{akpsReceived(p)}</b> AKPs received</span>
        {onSheet && (
          <button type="button" onClick={onSheet} className="mt-4 inline-flex items-center gap-4 rounded-full border border-adm-line px-10 py-4 text-12 font-semibold text-adm-ink hover:bg-adm-hover" data-sim-sheet-open={p.id}>
            <IdCard size={14} aria-hidden="true" /> Persona details
          </button>
        )}
      </div>
    </div>
  )
}

const SEVERITY_TONE: Record<string, string> = { mild: 'bg-adm-good/15 text-adm-good-ink', moderate: 'bg-adm-warning/18 text-adm-ink', severe: 'bg-adm-critical/15 text-adm-critical-ink' }

/** Iteration 2 on: the persona's bad state (StateFlip · severity · trigger) and the length of the plan it gives. */
function BadStateChips({ p }: { p: Persona }) {
  const b = p.badState!
  return (
    <p data-sim-badstate className="mt-4 flex flex-wrap items-center gap-4 text-11">
      <span className="rounded-full bg-adm-brand-soft px-8 py-2 font-medium text-adm-ink">{GOALS[p.flip]} · {b.flipId}</span>
      <span className={`rounded-full px-8 py-2 font-medium ${SEVERITY_TONE[b.severity] ?? ''}`}>{b.severity}</span>
      {b.trigger && <span className="rounded-full bg-adm-hover px-8 py-2 text-adm-ink-2">{b.triggerLabel ?? b.trigger}</span>}
      <span className="rounded-full border border-adm-line px-8 py-2 tabular-nums text-adm-ink-2">plan {planLength(p)} ch · ~{p.plan.days} days</span>
      {b.why && <InfoTip label="why this bad state">{b.why}</InfoTip>}
    </p>
  )
}

function Timeline({ p, stages, current, onPick }: { p: Persona; stages: { id: string; label: string; from: number; to: number }[]; current: number; onPick: (n: number) => void }) {
  const t = useMemo(() => timeline(p), [p])
  return (
    <div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${t.length}, minmax(0, 1fr))` }}>
        {stages.map((s) => (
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

/* The phone is the real consumer chat (U294): /__sim/chat.html renders the app's own ChatHeader,
   ChatMessageItem, SessionProgressCardV2, SessionReasoningCard, ThinkingV13 and ChatComposer in a
   true 402px viewport, in design v14, fed by `toScreen()`. The action labels stay outside it, here. */

const SIM_CSS = `@keyframes sim-in{from{opacity:0;transform:translateY(6px)}}
.sim-in{animation:sim-in 260ms cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion: reduce){.sim-in{animation:none}}
.sim-tabs{scrollbar-width:thin}`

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

/** The action a step is, for the label beside the phone. */
function actionOf(s: SimStep | undefined, name: string): { label: string; icon: LucideIcon } | null {
  if (!s) return null
  switch (s.k) {
    case 'ai': return s.e.sayMore ? { label: 'Asks · chips + say more', icon: MessageCircleQuestionMark } : ACTION[s.e.ui] ?? ACTION.say
    case 'user': return { label: s.kind === 'typed' ? `${name} types a reply` : `${name} taps a reply`, icon: s.kind === 'typed' ? Keyboard : MessageCircle }
    case 'silent': return { label: `${name} didn’t answer`, icon: MessageCircleOff }
    case 'reminder': return { label: 'Reminder', icon: Bell }
    case 'player': return { label: s.ok ? 'Plays chapter' : 'Chapter not played', icon: s.ok ? Play : Pause }
    case 'steer': return s.change === 'referral' ? { label: 'Safety', icon: LifeBuoy } : { label: 'Adjusts the plan', icon: Route }
    case 'end': return { label: 'Journey ends', icon: OUTCOME_ICON[s.outcome] }
    case 'build': return { label: BUILD_LABEL[s.reason], icon: Hammer }
  }
}

function ActionTag({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="inline-flex items-center gap-4 text-[12px] font-semibold leading-[16px] tracking-[0.02em] text-[#B86E00]">
      <Icon size={12} aria-hidden="true" /> {label}
    </span>
  )
}

/** Steps for one chapter as the phone shows them: the thread, the derived builds, and a closing card on a StateFlip. */
function stepsOf(p: Persona, c: Chapter): SimStep[] {
  const s = thread(p, c)
  if (c.n === p.end.ch && p.end.outcome === 'flip') s.push({ k: 'end', outcome: 'flip', text: `${p.name} played all ${planLength(p)} chapters and reached the StateFlip.` })
  return withBuilds(c, s)
}

/** Width of the consumer mobile frame: the iframe is always this wide, scaled down when the column is narrower. */
const FRAME_W = 402
/** The phone is drawn at this share of its real size so the whole device fits a laptop screen (U301). */
const PHONE_SCALE = 0.7
/** The column the scaled phone sits in: the scaled frame plus the 7px bezel on each side. */
const PHONE_COL = Math.round(FRAME_W * PHONE_SCALE) + 14

/**
 * The phone: a device bezel around an iframe of /__sim/chat.html. The screen is posted on every
 * change; the frame says when it is ready, and posts back when a chapter marker is tapped.
 */
function SimPhone({ screen, height, onOpen, overlay, label }: { screen: SimScreen; height: number; onOpen?: (ch: number) => void; overlay?: ReactNode; label: string }) {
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

function ChapterSim({ p, c, s, act, steps, next, max }: { p: Persona; c: Chapter; s: AutoState; act: (a: AutoAction) => void; steps: SimStep[]; next?: Chapter; max: number }) {
  const visible = steps.slice(0, s.shown)
  const lastAi = [...visible].reverse().find((x) => x.k === 'ai')
  const activeN = lastAi && lastAi.k === 'ai' ? lastAi.n : 0
  const aiSteps = steps.filter((x): x is Extract<SimStep, { k: 'ai' }> => x.k === 'ai')
  const builds = steps.filter((x): x is Extract<SimStep, { k: 'build' }> => x.k === 'build')
  const [focus, setFocus] = useState<number | null>(null)
  const screen = useMemo(() => toScreen(p, c, steps, s.shown, s.playing && !s.countdown, s.playing ? null : focus), [p, c, steps, s.shown, s.playing, s.countdown, focus])
  const clock = clockAt(p, c, steps, s.shown)
  const now = actionOf(visible[visible.length - 1], p.name)
  const jumpTo = (n: number) => {
    const i = steps.findIndex((x) => x.k === 'ai' && x.n === n)
    if (i >= 0) { act({ t: 'jump', shown: i + 1 }); setFocus(n) }
  }
  const overlay = s.countdown > 0 && next ? (
    <div className="sim-in absolute inset-x-12 bottom-12 z-10 flex items-center gap-10 rounded-16 bg-[#1B1611]/92 px-14 py-10 text-white shadow-lg">
      <span className="flex size-32 shrink-0 items-center justify-center rounded-full border-2 border-[#FFE270] text-[15px] font-bold tabular-nums">{s.countdown}</span>
      <span className="min-w-0 flex-1 text-[13px] leading-[17px]">
        <span className="block text-white/70">Next · Chapter {next.n} of {max}</span>
        <b className="block truncate">{next.steered.lead ?? next.brain.lead}</b>
      </span>
      <button type="button" onClick={() => act({ t: 'go', idx: s.idx + 1 })} className="rounded-full bg-white/15 px-10 py-4 text-[12px] font-semibold hover:bg-white/25">Go now</button>
    </div>
  ) : null
  return (
    <div className="grid gap-12 lg:grid-cols-[var(--sim-phone)_minmax(0,1fr)]" style={{ ['--sim-phone' as string]: `${PHONE_COL}px` }}>
      <div className="min-w-0">
        <div className="mb-6 flex items-center justify-between gap-8 px-4">
          <span key={clock} className="sim-in inline-flex items-center gap-4 rounded-full bg-adm-ink px-8 py-2 text-12 font-semibold tabular-nums text-adm-surface" aria-label={`Clock: ${clock}`}>
            <Clock size={12} aria-hidden="true" /> {clock}
          </span>
          <span aria-live="polite" className="min-w-0 truncate">{now && <ActionTag icon={now.icon} label={now.label} />}</span>
        </div>
        <SimPhone screen={screen} height={760} overlay={overlay} label={`${p.name}, chapter ${c.n}: the Aurelia chat`} />
      </div>
      <BehindScenes items={aiSteps} builds={builds} upTo={s.shown >= steps.length ? Infinity : activeN} active={activeN} chapter={c} onJump={jumpTo} />
    </div>
  )
}

/* ------------------------------------------------------ behind the scenes */

function BehindScenes({ items, builds, upTo, active, chapter, onJump }: { items: { n: number; e: LogEntry }[]; builds: Extract<SimStep, { k: 'build' }>[]; upTo: number; active: number; chapter: Chapter; onJump: (n: number) => void }) {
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
      <div className="mb-8 flex items-center justify-between">
        <h4 className={SIM_H4}>Behind the scenes</h4>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-4 text-12 font-medium text-adm-info-ink lg:hidden">
          {open ? 'Show current only' : `All ${items.length + 1} steps`}
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      <ol ref={list} className="relative divide-y divide-adm-line rounded-8 border border-adm-line bg-adm-surface lg:max-h-[560px] lg:overflow-y-auto">
        <BrainDecisions c={chapter} open={open} />
        {items.map(({ n, e }) => (
          <BtsItem key={n} n={n} e={e} dim={n > upTo} active={n === active} akpName={akpName} chapter={chapter} onJump={onJump} hideMobile={!open && n !== (cur?.n ?? items[0]?.n)} />
        ))}
        {builds.map((b, i) => (
          <li key={`b${i}`} className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
            <Hammer size={13} className="mt-2 shrink-0" aria-hidden="true" />
            <span>
              <b className="text-adm-ink">{BUILD_LABEL[b.reason]}</b> · {BUILD_AGENTS[b.reason].join(' → ')}
              {b.swap ? (
                <span className="block">Swaps {b.swap.dim}: {b.swap.id} {b.swap.name}{b.akps.length > 0 && <> · tries {b.akps.map((x) => `${x.id} ${x.name}`).join(', ')}</>}</span>
              ) : (
                <details className="block">
                  <summary className="cursor-pointer">Assembles {b.akps.length} AKPs</summary>
                  {b.akps.map((a) => `${a.id} ${a.name}`).join(' · ')}
                </details>
              )}
              <InfoTip label={BUILD_LABEL[b.reason]}>Derived: {b.reason === 'tweak' ? 'a tweak with a swap rebuilds' : b.reason === 'create' ? 'chapter 1 is created from the first brief' : 'each next chapter is prepared before it is offered'}.</InfoTip>
            </span>
          </li>
        ))}
        <li className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
          <Play size={13} className="mt-2 shrink-0" aria-hidden="true" />
          <span className="inline-flex items-center gap-4"><b className="text-adm-ink">Player</b> · {chapter.play.ok ? 'played' : 'not played'}
            <InfoTip label="Player">Play chance {chapter.play.p}, {chapter.play.attempts.map((a) => `day ${a.day}: roll ${a.roll} ${a.ok ? '✓' : '✗'}`).join(', ')}.</InfoTip>
          </span>
        </li>
        {chapter.steer && (
          <li className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
            <Gauge size={13} className="mt-2 shrink-0" aria-hidden="true" />
            <span className="inline-flex items-center gap-4"><b className="text-adm-ink">Brain steer()</b> · {chapter.steer.change}
              {chapter.steer.why && <InfoTip label="Brain steer()">{chapter.steer.why}</InfoTip>}
            </span>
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
    <li data-bts={n} className={`px-10 py-6 transition-[opacity,background-color] ${hideMobile ? 'hidden lg:block' : ''} ${dim ? 'opacity-35' : ''} ${active ? 'bg-adm-brand-soft' : ''}`}>
      <div className="flex items-start gap-8">
        <button type="button" onClick={() => onJump(n)} aria-label={`Replay to message ${n}`} title="Jump the replay to this message" className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[10px] font-bold text-adm-ink-2 hover:bg-adm-ink hover:text-adm-surface focus-visible:outline-2 focus-visible:outline-adm-s1">{n}</button>
        <button type="button" onClick={() => onJump(n)} className="min-w-0 flex-1 text-left text-12 leading-[1.45] focus-visible:outline-2 focus-visible:outline-adm-s1">
          <span className="inline-flex items-center gap-4 font-semibold text-adm-ink"><Icon size={13} aria-hidden="true" />{e.agent}</span>
          <code className="ml-6 rounded-4 bg-adm-hover px-4 text-[10px] text-adm-ink-2">{e.brain ? `Brain · rule ${e.brain}` : `BO ${e.id}`}</code>
          {e.akps.length > 0 && <span className="ml-6 text-[10px] text-adm-muted">{e.akps.length} AKP</span>}
          <span className="block truncate text-adm-ink-2">{e.brain ? (e.brain === 'missing' ? 'Brain asks: no data for 3 days' : e.brain === 'insight' ? 'Brain shows a new insight on a card' : 'Brain checks the “I’m ok”') : bo?.action ?? ''}</span>
        </button>
        <button type="button" aria-expanded={open} aria-label={`Details for message ${n}`} onClick={() => setOpen((o) => !o)} className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-4 text-adm-muted hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {e.sheet && <SheetLine s={e.sheet} />}
      {open && (
        <dl className="ml-28 mt-4 grid grid-cols-[84px_minmax(0,1fr)] gap-x-8 gap-y-2 text-11 leading-[1.45] text-adm-ink-2">
          <dt className="text-adm-muted">Action</dt><dd className="text-adm-ink">{bo?.action ?? '—'}</dd>
          <dt className="text-adm-muted">Why</dt><dd>{e.brain ? (e.brain === 'missing' ? 'Added by the brain: no usable reading for 3 days, so it asks instead of assuming.' : e.brain === 'insight' ? 'Iteration 2nd’s one change: the brain made an insight from the person’s data in this chapter and no playbook card carried it, so it opens the After window on its own card.' : 'Added by the brain: the person’s own “ok” compared with their signals.') : bo?.rationale ?? '—'}</dd>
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

/** J408: the change sheet behind a message: one short line, the rows and picks behind the ⓘ. */
function SheetLine({ s }: { s: ChangeSheet }) {
  const shown = s.diagnosis.length + s.experiments.length
  const added = s.added.diagnosis.length + s.added.experiments.length
  const mark = (id: string, list: string[]) => (list.includes(id) ? '✓ ' : '· ')
  return (
    <p data-sim-sheet className="ml-28 mt-2 flex items-center gap-4 text-11 text-adm-ink-2">
      <SlidersHorizontal size={12} aria-hidden="true" />
      <span>Sheet · {shown} suggested · <b className="text-adm-ink">{s.opened ? `${added} added` : 'not opened'}</b></span>
      <InfoTip label="Change sheet">
        <span className="block text-adm-muted">{s.context}</span>
        <span className="mt-4 block font-semibold">From diagnosis</span>
        {s.diagnosis.map((x) => <span key={x.id} className="block">{mark(x.id, s.added.diagnosis)}{x.id} {x.name}{x.replaces ? ` (instead of ${x.replaces.id})` : ''}</span>)}
        <span className="mt-4 block font-semibold">Experiments</span>
        {s.experiments.length ? s.experiments.map((x) => <span key={x.id} className="block">{mark(x.id, s.added.experiments)}{x.id} {x.name}</span>) : <span className="block">None: no AKP for this goal in the catalogue yet.</span>}
        <span className="mt-4 block text-adm-muted">No % shown: no measured effect in the brain. Who adds what is our assumption (seeded).</span>
      </InfoTip>
    </p>
  )
}

/* The business owner's action rows by id, for the Behind-the-scenes details. */
const BoContext = createContext<Map<string, SimData['coverage'][number]>>(new Map())

/* ---------------------------------------------------------- all chapters */

/** Every chapter's thread, fully expanded in one phone, like scrolling the real chat history. */
function AllChapters({ p, onOpen }: { p: Persona; onOpen: (n: number) => void }) {
  const states = useMemo(() => timeline(p), [p])
  const screen = useMemo(() => toAllScreen(p, p.chapters.map((c) => stepsOf(p, c))), [p])
  return (
    <div className="grid gap-12 lg:grid-cols-[var(--sim-phone)_minmax(0,1fr)]" style={{ ['--sim-phone' as string]: `${PHONE_COL}px` }}>
      <SimPhone screen={screen} height={820} onOpen={onOpen} label={`${p.name}: all chapters in the Aurelia chat`} />
      <nav aria-label="Chapters" className="min-w-0">
        <h4 className={`mb-8 ${SIM_H4}`}>Open a chapter</h4>
        <ol className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-4">
          {p.chapters.map((c) => (
            <li key={c.n}>
              <button type="button" onClick={() => onOpen(c.n)} aria-label={`Chapter ${c.n}`} className="flex w-full items-center gap-6 rounded-8 border border-adm-line px-8 py-4 text-left text-12 text-adm-ink hover:bg-adm-hover">
                <span className={`size-8 shrink-0 rounded-2 ${STEP_BG[states[c.n - 1]]}`} aria-label={STEP_LABEL[states[c.n - 1]]} />
                <b className="font-semibold">Ch {c.n}</b><span className="text-adm-muted">· {dayLabel(offerDay(c))}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}

/* ------------------------------------------------------- how it was built */

function HowBuilt({ d, p }: { d: SimData; p: Persona }) {
  const plan = planOf(d, p)
  const len = planLength(p)
  const shapes = Object.keys(d.plans).length
  const covered = d.coverage.filter((c) => Object.values(c.planned).every((x) => x.length)).length
  const reached = d.coverage.filter((c) => c.reached.length).length
  return (
    <Disclosure label="Show how it was built" inner={`${SIM_CARD} grid gap-24 text-12 leading-[1.55] text-adm-ink-2 lg:grid-cols-2`}>
        <div className="flex min-w-0 flex-col gap-8">
          <h3 className={SIM_H4}>Real, simulated, assumed</h3>
          <ul className="flex list-disc flex-col gap-4 pl-16">
            <li><b>Real:</b> the AI brain’s chapter plans, lead practices, AKP kits, steer() and the 2-day tolerance; the business owner’s 100 actions.</li>
            <li><b>Simulated:</b> the 10 people, their replies, check-in scores and play days (seeded rolls, seed “iter1”).</li>
            <li><b>Assumed:</b> talk, tap and play chances per person, and the message wording per action.</li>
            <li><b>Assumed (U294):</b> each person’s daily routine and so every clock time in the phone (day 1 is a Monday; chat in their evening window, the chapter at bedtime or their slot, the check-in right after, insights next morning, reminders at the plan’s 21:00 unless moved). Build cards are derived only where certain: chapter 1 is created, every tweak with a swap rebuilds, each next chapter is prepared before it is offered.</li>
          </ul>
          <h3 className={`mt-8 ${SIM_H4}`}>20 → {len} chapters</h3>
          <p>Each of the business owner’s stages (Mood 1–7, Habit 8–14, Skill 15–20) goes on the brain’s stage of the same name; extra brain chapters repeat the one before (deloads first). {d.control ? 'Where a stage has fewer brain chapters than his, one brain chapter carries several of his in order (merged, shown with +); a stage the plan starts past hands its chapters to the next.' : ''} His chapter 20 always lands on {len}. Strip for {p.badState ? `${p.name}’s plan` : GOALS[p.flip].toLowerCase()}:</p>
          <div className="mt-4 grid gap-1" style={{ gridTemplateColumns: `repeat(${len}, minmax(0, 1fr))` }} aria-label="Business-owner chapter for each brain chapter">
            {Array.from({ length: len }, (_, i) => {
              const m = plan?.map[String(i + 1)]
              const merged = (m?.bos?.length ?? 0) > 1
              return (
                <span key={i} title={`Brain ${i + 1} → BO ${m?.bos?.join(', ') ?? m?.bo}${m?.repeat ? ' (repeat)' : ''}`} className={`flex h-16 items-center justify-center text-[8px] tabular-nums ${m?.repeat ? 'bg-adm-hover text-adm-muted' : merged ? 'bg-adm-gold/30 text-adm-ink' : 'bg-adm-brand-soft text-adm-ink'}`}>
                  {m?.bo}{merged ? '+' : ''}
                </span>
              )
            })}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <h3 className={SIM_H4}>Coverage of actions 001–100</h3>
          <p><b className="text-adm-ink">{covered}/100</b> land on a brain chapter for every plan shape ({shapes}); <b className="text-adm-ink">{reached}/100</b> were reached by at least one person in this run.</p>
          <div className="mt-4 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1" aria-label="Actions reached">
            {d.coverage.map((c) => (
              <span key={c.id} title={`${c.id} · ${c.action} · reached by ${c.reached.length}`} className={`h-10 ${c.reached.length ? 'bg-adm-good' : 'bg-adm-line'}`} style={{ opacity: c.reached.length ? 0.35 + c.reached.length / 15 : 1 }} />
            ))}
          </div>
          <h3 className={`mt-8 ${SIM_H4}`}>AI brain sources</h3>
          <ul className="flex flex-col gap-4">
            {Object.entries(d.brainSources).map(([k, v]) => (
              <li key={k}><code className="text-[10px] text-adm-ink">{k}</code> · {v.split(':')[0]}</li>
            ))}
          </ul>
        </div>
    </Disclosure>
  )
}

/* ------------------------------------------------------------------ page */

/** One persona: header, timeline, and the replay (per chapter, autoplaying) or the whole history. */
function PersonaDetail({ d, it, p, startCh, view, setView }: { d: SimData; it: IterationEntry; p: Persona; startCh: number; view: 'one' | 'all'; setView: (v: 'one' | 'all') => void }) {
  const navigate = useNavigate()
  const stages = useMemo(() => stagesFor(d, p), [d, p])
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
      <PersonaHeader p={p} onSheet={RELEASES.personaSheet ? () => navigate(`/admin/simulation/personas?it=${it.id}&p=${p.id}`) : undefined} />
      <Timeline p={p} stages={stages} current={view === 'one' ? c.n : 0} onPick={openChapter} />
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

export type { SimTab }
const TAB_META: Record<SimTab, { label: string; icon: LucideIcon }> = {
  results: { label: 'Results', icon: ChartColumn },
  simulation: { label: 'Simulation', icon: Play },
  learning: { label: 'Learning', icon: Scale },
  data: { label: 'Data used', icon: Database },
  next: { label: 'Next iteration', icon: SkipForward },
  math: { label: 'Loop & math', icon: Sigma },
}
/** The tabs come from the registry: every tab any iteration has a module on (U309). */
const TABS = boardTabs().map((id) => ({ id, ...TAB_META[id] }))

function TabBar({ tab, setTab }: { tab: SimTab; setTab: (t: SimTab) => void }) {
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

/* ------------------------------------------- app-exploration runs (J457 / U350) */

/** App-exploration runs the board can show (`?app=<key>`): the phone then switches between the real app and the chat. */
const APP_RUNS: Record<string, () => Promise<AppRunSample>> = {
  'app-dry': () => import('../../sim/app/samples/app-dry.json').then((m) => m.default as unknown as AppRunSample),
}
const MergedReplay = lazy(() => import('./SimulationMergedReplay').then((m) => ({ default: m.MergedReplay })))

/** One person's chat steps on the board's own clock, for the merged timeline. */
function chatMarks(p: Persona): { marks: ChatMark[]; steps: Map<number, SimStep[]> } {
  const marks: ChatMark[] = []
  const steps = new Map<number, SimStep[]>()
  for (const c of p.chapters) {
    const st = stepsOf(p, c)
    steps.set(c.n, st)
    const stamps = stampChapter(p, c, st)
    st.forEach((x, i) => {
      const t = stamps[i]
      if (!t || x.k === 'silent') return
      const line = x.k === 'ai' ? x.e.text : x.k === 'user' ? x.text : x.k === 'reminder' ? `Reminder · ${x.text}` : x.k === 'player' ? `Chapter ${c.n} · ${x.ok ? 'played' : 'not played'}` : x.k === 'build' ? BUILD_LABEL[x.reason] : x.k === 'steer' ? x.text : x.k === 'end' ? x.text : ''
      marks.push({ ch: c.n, i, day: t.day, at: t.at, line: `Ch ${c.n} · ${line}` })
    })
  }
  return { marks, steps }
}

function MergedPerson({ run, p }: { run: AppRunSample; p: Persona }) {
  const { marks, steps } = useMemo(() => chatMarks(p), [p])
  const renderChat = useCallback((ch: number, shown: number) => {
    const c = p.chapters.find((x) => x.n === ch)!
    return <SimPhone screen={toScreen(p, c, steps.get(ch) ?? [], shown, false)} height={760} label={`${p.name}, chapter ${ch}: the Aurelia chat`} />
  }, [p, steps])
  return (
    <Suspense fallback={<p className="text-12 text-adm-muted">Loading the app replay…</p>}>
      <MergedReplay run={run} pid={p.id} name={p.name} chat={marks} renderChat={renderChat} />
    </Suspense>
  )
}

function Board({ d, it, tab, setTab, appRun }: { d: SimData; it: IterationEntry; tab: SimTab; setTab: (t: SimTab) => void; appRun?: AppRunSample | null }) {
  const iterationLabel = it.label
  const hasLog = it.modules.includes('realtimeLog')
  const [sel, setSel] = useState({ pid: d.personas[0].id, ch: 1, nonce: 0 })
  const p = d.personas.find((x) => x.id === sel.pid) ?? d.personas[0]
  const [view, setView] = useState<'one' | 'all'>('one')
  const [logCh, setLogCh] = useState(1)
  const [logMoments, setLogMoments] = useState(0)
  const onLog = useCallback((ch: number, n: number) => { setLogCh(ch); setLogMoments(n) }, [])
  const detailRef = useRef<HTMLDivElement>(null)
  const byId = useMemo(() => new Map(d.coverage.map((c) => [c.id, c])), [d])
  const loop = useMemo(() => runLoop(d), [d])
  const moments = useMemo(() => scoredMoments(loop, p.id), [loop, p.id])

  const pick = (id: string, ch = 1) => {
    setSel((x) => ({ pid: id, ch, nonce: x.nonce + 1 }))
    setView('one')
    if (tab !== 'simulation') setTab('simulation')
    detailRef.current?.scrollIntoView?.({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <BoContext.Provider value={byId}>
    <IterationScope it={it}>
    <style>{SIM_CSS}</style>
    <TabBar tab={tab} setTab={setTab} />
    <div role="tabpanel" id={`sim-panel-${tab}`} aria-labelledby={`sim-tab-${tab}`}>
    {!tabMeasured(it, tab) && <NotMeasured className="mt-16" label={TAB_META[tab].label} />}
    {tab === 'results' && tabMeasured(it, tab) && (
      // U313 (J420): six groups, the answer first. U317 (J424): one heading scale, 48px between groups, 20px inside.
      <div className={SIM_TAB} data-sim-results>
        <SimSection id="verdict" icon={Scale} title="Verdict vs previous" sub="Better, worse or the same as the iteration before, by the rule written before the run."
          moreLabel="every measure, seed by seed"
          more={<>
            <Mod id="vsBaseline"><VsBaseline d={d} /></Mod>
            <Mod id="improvement"><ImprovementVerdict d={d} /></Mod>
            <Mod id="expectedActual"><ExpectedActual d={d} /></Mod>
            <Mod id="ablations"><Ablations d={d} /></Mod>
          </>}>
          <VerdictHeader d={d} it={it} />
          {hasModule(it, 'featureNeeds') && <TopNeedLine d={d} />}
          <Mod id="changes"><IterationChangesBlock d={d} /></Mod>
        </SimSection>
        {d.series === 'B' && reportOf(it.id) && (
          <SimSection id="library" icon={Target} title="Why, coverage and headroom" sub="Why the step landed where it did, what the run covered, and how far it is from the simulation’s ceiling.">
            <Mod id="why"><WhyCard r={reportOf(it.id)!} /></Mod>
            <Mod id="coverage"><CoverageCard r={reportOf(it.id)!} /></Mod>
            <Mod id="headroom"><HeadroomCard r={reportOf(it.id)!} /></Mod>
          </SimSection>
        )}
        {d.series === 'B' && (
          <SimSection id="owner" icon={CircleDollarSign} title="The business owner’s metrics" sub="The Cost report’s four, from this run, beside the report. Cost is shown, never judged.">
            <OwnerMetrics d={d} it={it} onWatch={() => setTab('simulation')} />
          </SimSection>
        )}
        <SimSection id="people" icon={Users} title="People’s outcomes" sub="Who reached the goal, how they felt, who was paused for safety and who stopped."
          moreLabel="goals, exchanges, safety"
          more={<>
            <Mod id="goals"><GoalsVsRun d={d} /></Mod>
            <Mod id="replyVariety"><ReplyVariety d={d} /></Mod>
            <Mod id="safety"><SafetyLine d={d} /></Mod>
          </>}>
          <RealityNote d={d} />
          <Mod id="outcomes">
            <div className={`${SIM_CARD} grid gap-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`} aria-label="Iteration summary">
              <div className="min-w-0">
                <h3 className={`mb-12 ${SIM_H3}`}>Outcome of the 10 people <span className="text-13 font-normal text-adm-muted">· {iterationLabel}</span></h3>
                <OutcomeBar d={d} onPick={(id) => pick(id)} />
              </div>
              <div className="min-w-0">
                <h3 className={`mb-12 ${SIM_H3}`}>What we learnt</h3>
                <Learnt d={d} onCite={(id, ch) => pick(id, ch)} />
              </div>
            </div>
          </Mod>
          <Mod id="values"><IterationValues d={d} only={PEOPLE_VALUES} /></Mod>
          {hasModule(it, 'wayBack') && <WayBackCard d={d} />}
          {hasModule(it, 'lifeView') && <LifeViewCard d={d} />}
        </SimSection>
        <SimSection id="ai" icon={Bot} title="How the AI performed" sub="How its forecasts and picks did against what really happened in the run."
          moreLabel="predictions, learning, agents, data sources"
          more={<>
            <Mod id="predictions"><Predictions d={d} /></Mod>
            <Mod id="velocity"><VelocityDensity d={d} /></Mod>
            <Mod id="poolDiagnosis"><PoolDiagnosis d={d} /></Mod>
            <Mod id="insightAgent"><InsightAgentScore d={d} /></Mod>
            {d.series === 'B' && <Mod id="dataSources"><SeriesBSummary d={d} onPick={(id, ch) => pick(id, ch)} /></Mod>}
          </>}>
          <Mod id="values"><IterationValues d={d} only={AI_VALUES} /></Mod>
          <Mod id="scoreCost"><ScoreAndCost d={d} r={loop} onPick={(id) => pick(id)} part="score" /></Mod>
        </SimSection>
        <SimSection id="needs" icon={ListChecks} title="Feature needs" sub="What the run shows the product needs or should build. Proposals only.">
          <Mod id="featureNeeds"><FeatureNeeds d={d} /></Mod>
        </SimSection>
        <SimSection id="cost" icon={Coins} title="Cost" sub="AI cost per chapter and per StateFlip. An estimate: chapter builds only (chat not priced)."
          moreLabel="every cost tile, per person"
          more={<Mod id="scoreCost"><ScoreAndCost d={d} r={loop} onPick={(id) => pick(id)} part="cost" /></Mod>}>
          <Mod id="values"><IterationValues d={d} only={COST_VALUES} /></Mod>
        </SimSection>
        <SimSection id="caveats" icon={CircleAlert} title="Caveats" sub="What these numbers are, and what they are not.">
          <Caveats d={d} it={it} />
        </SimSection>
      </div>
    )}
    {tab === 'simulation' && tabMeasured(it, tab) && (
      <div className={SIM_TAB}>
        <SimSection id="chats" icon={Users} title="People and their chats" sub="Pick a person, then replay their chat chapter by chapter." label="Personas and their chats">
          <div className="grid min-w-0 gap-20 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-[calc(var(--staging-bar,0px)+16px)] lg:self-start">
              <PersonaList d={d} selected={p.id} onSelect={(id) => pick(id)} />
            </aside>
            <div ref={detailRef} className="flex min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] flex-col gap-16 rounded-12 border border-adm-line bg-adm-surface px-16 py-16 lg:px-20">
              {appRun ? <MergedPerson key={p.id} run={appRun} p={p} /> : <PersonaDetail key={`${p.id}-${sel.nonce}`} d={d} it={it} p={p} startCh={sel.ch} view={view} setView={setView} />}
            </div>
          </div>
        </SimSection>
        <SimSection id="moments" icon={Activity} title={`What happened, moment by moment · ${p.name}`} sub="The real-time log, the agents behind each moment, the wellness map and the AI’s own ideas.">
          <div role="group" className="grid min-w-0 gap-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" aria-label="Log and graph">
            <Mod id="realtimeLog"><RealtimeLog key={p.id} d={d} p={p} onChapter={onLog} /></Mod>
            <Mod id="agentGraph"><AgentGraph p={p} ch={logCh} /></Mod>
          </div>
          <Mod id="wellnessMap"><SessionWellnessMap p={p} moments={moments} upTo={logCh} shown={hasLog ? logMoments : undefined} /></Mod>
          <Mod id="aiIdeas"><AiIdeas ideas={personaIdeas(p, moments)} title={`The AI’s own ideas · ${p.name}`} /></Mod>
        </SimSection>
        <SimSection id="built" icon={Hammer} title="How this was built" sub="What is real, simulated or assumed, and how chapters and actions were mapped.">
          <HowBuilt d={d} p={p} />
        </SimSection>
      </div>
    )}
    {tab === 'learning' && tabMeasured(it, tab) && <LearningTab d={d} load={it.variant} />}
    {tab === 'data' && tabMeasured(it, tab) && <DataUsed d={d} life={<Mod id="lifeEvents"><LifeEvents d={d} /></Mod>} />}
    {tab === 'math' && tabMeasured(it, tab) && <LoopMathTab />}
    {tab === 'next' && tabMeasured(it, tab) && <NextIteration d={d} r={loop} it={it} lead={RELEASES.checkinPilot && it.id === DEFAULT_ITERATION.id ? <PilotNextStep /> : undefined} extra={d.iteration && <IdeasVsBaseline d={d} />} />}
    </div>
    </IterationScope>
    </BoContext.Provider>
  )
}

const isTab = (x: string | null): x is SimTab => (TAB_ORDER as (string | null)[]).includes(x)

export function SimulationBoardPage() {
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab')
  const tab: SimTab = isTab(tabParam) ? tabParam : 'results'
  const setTab = (t: SimTab) => setParams((q) => { const n = new URLSearchParams(q); n.set('tab', t); return n }, { replace: true })
  // U313: the iteration can be linked (`?it=`); an old id (Iteration 4th (rerun)) resolves to the iteration it is now part of.
  const itParam = params.get('it')
  const itId = resolveIterationId(itParam ?? DEFAULT_ITERATION.id)
  // J447: `?trend=fixture30` shows the header trend on a synthetic N-step fixture (review only; never on production).
  const fixtureN = BUILD.environment !== 'production' ? Number(params.get('trend')?.match(/^fixture(\d+)$/)?.[1] ?? 0) : 0
  const trendFixture = useMemo(() => (fixtureN ? makeTrendFixture(fixtureN) : null), [fixtureN])
  const setItId = (id: string) => setParams((q) => { const n = new URLSearchParams(q); n.set('it', id); return n }, { replace: true })
  const it = ITERATIONS.find((x) => x.id === itId) ?? DEFAULT_ITERATION
  // J437: the progress summary opens from the header button or from the URL (`?summary=1`), so it can be shared.
  const summary = params.get('summary') === '1'
  const setSummary = (on: boolean) => setParams((q) => { const n = new URLSearchParams(q); if (on) n.set('summary', '1'); else n.delete('summary'); return n }, { replace: true })
  const [data, setData] = useState<{ id: string; d: SimData } | null>(null)
  const [error, setError] = useState(false)
  // J457: an app-exploration run (`?app=app-dry`) puts the app on the phone beside the chat; without it nothing changes.
  const appKey = params.get('app')
  const [appLoaded, setAppLoaded] = useState<{ key: string; run: AppRunSample } | null>(null)
  const appRun = appKey && appLoaded?.key === appKey ? appLoaded.run : null
  useEffect(() => {
    let live = true
    const load = appKey ? APP_RUNS[appKey] : undefined
    if (load && appKey) load().then((run) => { if (live) setAppLoaded({ key: appKey, run }) })
    return () => { live = false }
  }, [appKey])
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
        description="10 made-up people use Aurelia, chapter by chapter. Tap anyone to see their chat."
        actions={
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-8">
            <label className="sr-only" htmlFor="sim-iteration">Iteration</label>
            <select id="sim-iteration" value={it.id} onChange={(e) => setItId(e.target.value)} className="h-30 w-full min-w-0 max-w-full sm:w-auto rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink">
              {ITERATIONS.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.ran}</option>)}
            </select>
            <span className="inline-flex items-center gap-4 rounded-full bg-adm-warning/18 px-8 py-2 text-11 font-medium text-adm-ink">
              <Sparkles size={11} aria-hidden="true" /> Simulated · not real users
            </span>
            <SummaryButton open={summary} onOpen={() => setSummary(true)} />
            {RELEASES.personaSheet && (
              <Link to={`/admin/simulation/personas?it=${it.id}`} data-personas-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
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
            {RELEASES.sim9 && (
              <Link to="/admin/simulation/9" data-sim9-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
                <FlaskConical size={13} aria-hidden="true" /> 9th · 20 people
              </Link>
            )}
            {RELEASES.sim10 && (
              <Link to="/admin/simulation/10" data-sim10-link className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
                <FlaskConical size={13} aria-hidden="true" /> 10th · asks first
              </Link>
            )}
          </div>
        }
      />
      <HeaderTrend selected={trendFixture ? (trendFixture.steps.some((x) => x.id === itParam) ? itParam! : trendFixture.steps.at(-1)!.id) : it.id} onSelect={setItId} trend={trendFixture ?? undefined} />
      <ProgressSummarySheet open={summary} onClose={() => setSummary(false)} />
      {error ? (
        <p className="mt-16 text-13 text-adm-critical-ink">The iteration data could not be loaded.</p>
      ) : data && data.id === it.id ? (
        <>
          {it.model && (
            <p data-sim-model className="mt-12 flex items-center gap-4 text-12 text-adm-ink-2">
              {it.model}
              {it.detail && <InfoTip label="this run">{it.detail}</InfoTip>}
            </p>
          )}
          {appRun && (
            <p data-app-run={appRun.key} className="mt-12 inline-flex items-center gap-4 rounded-full border border-dashed border-[#B86E00]/50 bg-[#FFF6E5] px-8 py-2 text-12 font-semibold text-[#8A5200]">
              {appRun.label} · app seed {appRun.seed} · the chat is {appRun.chatIteration}
            </p>
          )}
          {appRun?.heldNotes && <HeldNotesCard notes={appRun.heldNotes} />}
          <Board d={data.d} it={it} tab={tab} setTab={setTab} appRun={appRun} />
        </>
      ) : (
        <p className="mt-16 text-13 text-adm-muted">Loading {it.label}…</p>
      )}
    </div>
  )
}
