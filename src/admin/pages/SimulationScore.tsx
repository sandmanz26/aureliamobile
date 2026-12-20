import {
  ArrowDownRight,
  ArrowUpRight,
  Beaker,
  Bug,
  ChevronDown,
  CircleCheck,
  CircleDollarSign,
  CircleX,
  Coins,
  Compass,
  Hammer,
  Lightbulb,
  ListChecks,
  Map as MapIcon,
  MessageCircle,
  PenTool,
  Ruler,
  Sparkles,
  Target,
  TrendingUp,
  Wrench,
  type LucideIcon,
  Route,
  Scale,
} from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { MOOD_CAP, MOOD_WEIGHT, SCORE_WEIGHTS } from '../../brain/goalScore'
import { reasoningPlan, type Idea } from '../../brain/ideas'
import { KIND_LABEL, type EngagementKind } from '../../brain/analysis'
import { METRICS, METRIC_GROUP_LABEL, fmtMetric, metric, type MetricGroup } from '../../brain/metrics'
import { PROVENANCE_TEXT } from '../data/healingMap'
import { featureNeeds } from '../data/simulation/featureNeeds'
import { nextFor, nextNow, type Expect, type PlanItem } from '../data/simulation/nextIteration'
import type { LoopResult } from '../data/simulation/predictionLoop'
import { MODEL_PER_CHAPTER, MODEL_PER_FLIP, costSummary, goalByPerson, overallIdeas, sessionMap, signed, usd, type LogRow, type ScoredMoment } from '../data/simulation/sessionScore'
import { hasModule, type IterationEntry, type Persona, type SimData } from '../data/simulation/simulation'
import { nextCounts, nextThen, uiNeeds } from '../data/simulation/uiNeeds'
import { COST_SCOPE, RULE, RULE3, ruleOf } from '../data/simulation/verdict'
import { POWER3 } from '../data/simulation/power'
import { InfoTip } from './SimulationInfoTip'
import { NextFeatures, NextUiNeeds, PriorityTip } from './SimulationNeeds'
import { MetricMark, Mod } from './SimulationRegistry'
import { SimSection } from './SimulationSection'
import { SIM_H3, SIM_H4, SIM_LABEL, SIM_SUB, SIM_SUMMARY, SIM_TAB, SIM_TILE } from './simulationUi'

/**
 * Simulation Board (U307, J413): the goal score chart and the AI cost ticker (in the real-time log), the per-session
 * wellness map, the overall score and cost on Results, the brain's metric registry and the Next iteration tab.
 */

const HEAD = SIM_LABEL
const CARD = SIM_TILE
const tone = (x: number) => (x > 0 ? 'text-adm-good-ink' : x < 0 ? 'text-adm-critical-ink' : 'text-adm-muted')

/* ------------------------------------------------------------ the goal score line */

/** A running score line around 0: green above, red below, like a balance chart. `upTo` = points visible. */
export function GoalScoreChart({ line, upTo = line.length, w = 360, h = 96, label, marks = [], hi = null, onHi }: { line: number[]; upTo?: number; w?: number; h?: number; label: string; marks?: { i: number; kind: 'insight' | 'uplift'; title: string }[]; hi?: number | null; onHi?: (i: number | null) => void }) {
  const pts = line.slice(0, Math.max(0, upTo))
  const n = Math.max(line.length, 2)
  const span = Math.max(1, ...line.map((v) => Math.abs(v)))
  const T = 6, B = 6
  const x = (i: number) => (i / (n - 1)) * w
  const y = (v: number) => T + ((span - v) / (2 * span)) * (h - T - B)
  const path = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const area = pts.length ? `${path} L${x(pts.length - 1).toFixed(1)},${y(0)} L0,${y(0)} Z` : ''
  const last = pts.at(-1)
  const id = `gs-${label.replace(/\W+/g, '')}`
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`${label}: goal score ${last === undefined ? 'not started' : signed(last)} after ${pts.length} moments`} data-sim-goalchart>
      <defs>
        <clipPath id={`${id}-up`}><rect x={0} y={0} width={w} height={y(0)} /></clipPath>
        <clipPath id={`${id}-dn`}><rect x={0} y={y(0)} width={w} height={h - y(0)} /></clipPath>
      </defs>
      <line x1={0} x2={w} y1={y(0)} y2={y(0)} className="stroke-adm-axis" strokeDasharray="3 3" strokeWidth={1} />
      {area && <path d={area} clipPath={`url(#${id}-up)`} className="fill-adm-good" opacity={0.18} />}
      {area && <path d={area} clipPath={`url(#${id}-dn)`} className="fill-adm-critical" opacity={0.18} />}
      {path && <path d={path} fill="none" clipPath={`url(#${id}-up)`} className="stroke-adm-good-ink" strokeWidth={1.75} strokeLinejoin="round" />}
      {path && <path d={path} fill="none" clipPath={`url(#${id}-dn)`} className="stroke-adm-critical-ink" strokeWidth={1.75} strokeLinejoin="round" />}
      {marks.map((m) => (
        <circle key={m.i} cx={x(m.i)} cy={y(line[m.i])} r={hi === m.i ? 5.5 : 3.5} strokeWidth={hi === m.i ? 2 : 1} className={`${m.kind === 'insight' ? 'fill-adm-gold' : 'fill-adm-s1'} cursor-pointer stroke-adm-surface`} onMouseEnter={() => onHi?.(m.i)} onClick={() => onHi?.(m.i)} data-sim-mark={m.kind}>
          <title>{m.title}</title>
        </circle>
      ))}
      {hi !== null && hi < pts.length && <line x1={x(hi)} x2={x(hi)} y1={0} y2={h} className="stroke-adm-s1" strokeWidth={1} opacity={0.5} />}
      {last !== undefined && <circle cx={x(pts.length - 1)} cy={y(last)} r={3.5} className={last >= 0 ? 'fill-adm-good-ink' : 'fill-adm-critical-ink'} />}
    </svg>
  )
}

const WEIGHTS_TIP = (
  <>
    Each moment: weight × (what happened − the brain’s forecast), plus mood change vs forecast on a check-in. Weights
    (assumptions, not tuned): {(Object.keys(SCORE_WEIGHTS) as EngagementKind[]).map((k) => `${KIND_LABEL[k].toLowerCase()} ${SCORE_WEIGHTS[k]}`).join(', ')}; mood {MOOD_WEIGHT} a point, capped at ±{MOOD_CAP}. Above 0 = ahead of forecast. The person’s choices never read the score.
  </>
)

/** The headline goal score with its line (dots = AI insights and uplifts, linked to the log rows) and the AI cost so far. */
export function LiveScoreBar({ rows, shown, hi, onHi, cost, ch, name }: { rows: LogRow[]; shown: number; hi: number | null; onHi: (i: number | null) => void; cost: number; ch: number; name: string }) {
  const line = useMemo(() => rows.map((m) => m.running), [rows])
  const now = line[Math.min(shown, line.length) - 1] ?? 0
  const last = [...rows.slice(0, shown)].reverse().find((r) => r.who === 'user')
  const marks = rows.map((r, i) => (r.mark && i < shown ? { i, kind: r.mark, title: `${r.label}: ${r.why}` } : null)).filter((x): x is { i: number; kind: 'insight' | 'uplift'; title: string } => !!x)
  return (
    <div className="mt-12 grid gap-12 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" data-sim-live>
      <div className="rounded-8 border border-adm-line px-12 py-10">
        <h4 className={SIM_H4}><TrendingUp size={13} aria-hidden="true" /> Goal score<InfoTip label="Goal score">{WEIGHTS_TIP} Dots on the line: gold = an insight the AI made, blue = an uplift (AKP swapped, reminder moved, chapter shortened, change sheet built). Hover a dot or click a log row to link the two.</InfoTip></h4>
        <p className="mt-2 flex flex-wrap items-baseline gap-8">
          <span className={`text-[28px] font-semibold leading-none tabular-nums ${tone(now)}`} data-sim-goal-now>{now === 0 ? '0' : signed(now)}</span>
          <span className="text-12 text-adm-muted">{now > 0 ? '↑' : now < 0 ? '↓' : '·'} from 0</span>
          {last && <span className={`text-12 tabular-nums ${tone(last.points)}`}>{last.points > 0 ? <ArrowUpRight size={12} className="inline" aria-hidden="true" /> : last.points < 0 ? <ArrowDownRight size={12} className="inline" aria-hidden="true" /> : null} {signed(last.points)} · {last.why}</span>}
        </p>
        <div className="mt-6"><GoalScoreChart line={line} upTo={shown} label={`${name} goal score`} marks={marks} hi={hi} onHi={onHi} /></div>
      </div>
      <div className="rounded-8 border border-adm-line px-12 py-10" data-sim-cost>
        <h4 className={SIM_H4}><Coins size={13} aria-hidden="true" /> AI cost so far<InfoTip label="AI cost so far">The cost model’s price per chapter (Admin → Cost: Balanced preset, stage 1, priced at the chapter’s own minutes; ${MODEL_PER_CHAPTER.toFixed(2)} at 10 minutes). Estimate. A chapter is counted when it is built (offered), a swap tweak builds it again. Chat turns are not priced (no price in the model).</InfoTip></h4>
        <p className="mt-2 text-[28px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-cost-now>{usd(cost)}</p>
        <p className="mt-4 text-12 text-adm-ink-2">to chapter {ch} · <span className="rounded-full bg-adm-warning/18 px-6 py-1 text-11">Estimate</span></p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Results: score and cost overall */

/** U313: `part` splits it between the Results groups: the goal score (How the AI performed) and the cost (Cost). */
export function ScoreAndCost({ d, r, onPick, part = 'both' }: { d: SimData; r: LoopResult; onPick: (id: string) => void; part?: 'score' | 'cost' | 'both' }) {
  const people = useMemo(() => goalByPerson(d, r), [d, r])
  const cost = useMemo(() => costSummary(d), [d])
  const total = Math.round(people.reduce((s, p) => s + p.score, 0) * 100) / 100
  const ahead = people.filter((p) => p.score > 0).length
  const target = metric('cost-flip')!.target!
  const maxUsd = Math.max(...cost.rows.map((x) => x.usd))
  return (
    <section aria-label={part === 'score' ? 'Goal score' : part === 'cost' ? 'AI cost' : 'Goal score and AI cost'} className="flex min-w-0 flex-col gap-16" data-sim-scorecost={part}>
      <h3 className={SIM_H3}><Target size={15} aria-hidden="true" /> {part === 'score' ? `Goal score by person · ${ahead} of ${people.length} ahead of forecast` : part === 'cost' ? 'AI cost' : 'Goal score and AI cost'}<InfoTip label="Goal score and AI cost">{WEIGHTS_TIP} Cost: the cost model’s estimate per chapter, reused.</InfoTip></h3>
      {part !== 'score' && <div className="grid grid-cols-2 gap-12 xl:grid-cols-5">
        {part === 'both' && <Big icon={TrendingUp} label="Goal score, all" value={signed(total)} cls={tone(total)} sub={`${ahead} of ${people.length} ahead of forecast`} />}
        <>
          <Big icon={Coins} label="AI cost, all" value={usd(cost.total)} sub={`${cost.chapters} chapters built · ${COST_SCOPE}`} est />
          <Big icon={CircleDollarSign} label="Per chapter" value={usd(cost.perChapter)} sub={`model ${usd(MODEL_PER_CHAPTER)} at 10 min`} est tip="Average over every chapter built. Simulated chapters are 3 to 8 minutes, so cheaper than the model’s 10-minute chapter." />
          <Big icon={Target} label="Per StateFlip" value={cost.perFlip === null ? '–' : usd(cost.perFlip)} cls={cost.perFlip !== null && cost.perFlip <= target ? 'text-adm-good-ink' : 'text-adm-critical-ink'} sub={`target ${usd(target)} · model ${usd(MODEL_PER_FLIP)}`} est tip={`All ten people’s cost ÷ ${cost.flips} StateFlips reached. Target from Product goals (stage 1). The model’s ${usd(MODEL_PER_FLIP)} assumes 10-minute chapters and its own chance.`} />
          <Big icon={CircleDollarSign} label="Per played chapter" value={usd(cost.perPlayed)} sub="built ÷ played" est />
        </>
      </div>}
      <div className={`grid gap-16 ${part === 'both' ? 'lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]' : ''}`}>
        {part !== 'cost' && (
        <ul className="grid min-w-0 grid-cols-2 gap-12 md:grid-cols-5" aria-label="Goal score by person">
          {people.map((p) => (
            <li key={p.id} className="min-w-0">
              <button type="button" onClick={() => onPick(p.id)} className={`${CARD} block w-full min-w-0 text-left hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1`} data-sim-person-score>
                <span className="flex items-baseline justify-between gap-4 text-12"><b className="truncate text-adm-ink">{p.name}</b><span className={`tabular-nums font-semibold ${tone(p.score)}`}>{signed(p.score)}</span></span>
                <span className="mt-4 block"><GoalScoreChart line={p.line} w={160} h={40} label={`${p.name}`} /></span>
                <span className="mt-2 block truncate text-11 text-adm-muted">{p.up}↑ {p.down}↓ · {p.outcome === 'flip' ? 'StateFlip' : p.outcome === 'care' ? 'safety pause' : 'stopped'}</span>
              </button>
            </li>
          ))}
        </ul>
        )}
        {part !== 'score' && (
        <div className={`${CARD} min-w-0`}>
          <h4 className={SIM_H4}><Coins size={13} aria-hidden="true" /> Cost per person</h4>
          <ul className="mt-12 flex flex-col gap-6 text-12" aria-label="AI cost per person">
            {[...cost.rows].sort((a, b) => b.usd - a.usd).map((x) => (
              <li key={x.id} className="grid grid-cols-[64px_minmax(0,1fr)_56px] items-center gap-8">
                <span className="truncate text-adm-ink-2">{x.name}</span>
                <span className="h-8 rounded-full bg-adm-hover"><span className={`block h-8 rounded-full ${x.flip ? 'bg-adm-good' : 'bg-adm-s1'}`} style={{ width: `${(x.usd / maxUsd) * 100}%` }} /></span>
                <span className="text-right tabular-nums text-adm-ink">{usd(x.usd)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-11 text-adm-muted">Green = reached the StateFlip · {cost.chapters} chapters</p>
        </div>
        )}
      </div>
    </section>
  )
}

export function Big({ icon: Icon, label, value, sub, cls = 'text-adm-ink', est, tip }: { icon: LucideIcon; label: string; value: string; sub?: string; cls?: string; est?: boolean; tip?: string }) {
  return (
    <div className={`${CARD} min-w-0`}>
      <p className={HEAD}><Icon size={12} aria-hidden="true" /> {label}{tip && <InfoTip label={label}>{tip}</InfoTip>}{est && <span className="ml-auto rounded-full bg-adm-warning/18 px-6 py-1 text-[10px] normal-case tracking-normal text-adm-ink">Estimate</span>}</p>
      <p className={`mt-8 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.02em] ${cls}`}>{value}</p>
      {sub && <p className="mt-6 text-12 leading-[1.45] text-adm-ink-2">{sub}</p>}
    </div>
  )
}

/* ------------------------------------------------------------ wellness map per session */

export function SessionWellnessMap({ p, moments, upTo, shown }: { p: Persona; moments: ScoredMoment[]; upTo: number; shown?: number }) {
  const m = useMemo(() => sessionMap(p, moments, upTo, shown ?? Infinity), [p, moments, upTo, shown])
  const W = 640, rowH = 34
  const rows = Math.max(m.bad.length, m.blocks.length, m.good.length, 1)
  const H = rows * rowH + 16
  const X = { bad: 8, block: 236, good: 464 }, BW = 168
  const yOf = (i: number, n: number) => 8 + ((rows - n) * rowH) / 2 + i * rowH + rowH / 2
  const pos = new Map<string, { x: number; y: number }>()
  m.bad.forEach((n, i) => pos.set(n.id, { x: X.bad, y: yOf(i, m.bad.length) }))
  m.blocks.forEach((b, i) => pos.set(b.node.id, { x: X.block, y: yOf(i, m.blocks.length) }))
  m.good.forEach((n, i) => pos.set(n.id, { x: X.good, y: yOf(i, m.good.length) }))
  const lit = new Set(m.blocks.filter((b) => b.lit).map((b) => b.node.id))
  return (
    <section aria-label="Wellness map for this session" className={`${CARD} min-w-0`} data-sim-wellmap>
      <h3 className={SIM_H3}>
        <MapIcon size={15} aria-hidden="true" /> Wellness map · {p.name} · to chapter {upTo}
        <InfoTip label="Wellness map">The Wellness Map (Admin → Product lab) for this person: their bad state, the building blocks their chapters used (our mapping from lead practice and tweaks), and the good states those blocks lead to. A block lights up when a chapter that used it was followed by a better check-in; the number is the goal-score points of those chapters. Simulated, and association only: it does not show that a block caused the change.</InfoTip>
      </h3>
      <div className="mt-6 flex flex-wrap items-center gap-8">{shown !== undefined && <span className="rounded-full bg-adm-brand-soft px-8 py-1 text-11 font-medium text-adm-ink-2" data-sim-wellmap-live>composed by the log · {m.moments} of {moments.length} moments</span>}
        
        {m.reached && <span className="inline-flex items-center gap-4 rounded-full bg-adm-good/20 px-8 py-1 text-11 font-semibold text-adm-good-ink"><Sparkles size={11} aria-hidden="true" /> StateFlip reached</span>}
      </div>
      {m.blocks.length === 0 ? (
        <p className="mt-8 text-12 text-adm-muted">No chapter played yet, so nothing on the path.</p>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-8 block h-auto w-full max-w-[880px]" role="img" aria-label={`Path: ${m.bad.map((n) => n.label).join(', ')} → ${m.blocks.map((b) => `${b.node.label} ${b.better}/${b.checks}`).join(', ')} → ${m.good.map((n) => n.label).join(', ')}`}>
          {m.links.map((l, i) => {
            const a = pos.get(l.from), b = pos.get(l.to)
            if (!a || !b) return null
            const on = l.provenance !== 'none' && (lit.has(l.from) || lit.has(l.to))
            const x1 = a.x + BW, x2 = b.x, mx = (x1 + x2) / 2
            return <path key={i} d={`M${x1},${a.y} C${mx},${a.y} ${mx},${b.y} ${x2},${b.y}`} fill="none" strokeWidth={on ? 2 : 1} strokeDasharray={l.provenance === 'none' ? '2 4' : l.provenance === 'sample' ? '6 3' : undefined} className={on ? 'stroke-adm-good-ink' : 'stroke-adm-line'} opacity={on ? 0.9 : 0.8}><title>{l.provenance === 'none' ? 'No link on the Wellness Map' : PROVENANCE_TEXT[l.provenance]}</title></path>
          })}
          {m.bad.map((n) => <Node key={n.id} x={X.bad} y={pos.get(n.id)!.y} w={BW} label={n.label} kind="bad" />)}
          {m.blocks.map((b) => <Node key={b.node.id} x={X.block} y={pos.get(b.node.id)!.y} w={BW} label={b.node.label} kind={b.lit ? 'lit' : 'dim'} fresh={b.fresh} note={`${b.better}/${b.checks} · ${signed(b.points)}`} title={`${b.node.label}: chapters ${b.chapters.join(', ')}; ${b.better} of ${b.checks} check-ins better; goal score ${signed(b.points)}; from ${b.from === 'both' ? 'lead practice and tweak' : b.from === 'lead' ? 'lead practice' : 'tweak'}.`} />)}
          {m.good.map((n) => <Node key={n.id} x={X.good} y={pos.get(n.id)!.y} w={BW} label={n.label} kind={m.litGood.includes(n.id) ? 'good' : 'dim'} />)}
        </svg>
      )}
      <p className="mt-6 flex flex-wrap gap-x-12 gap-y-2 text-11 text-adm-muted">
        <span>Bad state → building block → good state</span>
        <span>─ research · ╌ design sample · ┈ no link on the map</span>
        <span>better check-ins / check-ins · goal-score points</span>
        <span className="rounded-full bg-adm-warning/18 px-6 text-adm-ink">Association, not cause</span>
      </p>
    </section>
  )
}

function Node({ x, y, w, label, kind, note, title, fresh }: { x: number; y: number; w: number; label: string; kind: 'bad' | 'lit' | 'dim' | 'good'; note?: string; title?: string; fresh?: boolean }) {
  const fill = kind === 'bad' ? 'fill-adm-critical/15 stroke-adm-critical-ink' : kind === 'lit' || kind === 'good' ? 'fill-adm-good/20 stroke-adm-good-ink' : 'fill-adm-surface stroke-adm-line'
  return (
    <g>
      {title && <title>{title}</title>}
      {fresh && <rect x={x - 3} y={y - 16} width={w + 6} height={32} rx={16} fill="none" className="stroke-adm-s1" strokeWidth={1.5} strokeDasharray="3 2" data-sim-wellmap-fresh />}
      <rect x={x} y={y - 13} width={w} height={26} rx={13} className={fill} strokeWidth={1.25} />
      <text x={x + 12} y={y + 4} className="fill-adm-ink text-[12px] font-semibold">{label}</text>
      {note && <text x={x + w - 10} y={y + 4} textAnchor="end" className="fill-adm-muted text-[10px] tabular-nums">{note}</text>}
    </g>
  )
}

/* ------------------------------------------------------------ the brain's metric registry (Data used) */

export function MetricRegistry() {
  const groups: MetricGroup[] = ['wellness', 'product', 'cost', 'brain', 'intelligence']
  return (
    <section aria-label="Metrics in the AI brain" className="flex min-w-0 flex-col gap-12" data-sim-metrics>
      <h3 className={SIM_H3}><Ruler size={15} aria-hidden="true" /> Metrics in the AI brain · {METRICS.length}<InfoTip label="Metrics in the AI brain">One registry in the brain (src/brain/metrics.ts). Targets come from Admin → Product goals; “no target” means none is agreed. ⓘ on each: what it means, how it is computed, and which simulated number stands for it here (our mapping).</InfoTip></h3>
      <div className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((g) => (
          <div key={g} className={CARD}>
            <h4 className={SIM_H4}>{METRIC_GROUP_LABEL[g]}</h4>
            <ul className="mt-8 flex flex-col gap-6 text-12">
              {METRICS.filter((m) => m.group === g).map((m) => (
                <li key={m.id} className="flex items-center gap-6">
                  <span className="min-w-0 flex-1 truncate text-adm-ink">{m.name}</span>
                  <MetricMark id={m.id} />
                  <span className="shrink-0 tabular-nums text-adm-muted">{m.target === null ? 'no target' : `${m.better === 'down' ? '≤' : '≥'} ${fmtMetric(m, m.target)}`}</span>
                  <InfoTip label={m.name}><b>{m.definition}</b> {m.formula} <span className="mt-4 block">Simulated as: {m.sim}</span><span className="mt-4 block text-adm-muted">Target: {m.targetFrom}.</span></InfoTip>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ persona voice (Data used) */

export function PersonaVoices({ d }: { d: SimData }) {
  return (
    <section aria-label="Persona voice" className="flex min-w-0 flex-col gap-12" data-sim-voices>
      <h3 className={SIM_H3}><MessageCircle size={15} aria-hidden="true" /> Persona voice · how each one types<InfoTip label="Persona voice">Standing rule: personas type like real people in a chat app: short, casual, neutral, in their own voice, no thanks, no coach words, no metrics, and silence when that is what they would do. Each typed answer is picked for what the question asked (a feeling, a label, a cue, a phrase, a night), then by how the last chapter went. Same dice as before, so no outcome moved.</InfoTip></h3>
      <ul className="grid gap-12 sm:grid-cols-2 xl:grid-cols-5">
        {d.personas.map((p) => p.voice && (
          <li key={p.id} className={`${CARD} min-w-0`} data-sim-voice-card>
            <p className="flex items-center gap-4 text-12"><b className="text-adm-ink">{p.name}</b><InfoTip label={`${p.name}’s voice`}>{Object.entries(p.voice.profile).map(([k, v]) => <span key={k} className="block"><b>{k}:</b> {v}</span>)}{p.voice.quiet && <span className="mt-4 block"><b>Silence:</b> {p.voice.quiet}</span>}</InfoTip></p>
            <p className="mt-2 text-11 text-adm-ink-2">{p.voice.line}</p>
            {p.voice.examples && (
              <ul className="mt-6 space-y-2">
                {Object.entries(p.voice.examples).slice(0, 3).map(([k, v]) => <li key={k} className="truncate rounded-[10px] bg-adm-hover px-8 py-2 text-11 text-adm-ink" title={k}>“{v}”</li>)}
              </ul>
            )}
            {p.voice.never && <p className="mt-6 flex items-start gap-4 text-11 text-adm-muted"><CircleX size={11} className="mt-2 shrink-0" aria-hidden="true" /><span>Never: {p.voice.never.join(' · ')}</span></p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------ Next iteration tab */

const EXPECT_ICON: Record<Expect['dir'], LucideIcon> = { up: ArrowUpRight, same: Target, down: ArrowDownRight }

/** U317 (J424): the plan's `when` in plain words (the stored value is kept; the old word stays in the tooltip). */
const WHEN_PLAIN: Record<string, string> = {
  'Variant, later': 'Later, as a side test',
  'Clinical lead': 'Clinical lead decides',
  Pilot: 'With the pilot',
  Later: 'Later',
  Now: 'Now',
  'Only if needed': 'Only if needed',
  'Only with evidence': 'Only with evidence',
  'Before 4th': 'Before Iteration 4th',
  'Done · U307': 'Done',
  'Owner plan · 3rd': 'Product owner’s plan · 3rd',
}

/**
 * U310: the tab reads the open iteration's own proposal (nextFor(id)). U318 (J425): plain words. J428 (U321, the product
 * owner: "Next iteration is still complicated and hard to understand; I want the features and UI that must be worked on")
 * : readable in about 30 seconds. One line on top, then Features to build, UI to work on, Before the next run and How
 * we'll know. Everything else (the rest of the plan, our guesses, the AI's ideas) sits behind one Details disclosure.
 */
export function NextIteration({ d, r, it, lead, extra }: { d: SimData; r: LoopResult; it: IterationEntry; lead?: ReactNode; extra?: ReactNode }) {
  const now = useMemo(() => nextNow(d, r), [d, r])
  const ideas = useMemo(() => overallIdeas(d, r), [d, r])
  const spec = nextFor(it.id)
  const after = spec.target.startsWith('After')
  const measured = { features: hasModule(it, 'featureNeeds'), ui: hasModule(it, 'uiNeeds') }
  const counts = useMemo(() => nextCounts(measured.features ? featureNeeds(d) : null, measured.ui ? uiNeeds(d) : null), [d, measured.features, measured.ui])
  const pilot = !!lead
  const first = pilot ? 'Collect real check-ins' : (spec.plan[0]?.title ?? '')
  const then = nextThen(counts)
  const steps = spec.plan.filter((x) => !(pilot && x.id === 'pilot'))
  const shown = steps.slice(0, 3), later = steps.slice(3)
  const guesses = after ? `what comes ${spec.target.charAt(0).toLowerCase()}${spec.target.slice(1)}` : spec.target
  // J434: the next iteration is judged by the rule it will be pre-registered under (from 7th: rule v3).
  const nextRule = ruleOf((d.iteration?.n ?? 1) + 1)
  return (
    <div className={SIM_TAB} data-sim-next={spec.target}>
      <p className="flex min-w-0 items-start gap-12 rounded-12 bg-adm-brand-soft px-16 py-14 text-[16px] leading-[1.45] text-adm-ink" data-sim-next-summary>
        <Compass size={18} aria-hidden="true" className="mt-2 shrink-0 text-adm-brand-ink" />
        <span className="min-w-0"><b className="font-semibold">Next: {first.charAt(0).toLowerCase()}{first.slice(1)}.</b>{then && <> {then}</>}</span>
      </p>

      <SimSection id="next-features" icon={Hammer} title={<span className="inline-flex flex-wrap items-center gap-6">Features to build<PriorityTip label="How features are ranked" /></span>} label="Features to build"
        sub="What this run shows the product needs. Most urgent first.">
        <Mod id="featureNeeds"><NextFeatures d={d} /></Mod>
      </SimSection>

      <SimSection id="next-ui" icon={PenTool} title={<span className="inline-flex flex-wrap items-center gap-6">UI to work on<PriorityTip label="How UI issues are ranked" /></span>} label="UI to work on"
        sub="Screens that tripped people up in this run.">
        <Mod id="uiNeeds"><NextUiNeeds d={d} /></Mod>
      </SimSection>

      <SimSection id="next-before" icon={ListChecks} title={<span className="inline-flex flex-wrap items-center gap-6">Before the next run<InfoTip label="Before the next run">{spec.planTip}</InfoTip></span>} label="Before the next run"
        sub={after ? 'Do these first. One change at a time.' : `The plan for ${spec.target}. One change at a time.`}>
        {lead}
        <ol className="flex min-w-0 flex-col gap-12">
          {shown.map((x, i) => <PlanStep key={x.id} x={x} n={i + 1} target={spec.target} />)}
        </ol>
      </SimSection>

      <SimSection id="next-know" icon={CircleCheck} title="How we’ll know" label="How we’ll know">
        <p className="flex min-w-0 items-start gap-10 text-13 leading-[1.5] text-adm-ink-2"><Scale size={14} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" />
          <span>{nextRule.version === 3 ? `Same 10 people on at least ${POWER3.adopted} fresh seeds (rule v3’s seed floor${POWER3.underpowered ? ', underpowered' : ''})` : 'Same 10 people and 20 seeds'}, compared with the iteration before. <InfoTip label="The verdict rule">Same 10 made-up people, the same seeds, plans and rules in both arms; the previous iteration is the control, so only the change differs. The verdict says better, worse, mixed or the same, by rule v{nextRule.version}: {nextRule.text} “Worse” needs the same evidence as “better”. See Results → Verdict vs previous.{nextRule.version === 2 ? ` ${RULE3.change}` : ''}</InfoTip></span>
        </p>
        {nextRule.version === 3 && (
          <p className="flex min-w-0 items-start gap-10 text-13 leading-[1.5] text-adm-ink" data-sim-next-rule="3"><Scale size={14} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" />
            <span><b className="font-semibold">The rule changes from 7th:</b> mood and retention (chapters played per person) are judged together, so a retention gain like 5th’s can be Better when mood holds. Rule v{RULE.version} stays the verdict for 1st to 6th. Open: its power check found the safety-pause guard holds back most retention gains (see Loop &amp; math).</span>
          </p>
        )}
        <p className="flex min-w-0 items-start gap-10 text-13 leading-[1.5] text-adm-ink" data-sim-next-status><CircleCheck size={14} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" /> <span>{spec.ran ?? 'Not run yet.'}</span></p>
      </SimSection>

      <details className="group min-w-0" data-sim-next-details="">
        <summary className={SIM_SUMMARY}>
          <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
          <h2 className="text-13 font-semibold">Details · the rest of the plan, our guesses, the AI’s ideas</h2>
        </summary>
        <div className="mt-16 flex min-w-0 flex-col gap-32">
        {later.length > 0 && (
          <section aria-label="The rest of the plan" className="flex min-w-0 flex-col gap-12">
            <h3 className={SIM_H3}><ListChecks size={15} aria-hidden="true" /> The rest of the plan</h3>
            <ol className="flex min-w-0 flex-col gap-12">{later.map((x, i) => <PlanStep key={x.id} x={x} n={shown.length + i + 1} target={spec.target} />)}</ol>
          </section>
        )}
        <section aria-label="What we expect" className="flex min-w-0 flex-col gap-12">
          <h3 className={SIM_H3}><Beaker size={15} aria-hidden="true" /> What we expect<InfoTip label="What we expect">Expectations written before the run, from how the engine works today. They are not results; {spec.target} will be scored against them, and a miss is reported as a miss.</InfoTip></h3>
          <p className={SIM_SUB}>Our guesses for {guesses}, written before the run. Not results.</p>
          {spec.expect.length === 0 ? (
            <p className="rounded-8 bg-adm-hover px-14 py-12 text-13 text-adm-ink-2" data-sim-expect-none>No guesses written yet: the next run is not set up.</p>
          ) : (
            <ul className="grid gap-16 sm:grid-cols-2 xl:grid-cols-4">
              {spec.expect.map((x) => {
                const I = EXPECT_ICON[x.dir]
                return (
                  <li key={x.id} className={`${CARD} flex min-w-0 flex-col gap-8`} data-sim-expect>
                    <p className={HEAD}><I size={12} aria-hidden="true" className={x.dir === 'up' ? 'text-adm-good-ink' : x.dir === 'down' ? 'text-adm-critical-ink' : ''} /> {x.metric}<InfoTip label={x.metric}>{x.why}</InfoTip></p>
                    <p className="flex flex-wrap items-baseline gap-x-8 gap-y-2 tabular-nums">
                      <span className="flex flex-col"><span className="text-11 text-adm-muted">now</span><span className="text-[20px] font-semibold leading-none text-adm-muted">{now[x.id] ?? '–'}</span></span>
                      <span className="text-adm-muted" aria-hidden="true">→</span>
                      <span className="flex flex-col"><span className="text-11 text-adm-muted">expected</span><span className="text-[24px] font-semibold leading-none text-adm-ink">{x.expect}</span></span>
                    </p>
                    <p className="text-12 leading-[1.45] text-adm-ink-2">{x.short}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
        <AiIdeas ideas={ideas} title="The AI’s own ideas · everyone" people />
        {extra}
        </div>
      </details>
    </div>
  )
}

function PlanStep({ x, n, target }: { x: PlanItem; n: number; target: string }) {
  const tag = WHEN_PLAIN[x.when] ?? x.when
  return (
    <li className="flex min-w-0 items-start gap-12 rounded-12 border border-adm-line bg-adm-surface px-16 py-12" data-sim-plan={x.id}>
      <span className="inline-flex size-28 shrink-0 items-center justify-center rounded-full bg-adm-hover text-12 font-semibold tabular-nums text-adm-ink-2" aria-hidden="true">{n}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className={SIM_H4}>{x.title}<InfoTip label={x.title}>{x.detail}</InfoTip></h3>
        <span className="text-13 leading-[1.5] text-adm-ink-2">{x.short}</span>
      </span>
      <span title={x.when} className={`hidden shrink-0 rounded-full px-10 py-2 text-11 font-medium sm:inline-flex ${x.when === target ? 'bg-adm-good/20 text-adm-good-ink' : x.when.startsWith('Owner plan') ? 'bg-adm-warning/18 text-adm-ink' : 'bg-adm-hover text-adm-ink-2'}`}>{tag}</span>
    </li>
  )
}

/* ------------------------------------------------------------ the AI's own ideas (Stage B) */

const IDEAS_TIP = 'The brain’s Analysis reads repeated red scores and gaps and writes up to three proposals: the gap, the evidence, a change to the plan or the coach’s reasoning, and the expected effect (an expectation, not a result). Fixed rules, generated from the data, not hand-written. The AI proposes, it never decides: anything touching the practice, the dose or safety needs a person to review it. Next (Stage C, not built): test one proposal per iteration against a control.'

/** U309: the idea handed to the agent that owns the decision, as a better reasoning plan (now → next, watch, test). */
function ReasoningPlanRow({ i }: { i: Idea }) {
  const r = reasoningPlan(i)
  return (
    <div className="mt-8 rounded-4 bg-adm-hover px-8 py-6 text-11" data-sim-reasoning={r.rule}>
      <p className="flex items-center gap-4 font-semibold text-adm-ink"><Route size={11} aria-hidden="true" /> {r.agent} · reasoning plan<InfoTip label="Reasoning plan">How {r.agent} reasons today: {r.now} After the change: {r.next} Watch: {r.watch}. Test: {r.test}.{r.gate ? ` Gate: ${r.gate}` : ''} Written by fixed rules from the idea; it never runs by itself.</InfoTip></p>
      <p className="mt-2 text-adm-muted line-through decoration-adm-axis">{r.now}</p>
      <p className="text-adm-ink-2">{r.next}</p>
      <p className="mt-2 text-adm-muted">watch: {r.watch}</p>
    </div>
  )
}

export function AiIdeas({ ideas, title, people }: { ideas: (Idea & { people?: string[] })[]; title: string; people?: boolean }) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-12" data-sim-ideas>
      <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
        <h3 className={SIM_H3}><Lightbulb size={15} aria-hidden="true" /> {title}<InfoTip label={title}>{IDEAS_TIP}</InfoTip></h3>
        <span className="ml-auto rounded-full bg-adm-warning/18 px-8 py-1 text-11 font-medium text-adm-ink">AI proposes · people decide</span>
      </div>
      {ideas.length === 0 ? (
        <p className="text-12 text-adm-muted">No repeated gap found: nothing to propose.</p>
      ) : (
        <ol className="grid gap-12 lg:grid-cols-3">
          {ideas.map((i) => (
            <li key={i.rule} className={`${CARD} min-w-0`} data-sim-idea={i.rule}>
              <h4 className="flex items-center gap-6 text-13 font-semibold leading-[1.4] text-adm-ink"><Bug size={13} className="shrink-0 text-adm-critical-ink" aria-hidden="true" /><span className="min-w-0 truncate">{i.gap}</span><InfoTip label={i.gap}>{i.evidence.metric}.{i.evidence.chapters.length ? ` Chapters ${i.evidence.chapters.slice(0, 12).join(', ')}${i.evidence.chapters.length > 12 ? '…' : ''}.` : ''} Goal score of these moments {signed(i.evidence.score) || '0'}.{people && i.people ? ` Also fires for: ${i.people.join(', ') || 'nobody alone, only all together'}.` : ''}</InfoTip></h4>
              <p className="mt-4 flex items-baseline gap-6 text-12"><span className={`tabular-nums font-semibold ${tone(i.evidence.score)}`}>{signed(i.evidence.score) || '0'}</span><span className="truncate text-adm-muted">{i.evidence.metric}</span></p>
              <p className="mt-6 flex items-start gap-6 text-12 text-adm-ink"><Wrench size={12} className="mt-2 shrink-0 text-adm-info-ink" aria-hidden="true" />{i.change}</p>
              <p className="mt-4 flex items-center gap-6 text-11 text-adm-ink-2"><ArrowUpRight size={11} aria-hidden="true" />{i.expect}</p>
              <ReasoningPlanRow i={i} />
              {i.review && <p className="mt-6 inline-flex items-center gap-4 rounded-full bg-adm-critical/12 px-8 py-1 text-11 font-medium text-adm-critical-ink" title={i.review.why} data-sim-review>Needs human review · {i.review.who}</p>}
              {people && i.people && <p className="mt-6 text-11 text-adm-muted">{i.people.length ? `${i.people.length} people` : 'All together only'}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
