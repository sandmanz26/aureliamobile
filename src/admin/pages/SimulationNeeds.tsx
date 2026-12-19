import {
  ArrowRight, BadgeCheck, BellRing, Bot, Calendar, CircleDashed, Coins, Database, FlaskConical, Hand, HeartPulse, Layers, Library, ListChecks,
  MapPin, MessageCircleQuestionMark, PenTool, Hammer, Repeat, Search, ShieldAlert, Smile, Stethoscope, Tag, Type, User, Users, Watch, Wrench, type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { FROM_SIMULATION, LEVEL_TIP, PRIORITY_TIP, SEVERITY_LABEL, featureNeeds, levelOf, needsSummary, onTop, ownerOf, toBuild, type FeatureNeed, type FeatureNeedsReport, type NeedMetric, type NeedStatus, type NeedStep, type PriorityLevel } from '../data/simulation/featureNeeds'
import type { SimData } from '../data/simulation/simulation'
import { UI_SEVERITY_LABEL, uiNeeds, type UiNeed } from '../data/simulation/uiNeeds'
import { InfoTip } from './SimulationInfoTip'
import { Disclosure } from './SimulationSection'
import { SIM_H4 } from './simulationUi'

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
      {n.across ? <span className="mt-2 block" data-sim-need-across>Mean over all {n.across.seeds} seeds: reach {Math.round(n.reach * 100)}%, priority {n.priority}; seen in {n.across.seen} of {n.across.seeds} seeds (rank {n.across.rankMin}–{n.across.rankMax}, median {n.across.rankMedian}). Seed iter1 alone: {n.across.seedPriority ?? 'not seen'} = 100 × reach ({n.people.length} of 10) × severity {n.severity} ({SEVERITY_LABEL[n.severity]}) ÷ 3 × confidence {n.confidence}.</span>
        : <span className="mt-2 block">Reach {Math.round(n.reach * 100)}% ({n.people.length} of 10) × severity {n.severity} ({SEVERITY_LABEL[n.severity]}) ÷ 3 × confidence {n.confidence}.</span>}
      <span className="mt-2 block text-adm-muted">Rests on: {n.restsOn}{n.thin ? ' Thin evidence: one person, few moments.' : ''}{n.review ? ` Review: ${n.review}.` : ''}</span>
    </InfoTip>
  )
}

function NeedCard({ n, rank }: { n: FeatureNeed; rank: number }) {
  const I = NEED_ICON[n.id] ?? ListChecks
  const S = STEP_ICON[n.step]
  return (
    <li className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface px-16 py-14" data-sim-need={n.id}>
      <div className="flex min-w-0 items-start gap-10">
        <span className={`inline-flex size-28 shrink-0 items-center justify-center rounded-full ${rank === 0 ? 'bg-adm-brand-soft text-adm-brand-ink' : 'bg-adm-hover text-adm-ink-2'}`}><I size={14} aria-hidden="true" /></span>
        <h3 className={`min-w-0 flex-1 ${SIM_H4} pt-4`}>{n.name}</h3>
        <NeedTip n={n} />
      </div>
      <div className="flex flex-wrap items-center gap-6 text-11">
        <StatusPill s={n.status} />
        <span className="inline-flex items-center gap-4 rounded-full bg-adm-hover px-8 py-1 font-semibold tabular-nums text-adm-ink" data-sim-need-priority={n.priority}>Priority {n.priority}</span>
        <span className="text-adm-muted">{n.confidence} confidence</span>
        {n.across && <span className="tabular-nums text-adm-muted" data-sim-need-seen={n.across.seen}>seen in {n.across.seen} of {n.across.seeds} seeds</span>}
      </div>
      <p className="text-12 leading-[1.5] text-adm-ink-2">{n.line}</p>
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
    <div className="flex flex-wrap items-center gap-x-10 gap-y-6 text-13">
      <p className="font-semibold text-adm-ink" data-sim-needs-summary>{needsSummary(r)}</p>
      <span className="inline-flex items-center gap-4 rounded-full border border-adm-line bg-adm-hover px-8 py-1 text-11 text-adm-ink-2"><FlaskConical size={11} aria-hidden="true" /> {FROM_SIMULATION}</span>
      <InfoTip label="How feature needs are found">
        <span className="block">Twelve fixed checks read this iteration’s committed run (seed iter1, as stored){r.needs[0]?.across ? `, and the same checks ran on every one of its ${r.needs[0].across.seeds} seeds: the ranking uses the mean priority over all seeds (J430)` : ''}: persona messages ({r.messages.total}: {m.answer} answers, {m['life context']} life context, {m['question back']} question back, {m['not now']} not now), data sources and rules, missed days and stops, life events, repeated insights, the AKP pool, safety and cost. Each need is checked against the code (file in its ⓘ).</span>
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
    <div className="flex min-w-0 flex-col gap-16" data-sim-needs={r.needs.length}>
      <Summary r={r} />
      <ol className="grid min-w-0 gap-16 sm:grid-cols-2 xl:grid-cols-3" aria-label="Top feature needs">
        {top.map((n, i) => <NeedCard key={n.id} n={n} rank={i} />)}
      </ol>
      {(rest.length > 0 || r.checked.length > 0) && (
        <Disclosure label={`See all · ${rest.length} more${r.checked.length ? `, ${r.checked.length} checked with no evidence` : ''}`} data={{ 'data-sim-needs-all': '' }} inner="flex min-w-0 flex-col gap-16">
            {rest.length > 0 && <ol className="grid min-w-0 gap-16 sm:grid-cols-2 xl:grid-cols-3">{rest.map((n, i) => <NeedCard key={n.id} n={n} rank={i + 5} />)}</ol>}
            {r.checked.length > 0 && (
              <ul className="flex flex-col gap-6 text-12 text-adm-muted" data-sim-needs-checked>
                {r.checked.map((c) => <li key={c.id} className="flex items-center gap-6"><CircleDashed size={12} aria-hidden="true" /> {c.name} · {c.why}</li>)}
              </ul>
            )}
        </Disclosure>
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
    <p className="flex flex-wrap items-center gap-x-8 gap-y-4 text-13 text-adm-ink-2" data-sim-top-need={n.id}>
      <Layers size={12} aria-hidden="true" className="text-adm-muted" />
      <span>Top feature need:</span>
      <a href="#sim-group-needs" className="font-semibold text-adm-ink underline decoration-adm-line underline-offset-2 hover:decoration-adm-ink">{n.name}</a>
      <StatusPill s={n.status} />
      <span className="tabular-nums text-adm-muted">priority {n.priority}</span>
    </p>
  )
}

/* ------------------------------------------------------------ Next iteration (J428): features to build, UI to work on */

const LEVEL_CLS: Record<PriorityLevel, string> = {
  High: 'bg-adm-critical/12 text-adm-critical-ink',
  Medium: 'bg-adm-warning/20 text-adm-ink',
  Low: 'bg-adm-hover text-adm-ink-2',
}
function LevelPill({ level, priority }: { level: PriorityLevel; priority: number }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-8 py-1 text-11 font-semibold ${LEVEL_CLS[level]}`} data-sim-level={level} title={`Priority ${priority}`}>{level}</span>
}
const OWNER_ICON: Record<string, LucideIcon> = { Product: User, Design: PenTool, 'Clinical lead': Stethoscope }
const UI_ICON: Record<string, LucideIcon> = {
  'checkin-format': Smile, 'chips-fit': MessageCircleQuestionMark, 'offer-no-button': Hand, 'plan-vs-played': ListChecks,
  'practice-names': Tag, 'reminder-same': BellRing, 'typed-first': Type, 'internal-words': Tag, 'older-faces': Smile,
}
const CARD_LI = 'flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface px-16 py-14'
const GRID = 'grid min-w-0 gap-16 md:grid-cols-2 xl:grid-cols-3'

function FeatureCard({ n, people, lead }: { n: FeatureNeed; people: number; lead: boolean }) {
  const I = NEED_ICON[n.id] ?? ListChecks
  const owner = ownerOf(n)
  const O = OWNER_ICON[owner]
  const safety = n.metrics.includes('Safety')
  return (
    <li className={CARD_LI} data-sim-next-feature={n.id}>
      <div className="flex min-w-0 items-start gap-10">
        <span className={`inline-flex size-28 shrink-0 items-center justify-center rounded-full ${lead ? 'bg-adm-brand-soft text-adm-brand-ink' : 'bg-adm-hover text-adm-ink-2'}`}><I size={14} aria-hidden="true" /></span>
        <h3 className={`min-w-0 flex-1 ${SIM_H4} pt-4`}>{n.name}</h3>
        <NeedTip n={n} />
      </div>
      <p className="text-13 leading-[1.5] text-adm-ink-2">{n.why} <span className="whitespace-nowrap text-adm-muted">{n.across ? `Seen in ${n.across.seen} of ${n.across.seeds} seeds.` : `${n.people.length} of ${people} people.`}</span></p>
      <div className="mt-auto flex flex-wrap items-center gap-6 text-11">
        <LevelPill level={levelOf(n.priority)} priority={n.priority} />
        <StatusPill s={n.status} />
        {n.metrics.map((m) => { const M = METRIC_ICON[m]; return <span key={m} className="inline-flex items-center gap-4 rounded-full border border-adm-line px-6 py-1 text-adm-ink-2" data-sim-need-metric={m}><M size={11} aria-hidden="true" /> {m}</span> })}
        <span className="inline-flex items-center gap-4 text-adm-muted" data-sim-owner={owner}><O size={11} aria-hidden="true" /> {owner}</span>
      </div>
      {safety && <p className="inline-flex items-center gap-4 self-start rounded-full bg-adm-critical/12 px-8 py-1 text-11 font-medium text-adm-critical-ink" data-sim-clinical><Stethoscope size={11} aria-hidden="true" /> Needs clinical review</p>}
    </li>
  )
}

/** Next iteration → Features to build: the High and Medium ones on top (or the first 3), the rest behind See all. */
export function NextFeatures({ d }: { d: SimData }) {
  const r = useFeatureNeeds(d)
  const all = toBuild(r.needs)
  const n = onTop(all.map((x) => levelOf(x.priority)))
  const top = all.slice(0, n), rest = all.slice(n)
  if (!all.length) return <p className="rounded-8 bg-adm-hover px-14 py-12 text-13 text-adm-ink-2" data-sim-next-features="0">No features needed in this run.</p>
  return (
    <div className="flex min-w-0 flex-col gap-16" data-sim-next-features={all.length}>
      <ol className={GRID} aria-label="Features to build">
        {top.map((n, i) => <FeatureCard key={n.id} n={n} people={r.people} lead={i === 0} />)}
      </ol>
      {rest.length > 0 && (
        <Disclosure label={`See all · ${rest.length} more`} data={{ 'data-sim-next-features-all': '' }} inner="flex min-w-0 flex-col gap-16">
          <ol className={GRID}>{rest.map((n) => <FeatureCard key={n.id} n={n} people={r.people} lead={false} />)}</ol>
        </Disclosure>
      )}
    </div>
  )
}

function UiTip({ n }: { n: UiNeed }) {
  return (
    <InfoTip label={n.what}>
      <span className="block font-semibold">Evidence</span>
      <span className="mt-2 block">{n.line}</span>
      {n.detail.map((x, i) => <span key={i} className="mt-2 block">{x}</span>)}
      {n.examples.length > 0 && <span className="mt-6 block font-semibold">What the phone showed</span>}
      {n.examples.map((x, i) => <span key={i} className="mt-2 block italic text-adm-ink-2">“{x}”</span>)}
      <span className="mt-6 block font-semibold">Where in the code</span>
      {n.code.map((c) => <span key={c.path} className="mt-2 block break-all font-mono text-11 text-adm-ink-2">{c.path}<span className="font-sans text-adm-muted"> · {c.note}</span></span>)}
      <span className="mt-6 block font-semibold">Priority {n.priority} · {n.level}</span>
      <span className="mt-2 block">{n.across ? `Mean over all ${n.across.seeds} seeds (seen in ${n.across.seen}): reach ${Math.round(n.reach * 100)}%. Seed iter1 alone: ${n.across.seedPriority ?? 'not seen'}, from ` : `Reach ${Math.round(n.reach * 100)}% (`}{n.people.length} people{n.across ? ' at iter1' : ')'} × severity {n.severity} ({UI_SEVERITY_LABEL[n.severity]}) ÷ 3 × confidence {n.confidence}.</span>
      <span className="mt-2 block text-adm-muted">{n.basis === 'rule' ? 'Rests on our own persona rules, so confidence is capped at low. ' : ''}{FROM_SIMULATION}.</span>
    </InfoTip>
  )
}

function UiCard({ n, people, alsoFeature }: { n: UiNeed; people: number; alsoFeature: boolean }) {
  const I = UI_ICON[n.id] ?? PenTool
  return (
    <li className={CARD_LI} data-sim-ui-need={n.id}>
      <div className="flex min-w-0 items-start gap-10">
        <span className="inline-flex size-28 shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-ink-2"><I size={14} aria-hidden="true" /></span>
        <h3 className={`min-w-0 flex-1 ${SIM_H4} pt-4`}>{n.what}</h3>
        <UiTip n={n} />
      </div>
      <p className="flex items-start gap-6 text-13 leading-[1.5] text-adm-ink-2"><MapPin size={13} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" /><span><span className="sr-only">Where: </span>{n.where}</span></p>
      <p className="flex items-start gap-6 text-13 leading-[1.5] text-adm-ink"><Wrench size={13} aria-hidden="true" className="mt-3 shrink-0 text-adm-info-ink" /><span><span className="sr-only">Fix: </span>{n.fix}</span></p>
      <div className="mt-auto flex flex-wrap items-center gap-6 text-11">
        <LevelPill level={n.level} priority={n.priority} />
        <span className="text-adm-muted">{n.across ? `seen in ${n.across.seen} of ${n.across.seeds} seeds` : `${n.people.length} of ${people} people`}</span>
        {alsoFeature && <span className="inline-flex items-center gap-4 rounded-full border border-adm-line px-6 py-1 text-adm-ink-2" data-sim-ui-feature={n.feature}><Layers size={11} aria-hidden="true" /> Also a feature</span>}
      </div>
    </li>
  )
}

/** Next iteration → UI to work on: screen issues the run shows, by priority; "none found" when there are none. */
export function NextUiNeeds({ d }: { d: SimData }) {
  const r = useMemo(() => uiNeeds(d), [d])
  const f = useFeatureNeeds(d)
  const features = new Set(toBuild(f.needs).map((n) => n.id))
  const n = onTop(r.needs.map((x) => x.level))
  const top = r.needs.slice(0, n), rest = r.needs.slice(n)
  return (
    <div className="flex min-w-0 flex-col gap-16" data-sim-next-ui={r.needs.length}>
      {r.needs.length === 0 ? (
        <p className="flex items-center gap-8 rounded-8 bg-adm-hover px-14 py-12 text-13 text-adm-ink-2" data-sim-ui-none><BadgeCheck size={14} aria-hidden="true" className="text-adm-good-ink" /> No UI issues found in this run.</p>
      ) : (
        <ol className={GRID} aria-label="UI to work on">
          {top.map((n) => <UiCard key={n.id} n={n} people={r.people} alsoFeature={!!n.feature && features.has(n.feature)} />)}
        </ol>
      )}
      {(rest.length > 0 || r.checked.length > 0) && (
        <Disclosure label={rest.length ? `See all · ${rest.length} more, ${r.checked.length} checked` : `Checked · ${r.checked.length} with nothing found`} data={{ 'data-sim-next-ui-all': '' }} inner="flex min-w-0 flex-col gap-16">
          {rest.length > 0 && <ol className={GRID}>{rest.map((n) => <UiCard key={n.id} n={n} people={r.people} alsoFeature={!!n.feature && features.has(n.feature)} />)}</ol>}
          <ul className="flex flex-col gap-6 text-12 text-adm-muted" data-sim-ui-checked>
            {r.checked.map((c) => <li key={c.id} className="flex items-start gap-6"><CircleDashed size={12} aria-hidden="true" className="mt-2 shrink-0" /> <span>{c.what} · {c.why}</span></li>)}
          </ul>
        </Disclosure>
      )}
    </div>
  )
}

/** The ⓘ for both lists: how priority and its word are set. */
export function PriorityTip({ label }: { label: string }) {
  return (
    <InfoTip label={label}>
      <span className="block">{PRIORITY_TIP}</span>
      <span className="mt-6 block font-semibold">High, Medium, Low</span>
      <span className="mt-2 block">{LEVEL_TIP}</span>
      <span className="mt-6 block text-adm-muted">{FROM_SIMULATION}. Proposals only: a person decides what is built. Safety items go to the clinical lead first.</span>
    </InfoTip>
  )
}
