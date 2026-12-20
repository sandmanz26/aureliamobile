import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../components/ui'
import type { Tone } from '../components/ui'
import { brainMetrics, EFFORT_COST, pct } from '../data/aiBrain'
import type { BrainMetric } from '../data/aiBrain'
import { akps } from '../data/akps'
import {
  blockers,
  DEFAULT_WEIGHTS,
  FEATURE_NEEDS,
  featureAkps,
  featureCost,
  FUNCTION_LABEL,
  OWNER_AKP_FIGURE,
  rankedOrder,
  readiness,
  selectMvp,
  targetRows,
} from '../data/commandCenter'
import type { BuiltStatus, TargetStatus, Weights } from '../data/commandCenter'

/**
 * MVP Market-Fit Command Center (U198, J271; A49). One screen: the smallest
 * feature set that reaches the MVP targets, how close we are, and the AKPs
 * behind each feature. All figures simulated; logic in data/commandCenter.ts.
 */

const n = (x: number) => x.toLocaleString('en-GB')
const val = (m: BrainMetric, v: number) => (m.unit === 'usd' ? `$${v.toFixed(2)}` : m.unit === 'share' ? pct(v) : n(Math.round(v)))
const STATUS_TONE: Record<TargetStatus, Tone> = { reached: 'good', close: 'warning', far: 'critical' }
const BUILT_TONE: Record<BuiltStatus, Tone> = { built: 'good', partial: 'warning', 'not built': 'neutral' }

function Section({ num, title, lead, children }: { num: number; title: string; lead: string; children: ReactNode }) {
  return (
    <section className="mt-32 lg:mt-40" aria-labelledby={`cc-${num}`}>
      <div className="flex items-baseline gap-10">
        <span className="text-12 font-semibold tabular-nums text-adm-muted">{String(num).padStart(2, '0')}</span>
        <h2 id={`cc-${num}`} className="text-19 font-semibold text-adm-ink">{title}</h2>
      </div>
      <p className="mt-4 max-w-[680px] text-13 text-adm-ink-2">{lead}</p>
      <div className="mt-16">{children}</div>
    </section>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-14">
      <span className="text-11 font-medium uppercase tracking-wider text-adm-muted">{label}</span>
      <span className="text-19 font-semibold tabular-nums leading-none text-adm-ink">{value}</span>
      <span className="text-12 text-adm-ink-2">{hint}</span>
    </div>
  )
}

function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-6 text-12 text-adm-ink-2">
      <span className="flex items-baseline justify-between gap-8"><span className="font-medium text-adm-ink">{label}</span><span className="tabular-nums">{show}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--color-adm-accent)]" />
    </label>
  )
}

/** Cumulative share of targets reached against effort spent: a step curve. */
function Curve({ points, ceiling, budget, max }: { points: { cost: number; share: number; label: string }[]; ceiling: number; budget: number; max: number }) {
  const W = 640
  const H = 220
  const L = 40
  const B = 28
  const T = 12
  const R = 12
  const top = Math.max(ceiling, ...points.map((p) => p.share), 0.05) * 1.1
  const x = (c: number) => L + (c / Math.max(1, max)) * (W - L - R)
  const y = (s: number) => T + (1 - s / top) * (H - T - B)
  let d = `M${x(0)},${y(points[0].share)}`
  for (let i = 1; i < points.length; i++) d += ` H${x(points[i].cost)} V${y(points[i].share)}`
  const ticks = [0, top / 2, top].map((t) => Math.round(t * 100) / 100)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Share of targets reached rises from ${pct(points[0].share)} to ${pct(points[points.length - 1].share)} as the chosen features are added`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="stroke-adm-grid" strokeWidth={1} />
          <text x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-adm-muted text-[11px]">{pct(t)}</text>
        </g>
      ))}
      <line x1={L} x2={W - R} y1={y(ceiling)} y2={y(ceiling)} className="stroke-adm-ink-2" strokeDasharray="4 4" strokeWidth={1} />
      <text x={W - R} y={y(ceiling) - 4} textAnchor="end" className="fill-adm-ink-2 text-[11px]">every feature: {pct(ceiling)}</text>
      <line x1={x(budget)} x2={x(budget)} y1={T} y2={H - B} className="stroke-adm-s2" strokeDasharray="2 3" strokeWidth={1.5} />
      <text x={x(budget) + 4} y={T + 10} className="fill-adm-serious-ink text-[11px]">budget {budget}</text>
      <path d={d} fill="none" className="stroke-adm-s1-solid" strokeWidth={2.5} />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(p.cost)} cy={y(p.share)} r={4.5} className="fill-adm-surface stroke-adm-s1-solid" strokeWidth={2} />
          {i > 0 && <text x={x(p.cost)} y={y(p.share) - 9} textAnchor="middle" className="fill-adm-ink text-[11px] font-semibold">{i}</text>}
        </g>
      ))}
      <text x={L} y={H - 8} className="fill-adm-muted text-[11px]">effort spent (S 1 · M 2 · L 4) →</text>
      <text x={W - R} y={H - 8} textAnchor="end" className="fill-adm-muted text-[11px]">{max}</text>
    </svg>
  )
}

function Bar({ label, value, of, tone, note }: { label: string; value: number; of: number; tone: string; note: string }) {
  const w = of > 0 ? Math.max(value > 0 ? 1 : 0, (value / of) * 100) : 0
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-8 text-13">
        <span className="font-medium text-adm-ink">{label}</span>
        <span className="tabular-nums text-adm-ink">{n(value)}<span className="text-adm-muted"> / {n(of)}</span></span>
      </div>
      <div className="h-10 overflow-hidden rounded-full bg-adm-hover"><div className={`h-full rounded-full ${tone}`} style={{ width: `${w}%` }} /></div>
      <span className="text-12 text-adm-muted">{note}</span>
    </div>
  )
}

export function CommandCenterPage() {
  const features = useMemo(() => rankedOrder(), [])
  const base = useMemo(() => brainMetrics(), [])
  const list = akps()
  const total = features.reduce((s, f) => s + featureCost(f), 0)
  const [budget, setBudget] = useState(10)
  const [w, setW] = useState<Weights>(DEFAULT_WEIGHTS)
  const sel = useMemo(() => selectMvp(budget, w, features, base), [budget, w, features, base])
  const rows = useMemo(() => targetRows(sel.chosen, base), [sel, base])
  const ready = useMemo(() => readiness(sel.chosen, list), [sel, list])
  const perFeature = useMemo(() => Object.fromEntries(features.map((f) => [f.id, featureAkps(f.id, list)])), [features, list])
  const chosenIds = new Set(sel.chosen.map((f) => f.id))
  const points = sel.chosen.reduce<{ cost: number; share: number; label: string }[]>((acc, f, i) => [...acc, { cost: acc[acc.length - 1].cost + featureCost(f), share: sel.curve[i + 1], label: f.name }], [{ cost: 0, share: sel.curve[0], label: 'today' }])
  const reached = rows.filter((r) => r.status === 'reached').length
  const notBuilt = sel.chosen.filter((f) => FEATURE_NEEDS[f.id]?.built !== 'built').length

  return (
    <div className="pb-48">
      <PageHeader title="Command Center" description="The smallest set of features that reaches the MVP targets, how close we are, and the AKPs each feature needs. Every figure is simulated." />

      <section aria-labelledby="cc-summary" className="mt-16 rounded-12 border border-adm-line bg-adm-surface p-16">
        <h2 id="cc-summary" className="text-15 font-semibold text-adm-ink">Summary <Badge tone="info">simulated</Badge></h2>
        <p className="mt-8 max-w-[760px] text-14 text-adm-ink">
          With an effort budget of <strong>{budget}</strong>, the minimum viable set is <strong>{sel.chosen.length} features</strong> ({notBuilt} not fully built). It moves the share of targets reached from <strong>{pct(sel.before)}</strong> to <strong>{pct(sel.after)}</strong>; shipping all {features.length} would reach {pct(sel.ceiling)}. The set needs <strong>{n(ready.exist)} AKPs</strong>; {n(ready.foundation)} are in the Foundation 1,000 and <strong>{n(ready.reviewed)} are reviewed</strong>. Review, not invention, is the bottleneck.
        </p>
        <div className="mt-14 grid grid-cols-2 gap-10 lg:grid-cols-4">
          <Stat label="Targets reached" value={`${reached} / ${rows.length}`} hint="today, modelled" />
          <Stat label="Share reached" value={`${pct(sel.before)} → ${pct(sel.after)}`} hint="weighted, with the set" />
          <Stat label="AKPs needed" value={n(ready.exist)} hint={`${pct(ready.slots ? ready.filled / ready.slots : 0)} of slots filled`} />
          <Stat label="AKPs reviewed" value={n(ready.reviewed)} hint={`of ${n(ready.exist)} needed`} />
        </div>
        <p className="mt-12 text-12 text-adm-ink-2">
          The business owner’s figure is <strong>{n(OWNER_AKP_FIGURE)} AKPs</strong>. The catalogue here holds <strong>{n(ready.catalogue)}</strong> (<Link className="underline" to="/admin/akps">AKPs</Link>); the difference is AKPs not yet given to us or not yet drafted. This page uses the {n(ready.catalogue)}.
        </p>
      </section>

      <Section num={1} title="MVP targets" lead="Each target from the AI brain, its modelled value today, the gap, and the value with the chosen set shipped. Simulated: buyer agents and the cost model, not users.">
        <div className="grid gap-8 lg:grid-cols-2">
          {rows.map((r) => (
            <div key={r.metric.id} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-12">
              <div className="flex items-start justify-between gap-8">
                <span className="text-13 font-medium text-adm-ink">{r.metric.label}</span>
                <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
              </div>
              <div className="flex flex-wrap gap-x-14 gap-y-2 text-12 tabular-nums text-adm-ink-2">
                <span>{FUNCTION_LABEL[r.metric.fn]}</span>
                <span>now <strong className="text-adm-ink">{val(r.metric, r.metric.current)}</strong></span>
                <span>target {r.metric.better === 'down' ? '≤' : '≥'} {val(r.metric, r.metric.target)}</span>
                <span>gap {r.gap ? val(r.metric, r.gap) : '—'}</span>
                <span>with set {val(r.metric, r.afterValue)}</span>
                <span className="text-adm-muted">{r.metric.source}</span>
              </div>
              <div className="h-6 overflow-hidden rounded-full bg-adm-hover"><div className={`h-full rounded-full ${r.status === 'reached' ? 'bg-adm-good' : r.status === 'close' ? 'bg-adm-warning' : 'bg-adm-critical'}`} style={{ width: `${Math.round(r.share * 100)}%` }} /></div>
            </div>
          ))}
        </div>
        <p className="mt-8 text-12 text-adm-muted">Status: reached = 100% of target; close = 80% or more; far = below. Details on <Link className="underline" to="/admin/ai-brain">AI brain</Link>, <Link className="underline" to="/admin/business-funnel">Business funnel</Link> and the cost report.</p>
      </Section>

      <Section num={2} title="Levers" lead="Set the effort budget and how much each function counts. The set below recomputes: an exact search over every combination, so a bigger budget never picks a worse set.">
        <div className="grid gap-16 rounded-12 border border-adm-line bg-adm-surface p-16 lg:grid-cols-4">
          <Slider label="Effort budget" value={budget} min={0} max={total} onChange={setBudget} show={`${budget} of ${total}`} />
          {(['wellness', 'product', 'business'] as const).map((k) => (
            <Slider key={k} label={`${FUNCTION_LABEL[k]} weight`} value={w[k]} min={0} max={3} step={0.5} onChange={(v) => setW({ ...w, [k]: v })} show={`× ${w[k]}`} />
          ))}
        </div>
      </Section>

      <Section num={3} title="Minimum viable feature set" lead="The chosen features, in the order each adds the most per unit of effort, with the AKPs each one needs. A feature is only as ready as the AKPs behind it.">
        <div className="rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16">
          <h3 className="text-13 font-semibold text-adm-ink">Share of targets reached as features are added <Badge tone="info">simulated</Badge></h3>
          <Curve points={points} ceiling={sel.ceiling} budget={budget} max={total} />
        </div>
        <ol className="mt-12 flex flex-col gap-8">
          {sel.chosen.map((f, i) => {
            const need = FEATURE_NEEDS[f.id]
            const a = perFeature[f.id]
            return (
              <li key={f.id} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-s1/40 bg-adm-surface p-12 lg:flex-row lg:items-stretch">
                <div className="flex min-w-0 flex-1 gap-10">
                  <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-adm-s1-solid text-12 font-semibold text-adm-on-solid">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="text-13 font-medium text-adm-ink">{f.name}</p>
                    <div className="mt-4 flex flex-wrap gap-6">
                      <Badge tone={BUILT_TONE[need.built]}>{need.built}</Badge>
                      <Badge>effort {f.effort} ({EFFORT_COST[f.effort]})</Badge>
                      {need.required && <Badge tone="serious">safety floor</Badge>}
                      <span className="text-12 text-adm-muted">+{pct(Math.max(0, sel.curve[i + 1] - sel.curve[i]))} share</span>
                    </div>
                    <p className="mt-4 text-12 text-adm-ink-2">{need.builtNote}</p>
                  </div>
                </div>
                <div className="flex min-w-0 flex-col gap-4 rounded-8 bg-adm-s1/10 p-10 text-12 text-adm-ink-2 lg:w-[300px]">
                  <span className="font-semibold text-adm-info-ink">{n(a.akpIds.length)} AKPs behind it</span>
                  <span>Slots filled {n(a.filled)} / {n(a.slots)} · Foundation {n(a.foundation)} · reviewed <strong className="text-adm-ink">{n(a.reviewed)}</strong></span>
                  {a.byPart.map((p) => <span key={p.label} className="text-adm-muted">{p.label}: {p.filled}/{p.slots}</span>)}
                </div>
              </li>
            )
          })}
        </ol>
        <details className="mt-12 rounded-12 border border-adm-line bg-adm-surface p-12">
          <summary className="cursor-pointer text-13 font-medium text-adm-ink">Not chosen at this budget ({features.length - sel.chosen.length})</summary>
          <ul className="mt-8 flex flex-col gap-6">
            {features.filter((f) => !chosenIds.has(f.id)).map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-6 text-12 text-adm-ink-2">
                <span className="text-adm-ink">{f.name}</span>
                <Badge tone={BUILT_TONE[FEATURE_NEEDS[f.id].built]}>{FEATURE_NEEDS[f.id].built}</Badge>
                <span>effort {f.effort} · {n(perFeature[f.id].akpIds.length)} AKPs · {f.lifts.length ? 'lifts ' + f.lifts.map((l) => l.metric).join(', ') : 'moves no target'}</span>
              </li>
            ))}
          </ul>
        </details>
        <p className="mt-8 text-12 text-adm-muted">AKP slots: one product AKP per product dimension ({'18'}) on each screen the feature changes, plus one script, voice, music and image AKP per StateFlip for chapter features, or one goal AKP per StateFlip. Lifts are the AI brain’s assumptions (2 of 13 from buyer runs).</p>
      </Section>

      <Section num={4} title="AKP readiness" lead="For the chosen set: how many AKPs it needs, how many exist, how many are in the Foundation 1,000 and how many someone has reviewed.">
        <div className="flex flex-col gap-14 rounded-12 border border-adm-line bg-adm-surface p-16">
          <Bar label="Slots the set needs, filled by an existing AKP" value={ready.filled} of={ready.slots} tone="bg-adm-s1-solid" note="Gaps are the five drafted product dimensions with no screen AKPs yet." />
          <Bar label="AKPs that exist for the set" value={ready.exist} of={ready.catalogue} tone="bg-adm-s3" note={`Out of ${n(ready.catalogue)} in the catalogue (his figure: ${n(OWNER_AKP_FIGURE)}).`} />
          <Bar label="Of those, in the Foundation 1,000" value={ready.foundation} of={ready.exist} tone="bg-adm-s4" note="The Foundation holds the sheet AKPs a screen AKP applies, not the screen AKPs themselves." />
          <Bar label="Of those, reviewed or approved" value={ready.reviewed} of={ready.exist} tone="bg-adm-critical" note={`${ready.catalogueReviewed} reviewed in the whole catalogue. This is the bottleneck.`} />
        </div>
      </Section>

      <Section num={5} title="What blocks launch" lead="The top blockers, in order. None is solved by adding features.">
        <ol className="flex flex-col gap-8">
          {blockers(ready).map((b, i) => (
            <li key={b.id} className="flex gap-10 rounded-12 border border-adm-line bg-adm-surface p-12">
              <span className="text-13 font-semibold tabular-nums text-adm-critical-ink">{i + 1}</span>
              <div className="min-w-0">
                <p className="text-13 font-medium text-adm-ink">{b.to ? <Link className="underline" to={b.to}>{b.title}</Link> : b.title}</p>
                <p className="mt-2 text-12 text-adm-ink-2">{b.why}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  )
}
