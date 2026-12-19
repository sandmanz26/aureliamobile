import {
  ArrowRight, BellRing, Bot, Calendar, ChevronDown, CircleDashed, Coins, Database, FlaskConical, Hand, HeartPulse, Layers, Library, ListChecks,
  MessageCircleQuestionMark, PenTool, Hammer, Repeat, Search, ShieldAlert, Stethoscope, Users, Watch, type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { FROM_SIMULATION, PRIORITY_TIP, SEVERITY_LABEL, featureNeeds, needsSummary, type FeatureNeed, type FeatureNeedsReport, type NeedMetric, type NeedStatus, type NeedStep } from '../data/simulation/featureNeeds'
import type { SimData } from '../data/simulation/simulation'
import { InfoTip } from './SimulationInfoTip'

/**
 * Simulation Board → Results → Feature needs (U314, J421): what the run shows is needed or must be built, from
 * Iteration 4th on. Top 5 as compact cards, the rest behind "See all". Proposals only; nothing is built from here.
 */

const NEED_ICON: Record<string, LucideIcon> = {
  'band-hides-drop': HeartPulse, 'referral-size': ShieldAlert, 'chat-cost': Coins, 'event-span': Calendar, 'untold-event': CircleDashed,
  'win-back': Repeat, 'tap-first': Hand, 'answer-back': MessageCircleQuestionMark, 'pattern-persists': BellRing, 'unread-signals': Watch,
  'untested-rules': Database, 'thin-catalogue': Library,
}
const STATUS: Record<NeedStatus, { word: string; cls: string }> = {
  missing: { word: 'Missing', cls: 'border-adm-critical/40 bg-adm-critical/10 text-adm-critical-ink' },
  partial: { word: 'Partial', cls: 'border-adm-gold bg-adm-gold/12 text-adm-ink' },
  exists: { word: 'Exists', cls: 'border-adm-good/40 bg-adm-good/10 text-adm-good-ink' },
}
const METRIC_ICON: Record<NeedMetric, LucideIcon> = { People: Users, AI: Bot, Cost: Coins, Safety: ShieldAlert }
const STEP_ICON: Record<NeedStep, LucideIcon> = { build: Hammer, design: PenTool, research: Search, 'clinical review': Stethoscope }

const useFeatureNeeds = (d: SimData) => useMemo(() => featureNeeds(d), [d])

function StatusPill({ s }: { s: NeedStatus }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full border px-8 py-1 text-11 font-semibold ${STATUS[s].cls}`} data-sim-need-status={s}>{STATUS[s].word}</span>
}

function NeedTip({ n }: { n: FeatureNeed }) {
  return (
    <InfoTip label={n.name}>
      <span className="block font-semibold">Status: {STATUS[n.status].word.toLowerCase()}</span>
      <span className="mt-2 block">{n.statusNote}</span>
      {n.code.map((c) => <span key={c.path} className="mt-2 block break-all font-mono text-11 text-adm-ink-2">{c.path}<span className="font-sans text-adm-muted"> · {c.note}</span></span>)}
      <span className="mt-6 block font-semibold">Evidence</span>
      {n.detail.map((x, i) => <span key={i} className="mt-2 block">{x}</span>)}
      {n.quotes.map((q, i) => <span key={i} className="mt-4 block italic text-adm-ink-2">“{q.text}” · {q.who}, ch {q.ch}</span>)}
      <span className="mt-6 block font-semibold">Priority {n.priority}</span>
      <span className="mt-2 block">Reach {Math.round(n.reach * 100)}% ({n.people.length} of 10) × severity {n.severity} ({SEVERITY_LABEL[n.severity]}) ÷ 3 × confidence {n.confidence}.</span>
      <span className="mt-2 block text-adm-muted">Rests on: {n.restsOn}{n.thin ? ' Thin evidence: one person, few moments.' : ''}{n.review ? ` Review: ${n.review}.` : ''}</span>
    </InfoTip>
  )
}

function NeedCard({ n, rank }: { n: FeatureNeed; rank: number }) {
  const I = NEED_ICON[n.id] ?? ListChecks
  const S = STEP_ICON[n.step]
  return (
    <li className="flex min-w-0 flex-col gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 py-10" data-sim-need={n.id}>
      <div className="flex min-w-0 items-start gap-8">
        <span className={`inline-flex size-28 shrink-0 items-center justify-center rounded-full ${rank === 0 ? 'bg-adm-brand-soft text-adm-brand-ink' : 'bg-adm-hover text-adm-ink-2'}`}><I size={14} aria-hidden="true" /></span>
        <p className="min-w-0 flex-1 text-13 font-semibold leading-snug text-adm-ink">{n.name}</p>
        <NeedTip n={n} />
      </div>
      <div className="flex flex-wrap items-center gap-6 text-11">
        <StatusPill s={n.status} />
        <span className="inline-flex items-center gap-4 rounded-full bg-adm-hover px-8 py-1 font-semibold tabular-nums text-adm-ink" data-sim-need-priority={n.priority}>Priority {n.priority}</span>
        <span className="text-adm-muted">{n.confidence} confidence</span>
      </div>
      <p className="text-12 leading-snug text-adm-ink-2">{n.line}</p>
      <div className="mt-auto flex flex-wrap items-center gap-6 text-11">
        {n.metrics.map((m) => { const M = METRIC_ICON[m]; return <span key={m} className="inline-flex items-center gap-4 rounded-full border border-adm-line px-6 py-1 text-adm-ink-2" data-sim-need-metric={m}><M size={11} aria-hidden="true" /> {m}</span> })}
        <span className="inline-flex items-center gap-4 text-adm-muted"><ArrowRight size={11} aria-hidden="true" /><S size={11} aria-hidden="true" /> {n.step}</span>
      </div>
    </li>
  )
}

function Summary({ r }: { r: FeatureNeedsReport }) {
  const m = r.messages.byIntent
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-12">
      <p className="font-semibold text-adm-ink" data-sim-needs-summary>{needsSummary(r)}</p>
      <span className="inline-flex items-center gap-4 rounded-full border border-adm-line bg-adm-hover px-8 py-1 text-11 text-adm-ink-2"><FlaskConical size={11} aria-hidden="true" /> {FROM_SIMULATION}</span>
      <InfoTip label="How feature needs are found">
        <span className="block">Twelve fixed checks read this iteration’s committed run (seed iter1, as stored): persona messages ({r.messages.total}: {m.answer} answers, {m['life context']} life context, {m['question back']} question back, {m['not now']} not now), data sources and rules, missed days and stops, life events, repeated insights, the AKP pool, safety and cost. Each need is checked against the code (file in its ⓘ).</span>
        <span className="mt-6 block font-semibold">Priority</span>
        <span className="mt-2 block">{PRIORITY_TIP}</span>
        <span className="mt-6 block text-adm-muted">Proposals, not decisions: nothing is built from this. Safety needs go to the clinical lead. No medical claims.</span>
      </InfoTip>
    </div>
  )
}

/** Results → Feature needs: the summary line, the top 5 as cards, the rest behind "See all". */
export function FeatureNeeds({ d }: { d: SimData }) {
  const r = useFeatureNeeds(d)
  const top = r.needs.slice(0, 5), rest = r.needs.slice(5)
  return (
    <div className="min-w-0 space-y-10" data-sim-needs={r.needs.length}>
      <Summary r={r} />
      <ol className="grid min-w-0 gap-8 sm:grid-cols-2 xl:grid-cols-3" aria-label="Top feature needs">
        {top.map((n, i) => <NeedCard key={n.id} n={n} rank={i} />)}
      </ol>
      {(rest.length > 0 || r.checked.length > 0) && (
        <details className="group min-w-0 rounded-8 border border-adm-line bg-adm-surface" data-sim-needs-all>
          <summary className="flex cursor-pointer list-none items-center gap-6 px-12 py-8 text-12 font-semibold text-adm-ink-2 hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1 [&::-webkit-details-marker]:hidden">
            <ChevronDown size={13} aria-hidden="true" className="transition-transform group-open:rotate-180" /> See all · {rest.length} more{r.checked.length ? `, ${r.checked.length} checked with no evidence` : ''}
          </summary>
          <div className="min-w-0 space-y-10 border-t border-adm-line px-12 pb-12 pt-12">
            {rest.length > 0 && <ol className="grid min-w-0 gap-8 sm:grid-cols-2 xl:grid-cols-3">{rest.map((n, i) => <NeedCard key={n.id} n={n} rank={i + 5} />)}</ol>}
            {r.checked.length > 0 && (
              <ul className="space-y-2 text-12 text-adm-muted" data-sim-needs-checked>
                {r.checked.map((c) => <li key={c.id} className="flex items-center gap-6"><CircleDashed size={12} aria-hidden="true" /> {c.name} · {c.why}</li>)}
              </ul>
            )}
          </div>
        </details>
      )}
    </div>
  )
}

/** Results verdict area: the top need in one line, linking to its group. */
export function TopNeedLine({ d }: { d: SimData }) {
  const r = useFeatureNeeds(d)
  const n = r.needs[0]
  if (!n) return null
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-top-need={n.id}>
      <Layers size={12} aria-hidden="true" className="text-adm-muted" />
      <span>Top feature need:</span>
      <a href="#sim-group-needs" className="font-semibold text-adm-ink underline decoration-adm-line underline-offset-2 hover:decoration-adm-ink">{n.name}</a>
      <StatusPill s={n.status} />
      <span className="tabular-nums text-adm-muted">priority {n.priority}</span>
    </p>
  )
}

/** Next iteration → the top needs as proposals for the plan (nothing auto-built). */
export function NeedProposals({ d }: { d: SimData }) {
  const r = useFeatureNeeds(d)
  const top = r.needs.slice(0, 5)
  if (!top.length) return null
  return (
    <section aria-label="Feature needs as proposals" className="min-w-0" data-sim-next-needs>
      <h2 className="flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted"><Layers size={12} aria-hidden="true" /> Feature needs · proposals for the plan
        <InfoTip label="Feature needs as proposals">The top needs from this iteration’s Results, by the pre-written priority. Proposals only: a person decides what is built and when; safety needs go to the clinical lead first. {FROM_SIMULATION}.</InfoTip>
      </h2>
      <ol className="mt-8 grid gap-8 lg:grid-cols-2">
        {top.map((n, i) => {
          const I = NEED_ICON[n.id] ?? ListChecks
          const S = STEP_ICON[n.step]
          return (
            <li key={n.id} className="flex min-w-0 items-start gap-10 rounded-8 border border-adm-line bg-adm-surface px-12 py-10" data-sim-next-need={n.id}>
              <span className={`inline-flex size-28 shrink-0 items-center justify-center rounded-full ${i === 0 ? 'bg-adm-s1/15 text-adm-info-ink' : 'bg-adm-hover text-adm-ink-2'}`}><I size={14} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-6 text-13 font-semibold text-adm-ink">{n.name}<NeedTip n={n} /></span>
                <span className="mt-2 block text-12 text-adm-ink-2">{n.line}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-4">
                <StatusPill s={n.status} />
                <span className="inline-flex items-center gap-4 text-11 text-adm-muted"><S size={11} aria-hidden="true" /> {n.step}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
