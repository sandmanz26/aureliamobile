import { AkpExportLinks } from '../components/akp/AkpExportLinks'
import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Clapperboard,
  HeartPulse,
  Gauge as Gauge2,
  Info,
  RefreshCw,
  Users,
  Ruler,
  Server,
  ShieldCheck,
  Smartphone,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RouteVersionTag } from '../components/VersionTag'
import { AkpValueSections } from '../components/dashboard/AkpValueSections'
import { ValidationSections } from '../components/dashboard/ValidationSections'
import { GoalsStrip } from '../components/GoalsStrip'
import { ChampionsTile } from '../components/ChampionsTile'
import { Per1000Strip } from '../components/Per1000Strip'
import { RELEASES } from '../../versions/releases'
import { Chip, DetailDrawer, Disclosure } from '../components/read'
import { READ } from '../components/read/type'
import { CURATED_FLIP_IDS } from '../data/chapters'
import { shortDate } from '../data/elementVersions'
import {
  READINESS_CONFIG,
  READINESS_HISTORY,
  STAGES,
  akpReadiness,
  brainFacts,
  productionWeight,
  readiness,
  type AkpReadiness,
  type DimensionId,
  type DimensionResult,
  type Indicator,
  type Readiness,
} from '../data/brainReadiness'
import { simulationQuality, type CriterionId, type SimulationQuality } from '../data/simulationQuality'

/**
 * Admin → AI brain → Dashboard (U226, J315). Staging only (RELEASES.brainDashboard).
 *
 * The overview of everything, led by "How ready is the Aurelia AI brain for
 * the real market?". All figures come from data/brainReadiness.ts: facts read
 * from the live modules, our judgement in one config. Layout follows API Hub
 * v5: a title and one line, big numbers on tiles, details in one drawer, the
 * method behind the "i".
 *
 * U231 (J320), v2: the admin type scale; one line under the gauge that says
 * what the real number counts, with an "i" that opens how it is reached
 * (weight × real score per dimension); and "AKP readiness" right after the
 * hero, from AKP 3.0 and the Explorer, sharing its score with the Knowledge
 * base dimension so it is shown twice and counted once.
 *
 * U233 (J322), v3: AKP readiness is readiness for the backend team to consume
 * the base: ten checks on the AKP 3.0 records (akp3/backendReadiness.ts) with
 * engineering steps as levers; "What AKP covers"; and a collapsed validation
 * checklist (review, evidence, safety list, chapter content), not counted.
 *
 * U235 (J324), v4: dense ops layout; two headline numbers side by side, model
 * thinking readiness and production readiness, each with its own breakdown.
 *
 * U239, v5: a third headline number, simulation quality: how satisfied the
 * 1,000 simulated persona agents are (data/simulationQuality.ts), with its own
 * drawer. It reads no readiness score and neither readiness number reads it.
 *
 * U263 (J352): four validation sections (components/dashboard/
 * ValidationSections.tsx): simulated market validation, UX readiness, persona
 * satisfaction and feature readiness, each with an "i" drawer.
 */

const label12 = 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em]'
const focusCls = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent'
const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`
const fmt = (n: number) => n.toLocaleString('en-US')

const DIM_STYLE: Record<DimensionId, { color: string; Icon: LucideIcon }> = {
  knowledge: { color: 'var(--color-adm-s1)', Icon: BookOpen },
  wellness: { color: 'var(--color-adm-s3)', Icon: HeartPulse },
  content: { color: 'var(--color-adm-s2)', Icon: Clapperboard },
  personal: { color: 'var(--color-adm-s5)', Icon: UserRound },
  measure: { color: 'var(--color-adm-s4)', Icon: Ruler },
  learning: { color: 'var(--color-adm-s6)', Icon: RefreshCw },
  safety: { color: 'var(--color-adm-s3)', Icon: ShieldCheck },
  backend: { color: 'var(--color-adm-s1-solid)', Icon: Server },
  product: { color: 'var(--color-adm-s1)', Icon: Smartphone },
  business: { color: 'var(--color-adm-s4)', Icon: Briefcase },
}

function DimIcon({ id, size = 'lg' }: { id: DimensionId; size?: 'lg' | 'md' | 'sm' }) {
  const { color, Icon } = DIM_STYLE[id]
  const box = size === 'lg' ? 'size-44 rounded-12' : size === 'md' ? 'size-40 rounded-12' : 'size-28 rounded-8'
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center text-white ${box}`} style={{ background: color }}>
      <Icon size={size === 'sm' ? 15 : 20} strokeWidth={2} />
    </span>
  )
}

/** The real score's mark in a drawer header. */
function DrawerMark() {
  return (
    <span aria-hidden="true" className="flex size-40 items-center justify-center rounded-12 text-white" style={{ background: 'var(--color-adm-s2)' }}>
      <Gauge2 size={20} strokeWidth={2} />
    </span>
  )
}

/* ------------------------------------------------------------------ Hero */

/** A ring gauge: the real score as the arc, the stage under the number. */
function Gauge({ value, size = 168, stroke = 14, color, children }: { value: number; size?: number; stroke?: number; color: string; children: ReactNode }) {
  const r = (size - stroke) / 2
  const len = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-adm-line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${Math.max(0.5, (value / 100) * len)} ${len}`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

function StageTrack({ r }: { r: Readiness }) {
  const at = STAGES.findIndex((s) => s.id === r.stage.id)
  return (
    <ol className="flex flex-col gap-8" aria-label="Stages">
      <li className="flex gap-4" aria-hidden="true">
        {STAGES.map((s, i) => (
          <span key={s.id} className="h-6 flex-1 rounded-full" style={{ background: i <= at ? 'var(--color-adm-s2)' : 'var(--color-adm-line)' }} />
        ))}
      </li>
      <li className="flex justify-between gap-4">
        {STAGES.map((s, i) => (
          <span key={s.id} aria-current={i === at ? 'step' : undefined} className={`text-[13px] leading-[1.3] ${i === at ? 'font-semibold text-adm-ink' : 'text-adm-muted'}`}>
            {s.label}
          </span>
        ))}
      </li>
    </ol>
  )
}

/** A dashboard block heading: small-caps eyebrow, a strong title and a short note, over a rule. */
function DashHead({ id, eyebrow, title, note }: { id: string; eyebrow: string; title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-2 border-b border-adm-line pb-6">
      <div className="flex min-w-0 flex-col">
        <span className={`${label12} text-adm-muted`}>{eyebrow}</span>
        <h2 id={id} className="text-[18px] font-semibold leading-[26px] text-adm-ink">{title}</h2>
      </div>
      {note && <span className="text-[13px] text-adm-muted">{note}</span>}
    </div>
  )
}

function HeadlineCard({ kind, value, label, line, color, onExplain, children }: { kind: 'thinking' | 'production' | 'quality'; value: number; label: string; line: string; color: string; onExplain: () => void; children?: ReactNode }) {
  return (
    <div data-headline={kind} className="flex min-w-0 items-center gap-16 rounded-16 border p-16" style={{ background: tint(color, 6), borderColor: tint(color, 30) }}>
      <Gauge value={value} size={104} stroke={10} color={color}>
        <span className="text-[36px] font-semibold leading-none tabular-nums text-adm-ink" data-headline-score={kind}>{value}</span>
        <span className="text-[13px] text-adm-muted">/ 100</span>
      </Gauge>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <span className="flex items-center gap-6">
          <span className={`${label12} text-adm-ink-2`}>{label}</span>
          <button type="button" data-headline-explain={kind} onClick={onExplain} aria-label={`How ${label.toLowerCase()} ${value} is reached`} className={`flex size-24 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
            <Info size={14} aria-hidden="true" />
          </button>
        </span>
        <p className="text-[14px] leading-[1.45] text-adm-ink-2">{line}</p>
        {children}
      </div>
    </div>
  )
}

function Hero({ r, q, onExplain }: { r: Readiness; q: SimulationQuality; onExplain: (k: 'thinking' | 'real' | 'quality') => void }) {
  return (
    <section aria-labelledby="hero-h" data-readiness-hero="" className="flex flex-col gap-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-16 gap-y-4 border-b border-adm-line pb-8">
        <h2 id="hero-h" className={READ.h3}>How ready is the Aurelia AI brain?</h2>
        <span className="text-[13px] text-adm-muted">Three numbers that share no part</span>
      </div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 xl:grid-cols-3">
        <HeadlineCard kind="thinking" value={r.thinking} label="Model thinking readiness" line="How ready the brain’s reasoning and knowledge are: AKP base, StateFlips, personas, AI Judge, recommendation, simulator." color="var(--color-adm-s1)" onExplain={() => onExplain('thinking')} />
        <HeadlineCard kind="production" value={r.real} label="Production readiness" line="What works with real people, suppliers, backend and safety today." color="var(--color-adm-s2)" onExplain={() => onExplain('real')}>
          <span className="text-[13px] font-semibold text-adm-serious-ink" data-real-score="">{r.stage.label} · {r.stage.line}</span>
        </HeadlineCard>
        <HeadlineCard kind="quality" value={q.score} label="Simulation quality" line={`How satisfied ${fmt(q.agents)} simulated persona agents are with their StateFlip and chapters.`} color="var(--color-adm-s5)" onExplain={() => onExplain('quality')}>
          <span className="text-[13px] font-semibold text-adm-ink-2">Simulated agents, not real users</span>
        </HeadlineCard>
      </div>
      <div className="grid grid-cols-1 items-center gap-12 rounded-16 border border-adm-line bg-adm-surface px-16 py-12 lg:grid-cols-[1fr_auto] lg:gap-24">
        <StageTrack r={r} />
        <div className="flex items-center gap-10 lg:border-l lg:border-adm-line lg:pl-24">
          <span className={`${label12} text-adm-muted`}>Design maturity</span>
          <span className="h-6 w-80 overflow-hidden rounded-full bg-adm-line" aria-hidden="true"><span className="block h-full rounded-full bg-adm-s1" style={{ width: `${r.built}%` }} /></span>
          <span className="text-[18px] font-semibold tabular-nums text-adm-ink" data-built-score="">{r.built}</span>
        </div>
      </div>
    </section>
  )
}

/** How production readiness is reached: production weight × real score per dimension, largest first. */
function RealBreakdown({ r }: { r: Readiness }) {
  const rows = r.dimensions.filter((d) => productionWeight(d.id) > 0).map((d) => ({ d, w: productionWeight(d.id), pts: productionWeight(d.id) * d.real })).sort((a, b) => b.pts - a.pts || b.w - a.w)
  const sum = rows.reduce((t, x) => t + x.pts, 0)
  const left = r.dimensions.filter((d) => productionWeight(d.id) === 0)
  return (
    <div data-real-breakdown="" className="flex flex-col gap-16">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Each dimension’s real score (0–100) times its weight. The weights are the readiness weights re-scaled to 100% without {left.map((d) => d.name).join(', ')}, whose real score is AKP readiness for the backend and counts in model thinking readiness instead. They add up to <b className="font-semibold text-adm-ink tabular-nums">{sum.toFixed(1)}</b>, shown as <b className="font-semibold text-adm-ink tabular-nums">{r.real}</b>.
      </p>
      <table className="w-full text-left text-[15px]">
        <caption className="sr-only">Contribution of each dimension to production readiness</caption>
        <thead>
          <tr className="border-b border-adm-line">
            <th scope="col" className={`py-6 pr-8 ${label12} text-adm-muted`}>Dimension</th>
            <th scope="col" className={`px-8 py-6 text-right ${label12} text-adm-muted`}>Weight</th>
            <th scope="col" className={`px-8 py-6 text-right ${label12} text-adm-muted`}>Real</th>
            <th scope="col" className={`py-6 pl-8 text-right ${label12} text-adm-muted`}>Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ d, w, pts }) => (
            <tr key={d.id} data-contribution={d.id} className="border-b border-adm-line">
              <th scope="row" className="py-8 pr-8 font-normal">
                <span className="flex items-center gap-10 text-adm-ink"><DimIcon id={d.id} size="sm" />{d.name}</span>
              </th>
              <td className="px-8 py-8 text-right text-adm-ink-2">{Math.round(w * 100)}%</td>
              <td className="px-8 py-8 text-right text-adm-ink-2">{d.real}</td>
              <td className="py-8 pl-8 text-right font-semibold text-adm-ink">{pts.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="pt-10 font-semibold text-adm-ink">Total</th>
            <td className="px-8 pt-10 text-right text-adm-ink-2">100%</td>
            <td />
            <td className="pt-10 pl-8 text-right text-[18px] font-semibold text-adm-ink">{sum.toFixed(1)} → {r.real}</td>
          </tr>
        </tfoot>
      </table>
      <p className="text-[14px] leading-[1.5] text-adm-muted">Model {READINESS_CONFIG.version}. Open a dimension below for its indicators.</p>
    </div>
  )
}

/** How model thinking readiness is reached: weight × score per part. */
function ThinkingBreakdown({ r }: { r: Readiness }) {
  const sum = r.thinkingParts.reduce((t, p) => t + p.weight * p.score, 0)
  return (
    <div data-thinking-breakdown="" className="flex flex-col gap-16">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Seven parts of the brain that reason, each scored 0–100 from the live data, times its weight. They add up to <b className="font-semibold text-adm-ink tabular-nums">{sum.toFixed(1)}</b>, shown as <b className="font-semibold text-adm-ink tabular-nums">{r.thinking}</b>. Nothing that needs real people, suppliers or a backend counts here; that is production readiness.
      </p>
      <ul className="flex flex-col">
        {r.thinkingParts.map((p) => (
          <li key={p.id} data-thinking-part={p.id} className="flex flex-col gap-4 border-b border-adm-line py-10 last:border-0">
            <span className="flex items-baseline justify-between gap-12">
              <span className="min-w-0 text-[16px] font-semibold text-adm-ink">{p.name}</span>
              <span className="shrink-0 text-[14px] tabular-nums text-adm-muted">{Math.round(p.weight * 100)}% × {p.score} = <b className="font-semibold text-adm-ink">{(p.weight * p.score).toFixed(1)}</b></span>
            </span>
            <Bar value={p.score} color="var(--color-adm-s1)" />
            <span className="text-[14px] leading-[1.5] text-adm-ink-2">{p.source}</span>
          </li>
        ))}
      </ul>
      <p className="text-[14px] leading-[1.5] text-adm-muted">Model {READINESS_CONFIG.version}, reviewed {shortDate(READINESS_CONFIG.lastReviewed)}.</p>
    </div>
  )
}

/* ---------------------------------------------------- Simulation quality */

function QualityMark() {
  return (
    <span aria-hidden="true" className="flex size-40 items-center justify-center rounded-12 text-white" style={{ background: 'var(--color-adm-s5)' }}>
      <Users size={20} strokeWidth={2} />
    </span>
  )
}

const CRIT_SHORT: Record<CriterionId, string> = { fit: 'Fit', effort: 'Effort', safety: 'Safety', progress: 'Progress', continue: 'Continue' }

/** How simulation quality is reached: five criteria per agent, per persona type, the weakest and the levers. */
function QualityBreakdown({ q }: { q: SimulationQuality }) {
  const name = (id: CriterionId) => q.criteria.find((c) => c.id === id)!.name.toLowerCase()
  return (
    <div data-quality-breakdown="" className="flex flex-col gap-20">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Each of the {fmt(q.agents)} persona agents is run through the StateFlip its cluster is recommended and the chapters for it, then scored 0–100 on five criteria from its own situation. Satisfaction is the weighted sum; the headline is the mean over the agents, <b className="font-semibold text-adm-ink tabular-nums">{q.score}</b>. {q.satisfied}% score 70 or more, {q.unsatisfied}% under 50. These are simulated agents following our rules, not real users, and the number counts in neither readiness number.
      </p>

      <section aria-labelledby="q-crit" className="flex flex-col gap-8">
        <h3 id="q-crit" className={`${label12} text-adm-muted`}>The criteria</h3>
        <ul className="flex flex-col">
          {q.criteria.map((c) => (
            <li key={c.id} data-quality-criterion={c.id} className="flex flex-col gap-4 border-b border-adm-line py-10 last:border-0">
              <span className="flex items-baseline justify-between gap-12">
                <span className="min-w-0 text-[16px] font-semibold text-adm-ink">{c.name}</span>
                <span className="shrink-0 text-[14px] tabular-nums text-adm-muted">weight {Math.round(c.weight * 100)}% · mean <b className="font-semibold text-adm-ink">{c.mean}</b></span>
              </span>
              <Bar value={c.mean} color="var(--color-adm-s5)" />
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{c.rule}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="q-weak" className="flex flex-col gap-8">
        <h3 id="q-weak" className={`${label12} text-adm-muted`}>The weakest persona types</h3>
        <ul className="flex flex-col gap-8">
          {q.weakest.map((t) => (
            <li key={t.type} data-quality-weakest={t.type} className="flex flex-col gap-2 rounded-12 border border-adm-line p-12">
              <span className="flex items-baseline justify-between gap-12">
                <span className="min-w-0 text-[15px] font-semibold text-adm-ink">{t.type}</span>
                <span className="shrink-0 text-[18px] font-semibold tabular-nums text-adm-ink">{t.satisfaction}</span>
              </span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{t.segment} · {t.agents} agents · held back most by {name(t.weakest)} ({t.scores[t.weakest]})</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="q-raise" className="flex flex-col gap-8">
        <h3 id="q-raise" className={`${label12} text-adm-muted`}>What would raise it</h3>
        <ul className="flex flex-col">
          {q.levers.map((l) => (
            <li key={l.id} data-quality-lever={l.id} className="flex items-start justify-between gap-12 border-b border-adm-line py-10 last:border-0">
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-[15px] font-semibold text-adm-ink">{l.title}</span>
                <span className="text-[14px] leading-[1.5] text-adm-ink-2">{l.line}</span>
              </span>
              <span className="shrink-0 text-[15px] font-semibold tabular-nums text-adm-ink">+{l.gain} → {l.score}</span>
            </li>
          ))}
        </ul>
        <p className="text-[14px] leading-[1.5] text-adm-muted">Each lever is the same simulation rerun with that one change made. Perceived progress is the lowest criterion; only real check-ins can tell whether the model’s chances hold.</p>
      </section>

      <section aria-labelledby="q-types" className="flex flex-col gap-8">
        <h3 id="q-types" className={`${label12} text-adm-muted`}>Every persona type</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[14px]">
            <caption className="sr-only">Satisfaction per persona type and criterion</caption>
            <thead>
              <tr className="border-b border-adm-line">
                <th scope="col" className={`py-6 pr-8 ${label12} text-adm-muted`}>Type</th>
                <th scope="col" className={`px-6 py-6 text-right ${label12} text-adm-muted`}>Agents</th>
                {q.criteria.map((c) => <th key={c.id} scope="col" className={`px-6 py-6 text-right ${label12} text-adm-muted`}>{CRIT_SHORT[c.id]}</th>)}
                <th scope="col" className={`py-6 pl-6 text-right ${label12} text-adm-muted`}>Score</th>
              </tr>
            </thead>
            <tbody>
              {q.types.map((t) => (
                <tr key={t.type} data-quality-type={t.type} className="border-b border-adm-line">
                  <th scope="row" className="py-6 pr-8 font-normal text-adm-ink">{t.type}</th>
                  <td className="px-6 py-6 text-right tabular-nums text-adm-ink-2">{t.agents}</td>
                  {q.criteria.map((c) => <td key={c.id} className={`px-6 py-6 text-right tabular-nums ${c.id === t.weakest ? 'font-semibold text-adm-serious-ink' : 'text-adm-ink-2'}`}>{t.scores[c.id]}</td>)}
                  <td className="py-6 pl-6 text-right font-semibold tabular-nums text-adm-ink">{t.satisfaction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

/* --------------------------------------------------------- AKP readiness */

const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 100) : 0)

/** One horizontal bar split into labelled parts. */
function SplitBar({ parts, label }: { parts: { label: string; value: number; color: string }[]; label: string }) {
  const total = parts.reduce((t, x) => t + x.value, 0)
  return (
    <div className="flex flex-col gap-10">
      <div role="img" aria-label={`${label}: ${parts.map((x) => `${x.label} ${fmt(x.value)}`).join(', ')}`} className="flex h-12 gap-2 overflow-hidden rounded-full bg-adm-line">
        {parts.map((x) => (x.value > 0 ? <span key={x.label} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(x.value / Math.max(1, total)) * 100}%`, background: x.color }} /> : null))}
      </div>
      <ul className="flex flex-wrap gap-x-20 gap-y-6">
        {parts.map((x) => (
          <li key={x.label} className="flex items-center gap-8 text-[14px] text-adm-ink-2">
            <span aria-hidden="true" className="size-10 rounded-full" style={{ background: x.color }} />
            {x.label} <b className="font-semibold tabular-nums text-adm-ink">{fmt(x.value)}</b>
            <span className="tabular-nums text-adm-muted">{pct(x.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function tierParts(a: AkpReadiness) {
  return [
    { label: 'Core', value: a.covers.tiers.core, color: 'var(--color-adm-s1)' },
    { label: 'Extended', value: a.covers.tiers.extended, color: tint('var(--color-adm-s1)', 45) },
    { label: 'Dormant', value: a.covers.tiers.dormant, color: 'var(--color-adm-axis)' },
  ]
}

const passColor = (score: number) => (score >= 100 ? 'var(--color-adm-s3)' : score >= 50 ? 'var(--color-adm-s4)' : 'var(--color-adm-serious-ink)')

/** One backend criterion: name, figure and a thin bar. */
function CriterionRow({ c }: { c: AkpReadiness['criteria'][number] }) {
  return (
    <li data-akp-criterion={c.id} className="flex min-w-0 flex-col gap-4 border-b border-adm-line py-8 last:border-0">
      <span className="flex items-baseline justify-between gap-12">
        <span className="min-w-0 text-[15px] font-semibold text-adm-ink">{c.label}</span>
        <span className="shrink-0 text-[15px] font-semibold tabular-nums text-adm-ink">{c.score}</span>
      </span>
      <Bar value={c.score} color={passColor(c.score)} />
      <span className="text-[14px] leading-[1.45] text-adm-muted">{c.value}</span>
    </li>
  )
}

function LeverList({ a, limit }: { a: AkpReadiness; limit?: number }) {
  const items = limit ? a.levers.slice(0, limit) : a.levers
  if (!items.length) return <p className={READ.body}>Every check passes.</p>
  return (
    <ol className="flex flex-col gap-8">
      {items.map((x) => (
        <li key={x.id} data-akp-lever={x.id} className="flex items-start gap-12 rounded-12 border border-adm-line px-12 py-10">
          <span className="w-40 shrink-0 text-[22px] font-semibold leading-none tabular-nums text-adm-serious-ink">+{x.points}</span>
          <span className="flex min-w-0 flex-col gap-2">
            <span className="text-[16px] font-semibold text-adm-ink">{x.title}</span>
            <span className="text-[14px] leading-[1.5] text-adm-ink-2">{x.line}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

function AkpCovers({ a }: { a: AkpReadiness }) {
  const c = a.covers
  return (
    <div data-akp-covers="" className="flex flex-col gap-12 rounded-12 border border-adm-line p-12 lg:p-16">
      <div className="flex flex-wrap items-center gap-8">
        <h3 className={READ.h3}>What AKP covers</h3>
        <Chip>Information</Chip>
      </div>
      <div className="grid grid-cols-2 gap-12 lg:grid-cols-4">
        <AkpStat value={fmt(c.total)} label="AKPs" note={c.functions.map((x) => `${x.name} ${fmt(x.count)}`).join(' · ')} />
        <AkpStat value={fmt(c.subBranches)} label="Wellness sub-branches" note="The level below each wellness area" />
        <AkpStat value={fmt(c.flips)} label="StateFlips" note="Each from a bad state to a good one" />
        <AkpStat value={fmt(c.chapterPlans)} label="Chapter plans" note="StateFlips whose chapters name their AKPs" />
      </div>
      <div className="flex flex-col gap-10">
        <h4 className="text-[16px] font-semibold text-adm-ink">Tiers</h4>
        <SplitBar label="AKPs by tier" parts={tierParts(a)} />
      </div>
      <div className="flex flex-col gap-10">
        <h4 className="text-[16px] font-semibold text-adm-ink">One AKP record holds</h4>
        <dl className="grid grid-cols-1 gap-x-24 lg:grid-cols-2">
          {c.fields.map((x) => (
            <div key={x.name} className="flex flex-col gap-2 border-b border-adm-line py-8">
              <dt className="text-[15px] font-semibold text-adm-ink">{x.name}</dt>
              <dd className="text-[14px] leading-[1.5] text-adm-ink-2">{x.what}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

function ValidationChecklist({ a }: { a: AkpReadiness }) {
  return (
    <div data-akp-validation="">
      <Disclosure label="Validation checklist" hint="Information only, not counted">
        <p className={READ.body}>These are tracked so nothing is forgotten. None of them counts toward the score, and none is a blocker.</p>
        <ul className="flex flex-col">
          {a.validation.map((v) => (
            <li key={v.id} data-akp-check={v.id} className="flex flex-col gap-4 border-b border-adm-line py-12 last:border-0">
              <span className="flex flex-wrap items-center justify-between gap-8">
                <span className="text-[16px] font-semibold text-adm-ink">{v.title}</span>
                <Chip dashed>{v.status}</Chip>
              </span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{v.line}</span>
            </li>
          ))}
        </ul>
      </Disclosure>
    </div>
  )
}

function AkpStat({ value, label, note }: { value: ReactNode; label: string; note: string }) {
  return (
    <div data-akp-stat={label} className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">
      <span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-[15px] font-semibold leading-[1.35] text-adm-ink">{label}</span>
      <span className="text-[14px] leading-[1.45] text-adm-muted">{note}</span>
    </div>
  )
}

function AkpReadinessCard({ a, onOpen }: { a: AkpReadiness; onOpen: () => void }) {
  const passing = a.criteria.filter((c) => c.score >= 100).length
  return (
    <section aria-labelledby="akp-ready-h" data-akp-readiness="" className="flex min-w-0 flex-col gap-16 rounded-16 border border-adm-line bg-adm-surface p-16">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 items-start gap-14">
          <DimIcon id="knowledge" />
          <div className="flex min-w-0 flex-col gap-4">
            <span className={`${label12} text-adm-muted`}>For the backend team</span>
            <h2 id="akp-ready-h" className={READ.h2}>AKP readiness</h2>
            <p className="max-w-[60ch] text-[15px] leading-[1.55] text-adm-ink-2">Can the backend team load and use the AKP knowledge base as it is? Ten checks on the records; {passing} of {a.criteria.length} pass. It counts in model thinking readiness, nowhere else.</p>
            <AkpExportLinks />
          </div>
        </div>
        <div className="flex flex-col items-end gap-4">
          <span className={`${label12} text-adm-muted`}>Ready</span>
          <span className="text-[36px] font-semibold leading-none tabular-nums text-adm-ink" data-akp-score="">{a.score}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24">
        <div className="flex min-w-0 flex-col gap-4">
          <h3 className={READ.h3}>Checks</h3>
          <ul className="grid grid-cols-1 gap-x-24">
            {a.criteria.map((c) => <CriterionRow key={c.id} c={c} />)}
          </ul>
        </div>
        <div className="flex min-w-0 flex-col gap-12">
          <h3 className={READ.h3}>What to do next</h3>
          <p className={READ.caption}>Engineering steps, biggest gain first, in points on this score.</p>
          <LeverList a={a} />
          <button type="button" data-open-akp="" onClick={onOpen} className={`inline-flex shrink-0 items-center gap-6 self-start rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>
            How each check is scored <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <AkpCovers a={a} />
      <ValidationChecklist a={a} />
    </section>
  )
}

function AkpDetail({ a }: { a: AkpReadiness }) {
  return (
    <div data-akp-detail="" className="flex flex-col gap-20">
      <div className="flex flex-col gap-6 rounded-16 p-16" style={{ background: tint('var(--color-adm-s1)', 10) }}>
        <span className={`${label12} text-adm-muted`}>Ready for the backend</span>
        <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{a.score}</span>
      </div>
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        The mean of ten checks, each 0 to 100, computed from the AKP records. Review status and evidence level do not count; they sit in the validation checklist. The score is the AKP knowledge base part of model thinking readiness.
      </p>
      <ul className="flex flex-col">
        {a.criteria.map((c) => (
          <li key={c.id} className="flex flex-col gap-6 border-b border-adm-line py-12 last:border-0">
            <span className="flex items-baseline justify-between gap-12">
              <span className="text-[16px] font-semibold text-adm-ink">{c.label}</span>
              <span className="text-[16px] font-semibold tabular-nums text-adm-ink">{c.score}</span>
            </span>
            <span className="text-[15px] text-adm-ink">{c.value}</span>
            <span className="text-[14px] leading-[1.5] text-adm-muted">{c.how}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-12">
        <h3 className={READ.eyebrow}>What to do next</h3>
        <LeverList a={a} />
      </div>
      <div className="flex flex-wrap gap-8">
        <Link to="/admin/akp-3" className={`inline-flex items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>Open AKP 3.0 <ChevronRight size={16} aria-hidden="true" /></Link>
        <Link to="/admin/akp-explorer" className={`inline-flex items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>Open AKP Explorer <ChevronRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Tiles */

function Bar({ value, color, faint }: { value: number; color: string; faint?: number }) {
  return (
    <span className="relative block h-6 overflow-hidden rounded-full bg-adm-line" aria-hidden="true">
      {faint !== undefined && <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${faint}%`, background: tint(color, 35) }} />}
      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.max(value > 0 ? 3 : 0, value)}%`, background: color }} />
    </span>
  )
}

function DimTile({ d, onOpen }: { d: DimensionResult; onOpen: () => void }) {
  const c = DIM_STYLE[d.id].color
  return (
    <button
      type="button"
      data-dim-tile={d.id}
      onClick={onOpen}
      aria-label={`${d.name}: real ${d.real} of 100, design ${d.built}. ${d.status}. Open`}
      className={`group flex min-w-0 flex-col gap-8 rounded-12 border p-12 text-left transition-colors ${focusCls}`}
      style={{ background: tint(c, 7), borderColor: tint(c, 26) } as CSSProperties}
    >
      <span className="flex items-center gap-8">
        <DimIcon id={d.id} size="sm" />
        <span className="min-w-0 flex-1 text-[15px] font-semibold leading-[1.3] text-adm-ink">{d.name}</span>
        <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-adm-muted transition-transform group-hover:translate-x-2" />
      </span>
      <span className="flex min-w-0 flex-col gap-6">
        <span className="flex items-baseline gap-8">
          <span className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{d.real}</span>
          <span className="text-13 tabular-nums text-adm-muted">design {d.built}</span>
        </span>
        <Bar value={d.real} faint={d.built} color={c} />
        <span className="text-[13px] leading-[1.4] text-adm-ink-2">{d.status}</span>
      </span>
    </button>
  )
}

/* ---------------------------------------------------------------- Drawer */

function IndicatorRow({ i, color }: { i: Indicator; color: string }) {
  return (
    <li data-indicator={i.id} className="flex flex-col gap-6 border-b border-adm-line py-12 last:border-0">
      <div className="flex items-start justify-between gap-12">
        <span className="flex min-w-0 flex-col gap-4">
          <span className="text-15 font-semibold leading-[1.35] text-adm-ink">{i.label}</span>
          <span className="text-13 tabular-nums text-adm-muted">{i.value}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-6">
          <span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{i.score}</span>
          <Chip tone={i.kind === 'judgement' ? 'warning' : 'info'}>{i.kind === 'judgement' ? 'judgement' : 'computed'}</Chip>
        </span>
      </div>
      <Bar value={i.score} color={color} />
      <p className="text-14 leading-[1.55] text-adm-ink-2">{i.how}</p>
    </li>
  )
}

function DimDetail({ d }: { d: DimensionResult }) {
  const c = DIM_STYLE[d.id].color
  const side = (s: 'real' | 'built') => d.indicators.filter((i) => i.side === s)
  return (
    <div data-dim-detail={d.id} className="flex flex-col gap-20">
      <div className="grid grid-cols-2 gap-12">
        <div className="flex flex-col gap-6 rounded-16 p-16" style={{ background: tint(c, 10) }}>
          <span className={`${label12} text-adm-muted`}>Real</span>
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{d.real}</span>
        </div>
        <div className="flex flex-col gap-6 rounded-16 border border-adm-line p-16">
          <span className={`${label12} text-adm-muted`}>Design</span>
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{d.built}</span>
        </div>
      </div>
      <p className="text-15 leading-[1.6] text-adm-ink-2">
        {d.status}. {productionWeight(d.id) > 0 ? `Weight in production readiness: ${Math.round(productionWeight(d.id) * 100)}%.` : 'Its real score counts in model thinking readiness.'} Each score is the mean of its indicators.
      </p>
      {(['real', 'built'] as const).map((s) => (
        <div key={s} className="flex flex-col">
          <h3 className={READ.eyebrow}>{s === 'real' ? 'Real: works with real people or data' : 'Design: exists as a design or simulation'}</h3>
          {side(s).length ? (
            <ul className="flex flex-col">{side(s).map((i) => <IndicatorRow key={i.id} i={i} color={c} />)}</ul>
          ) : (
            <p className="py-16 text-14 text-adm-muted">No indicator: nothing on this side yet.</p>
          )}
        </div>
      ))}
      <div className="flex flex-col gap-6 rounded-16 border border-adm-line p-16">
        <span className={`${label12} text-adm-muted`}>What would raise it</span>
        <p className="text-15 leading-[1.55] text-adm-ink">{d.raise}</p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- Blockers */

function Blockers({ r }: { r: Readiness }) {
  return (
    <section aria-labelledby="blockers-h" className="flex min-w-0 flex-col gap-10">
      <DashHead id="blockers-h" eyebrow={`Gate to ${r.next?.label ?? 'the market'}`} title="What blocks production" note="Points on production readiness, each on its own" />
      <ol className="flex flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
        {r.blockers.map((b) => (
          <li key={b.id} data-blocker={b.id} className="flex min-w-0 items-start gap-12 border-b border-adm-line px-12 py-10 last:border-0">
            <span className="w-40 shrink-0 text-[22px] font-semibold leading-none tabular-nums text-adm-serious-ink">+{b.impact}</span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="flex items-center gap-8"><DimIcon id={b.dimension} size="sm" /><span className="text-[15px] font-semibold leading-[1.3] text-adm-ink">{b.title}</span></span>
              <span className="text-[14px] leading-[1.45] text-adm-ink-2">{b.line}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* -------------------------------------------------------------- Overview */

function Fact({ to, value, label, note }: { to?: string; value: ReactNode; label: string; note: string }) {
  const body = (
    <>
      <span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-14 font-semibold leading-[1.35] text-adm-ink">{label}</span>
      <span className="text-13 leading-[1.45] text-adm-muted">{note}</span>
    </>
  )
  const cls = 'flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12'
  return to ? (
    <Link data-overview={label} to={to} className={`${cls} hover:bg-adm-hover ${focusCls}`}>{body}</Link>
  ) : (
    <div data-overview={label} className={cls}>{body}</div>
  )
}

function Overview() {
  const f = brainFacts()
  return (
    <section aria-labelledby="overview-h" className="flex flex-col gap-10">
      <DashHead id="overview-h" eyebrow="Overview" title="Everything at a glance" note="Each tile opens its page" />
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:grid-cols-2">
        <Fact to="/admin/akp-3" value={fmt(f.akpCore)} label="Core AKPs" note={`${fmt(f.akpExtended)} extended · ${fmt(f.akpDormant)} dormant`} />
        <Fact to="/admin/stateflips" value={fmt(f.flips)} label="StateFlips" note={`${fmt(f.flipsWithPlan)} with a chapter plan (${CURATED_FLIP_IDS.length} curated, ${fmt(f.flipsWithPlan - CURATED_FLIP_IDS.length)} draft)`} />
        <Fact to="/admin/personas" value={fmt(f.personas)} label="Personas" note={`${fmt(f.personaClusters)} clusters · simulated`} />
        <Fact to="/admin/api-hub" value={fmt(f.suppliers)} label="AI suppliers priced" note={`${fmt(f.suppliersConnected)} connected`} />
        <Fact to="/admin/versions/v8" value={`${f.productionVersions} · ${f.stagingVersions}`} label="Design versions" note="Production · staging" />
        <Fact to="/admin" value={fmt(f.asks)} label="The business owner’s asks" note={`${f.asksDone} done · ${f.asksStaging} on staging · ${f.asksOpen} open · ${f.asksWaiting} waiting`} />
        <Fact value={fmt(f.openQuestions)} label="Open questions" note="For the business owner, asked in chat" />
        <Fact to="/admin/akp-explorer" value={shortDate(f.lastAdminUpdate)} label="Last update" note={`Readiness model ${READINESS_CONFIG.version}, reviewed ${shortDate(READINESS_CONFIG.lastReviewed)}`} />
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Trend */

function Trend() {
  const w = 320
  const h = 120
  const pts = READINESS_HISTORY
  const x = (i: number) => (pts.length === 1 ? w / 2 : 24 + (i * (w - 48)) / (pts.length - 1))
  const y = (v: number) => h - 12 - (v / 100) * (h - 24)
  const line = (k: 'real' | 'built') => pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[k])}`).join(' ')
  const last = pts.at(-1)!
  const tp = pts.flatMap((p, i) => (p.thinking === undefined ? [] : [{ i, v: p.thinking }]))
  return (
    <section aria-labelledby="trend-h" className="flex min-w-0 flex-col gap-10">
      <DashHead id="trend-h" eyebrow="History" title="The trend" note="One point per review" />
      <div className="flex flex-col gap-12 rounded-16 border border-adm-line bg-adm-surface p-12">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-[96px] w-full" role="img" aria-label={pts.map((p) => `${p.version}, ${shortDate(p.date)}: production ${p.real}, design ${p.built}${p.thinking === undefined ? '' : `, thinking ${p.thinking}`}`).join('; ')}>
          {[0, 50, 100].map((g) => (
            <line key={g} x1={0} x2={w} y1={y(g)} y2={y(g)} stroke="var(--color-adm-line)" strokeDasharray={g === 0 ? undefined : '3 4'} />
          ))}
          <path d={line('built')} fill="none" stroke="var(--color-adm-axis)" strokeWidth={2} strokeDasharray="4 3" />
          {tp.length > 0 && <path d={tp.map((p, n) => `${n ? 'L' : 'M'}${x(p.i)},${y(p.v)}`).join(' ')} fill="none" stroke="var(--color-adm-s1)" strokeWidth={2} />}
          <path d={line('real')} fill="none" stroke="var(--color-adm-s2)" strokeWidth={2} />
          {pts.map((p, i) => (
            <g key={p.version}>
              <circle cx={x(i)} cy={y(p.built)} r={4} fill="var(--color-adm-axis)" />
              {p.thinking !== undefined && <circle cx={x(i)} cy={y(p.thinking)} r={5} fill="var(--color-adm-s1)" />}
              <circle cx={x(i)} cy={y(p.real)} r={5} fill="var(--color-adm-s2)" />
            </g>
          ))}
        </svg>
        <dl className="flex flex-wrap gap-x-20 gap-y-8">
          <div className="flex flex-col gap-2">
            <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-s2" />Production</dt>
            <dd className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{last.real}</dd>
          </div>
          {last.thinking !== undefined && (
            <div className="flex flex-col gap-2">
              <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-s1" />Thinking</dt>
              <dd className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{last.thinking}</dd>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-axis" />Design</dt>
            <dd className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{last.built}</dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className={`${label12} text-adm-muted`}>Review</dt>
            <dd className="text-15 text-adm-ink-2">{last.version} · {shortDate(last.date)}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- The "i" */

function MethodPop() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])
  const at = READINESS_CONFIG.stageAt
  return (
    <div ref={box} className="relative ml-auto">
      <button type="button" data-method-info="" aria-expanded={open} aria-label="How the score is made" onClick={() => setOpen((v) => !v)} className={`flex size-36 items-center justify-center rounded-full border border-adm-line text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
        <Info size={18} aria-hidden="true" />
      </button>
      {open && (
        <div role="dialog" aria-label="How the score is made" className="absolute right-0 top-44 z-30 flex w-[360px] max-w-[calc(100vw-32px)] flex-col gap-12 rounded-16 border border-adm-line bg-adm-surface p-20 text-14 leading-[1.55] text-adm-ink-2 shadow-xl">
          <div className="flex items-center justify-between">
            <span className={`${label12} text-adm-muted`}>How the score is made</span>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className={`-m-6 rounded-8 p-6 text-adm-muted hover:bg-adm-hover ${focusCls}`}><X size={16} aria-hidden="true" /></button>
          </div>
          <p><b className="text-adm-ink">Ten dimensions</b>, each scored 0–100 twice: <b className="text-adm-ink">real</b> (works with real people or data) and <b className="text-adm-ink">design</b> (exists as a design, a model or a simulation).</p>
          <p>A dimension’s score is the mean of its indicators. Most are computed from the live data; where data cannot decide, one is <b className="text-adm-ink">our judgement</b>, labelled as such with its reason. The totals are the weighted sums.</p>
          <p><b className="text-adm-ink">Three headline numbers</b> share no part: model thinking readiness weighs the reasoning side; production readiness is the real side of every dimension except the knowledge base, which counts in thinking; simulation quality is how satisfied the simulated persona agents are, and feeds neither.</p>
          <p>Stages: Prototype from design {at.prototypeBuilt}; Pilot-ready from production {at.pilotReal}; Market-ready from production {at.marketReal}. A blocker’s points are the model rerun with that work done.</p>
          <p className="text-13 text-adm-muted">Model {READINESS_CONFIG.version}, reviewed {shortDate(READINESS_CONFIG.lastReviewed)}. Updated whenever the AI brain changes.</p>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ Page */

export function BrainDashboardPage() {
  const r = useMemo(() => readiness(), [])
  const akp = useMemo(() => akpReadiness(), [])
  const q = useMemo(() => simulationQuality(), [])
  const [open, setOpen] = useState<DimensionId | 'akp' | 'real' | 'thinking' | 'quality' | null>(null)
  const d = r.dimensions.find((x) => x.id === open)

  return (
    <div className={`${READ.page} flex flex-col gap-20 lg:gap-24`}>
      <header className="flex flex-col gap-4 border-b border-adm-line pb-12">
        <div className="flex items-center gap-10">
          <h1 className={READ.h1}>Dashboard</h1>
          <RouteVersionTag />
          <MethodPop />
        </div>
        <p className={READ.caption}>The AI brain in one view: how ready it is, what blocks it, and everything behind it.</p>
      </header>

      <Hero r={r} q={q} onExplain={(k) => setOpen(k)} />

      {RELEASES.productGoals && <GoalsStrip />}

      {RELEASES.brainPredict && <Per1000Strip />}

      {RELEASES.champions && <ChampionsTile />}

      <AkpValueSections />

      {/* U263 (J352): market validation, UX readiness, persona satisfaction, feature readiness. */}
      {RELEASES.dashValidation && <ValidationSections />}

      <section aria-labelledby="dims-h" className="flex flex-col gap-10">
        <DashHead id="dims-h" eyebrow="Ten dimensions" title="Where each part stands" note="Big number: real. Faint bar: design. Tap for how it is scored" />
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {r.dimensions.map((x) => <DimTile key={x.id} d={x} onOpen={() => setOpen(x.id)} />)}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-24">
        <AkpReadinessCard a={akp} onOpen={() => setOpen('akp')} />
        <div className="flex min-w-0 flex-col gap-20">
          <Blockers r={r} />
          <Trend />
          <Overview />
        </div>
      </div>

      <DetailDrawer open={!!d} kicker={d ? `Weight ${Math.round(d.weight * 100)}%` : ''} title={d?.name ?? ''} icon={d ? <DimIcon id={d.id} size="md" /> : null} onClose={() => setOpen(null)}>
        {d && <DimDetail d={d} />}
      </DetailDrawer>
      <DetailDrawer open={open === 'akp'} kicker="For the backend team · part of model thinking readiness" title="AKP readiness" icon={<DimIcon id="knowledge" size="md" />} onClose={() => setOpen(null)}>
        <AkpDetail a={akp} />
      </DetailDrawer>
      <DetailDrawer open={open === 'real'} kicker="Production readiness" title={`How ${r.real} is reached`} icon={<DrawerMark />} onClose={() => setOpen(null)}>
        <RealBreakdown r={r} />
      </DetailDrawer>
      <DetailDrawer open={open === 'thinking'} kicker="Model thinking readiness" title={`How ${r.thinking} is reached`} icon={<DrawerMark />} onClose={() => setOpen(null)}>
        <ThinkingBreakdown r={r} />
      </DetailDrawer>
      <DetailDrawer open={open === 'quality'} kicker="Simulation quality · simulated agents, not real users" title={`How ${q.score} is reached`} icon={<QualityMark />} onClose={() => setOpen(null)}>
        <QualityBreakdown q={q} />
      </DetailDrawer>
    </div>
  )
}
