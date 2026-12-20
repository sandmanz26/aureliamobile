import {
  Activity,
  ArrowDown,
  ArrowRight,
  BedDouble,
  Blocks,
  Brain,
  BrainCircuit,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CloudMoon,
  CloudRain,
  Compass,
  CreditCard,
  DoorOpen,
  FileText,
  Gauge,
  Hammer,
  Heart,
  HeartPulse,
  ListOrdered,
  Lock,
  MapPin,
  Megaphone,
  Moon,
  Palette,
  Repeat,
  Route,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Sunrise,
  Target,
  TrendingUp,
  Users,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Fragment, useMemo, type ReactNode } from 'react'
import {
  CORE_FNS,
  FUNCTION_LABEL,
  brainMetrics,
  functionChance,
  pct as brainPct,
  rankFeatures,
  stageChance,
  topThreeEffect,
  type BrainMetric,
  type Effort,
  type FunctionId,
} from '../../data/aiBrain'
import { STAGES as BIZ_STAGES, biggestLeak, stageStatus, type FunnelMetric, type StageId as BizStageId } from '../../data/businessFunnel'
import { FIVE_DIMENSIONS, type Dimension } from '../../data/dimensions'
import { LINKS, linkCounts, nodeCounts } from '../../data/healingMap'
import { conditionsV4 } from '../../data/personaConditionV4'
import { generatePersonasV4 } from '../../data/personasV4'
import { stageShort } from '../../data/reportSummaries'
import { cascade, type BuildState, type Domain } from '../../data/sessionBuilder'
import { BAD_SCORE, GOOD_SCORE, LAYER_TEXT, MILESTONES, STATES, type MilestoneId } from '../../data/stateFlipSleep'
import { DEFAULT_FLIP, therapeuticFunnel, type FunnelStage } from '../../data/therapeuticFunnel'
import { screensFor, type JourneyMap } from '../../data/userJourney'

/*
 * The AI brain pages' Summary visuals (U161, J216). The business owner found
 * the AI brain "heavy to read" and asked for icons and diagrams, so each page
 * opens on one small picture of its idea: the five functions and how they
 * feed each other, the bad → X → Y → Z → good steps, a funnel, the three
 * stages of a script, the five areas of life, the journey, the business steps
 * and the evidence behind the Wellness map. Everything is worked out from the
 * same data modules the Detail tab reads; every colour is an admin token, so
 * both themes work. Lucide icons only, inline SVG, no chart library.
 */

const pct = (x: number) => `${Math.round(x * 100)}%`
const n0 = (x: number) => (Math.round(x * 10) / 10).toFixed(x < 10 ? 1 : 0)

/* ---------------------------------------------------------------- shared */

/** A small heading inside a visual, with its icon. */
function VisualTitle({ icon: Icon, children, aside }: { icon: LucideIcon; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-2">
      <h3 className="flex items-center gap-8 text-14 font-semibold text-adm-ink">
        <Icon size={16} aria-hidden="true" className="shrink-0 text-adm-ink-2" />
        {children}
      </h3>
      {aside && <span className="text-12 text-adm-ink-2">{aside}</span>}
    </div>
  )
}

/** An icon and a short label, for the chips under a ranked item. */
function Chip({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-4 whitespace-nowrap rounded-full border border-adm-line bg-adm-bg px-8 py-2 text-12 text-adm-ink-2">
      <Icon size={12} aria-hidden="true" className="shrink-0" />
      {children}
    </span>
  )
}

/** An icon in a round tile. */
function IconDot({ icon: Icon, size = 36 }: { icon: LucideIcon; size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-bg text-adm-ink" style={{ width: size, height: size }} aria-hidden="true">
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.75} />
    </span>
  )
}

/** The gauge ring as SVG parts, so it can sit inside a larger diagram. */
function RingParts({ cx, cy, r, value }: { cx: number; cy: number; r: number; value: number }) {
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={6} className="stroke-adm-line" />
      {v > 0 && (
        <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${Math.max(c * v, 0.1)} ${c}`} transform={`rotate(-90 ${cx} ${cy})`} className="stroke-adm-s1" />
      )}
      <text x={cx} y={cy} dy="0.35em" textAnchor="middle" className="fill-adm-ink text-13 font-semibold tabular-nums">
        {brainPct(v)}
      </text>
    </g>
  )
}

function Ring({ value, label, size = 56 }: { value: number; label: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0">
      <RingParts cx={size / 2} cy={size / 2} r={size / 2 - 5} value={value} />
    </svg>
  )
}

/** Arrow between steps: down on a phone, right from lg. */
function StepArrow() {
  return (
    <span className="flex shrink-0 items-center justify-center self-center text-adm-muted" aria-hidden="true">
      <ArrowDown size={16} className="lg:hidden" />
      <ArrowRight size={16} className="hidden lg:block" />
    </span>
  )
}

/** How far a value is towards its goal: a bar to the goal, filled to now. */
function GoalBar({ share, label, share100 = false }: { share: number; label: string; share100?: boolean }) {
  const v = Math.max(0, Math.min(1, share))
  return (
    <span role="img" aria-label={label} className="relative block h-8 w-full overflow-hidden rounded-full bg-adm-line">
      <span className={`absolute inset-y-0 left-0 rounded-full ${v >= 1 && !share100 ? 'bg-adm-good' : 'bg-adm-s1'}`} style={{ width: `${Math.max(v * 100, 2)}%` }} />
    </span>
  )
}

/* ----------------------------------------------------- AI brain: overview */

const FN_ICON: Record<FunctionId, LucideIcon> = { wellness: HeartPulse, product: Smartphone, business: TrendingUp, brand: Megaphone, analysis: BrainCircuit }
const FN_ROLE: Record<FunctionId, string> = {
  wellness: 'Bad state to good',
  product: 'The app people use',
  business: 'Paying and staying',
  brand: 'Brings people in',
  analysis: 'Learns what works',
}
const FN_WAIT: Partial<Record<FunctionId, string>> = { brand: 'No goal yet: waiting for the sheet', analysis: 'No goal yet: learns from use' }

const NW = 210
const NH = 100
const POS: Record<FunctionId, { x: number; y: number }> = {
  brand: { x: 110, y: 64 },
  wellness: { x: 450, y: 64 },
  product: { x: 790, y: 64 },
  analysis: { x: 282, y: 262 },
  business: { x: 618, y: 262 },
}
const FEEDS: { from: FunctionId; to: FunctionId; label: string; dx?: number; dy?: number }[] = [
  { from: 'brand', to: 'wellness', label: 'brings people in', dy: -10 },
  { from: 'wellness', to: 'product', label: 'they feel better', dy: -10 },
  { from: 'product', to: 'business', label: 'they come back and pay', dx: 78, dy: 4 },
  { from: 'business', to: 'wellness', label: 'money funds more help', dx: 76, dy: 4 },
  { from: 'analysis', to: 'wellness', label: 'learns what works', dx: -78, dy: 4 },
  { from: 'business', to: 'analysis', label: 'results', dy: -10 },
]

function edge(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.min(dx ? (NW / 2 + 8) / Math.abs(dx) : Infinity, dy ? (NH / 2 + 8) / Math.abs(dy) : Infinity)
  return { x1: a.x + dx * t, y1: a.y + dy * t, x2: b.x - dx * t, y2: b.y - dy * t }
}

interface FnNode {
  fn: FunctionId
  chance: number | null
  met: number
  total: number
}

function fnNodes(metrics: BrainMetric[]): FnNode[] {
  return (['brand', 'wellness', 'product', 'analysis', 'business'] as FunctionId[]).map((fn) => {
    const own = metrics.filter((m) => m.fn === fn)
    return { fn, chance: CORE_FNS.includes(fn) ? functionChance(metrics, fn) : null, met: own.filter((m) => stageChance(m) >= 1).length, total: own.length }
  })
}

const goalLine = (n: FnNode) => FN_WAIT[n.fn] ?? `${n.met} of ${n.total} goals met`

function FunctionsDiagram({ nodes }: { nodes: FnNode[] }) {
  const aria = `Diagram of the five functions. ${FEEDS.map((f) => `${FUNCTION_LABEL[f.from]} to ${FUNCTION_LABEL[f.to]}: ${f.label}`).join('. ')}. ${nodes
    .filter((n) => n.chance !== null)
    .map((n) => `${FUNCTION_LABEL[n.fn]}: ${brainPct(n.chance!)} of target reached, ${goalLine(n)}`)
    .join('. ')}.`
  return (
    <>
      <svg viewBox="0 0 900 326" role="img" aria-label={aria} className="mx-auto hidden h-auto w-full max-w-[900px] lg:block" data-brain-diagram>
        <defs>
          <marker id="brain-feed-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-adm-muted" />
          </marker>
        </defs>
        {FEEDS.map((f) => {
          const e = edge(POS[f.from], POS[f.to])
          return (
            <g key={`${f.from}-${f.to}`}>
              <line {...e} strokeWidth={1.75} className="stroke-adm-muted" markerEnd="url(#brain-feed-arrow)" />
              <text
                x={(e.x1 + e.x2) / 2 + (f.dx ?? 0)}
                y={(e.y1 + e.y2) / 2 + (f.dy ?? 0)}
                textAnchor="middle"
                strokeWidth={6}
                strokeLinejoin="round"
                paintOrder="stroke"
                className="fill-adm-ink-2 stroke-adm-surface text-13"
              >
                {f.label}
              </text>
            </g>
          )
        })}
        {nodes.map((n) => {
          const p = POS[n.fn]
          const Icon = FN_ICON[n.fn]
          const x0 = p.x - NW / 2
          const y0 = p.y - NH / 2
          const waiting = n.chance === null
          return (
            <g key={n.fn} data-fn={n.fn}>
              <rect x={x0} y={y0} width={NW} height={NH} rx={12} strokeWidth={1.5} strokeDasharray={waiting ? '5 4' : undefined} className={`fill-adm-surface ${waiting ? 'stroke-adm-axis' : 'stroke-adm-ink-2'}`} />
              <Icon x={x0 + 14} y={y0 + 14} width={22} height={22} strokeWidth={1.75} className="text-adm-ink" aria-hidden="true" />
              <text x={x0 + 44} y={y0 + 31} className="fill-adm-ink text-16 font-semibold">
                {FUNCTION_LABEL[n.fn]}
              </text>
              <text x={x0 + 14} y={y0 + 60} className="fill-adm-ink-2 text-13">
                {FN_ROLE[n.fn]}
              </text>
              <text x={x0 + 14} y={y0 + 82} className="fill-adm-ink-2 text-13">
                {waiting ? 'No goal yet' : goalLine(n)}
              </text>
              {!waiting && <RingParts cx={x0 + NW - 34} cy={p.y + 6} r={24} value={n.chance!} />}
            </g>
          )
        })}
      </svg>
      <div className="flex flex-col gap-8 lg:hidden">
        <ul className="grid gap-8 sm:grid-cols-2">
          {nodes.map((n) => (
            <li key={n.fn} className={`flex min-w-0 items-center gap-12 rounded-12 border bg-adm-surface p-12 ${n.chance === null ? 'border-dashed border-adm-axis' : 'border-adm-line'}`}>
              <IconDot icon={FN_ICON[n.fn]} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-14 font-semibold text-adm-ink">{FUNCTION_LABEL[n.fn]}</span>
                <span className="text-12 text-adm-ink-2">{FN_ROLE[n.fn]}</span>
                <span className="text-12 text-adm-ink-2">{goalLine(n)}</span>
              </span>
              {n.chance !== null && <Ring value={n.chance} label={`${FUNCTION_LABEL[n.fn]}: ${brainPct(n.chance)} of its targets reached`} size={56} />}
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-4 text-12 text-adm-ink-2" aria-label="How the functions feed each other">
          {FEEDS.map((f) => (
            <li key={`${f.from}-${f.to}`} className="flex flex-wrap items-center gap-6">
              <span className="font-semibold text-adm-ink">{FUNCTION_LABEL[f.from]}</span>
              <ArrowRight size={12} aria-hidden="true" />
              <span className="font-semibold text-adm-ink">{FUNCTION_LABEL[f.to]}</span>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

const fmtMetric = (m: BrainMetric, v: number) => (m.unit === 'usd' ? `$${v.toFixed(2)}` : m.unit === 'count' ? `${Math.round(v)}` : pct(v))

function ChanceExplainer({ metrics }: { metrics: BrainMetric[] }) {
  const weakest = [...CORE_FNS].sort((a, b) => functionChance(metrics, a) - functionChance(metrics, b))[0]
  const m = metrics.filter((x) => x.fn === weakest && x.better === 'up').sort((a, b) => stageChance(a) - stageChance(b))[0]
  if (!m) return null
  const s = stageChance(m)
  return (
    <section className="flex min-w-0 flex-col gap-10 self-start rounded-12 border border-adm-line bg-adm-bg p-14" data-chance-explainer>
      <VisualTitle icon={Gauge}>What “share of target reached” means</VisualTitle>
      <p className="text-13 text-adm-ink-2">
        Example from {FUNCTION_LABEL[weakest]}: <span className="font-semibold text-adm-ink">{m.label}</span>
      </p>
      <div className="flex flex-col gap-4">
        <GoalBar share={s} label={`Now ${fmtMetric(m, m.current)}, goal ${fmtMetric(m, m.target)}: ${pct(s)} of the way`} />
        <div className="flex justify-between text-12 tabular-nums text-adm-ink-2">
          <span>
            Now <span className="font-semibold text-adm-ink">{fmtMetric(m, m.current)}</span>
          </span>
          <span>
            Goal <span className="font-semibold text-adm-ink">{fmtMetric(m, m.target)}</span>
          </span>
        </div>
      </div>
      <p className="text-13 text-adm-ink">
        That is {pct(s)} of the way to the goal. It is not a probability: it says how far we are, not how likely we are to get there.
      </p>
      <p className="text-13 text-adm-ink-2">An area’s share multiplies its steps, so one weak step pulls the whole area down.</p>
    </section>
  )
}

const EFFORT_WORD: Record<Effort, string> = { S: 'small', M: 'medium', L: 'large' }

function FeatureRanks() {
  const ranked = useMemo(() => rankFeatures(), [])
  const t3 = useMemo(() => topThreeEffect(), [])
  const top = ranked.slice(0, 5)
  const max = Math.max(...top.map((f) => f.score), 0.0001)
  return (
    <section className="flex min-w-0 flex-col gap-10" data-feature-ranks>
      <VisualTitle icon={ListOrdered} aside={`Top 3 together, ${FUNCTION_LABEL[weakestOf(t3.before)]}: ${brainPct(t3.before[weakestOf(t3.before)])} → ${brainPct(t3.after[weakestOf(t3.before)])} of target`}>
        What to build next, best value first
      </VisualTitle>
      <ol className="flex flex-col gap-8">
        {top.map((f, i) => (
          <li key={f.id} className={`flex min-w-0 gap-10 rounded-8 border p-10 ${i < 3 ? 'border-adm-ink-2 bg-adm-surface' : 'border-adm-line bg-adm-surface'}`}>
            <span className={`flex size-24 shrink-0 items-center justify-center rounded-full text-12 font-semibold tabular-nums ${i < 3 ? 'bg-adm-ink text-adm-surface' : 'bg-adm-bg text-adm-ink'}`} aria-label={`Rank ${i + 1}`}>
              {i + 1}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-6">
              <span className="text-13 font-semibold leading-snug text-adm-ink">{f.name}</span>
              <span className="flex flex-wrap gap-6">
                <Chip icon={Zap}>Impact +{(f.impactTotal * 100).toFixed(1)} points</Chip>
                <Chip icon={ShieldCheck}>{Math.round(f.confidence * 100)}% sure</Chip>
                <Chip icon={Hammer}>Effort: {EFFORT_WORD[f.effort]}</Chip>
              </span>
              <span className="block h-4 rounded-full bg-adm-line" aria-hidden="true">
                <span className="block h-4 rounded-full bg-adm-s1" style={{ width: `${Math.max((f.score / max) * 100, 3)}%` }} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-12 text-adm-ink-2">Value for effort = impact × how sure we are ÷ effort. All {ranked.length} ideas, with the sums, are in Detail.</p>
    </section>
  )
}

/** The core function furthest from its targets. */
const weakestOf = (shares: Record<FunctionId, number>) => [...CORE_FNS].sort((a, b) => shares[a] - shares[b])[0]

/** AI brain Overview: the five functions, what "share of target reached" means, and what to build next. */
export function AiBrainVisual() {
  const metrics = useMemo(() => brainMetrics(), [])
  const nodes = useMemo(() => fnNodes(metrics), [metrics])
  return (
    <div className="flex min-w-0 flex-col gap-16" data-visual="ai-brain">
      <VisualTitle icon={Share2} aside="Ring: share of target reached · dashed: no goal yet">
        The five parts of the AI brain, and how they feed each other
      </VisualTitle>
      <FunctionsDiagram nodes={nodes} />
      <div className="grid min-w-0 gap-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ChanceExplainer metrics={metrics} />
        <FeatureRanks />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- StateFlips */

const MILESTONE_ICON: Record<MilestoneId, LucideIcon> = { X: Wind, Y: BedDouble, Z: Moon }

/** StateFlips: bad sleep → X → Y → Z → good sleep that lasts, with the score and the share who get there. */
export function FlipStepsVisual() {
  const f = useMemo(() => therapeuticFunnel(DEFAULT_FLIP), [])
  const at = (id: string) => f.stages.find((s) => s.id === id)!
  const steps: { key: string; icon: LucideIcon; tag: string; title: string; score: string; share: number; note: string }[] = [
    { key: 'bad', icon: CloudMoon, tag: 'Start', title: STATES.bad.title, score: `Score ${BAD_SCORE}`, share: 1, note: 'Everyone who starts (risk-flagged people are sent to help)' },
    ...MILESTONES.map((m) => ({
      key: m.id,
      icon: MILESTONE_ICON[m.id],
      tag: m.id === 'Z' ? 'Z · the flip' : m.id,
      title: m.title,
      score: `Score ${m.threshold}+`,
      share: at(m.id).ofStarts,
      note: `get here · ${LAYER_TEXT[m.layer].name}: ${LAYER_TEXT[m.layer].pace}`,
    })),
    { key: 'good', icon: Sunrise, tag: 'Lasts', title: `${STATES.good.title}, 12 weeks on`, score: `Score ${GOOD_SCORE}+`, share: at('holds').ofStarts, note: 'still good · assumed until the pilot' },
  ]
  return (
    <div className="flex min-w-0 flex-col gap-12" data-visual="stateflips">
      <VisualTitle icon={Route} aside="Sleep score: 0 to 100, from the morning check-in">
        From bad sleep to good sleep, one step at a time
      </VisualTitle>
      <ol className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-stretch">
        {steps.map((s, i) => (
          <Fragment key={s.key}>
            {i > 0 && <StepArrow />}
            <li className={`flex min-w-0 flex-col gap-8 rounded-12 border p-12 lg:flex-1 ${s.key === 'Z' ? 'border-2 border-adm-ink-2' : 'border-adm-line'} bg-adm-surface`} data-step={s.key}>
              <span className="flex items-center justify-between gap-6">
                <IconDot icon={s.icon} size={32} />
                <span className="rounded-full bg-adm-bg px-8 py-2 text-12 font-semibold text-adm-ink">{s.tag}</span>
              </span>
              <span className="text-13 font-semibold leading-snug text-adm-ink">{s.title}</span>
              <span className="text-12 text-adm-ink-2">{s.score}</span>
              <span className="mt-auto flex flex-col gap-4">
                <span className="text-20 font-semibold leading-tight tabular-nums text-adm-ink">{pct(s.share)}</span>
                <span className="text-12 text-adm-ink-2">{s.note}</span>
                <GoalBar share={s.share} share100 label={`${pct(s.share)} of people reach ${s.title}`} />
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
    </div>
  )
}

/* ---------------------------------------------------- Therapeutic funnel */

/** Therapeutic funnel: one centred bar per stage, narrowing as people drop off. */
export function FunnelVisual({ flipId }: { flipId: string }) {
  const f = useMemo(() => therapeuticFunnel(flipId), [flipId])
  return (
    <div className="flex min-w-0 flex-col gap-12" data-visual="therapeutic-funnel">
      <VisualTitle icon={Activity} aside={<FunnelLegend />}>
        Where people drop off on the way to feeling good
      </VisualTitle>
      <ol className="flex min-w-0 flex-col gap-4" aria-label={`Funnel for ${f.flip.title}`}>
        {f.stages.map((s, i) => (
          <FunnelRow key={s.id} s={s} first={i === 0} biggest={s.id === f.biggestDrop.id} />
        ))}
      </ol>
    </div>
  )
}

function FunnelLegend() {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-12 gap-y-2">
      <span className="inline-flex items-center gap-4">
        <span className="h-8 w-14 rounded-2 bg-adm-s1" aria-hidden="true" /> Worked out
      </span>
      <span className="inline-flex items-center gap-4">
        <span className="h-8 w-14 rounded-2 bg-adm-s4" aria-hidden="true" /> Assumed
      </span>
    </span>
  )
}

function FunnelRow({ s, first, biggest }: { s: FunnelStage; first: boolean; biggest: boolean }) {
  return (
    <li className="flex min-w-0 flex-col gap-2" data-stage={s.id}>
      {!first && (
        <span className={`text-center text-12 tabular-nums ${biggest ? 'font-semibold text-adm-critical-ink' : 'text-adm-ink-2'}`}>
          {biggest ? `Biggest drop: −${n0(s.lost)} people` : `−${n0(s.lost)}`}
        </span>
      )}
      <span className="grid min-w-0 items-center gap-x-12 gap-y-2 lg:grid-cols-[220px_minmax(0,1fr)_150px]">
        <span className="text-13 font-medium text-adm-ink">{s.title}</span>
        <span className="flex min-w-0 justify-center">
          <span className={`h-24 rounded-4 ${s.label === 'assumption' ? 'bg-adm-s4' : 'bg-adm-s1'}`} style={{ width: `${Math.max(s.ofProblem * 100, 2)}%` }} aria-hidden="true" />
        </span>
        <span className="text-12 tabular-nums text-adm-ink-2 lg:text-right">
          <span className="font-semibold text-adm-ink">{s.id === 'problem' ? 'with the problem' : `${pct(s.ofStarts)} of starters`}</span> · {n0(s.people)} people
        </span>
      </span>
    </li>
  )
}

/* ------------------------------------------------- How a session is built */

const DOMAIN_ICON: Record<Domain, LucideIcon> = { META: Target, PATH: Route, SCRIPT: FileText }
const DOMAIN_WORDS: Record<Domain, { title: string; plain: string }> = {
  META: { title: 'Meta: set the goal', plain: 'Who it is for, what it must do, and how long it lasts.' },
  PATH: { title: 'Path: plan the way', plain: 'The methods and techniques, the plan, and a fit score.' },
  SCRIPT: { title: 'Script: write it', plain: 'The words, tone, voices and setting. Sound and image follow.' },
}
const STATE_LOOK: Record<BuildState, { icon: LucideIcon; text: string; cls: string }> = {
  exists: { icon: CircleCheck, text: 'Done', cls: 'text-adm-good-ink' },
  partial: { icon: CircleDot, text: 'Partly', cls: 'text-adm-serious-ink' },
  missing: { icon: CircleDashed, text: 'Missing', cls: 'text-adm-ink-2' },
}

/** How a session is built: Meta → Path → Script, each step with how much of it exists. */
export function BuildVisual() {
  const domains: Domain[] = ['META', 'PATH', 'SCRIPT']
  return (
    <div className="flex min-w-0 flex-col gap-12" data-visual="session-builder">
      <VisualTitle icon={Blocks} aside="Each step: done, partly there, or missing">
        Three stages turn a goal into a script
      </VisualTitle>
      <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-stretch">
        {domains.map((d, i) => {
          const steps = cascade().filter((c) => c.domain === d)
          const partial = steps.filter((c) => c.state === 'partial').length
          const missing = steps.filter((c) => c.state === 'missing').length
          return (
            <Fragment key={d}>
              {i > 0 && <StepArrow />}
              <section className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-12 lg:flex-1" data-domain={d}>
                <span className="flex items-center gap-10">
                  <IconDot icon={DOMAIN_ICON[d]} />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-14 font-semibold text-adm-ink">{DOMAIN_WORDS[d].title}</span>
                    <span className="text-12 text-adm-ink-2">
                      {steps.length} steps · {partial} partly · {missing} missing
                    </span>
                  </span>
                </span>
                <p className="text-12 text-adm-ink-2">{DOMAIN_WORDS[d].plain}</p>
                <ul className="flex flex-col">
                  {steps.map((c) => {
                    const look = STATE_LOOK[c.state]
                    return (
                      <li key={c.n} className="flex items-center justify-between gap-8 border-t border-adm-line py-6 text-13 text-adm-ink">
                        <span className="min-w-0">
                          <span className="mr-6 tabular-nums text-adm-ink-2">{c.n}</span>
                          {c.name}
                        </span>
                        <span className={`inline-flex shrink-0 items-center gap-4 text-12 font-medium ${look.cls}`}>
                          <look.icon size={13} aria-hidden="true" />
                          {look.text}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Personas */

const DIMENSION_ICON: Record<Dimension, LucideIcon> = { mental: Brain, emotional: Heart, relational: Users, spiritual: Compass, physical: Activity }

/** Personas: the five areas of life as icon tiles, each with how many made-up people need it most. */
export function DimensionsVisual() {
  const counts = useMemo(() => {
    const cs = conditionsV4()
    const ps = generatePersonasV4()
    const by = new Map<Dimension, number>()
    for (const p of ps) {
      const c = cs.get(p.id)
      if (c) by.set(c.mainNeed, (by.get(c.mainNeed) ?? 0) + 1)
    }
    return { by, total: ps.length }
  }, [])
  const max = Math.max(...FIVE_DIMENSIONS.map((d) => counts.by.get(d.id) ?? 0), 1)
  return (
    <div className="flex min-w-0 flex-col gap-12" data-visual="personas">
      <VisualTitle icon={Users} aside="Main need: the weakest of a person’s five areas">
        The five areas of life, and how many people need each one most
      </VisualTitle>
      <ul className="grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-5">
        {FIVE_DIMENSIONS.map((d) => {
          const n = counts.by.get(d.id) ?? 0
          return (
            <li key={d.id} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12" data-dimension={d.id}>
              <IconDot icon={DIMENSION_ICON[d.id]} />
              <span className="text-14 font-semibold text-adm-ink">{d.label}</span>
              <span className="text-12 text-adm-ink-2">{d.plain.charAt(0).toUpperCase() + d.plain.slice(1)}</span>
              <span className="mt-auto flex flex-col gap-4">
                <span className="text-20 font-semibold leading-tight tabular-nums text-adm-ink">{n.toLocaleString('en-US')}</span>
                <span className="text-12 text-adm-ink-2">need it most, of {counts.total.toLocaleString('en-US')}</span>
                <span className="block h-6 rounded-full bg-adm-line" aria-hidden="true">
                  <span className="block h-6 rounded-full bg-adm-s1" style={{ width: `${Math.max((n / max) * 100, 2)}%` }} />
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------ User journey */

const JOURNEY_ICON: Record<string, LucideIcon> = { reflect: Sun, create: Palette, experience: Sparkles, share: Share2 }

/** User journey: each stage with its moments, its screens and the moments nothing serves yet. */
export function JourneyVisual({ map }: { map: JourneyMap }) {
  return (
    <div className="flex min-w-0 flex-col gap-12" data-visual="user-journey">
      <VisualTitle icon={MapPin} aside="Moment: when someone reaches for Aurelia">
        The journey, stage by stage
      </VisualTitle>
      <ol className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-stretch">
        {map.stages.map((s, i) => {
          const gaps = s.moments.filter((m) => screensFor(map, m.id).length === 0)
          return (
            <Fragment key={s.id}>
              {i > 0 && <StepArrow />}
              <li className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 lg:flex-1" data-journey-stage={s.id}>
                <span className="flex items-center gap-10">
                  <IconDot icon={JOURNEY_ICON[s.id] ?? MapPin} size={32} />
                  <span className="text-14 font-semibold text-adm-ink">{s.title}</span>
                </span>
                <span className="flex flex-wrap gap-6">
                  <Chip icon={Sparkles}>{s.moments.length} {s.moments.length === 1 ? 'moment' : 'moments'}</Chip>
                  <Chip icon={Smartphone}>{s.screens.length} {s.screens.length === 1 ? 'screen' : 'screens'}</Chip>
                </span>
                {gaps.length ? (
                  <span className="mt-auto text-12 font-semibold text-adm-critical-ink">
                    {gaps.length} with no screen: {gaps.map((g) => g.title).join(', ')}
                  </span>
                ) : (
                  <span className="mt-auto inline-flex items-center gap-4 text-12 font-semibold text-adm-good-ink">
                    <CircleCheck size={13} aria-hidden="true" /> Every moment has a screen
                  </span>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </div>
  )
}

/* --------------------------------------------------------- Business funnel */

const BIZ_ICON: Record<BizStageId, LucideIcon> = { entry: DoorOpen, aha: Sparkles, cap: Lock, upsell: CreditCard, stay: Repeat }

/** Business funnel: the five steps from first visit to staying, each with its weakest number against its goal. */
export function BusinessVisual({ metrics, targets }: { metrics: FunnelMetric[]; targets: Record<string, number> }) {
  const leak = biggestLeak(metrics, targets)
  const targetOf = (m: FunnelMetric) => targets[m.id] ?? m.target
  return (
    <div className="flex min-w-0 flex-col gap-12" data-visual="business-funnel">
      <VisualTitle icon={TrendingUp} aside="Each step shows its weakest number against its goal">
        From first visit to paying and staying
      </VisualTitle>
      <ol className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-stretch">
        {BIZ_STAGES.map((st, i) => {
          const own = metrics.filter((m) => m.stage === st.id)
          const worst = own.reduce((a, b) => (b.agent / targetOf(b) < a.agent / targetOf(a) ? b : a))
          const status = stageStatus(metrics, targets, st.id).status
          const isLeak = st.id === leak
          return (
            <Fragment key={st.id}>
              {i > 0 && <StepArrow />}
              <li className={`flex min-w-0 flex-col gap-8 rounded-12 bg-adm-surface p-12 lg:flex-1 ${isLeak ? 'border-2 border-adm-critical' : 'border border-adm-line'}`} data-biz-stage={st.id}>
                <span className="flex items-center justify-between gap-6">
                  <IconDot icon={BIZ_ICON[st.id]} size={32} />
                  <span className={`text-12 font-semibold ${isLeak ? 'text-adm-critical-ink' : status === 'on-track' ? 'text-adm-good-ink' : 'text-adm-ink-2'}`}>
                    {isLeak ? 'Loses the most' : status === 'on-track' ? 'On track' : 'Below goal'}
                  </span>
                </span>
                <span className="text-14 font-semibold text-adm-ink">{stageShort(st.id)}</span>
                <span className="text-12 leading-snug text-adm-ink-2">{worst.label}</span>
                <span className="mt-auto flex flex-col gap-4">
                  <span className="flex items-baseline justify-between gap-6 text-12 tabular-nums text-adm-ink-2">
                    <span className="text-18 font-semibold text-adm-ink">{pct(worst.agent)}</span>
                    <span>goal {pct(targetOf(worst))}</span>
                  </span>
                  <GoalBar share={worst.agent / targetOf(worst)} label={`${pct(worst.agent)} against a goal of ${pct(targetOf(worst))}`} />
                </span>
              </li>
            </Fragment>
          )
        })}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------- Wellness map */

/** Wellness map: bad states → building blocks → good states, and how sure we are about the links between them. */
export function WellnessMapVisual() {
  const nc = nodeCounts()
  const lc = linkCounts()
  const parts = [
    { key: 'research', label: 'Backed by research', n: lc.research ?? 0, cls: 'bg-adm-s3' },
    { key: 'sample', label: 'Design sample, to check', n: lc.sample ?? 0, cls: 'bg-adm-s4' },
    { key: 'learned', label: 'Learned from users', n: lc.learned ?? 0, cls: 'bg-adm-s1' },
  ]
  const total = LINKS.length || 1
  const boxes: { icon: LucideIcon; n: number; label: string; plain: string }[] = [
    { icon: CloudRain, n: nc.bad, label: 'Bad states', plain: 'Where a person starts' },
    { icon: Blocks, n: nc.block, label: 'Building blocks', plain: 'What a session uses' },
    { icon: Sun, n: nc.good, label: 'Good states', plain: 'Where they want to be' },
  ]
  return (
    <div className="flex min-w-0 flex-col gap-14" data-visual="healing-map">
      <VisualTitle icon={Route} aside="A link: this block tends to help this state">
        How the map joins bad states to good ones
      </VisualTitle>
      <ol className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-stretch">
        {boxes.map((b, i) => (
          <Fragment key={b.label}>
            {i > 0 && <StepArrow />}
            <li className="flex min-w-0 items-center gap-12 rounded-12 border border-adm-line bg-adm-surface p-12 lg:flex-1">
              <IconDot icon={b.icon} />
              <span className="flex min-w-0 flex-col">
                <span className="text-20 font-semibold leading-tight tabular-nums text-adm-ink">{b.n}</span>
                <span className="text-13 font-semibold text-adm-ink">{b.label}</span>
                <span className="text-12 text-adm-ink-2">{b.plain}</span>
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
      <div className="flex min-w-0 flex-col gap-6">
        <span className="text-13 font-semibold text-adm-ink">How sure are we about the {LINKS.length} links?</span>
        <span className="flex h-14 w-full overflow-hidden rounded-full bg-adm-line" role="img" aria-label={parts.map((p) => `${p.label}: ${p.n}`).join(', ')}>
          {parts.map((p) => (p.n ? <span key={p.key} className={`${p.cls} h-full`} style={{ width: `${(p.n / total) * 100}%` }} /> : null))}
        </span>
        <ul className="flex flex-wrap gap-x-16 gap-y-4 text-12 text-adm-ink-2">
          {parts.map((p) => (
            <li key={p.key} className="inline-flex items-center gap-6">
              <span className={`size-10 rounded-2 ${p.cls}`} aria-hidden="true" />
              {p.label}: <span className="font-semibold tabular-nums text-adm-ink">{p.n}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
