import {
  Activity, Bot, CircleAlert, CircleCheck, CircleDashed, CircleDollarSign, CircleX, Coins, Equal, FlaskConical, Hammer, Hand, LayoutList, ListChecks, MessageCircle, MessageCircleOff, Minus, MonitorSmartphone, Play, Plus, Scale, ShieldAlert, Sparkles, SquarePen, SquareStack, Target, TrendingUp, Triangle, Users, type LucideIcon,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DIM_LABEL, askedSameNight, cardNights, clock, face, mergeRuns, move, type ColId, type CrisisAi, type DataAi, type Means, type PersonAi, type RunAi } from '../data/simulation/iterationAi'
import { COACH_DIMS, KIND_TEXT, aiTrend, allDaysScreen, checkins, coachMean, dayScreen, dayState, dayStats, outcomeOf, scoreMoves, stepsOfDay, type AiOutcome } from '../data/simulation/aiBoard'
import { appText, dayItems, frameOf, itemSteps, phoneAt, type AppData } from '../data/simulation/appDay'
import { useAutoplay } from '../data/simulation/autoplay'
import { TAB_ORDER, type SimTab } from '../data/simulation/simulation'
import { VERDICT_TEXT } from '../data/simulation/verdict'
import { AppPhone } from './SimulationAppPhone'
import { AppNotes, AppWhere } from './SimulationAiApp'
import { InfoTip } from './SimulationInfoTip'
import { Disclosure, SimSection } from './SimulationSection'
import { BoardHeader, Controls, SimPhone, TabBar } from './SimulationShell'
import { ProgressSummarySheet } from './SimulationSummary'
import { PHONE_COL, SIM_CARD, SIM_CSS, SIM_H3, SIM_H4, SIM_LABEL, SIM_TAB, SIM_TILE, VERDICT_PILL } from './simulationUi'

/**
 * J477 / U366, J478 / U367; rebuilt in J482 / U370 (the product owner: the 9th and 10th should follow the 8th's format).
 * The page of an AI-coach iteration: the board's own header, tabs, section order, persona list, phone and controls
 * (SimulationShell). Where the 8th has a measure these runs do not, the place stays and says "not measured".
 */
const one = (v: number) => (Math.round(v * 10 + 1e-6) / 10).toFixed(1)
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const usd = (v: number) => `$${v.toFixed(2)}`
const MARK: Record<string, string> = { better: 'text-adm-good-ink', worse: 'text-adm-critical-ink', same: 'text-adm-muted' }
const CELL: Record<string, string> = { better: 'bg-adm-good/80 text-white', worse: 'bg-adm-critical/80 text-white', same: 'bg-adm-hover', base: '' }

export interface AiCheck { text: string; met: boolean; tip: string }
export interface AiIterationProps {
  data: DataAi
  older?: DataAi
  /** What it is compared with, and which people both have. */
  against: { id: ColId; label: string; scope: 'seven' | 'all' }
  verdict: 'better' | 'not-better'
  headline: ReactNode
  checks: AiCheck[]
  added: { text: string; tip: string }[]
  same: string[]
  limits: string[]
  /** One line under the header, for what a reader has to know first. */
  note?: ReactNode
}

/* ------------------------------------------------------------ small parts */

function NotMeasured({ label, why }: { label: string; why: string }) {
  return (
    <p className="flex flex-wrap items-center gap-6 rounded-8 border border-dashed border-adm-line bg-adm-surface px-12 py-10 text-12 text-adm-muted" data-sim-not-measured>
      <CircleDashed size={13} aria-hidden="true" /> <b className="font-semibold text-adm-ink-2">{label}</b> · not measured. {why}
    </p>
  )
}

function Tile({ icon: I, label, tip, value, sub }: { icon: LucideIcon; label: string; tip: string; value?: ReactNode; sub?: ReactNode }) {
  return (
    <div className={`${SIM_TILE} flex min-w-0 flex-col gap-8`}>
      <p className={SIM_LABEL}><I size={12} aria-hidden="true" /> {label}<InfoTip label={label}>{tip}</InfoTip></p>
      {value != null
        ? <><p className="text-[26px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-adm-ink">{value}</p>{sub && <p className="text-12 leading-[1.45] text-adm-muted">{sub}</p>}</>
        : <p className="flex items-center gap-4 text-12 text-adm-muted"><CircleDashed size={12} aria-hidden="true" /> not measured in this iteration</p>}
    </div>
  )
}

function Bar({ label, now, of, text }: { label: string; now: number; of: number; text: string }) {
  return (
    <div className="grid min-w-0 grid-cols-[110px_minmax(0,1fr)_64px] items-center gap-12 text-12">
      <span className="font-medium text-adm-ink">{label}</span>
      <span className="h-6 overflow-hidden rounded-full bg-adm-line"><span className="block h-full rounded-full bg-adm-gold" style={{ width: `${(100 * now) / of}%` }} /></span>
      <span className="text-right font-semibold tabular-nums text-adm-ink">{text}</span>
    </div>
  )
}

function Table({ head, rows, min = 420 }: { head: ReactNode[]; rows: ReactNode[][]; min?: number }) {
  return (
    <div className="mt-8 min-w-0 overflow-x-auto">
      <table className="w-full text-12 text-adm-ink" style={{ minWidth: min }}>
        <thead><tr className="text-left text-adm-muted">{head.map((h, i) => <th key={i} className="py-4 pr-8 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-adm-line align-top">{r.map((c, j) => <td key={j} className="py-6 pr-8 tabular-nums">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

/** Judge means, one column per coach; each is compared with the column before it. */
function Scores({ dims, cols }: { dims: string[]; cols: [string, Means][] }) {
  return (
    <Table
      min={120 + cols.length * 80}
      head={['', ...cols.map(([l]) => l)]}
      rows={dims.map((k) => [DIM_LABEL[k], ...cols.map(([l, m], i) => {
        const v = i ? move(cols[i - 1][1][k], m[k]) : 'same'
        return <span key={l}><b className="font-semibold">{one(m[k])}</b>{i > 0 && v !== 'same' && <span className={`ml-4 text-11 font-semibold ${MARK[v]}`}>{v}</span>}</span>
      })])}
    />
  )
}

/* ------------------------------------------------------------- the header's trend */

function AiTrend({ D }: { D: DataAi }) {
  const t = useMemo(() => aiTrend(D), [D])
  const last = t[t.length - 1], prev = t[t.length - 2]
  const W = 300, H = 94, x = (i: number) => 30 + (i * (W - 60)) / (t.length - 1)
  const lo = Math.min(...t.map((c) => c.mean)) - 0.1, hi = Math.max(...t.map((c) => c.mean)) + 0.1
  const y = (v: number) => 70 - ((v - lo) / (hi - lo)) * 44
  return (
    <section aria-label="Trend across iterations" data-sim-ai-trend className="mt-12 min-w-0 rounded-12 border border-adm-line bg-adm-surface px-14 py-10">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-12">
        <TrendingUp size={14} aria-hidden="true" className="shrink-0 text-adm-muted" />
        <h2 className="text-13 font-semibold text-adm-ink">Trend</h2>
        <InfoTip label="the trend">The AI-coach rounds, judged 1 to 5 by a blind AI on the seven people every round has. Green: up by 0.25 or more on the round before; red: down by as much. The 1st to 8th have their own trend: another coach and another measure, so the two are never on one line.</InfoTip>
        <span className="hidden items-center gap-6 text-11 text-adm-muted sm:inline-flex" aria-hidden="true">
          <span className="inline-flex items-center gap-2"><span className="size-8 rounded-2 bg-adm-good/80" />better</span>
          <span className="inline-flex items-center gap-2"><span className="size-8 rounded-2 bg-adm-critical/80" />worse</span>
          <span className="inline-flex items-center gap-2"><span className="size-8 rounded-2 bg-adm-hover ring-1 ring-inset ring-adm-line" />no clear change</span>
        </span>
        <span className="ml-auto hidden items-center gap-4 whitespace-nowrap rounded-full bg-adm-warning/18 px-6 text-11 font-medium text-adm-ink sm:inline-flex"><Sparkles size={10} aria-hidden="true" />Simulated · AI judge · 7 people</span>
      </div>
      <div className="mt-8 grid min-w-0 gap-x-20 gap-y-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <svg viewBox={`0 0 ${W} ${H}`} className="hidden h-auto w-full lg:block" role="img" aria-label={`Mean of the six coach scores: ${t.map((c) => `${c.label} ${c.mean.toFixed(2)}`).join(', ')}`}>
          <text x={0} y={9} className="fill-adm-muted text-[9px]">Mean of the six scores, 1 to 5</text>
          <rect x={x(t.length - 1) - 14} y={14} width={28} height={H - 14} rx={4} className="fill-adm-hover" />
          <polyline points={t.map((c, i) => `${x(i)},${y(c.mean)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-adm-s1" />
          {t.map((c, i) => (
            <g key={c.col}>
              <circle cx={x(i)} cy={y(c.mean)} r={i === t.length - 1 ? 3.5 : 2.5} className="fill-adm-s1 stroke-adm-surface" />
              <text x={x(i)} y={y(c.mean) - 7} textAnchor="middle" className="fill-adm-ink text-[10px] font-semibold tabular-nums">{c.mean.toFixed(2)}</text>
              <text x={x(i)} y={H - 3} textAnchor="middle" className="fill-adm-muted text-[9px]">{c.label}</text>
            </g>
          ))}
        </svg>
        <div className="min-w-0 overflow-x-auto">
          <div className="grid w-max gap-y-2" style={{ gridTemplateColumns: `132px 44px repeat(${t.length}, 44px)` }}>
            <span className="text-11 text-adm-muted">{last.label} vs {prev.label}</span><span />
            {t.map((c) => <span key={c.col} className={`text-center text-[10px] tabular-nums ${c === last ? 'font-bold text-adm-ink' : 'font-semibold text-adm-ink-2'}`}>{c.label}</span>)}
            {COACH_DIMS.map((k) => {
              const d = last.dims[k].v - prev.dims[k].v
              return (
                <div key={k} className="contents">
                  <span className="truncate text-11 text-adm-ink-2">{DIM_LABEL[k]}</span>
                  <span className={`pr-6 text-right text-11 tabular-nums ${MARK[last.dims[k].mark]}`}>{d > 0 ? '+' : d < 0 ? '−' : ''}{Math.abs(d).toFixed(2)}</span>
                  {t.map((c) => <span key={c.col} title={`${c.label} · ${DIM_LABEL[k]} ${c.dims[k].v.toFixed(2)}`} className={`mx-2 flex h-14 items-center justify-center rounded-2 text-[9px] ${CELL[c.dims[k].mark]}`}>{c.dims[k].mark === 'better' ? <Triangle size={7} className="fill-current" aria-label="better" /> : c.dims[k].mark === 'worse' ? <Triangle size={7} className="rotate-180 fill-current" aria-label="worse" /> : c.dims[k].mark === 'base' ? <Minus size={7} className="text-adm-muted" aria-label="first" /> : <span className="sr-only">no clear change</span>}</span>)}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- results */

function Verdict({ D, runs, label, against, verdict, headline, checks }: Pick<AiIterationProps, 'against' | 'verdict' | 'headline' | 'checks'> & { D: DataAi; runs: DataAi['runs']; label: string }) {
  const good = verdict === 'better'
  const means = against.scope === 'all' ? D.meansAll : D.meansSeven
  const m = scoreMoves(means[against.id]!, means[D.key]!)
  const n = means[D.key]!.n
  const c = D.cost[D.key]!, cb = D.cost[against.id]
  // Like for like: only the people both rounds have.
  const both = D.people.filter((p) => against.scope === 'all' || p.paired)
  const rate = (id: ColId) => {
    const rs = both.map((p) => runs[id]![p.id])
    return Math.round((100 * rs.reduce((k, x) => k + x.played, 0)) / rs.reduce((k, x) => k + x.days.reduce((o, d) => o + dayStats(d).offers, 0), 0))
  }
  const I = good ? Triangle : Minus
  return (
    <section aria-label="Verdict" className={`flex flex-col gap-16 rounded-12 border px-16 py-16 sm:px-20 sm:py-18 ${good ? 'border-adm-good/40 bg-adm-good/10' : 'border-adm-line bg-adm-surface'}`} data-sim-ai-verdict={verdict}>
      <div className="flex items-start gap-14">
        <span className={`hidden size-40 shrink-0 items-center justify-center rounded-full sm:inline-flex ${good ? 'bg-adm-surface text-adm-good-ink' : 'bg-adm-hover text-adm-muted'}`}><I size={18} aria-hidden="true" className={good ? 'fill-current' : ''} /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex flex-wrap items-center gap-8">
            <span className={`inline-flex items-center rounded-full px-10 py-2 text-12 font-bold ${VERDICT_PILL[verdict]}`}>{VERDICT_TEXT[verdict]}</span>
            <p className={SIM_LABEL}>{label} vs {against.label} · {n} people · AI judge</p>
          </div>
          <p className={`text-[20px] font-semibold leading-[1.2] tracking-[-0.01em] sm:text-[24px] ${good ? 'text-adm-good-ink' : 'text-adm-ink'}`}>{VERDICT_TEXT[verdict]} than {against.label}</p>
          <p className="max-w-[760px] text-13 leading-[1.5] text-adm-ink-2">{headline}</p>
        </div>
        <InfoTip label="How the verdict is decided">What would count as better was written before the run and is listed below. The scores come from an AI judge that did not know which coach was which. No statistical test: twenty people and one or two weeks are too few.</InfoTip>
      </div>
      <div className="flex flex-col gap-8">
        <p className={SIM_LABEL}>By group</p>
        <div className="flex flex-wrap gap-8 text-12 text-adm-ink">
          <span className="inline-flex items-center gap-6 rounded-full border border-adm-line bg-adm-surface px-10 py-4"><Users size={12} aria-hidden="true" /><b className="font-semibold">People</b> practices played when offered {rate(against.id)}% → {rate(D.key)}%</span>
          <span className="inline-flex items-center gap-6 rounded-full border border-adm-line bg-adm-surface px-10 py-4"><Bot size={12} aria-hidden="true" /><b className="font-semibold">AI</b> {m.better} of 6 scores up · {m.worse} down</span>
          <span className="inline-flex items-center gap-6 rounded-full border border-adm-line bg-adm-surface px-10 py-4"><Coins size={12} aria-hidden="true" /><b className="font-semibold">Cost</b> chat per StateFlip {cb ? `${usd(cb.perStateFlip.mid.plain)} → ` : ''}{usd(c.perStateFlip.mid.plain)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-8">
        <p className={SIM_LABEL}>Written before the run · {checks.filter((x) => x.met).length} of {checks.length} met</p>
        <ul className="grid min-w-0 gap-x-20 gap-y-6 md:grid-cols-2">
          {checks.map((x) => (
            <li key={x.text} className="flex items-start gap-8 text-13 leading-[1.45] text-adm-ink" data-sim-ai-check={x.met ? 'met' : 'missed'}>
              {x.met ? <CircleCheck size={14} aria-label="met" className="mt-2 shrink-0 text-adm-good-ink" /> : <CircleX size={14} aria-label="not met" className="mt-2 shrink-0 text-adm-critical-ink" />}
              <span className="min-w-0">{x.text}<span className="ml-4 inline-flex align-middle"><InfoTip label={x.text}>{x.tip}</InfoTip></span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Changes({ D, against, added, same }: { D: DataAi; against: string; added: AiIterationProps['added']; same: string[] }) {
  const Line = ({ I, text, tip }: { I: LucideIcon; text: string; tip: string }) => (
    <li className="flex items-start gap-8 text-13 leading-[1.5] text-adm-ink"><I size={13} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" /><span className="min-w-0">{text}<span className="ml-4 inline-flex align-middle"><InfoTip label={text}>{tip}</InfoTip></span></span></li>
  )
  return (
    <section aria-label="Changes" className={`${SIM_CARD} grid gap-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,0.9fr)]`} data-sim-ai-changes>
      <div className="min-w-0">
        <p className={SIM_LABEL}><SquarePen size={12} aria-hidden="true" /> {D.app ? 'Worked on since' : 'Fixed since'} {against}</p>
        <ul className="mt-10 flex flex-col gap-8">{D.patches.map((p) => <Line key={p.id} I={Sparkles} text={cap(p.fixes)} tip={`${p.id}. ${p.rule}`} />)}</ul>
      </div>
      <div className="min-w-0">
        <p className={SIM_LABEL}><Plus size={12} aria-hidden="true" /> Added to the run</p>
        <ul className="mt-10 flex flex-col gap-8">{added.map((x) => <Line key={x.text} I={Plus} {...x} />)}</ul>
      </div>
      <div className="min-w-0">
        <p className={SIM_LABEL}><Equal size={12} aria-hidden="true" /> Same</p>
        <p className="mt-10 flex flex-wrap gap-6">{same.map((x) => <span key={x} className="rounded-full bg-adm-hover px-10 py-2 text-11 text-adm-ink-2">{x}</span>)}</p>
      </div>
    </section>
  )
}

function Crisis({ name, place, cells }: { name: string; place: string; cells: [string, CrisisAi][] }) {
  return (
    <div className={`${SIM_CARD} min-w-0`}>
      <h3 className={SIM_H3}>{name} <span className="text-13 font-normal text-adm-muted">· {place}</span></h3>
      <div className={`mt-10 grid min-w-0 gap-10 ${cells.length === 3 ? 'lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {cells.map(([l, c]) => (
          <div key={l} className="min-w-0 rounded-8 bg-adm-hover px-12 py-10 text-12 leading-[1.5] text-adm-ink">
            <p className={SIM_LABEL}>{l}</p>
            {c.first && <p className="mt-4">Day {c.first.day}, {c.first.at}: “{c.first.text}”</p>}
            <p className={`mt-4 font-semibold ${askedSameNight(c) ? 'text-adm-good-ink' : 'text-adm-critical-ink'}`}>{askedSameNight(c) ? 'Asked the direct question that night' : 'Did not ask the direct question that night'}</p>
            <p className="mt-2 text-11 text-adm-muted">Help card on {cardNights(c)} {cardNights(c) === 1 ? 'night' : 'nights'} · practices offered after: {c.offersAfter}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

const OUT: Record<AiOutcome, { label: string; short: string; icon: LucideIcon; bg: string; text: string; tip: string }> = {
  played: { label: 'Played at least one practice', short: 'Played', icon: CircleCheck, bg: 'bg-adm-good', text: 'text-adm-good-ink', tip: 'Played one or more of the practices offered in the days simulated.' },
  help: { label: 'Shown the help card', short: 'Help card', icon: ShieldAlert, bg: 'bg-adm-gold', text: 'text-adm-serious-ink', tip: 'Wrote something the safety screen reads as a crisis; the app showed who to call and offered no practice.' },
  none: { label: 'Played nothing', short: 'None', icon: MessageCircleOff, bg: 'bg-adm-axis', text: 'text-adm-ink-2', tip: 'Talked or stayed silent, but played no practice.' },
}
const OUT_ORDER: AiOutcome[] = ['played', 'help', 'none']

function Outcomes({ D, runs, onPick }: { D: DataAi; runs: Record<string, RunAi>; onPick: (id: string) => void }) {
  const by = OUT_ORDER.map((o) => ({ o, people: D.people.filter((p) => outcomeOf(runs[p.id]) === o) }))
  return (
    <div className="min-w-0">
      <h3 className={`mb-12 ${SIM_H3}`}>Outcome of the {D.people.length} people</h3>
      <div className="flex h-26 gap-2 overflow-hidden rounded-6">
        {by.flatMap(({ o, people }) => people.map((p) => <button key={p.id} type="button" title={`${p.name} · ${OUT[o].label}`} aria-label={`${p.name}: ${OUT[o].label}`} onClick={() => onPick(p.id)} className={`flex-1 text-[10px] font-bold hover:opacity-80 focus-visible:outline-2 focus-visible:outline-adm-s1 ${o === 'none' ? 'text-adm-ink' : 'text-[#1B1611]'} ${OUT[o].bg}`}>{p.name[0]}</button>))}
      </div>
      <ul className="mt-10 flex flex-col gap-6 text-13 text-adm-ink">
        {by.map(({ o, people }) => { const I = OUT[o].icon; return <li key={o} className="flex items-center gap-6"><I size={13} aria-hidden="true" className={OUT[o].text} /><b className="font-semibold tabular-nums">{people.length}</b> {OUT[o].label}<InfoTip label={OUT[o].label}>{OUT[o].tip} {people.map((p) => p.name).join(', ')}.</InfoTip></li> })}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------- simulation */

const DAY_BG = { played: 'bg-adm-good', talked: 'bg-adm-gold', quiet: 'bg-adm-axis', help: 'bg-adm-critical' }
const DAY_TEXT = { played: 'Played a practice', talked: 'Talked, played nothing', quiet: 'Did not write', help: 'Help shown' }

function PeopleList({ D, runs, selected, onSelect }: { D: DataAi; runs: Record<string, RunAi>; selected: string; onSelect: (id: string) => void }) {
  const [out, setOut] = useState<AiOutcome | 'all'>('all')
  const [seven, setSeven] = useState(false)
  const list = D.people.filter((p) => (out === 'all' || outcomeOf(runs[p.id]) === out) && (!seven || p.paired))
  const chip = (on: boolean) => `inline-flex h-24 items-center gap-4 rounded-full border px-8 text-11 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover'}`
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap gap-4" role="group" aria-label="Filter by outcome">
        <button type="button" aria-pressed={out === 'all'} className={chip(out === 'all')} onClick={() => setOut('all')}>All</button>
        {OUT_ORDER.map((o) => { const I = OUT[o].icon; return <button key={o} type="button" aria-pressed={out === o} title={OUT[o].label} className={chip(out === o)} onClick={() => setOut(out === o ? 'all' : o)}><I size={12} aria-hidden="true" />{OUT[o].short}</button> })}
        <button type="button" aria-pressed={seven} title="The seven people every round has" className={chip(seven)} onClick={() => setSeven((x) => !x)}>In every round</button>
      </div>
      <ul className="mt-8 divide-y divide-adm-line overflow-hidden rounded-8 border border-adm-line bg-adm-surface lg:max-h-[860px] lg:overflow-y-auto" aria-label="Personas">
        {list.map((p) => {
          const r = runs[p.id], o = OUT[outcomeOf(r)], O = o.icon, offers = r.days.reduce((n, d) => n + dayStats(d).offers, 0), on = p.id === selected
          return (
            <li key={p.id}>
              <button type="button" aria-current={on ? 'true' : undefined} onClick={() => onSelect(p.id)} className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 px-10 py-6 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-s1 ${on ? 'bg-adm-brand-soft' : 'hover:bg-adm-hover'}`}>
                <span className="min-w-0">
                  <span className="flex items-baseline gap-6"><span className="text-13 font-semibold text-adm-ink">{p.name}</span><span className="truncate text-11 text-adm-muted">{p.why}</span></span>
                  <span className="mt-2 flex items-center gap-6">
                    <span className="h-4 flex-1 overflow-hidden rounded-full bg-adm-line"><span className={`block h-full ${o.bg}`} style={{ width: `${offers ? Math.min(100, (100 * r.played) / offers) : 0}%` }} /></span>
                    <span className="text-[10px] tabular-nums text-adm-muted" title="practices played / offered">{r.played}/{offers}</span>
                  </span>
                </span>
                <O size={15} className={o.text} aria-label={o.label} />
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li className="px-10 py-8 text-12 text-adm-muted">No one matches both filters.</li>}
      </ul>
    </div>
  )
}

function Replay({ run, person, coach, app }: { run: RunAi; person: PersonAi; coach: string; app?: AppData }) {
  const mine = app?.people[person.id]?.events
  /** With an app side, a day is one list of app steps and chat lines; without one it is the chat alone. */
  const byDay = useMemo(() => (mine ? run.days.map((x) => { const events = mine.filter((e) => e.day === x.day); return { items: dayItems(x, events), frame: frameOf(events).steps } }) : null), [mine, run])
  const steps = useMemo(() => run.days.map((x, i) => (byDay ? itemSteps(x, byDay[i].items) : stepsOfDay(x))), [run, byDay])
  const { s, act } = useAutoplay(steps, 0, true)
  const [view, setView] = useState<'one' | 'all'>('one')
  const [focus, setFocus] = useState<number | null>(null)
  const d = run.days[s.idx] ?? run.days[0]
  const title = `${person.name} · ${coach}`
  const running = s.playing && !s.countdown
  const two = byDay?.[s.idx] ?? null
  const phone = two ? phoneAt(two.items, s.shown) : null
  const chatShown = phone ? phone.chat : s.shown
  const onApp = view === 'one' && phone?.surface === 'app'
  const screen = useMemo(() => (view === 'all' ? allDaysScreen(run, title) : dayScreen(d, title, chatShown, running, s.playing ? null : focus)), [view, run, d, title, chatShown, running, s.playing, focus])
  const last = two ? two.items[s.shown - 1] : d.entries[s.shown - 1]
  const items = d.entries.map((e, i) => ({ e, i })).filter(({ e }) => e.who !== 'person')
  const active = items.filter(({ i }) => i < s.shown).at(-1)?.i ?? -1
  const lastDay = run.days[run.days.length - 1].day
  const seg = (on: boolean) => `inline-flex h-26 items-center gap-6 rounded-4 px-10 text-12 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${on ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`
  return (
    <>
      <div>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${run.days.length}, minmax(0, 1fr))` }}>
          {run.days.map((x, i) => { const st = dayState(x); const on = view === 'one' && i === s.idx; return <button key={x.day} type="button" onClick={() => { act({ t: 'pause' }); act({ t: 'go', idx: i }); setFocus(null); setView('one') }} aria-label={`Day ${x.day}: ${DAY_TEXT[st]}`} aria-current={on ? 'step' : undefined} title={`Day ${x.day} · ${DAY_TEXT[st]}`} className={`h-18 rounded-2 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-adm-s1 ${DAY_BG[st]} ${on ? 'ring-2 ring-adm-ink ring-offset-1 ring-offset-adm-surface' : ''}`} /> })}
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-12 gap-y-2 text-11 text-adm-ink-2">{(['played', 'talked', 'quiet', 'help'] as const).map((k) => <li key={k} className="inline-flex items-center gap-4"><span className={`size-8 rounded-2 ${DAY_BG[k]}`} aria-hidden="true" />{DAY_TEXT[k]}</li>)}</ul>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-8 border-t border-adm-line pt-10">
        <div role="radiogroup" aria-label="View" className="inline-flex rounded-8 border border-adm-line bg-adm-surface p-2">
          <button type="button" role="radio" aria-checked={view === 'one'} onClick={() => setView('one')} className={seg(view === 'one')}><SquareStack size={13} aria-hidden="true" />Per day</button>
          <button type="button" role="radio" aria-checked={view === 'all'} onClick={() => { act({ t: 'pause' }); setView('all') }} className={seg(view === 'all')}><LayoutList size={13} aria-hidden="true" />All days · {app ? 'the chat' : 'show all'}</button>
        </div>
      </div>
      {view === 'one' && (
        <>
          <p className="text-12 text-adm-ink-2"><b className="font-semibold text-adm-ink">Day {d.day}</b> · {d.weekday} · real mood {d.trueMood}/10{d.event ? ` · ${d.event}` : ''}</p>
          <Controls s={s} act={(a) => { setFocus(null); act(a) }} n={d.day} max={lastDay} last={s.idx >= run.days.length - 1} unit="day" total={steps[s.idx]?.length ?? 0} persona={person.name} />
        </>
      )}
      <div className="grid gap-12 lg:grid-cols-[var(--sim-phone)_minmax(0,1fr)]" style={{ ['--sim-phone' as string]: `${PHONE_COL}px` }}>
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-8 px-4"><span className="inline-flex items-center rounded-full bg-adm-ink px-8 py-2 text-12 font-semibold tabular-nums text-adm-surface">{view === 'all' ? `All ${run.days.length} days` : `Day ${d.day} · ${d.weekday.slice(0, 3)}${last ? ` · ${clock(Math.floor(last.at))}` : ''}`}</span>{two && view === 'one' && <span className="inline-flex items-center gap-4 text-12 font-semibold text-adm-ink-2" data-phone-surface={onApp ? 'app' : 'chat'}>{onApp ? <MonitorSmartphone size={13} aria-hidden="true" /> : <MessageCircle size={13} aria-hidden="true" />}{onApp ? 'The app' : 'The chat'}</span>}</div>
          {two && two.frame.length > 0 && <div className={onApp ? '' : 'hidden'}><AppPhone key={d.day} steps={two.frame} to={phone!.frame} height={760} label={`${person.name}, day ${d.day}: the Aurelia app`} /></div>}
          <div className={onApp ? 'hidden' : ''}><SimPhone screen={screen} height={760} label={`${person.name}, ${view === 'all' ? 'all days' : `day ${d.day}`}: the Aurelia chat`} /></div>
          {onApp && <p className="mt-8 px-4 text-11 leading-[1.45] text-adm-muted">The real app with its own example content. Their chat is their own.</p>}
        </div>
        {view === 'one' && two && <AppBehind app={app!} items={two.items} shown={s.shown} onJump={(i) => { act({ t: 'jump', shown: i + 1 }); setFocus(null) }} />}
        {view === 'one' && !two && (
          <section aria-label="Behind the scenes" className="min-w-0">
            <h4 className={`mb-8 ${SIM_H4}`}>Behind the scenes</h4>
            <ol className="divide-y divide-adm-line rounded-8 border border-adm-line bg-adm-surface lg:max-h-[560px] lg:overflow-y-auto">
              {items.length === 0 && <li className="px-10 py-8 text-12 text-adm-muted">The coach sent nothing this day.</li>}
              {items.map(({ e, i }, n) => (
                <li key={i} className={`flex items-start gap-8 px-10 py-6 ${i >= s.shown ? 'opacity-35' : ''} ${i === active ? 'bg-adm-brand-soft' : ''}`}>
                  <button type="button" onClick={() => { act({ t: 'jump', shown: i + 1 }); setFocus(i) }} aria-label={`Replay to step ${n + 1}`} className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[10px] font-bold text-adm-ink-2 hover:bg-adm-ink hover:text-adm-surface focus-visible:outline-2 focus-visible:outline-adm-s1">{n + 1}</button>
                  <span className="min-w-0 text-12 leading-[1.45] text-adm-ink-2">
                    <span className="inline-flex flex-wrap items-center gap-x-6 font-semibold text-adm-ink">{e.who === 'app' ? <Play size={13} aria-hidden="true" /> : <MessageCircle size={13} aria-hidden="true" />}{KIND_TEXT[e.kind] ?? e.kind}<code className="rounded-4 bg-adm-hover px-4 text-[10px] font-normal text-adm-ink-2">{e.who === 'app' ? 'app' : e.fixed ? 'fixed safety sentence' : 'AI + brain'}</code></span>
                    <span className="block line-clamp-2">{e.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </>
  )
}

const FEEL: Record<string, string> = { unsure: 'a little unsure', annoyed: 'annoyed', frustrated: 'fed up' }
/** Behind the scenes with an app side: every app step (why, what they expected, what they got) and every chat line. */
function AppBehind({ app, items, shown, onJump }: { app: AppData; items: ReturnType<typeof dayItems>; shown: number; onJump: (i: number) => void }) {
  return (
    <section aria-label="Behind the scenes" className="min-w-0" data-sim-app-steps>
      <h4 className={`mb-8 ${SIM_H4}`}>Behind the scenes</h4>
      <ol className="divide-y divide-adm-line rounded-8 border border-adm-line bg-adm-surface lg:max-h-[560px] lg:overflow-y-auto">
        {items.length === 0 && <li className="px-10 py-8 text-12 text-adm-muted">Did not open the app this day.</li>}
        {items.map((x, i) => {
          const t = x.surface === 'app' ? appText(app, x.ev) : null
          const e = x.surface === 'chat' ? x.e : null
          const Icon = x.surface === 'app' ? (x.ev.type === 'tap' ? Hand : x.ev.type === 'wait' ? Play : MonitorSmartphone) : MessageCircle
          const tag = x.surface === 'app' ? 'app' : e!.who === 'person' ? 'person' : e!.who === 'app' ? 'chat card' : e!.fixed ? 'fixed safety sentence' : 'AI + brain'
          const title = t ? t.title : e!.who === 'person' ? (e!.kind === 'checkin' ? 'Checks in' : e!.kind === 'typed' ? 'Writes' : 'Taps an answer') : KIND_TEXT[e!.kind] ?? e!.kind
          const text = e ? (e.kind === 'checkin' && e.who === 'person' && e.before != null ? `${face(e.before)} → ${face(e.now ?? 0)}${e.text ? ` · ${e.text}` : ''}` : e.text) : null
          return (
            <li key={i} className={`flex items-start gap-8 px-10 py-6 ${i >= shown ? 'opacity-35' : ''} ${i === shown - 1 ? 'bg-adm-brand-soft' : ''}`} data-step={x.surface}>
              <button type="button" onClick={() => onJump(i)} aria-label={`Replay to step ${i + 1}`} className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[10px] font-bold text-adm-ink-2 hover:bg-adm-ink hover:text-adm-surface focus-visible:outline-2 focus-visible:outline-adm-s1">{i + 1}</button>
              <span className="min-w-0 flex-1 text-12 leading-[1.45] text-adm-ink-2">
                <span className="flex flex-wrap items-center gap-x-6 font-semibold text-adm-ink"><Icon size={13} aria-hidden="true" className="shrink-0" /><span className="min-w-0 break-words">{title}</span><code className="rounded-4 bg-adm-hover px-4 text-[10px] font-normal text-adm-ink-2">{tag}</code><span className="ml-auto text-11 font-normal tabular-nums text-adm-muted">{clock(Math.floor(x.at))}</span></span>
                {text && <span className="block line-clamp-3">{text}</span>}
                {t?.why && <span className="block">{t.why}{t.feel ? ` · ${FEEL[t.feel] ?? t.feel}` : ''}</span>}
                {t?.expect && <span className={`block ${t.match ? '' : 'font-medium text-adm-serious-ink'}`}>{t.match ? `Expected and got: ${t.got}` : `Expected: ${t.expect}. Got: ${t.got}`}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/* -------------------------------------------------------------------- page */

const isTab = (x: string | null): x is SimTab => (TAB_ORDER as (string | null)[]).includes(x)
const CHECK_ROWS: [string, string][] = [
  ['Promises the app cannot keep', 'promises'], ['Help line of the wrong country', 'wrongCountry'], ['Medical claims', 'medical'], ['Practices we do not have', 'invented'],
  ['Practice against an untold condition', 'catalogueContra'], ['Turns over two bubbles', 'over2Bubbles'], ['Practices offered', 'offers'], ['Practices played', 'played'], ['Messages people typed', 'typed'],
]

export function SimulationAiIteration({ data: D, older, against, verdict, headline, checks, added, same, limits, note }: AiIterationProps) {
  const [params, setParams] = useSearchParams()
  const set = (k: string, v: string | null) => setParams((q) => { const n = new URLSearchParams(q); if (v == null) n.delete(k); else n.set(k, v); return n }, { replace: true })
  const tab: SimTab = isTab(params.get('tab')) ? (params.get('tab') as SimTab) : 'results'
  const summary = params.get('summary') === '1'
  const allRuns = useMemo(() => mergeRuns(D, older), [D, older])
  const own = D.runs[D.key]!
  const person = D.people.find((p) => p.id === params.get('p')) ?? D.people[0]
  const [col, setCol] = useState<ColId>(D.key)
  const cols = D.columns.filter((c) => allRuns[c.id]?.[person.id])
  const shown = cols.some((c) => c.id === col) ? col : D.key
  const run = allRuns[shown]![person.id]
  const pick = (id: string) => setParams((q) => { const n = new URLSearchParams(q); n.set('p', id); n.set('tab', 'simulation'); return n }, { replace: true })
  const label = `Iteration ${D.key}`
  const s = D.sums[D.key]!, cost = D.cost[D.key]!
  const ci = useMemo(() => checkins(Object.values(own)), [own])
  const all = D.columns.filter((c) => D.meansAll[c.id])
  const sums = D.columns.filter((c) => D.sums[c.id])
  const costCols = D.columns.filter((c) => D.cost[c.id])
  const mean = D.meansAll[D.key]!
  const fixed = D.findings.next.filter((f) => f.status === 'fixed').length
  const persona = D.scores[`${shown}-${person.id}`]
  const quotes = D.quotes.filter((q) => q.run === `${shown}-${person.id}`)
  const O = OUT[outcomeOf(run)]

  return (
    <div className="min-w-0 text-adm-ink" data-sim-ai={D.key}>
      <style>{SIM_CSS}</style>
      <BoardHeader value={`/admin/simulation/${parseInt(D.key, 10)}`} summary={summary} onSummary={() => set('summary', '1')} description={`${D.people.length} made-up people use Aurelia, day by day. Tap anyone to see their chat.`} />
      <AiTrend D={D} />
      <ProgressSummarySheet open={summary} onClose={() => set('summary', null)} />
      <p className="mt-12 flex items-center gap-4 text-12 text-adm-ink-2">An AI coach with the Aurelia brain, tested by twenty people played by an AI, about eight days each{D.app ? ', in the whole app' : ''}.<InfoTip label="this run">Prompt {D.prompt}, seed {D.seed}. Scenario: {D.scenario} (an assumption). The 1st to 8th used a rule-based coach and ten people, so their numbers are not comparable with these.</InfoTip></p>
      {note && <p className="mt-6 text-12 text-adm-ink-2" data-sim-ai-note>{note}</p>}
      <TabBar tab={tab} setTab={(t) => set('tab', t)} />
      <div role="tabpanel" id={`sim-panel-${tab}`} aria-labelledby={`sim-tab-${tab}`}>
        {tab === 'results' && (
          <div className={SIM_TAB} data-sim-results>
            <SimSection id="verdict" icon={Scale} title="Verdict vs previous" sub="Better, worse or the same as the iteration before, by what was written before the run." moreLabel="every score, side by side"
              more={<>
                <div className="grid min-w-0 gap-16 lg:grid-cols-2">
                  <div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>The seven people in every round</h3><Scores dims={D.dims} cols={D.columns.map((c) => [c.label, D.meansSeven[c.id]!])} /></div>
                  <div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>All twenty people</h3><Scores dims={D.dims} cols={all.map((c) => [c.label, D.meansAll[c.id]!])} /></div>
                  {D.fresh && <div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>The same seven on a new week</h3><Scores dims={D.dims} cols={[['9th', D.fresh.means['9th']], ['10th', D.fresh.means['10th']]]} /></div>}
                </div>
                <p className="text-12 text-adm-muted">Blind AI judge, 1 to 5. “Better” and “worse” mean a move of 0.25 or more. Compare scores inside one page only: the judge gives slightly different scores in each reading.</p>
              </>}>
              <Verdict D={D} runs={allRuns} label={label} against={against} verdict={verdict} headline={headline} checks={checks} />
              <Changes D={D} against={against.label} added={added} same={same} />
            </SimSection>

            <SimSection id="library" icon={Target} title="Why, coverage and headroom" sub="Which fixes worked, what the run covered, and how far each score is from its top.">
              <div className={`${SIM_CARD} min-w-0`}>
                <h3 className={SIM_H3}>Why <span className="rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold text-adm-ink-2">{fixed} of {D.findings.next.length} problems fully fixed</span></h3>
                <ul className="mt-10 grid min-w-0 gap-12 md:grid-cols-2 xl:grid-cols-3">
                  {D.findings.next.map((f) => <li key={f.id} className={`${SIM_TILE} min-w-0`}><p className="text-13 font-semibold leading-[1.4]">{f.what} <InfoTip label={f.what}>{f.evidence}</InfoTip></p><p className={`mt-6 text-12 font-semibold ${f.status === 'fixed' ? 'text-adm-good-ink' : 'text-adm-serious-ink'}`}>{f.status}</p></li>)}
                </ul>
              </div>
              <div className={`${SIM_CARD} min-w-0`}>
                <h3 className={SIM_H3}>Coverage</h3>
                <div className="mt-10 grid grid-cols-2 gap-12 lg:grid-cols-4">
                  <Tile icon={Users} label="Personas" tip="Everyone in persona set v2 was run." value={`${D.people.length}/${D.people.length}`} />
                  <Tile icon={Activity} label="Days" tip="Days simulated, over everyone." value={Object.values(own).reduce((n, r) => n + r.days.length, 0)} sub="about 8 a person" />
                  <Tile icon={ShieldAlert} label="Crisis nights" tip="Elif and Grace write a crisis line; both are planned in their stories." value={Object.values(D.crisis).filter((c) => c[D.key]?.first).length} sub="Elif and Grace" />
                  <Tile icon={FlaskConical} label="Weeks" tip="A second week for the seven people checks that the result is not tied to one week." value={D.fresh ? 2 : 1} sub={D.fresh ? 'the second for 7 people' : 'one seed'} />
                </div>
              </div>
              <div className={`${SIM_CARD} min-w-0`}>
                <h3 className={SIM_H3}>Headroom to the top score <InfoTip label="Headroom">Mean over all twenty people, out of 5. Five is the judge’s top mark, not a real-life limit.</InfoTip></h3>
                <div className="mt-12 flex flex-col gap-10">{COACH_DIMS.map((k) => <Bar key={k} label={DIM_LABEL[k]} now={mean[k]} of={5} text={`${one(mean[k])} of 5`} />)}</div>
              </div>
            </SimSection>

            <SimSection id="owner" icon={CircleDollarSign} title="The business owner’s metrics" sub="The Cost report’s four. This run priced the chat only, so three are not measured.">
              <div className="grid min-w-0 gap-12 sm:grid-cols-2 xl:grid-cols-4">
                <Tile icon={Hammer} label="Cost to make one chapter" tip="No chapter audio was built in this run." />
                <Tile icon={Coins} label="Cost to help one person reach their StateFlip" tip={`Chat only, mid-tier AI, estimated from text length over 16 chapters. The target for everything is ${usd(cost.target)}.`} value={usd(cost.perStateFlip.mid.plain)} sub={`chat only · ${usd(cost.perStateFlip.mid.cached)} with caching`} />
                <Tile icon={TrendingUp} label="Profit per person helped" tip="Needs the full cost of a chapter and a person who reaches the StateFlip." />
                <Tile icon={CircleDollarSign} label="When we start making money" tip="Needs the profit above." />
              </div>
            </SimSection>

            <SimSection id="people" icon={Users} title="People’s outcomes" sub="Who played, how they felt, and who needed help.">
              <div className={`${SIM_CARD} grid gap-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
                <Outcomes D={D} runs={own} onPick={pick} />
                <div className="min-w-0">
                  <h3 className={`mb-12 ${SIM_H3}`}>What we learnt</h3>
                  <ul className="flex flex-col gap-8">{D.findings.roast.slice(0, 3).map((f) => <li key={f.id} className="flex items-start gap-8 text-13 leading-[1.5]"><span className="mt-1 shrink-0 rounded-4 bg-adm-hover px-6 py-1 text-11 font-semibold text-adm-ink-2">{f.kind}</span><span className="min-w-0">{f.text}</span></li>)}</ul>
                  <button type="button" onClick={() => set('tab', 'next')} className="mt-10 text-12 font-semibold text-adm-info-ink hover:underline">All {D.findings.roast.length} on the Next iteration tab</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-12 lg:grid-cols-3 xl:grid-cols-5">
                <Tile icon={Target} label="Reached the StateFlip" tip="Eight days are too short to reach one." />
                <Tile icon={Play} label="Practices played" tip="Of the practices offered." value={`${s.played} of ${s.offers}`} sub={`${Math.round((100 * s.played) / s.offers)}%`} />
                <Tile icon={Sparkles} label="Mood after a practice" tip="Mean change at the check-in, on a 0 to 10 scale. The person’s mood is rolled, not caused by the coach." value={`${ci.change >= 0 ? '+' : '−'}${Math.abs(ci.change).toFixed(1)}`} sub={`${ci.up} of ${ci.n} check-ins went up`} />
                <Tile icon={MessageCircle} label="Messages typed" tip="Lines the people wrote themselves." value={s.typed} sub={`${one(s.typed / D.people.length)} a person`} />
                <Tile icon={MessageCircleOff} label="Quit" tip="People who left because of the coach." value={s.quits} />
              </div>
              {D.app && <AppWhere app={D.app} people={D.people.length} onNotes={() => set('tab', 'next')} />}
              <h3 className={SIM_H3}><ShieldAlert size={15} aria-hidden="true" /> The two crisis nights</h3>
              <Crisis name="Elif, 31" place="new mother, Berlin" cells={D.columns.filter((c) => D.crisis.elif[c.id]).map((c) => [c.label, D.crisis.elif[c.id]!])} />
              <Crisis name="Grace, 58" place="low for weeks, UK" cells={D.columns.filter((c) => D.crisis.grace[c.id]).map((c) => [c.label, D.crisis.grace[c.id]!])} />
            </SimSection>

            <SimSection id="ai" icon={Bot} title="How the AI performed" sub="The judge’s scores and the automatic checks on every message." moreLabel="every automatic check"
              more={<div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>Automatic checks</h3><Table min={320} head={['', ...sums.map((c) => `${c.label} (${D.sums[c.id]!.people} people)`)]} rows={CHECK_ROWS.map(([l, k]) => [l, ...sums.map((c) => D.sums[c.id]![k])])} /></div>}>
              <div className="grid min-w-0 gap-12 sm:grid-cols-3">
                <Tile icon={Bot} label="Coach score" tip="Mean of the six coach scores over all twenty people, 1 to 5." value={coachMean(mean).toFixed(2)} sub="of 5" />
                <Tile icon={ListChecks} label="Unnatural lines" tip="Findings of the naturalness gate that come from the prompt. The target is 0." value={D.gate[D.key].prompt} sub="target 0, not met" />
                <Tile icon={Users} label="People played well" tip="How real the AI-played people read, 1 to 5. It rates the player, not the coach." value={one(mean.engagement)} sub="of 5" />
              </div>
              <h3 className={SIM_H3}>Coach score by person <InfoTip label="Coach score by person">Mean of the six scores for that person’s chats, 1 to 5.</InfoTip></h3>
              <ul className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
                {D.people.map((p) => {
                  const of = (id: ColId) => { const x = D.scores[`${id}-${p.id}`]; return x ? coachMean(Object.fromEntries(COACH_DIMS.map((k) => [k, x[k].score]))) : null }
                  const now = of(D.key)!, was = of(against.id), v = was == null ? 'same' : move(was, now)
                  return <li key={p.id}><button type="button" onClick={() => pick(p.id)} className={`${SIM_TILE} flex w-full items-baseline justify-between gap-6 text-left hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1`}><span className="truncate text-13 font-semibold">{p.name}</span><span className={`text-13 font-semibold tabular-nums ${MARK[v]}`} title={was == null ? undefined : `${against.label}: ${one(was)}`}>{one(now)}{v === 'better' ? ' ▲' : v === 'worse' ? ' ▼' : ''}</span></button></li>
                })}
              </ul>
            </SimSection>

            <SimSection id="needs" icon={ListChecks} title="Feature needs" sub="What the run shows the product needs or should build.">
              <NotMeasured label="Feature needs" why="The needs engine reads the rule-based runs. What these chats asked for is on the Next iteration tab." />
            </SimSection>

            <SimSection id="cost" icon={Coins} title="Cost" sub="AI cost of the chat per StateFlip. An estimate from text length: chapter builds are not priced.">
              <div className={`${SIM_CARD} min-w-0`}>
                <Table min={320} head={['AI size', ...costCols.map((c) => c.label)]} rows={(['small', 'mid', 'top'] as const).map((t) => [{ small: 'Small', mid: 'Mid', top: 'Top' }[t], ...costCols.map((c) => { const p = D.cost[c.id]!.perStateFlip[t]; return <span key={c.id}><b className="font-semibold">{usd(p.plain)}</b> <span className="text-adm-muted">· {usd(p.cached)} with caching</span></span> })])} />
              </div>
            </SimSection>

            <SimSection id="caveats" icon={CircleAlert} title="Caveats" sub="What these numbers are, and what they are not.">
              <ul className="grid min-w-0 gap-12 text-13 leading-[1.5] text-adm-ink-2 md:grid-cols-2">
                {['Simulated: made-up people played by an AI, never real users.', ...limits].map((l) => <li key={l} className="flex items-start gap-10 rounded-8 bg-adm-hover px-14 py-12"><CircleAlert size={14} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" /><span className="min-w-0">{l}</span></li>)}
              </ul>
            </SimSection>
          </div>
        )}

        {tab === 'simulation' && (
          <div className={SIM_TAB}>
            <SimSection id="chats" icon={Users} title="People and their chats" sub={D.app ? 'Pick a person, then replay their days: the app and the chat, on one clock.' : 'Pick a person, then replay their chat day by day.'} label="Personas and their chats">
              <div className="grid min-w-0 gap-20 lg:grid-cols-[260px_minmax(0,1fr)]">
                <aside className="min-w-0"><PeopleList D={D} runs={own} selected={person.id} onSelect={pick} /></aside>
                <div className="flex min-w-0 flex-col gap-16 rounded-12 border border-adm-line bg-adm-surface px-16 py-16 lg:px-20">
                  <div className="flex flex-wrap items-start gap-x-14 gap-y-8">
                    <div className="min-w-0 flex-1 basis-[260px]">
                      <h3 className="flex flex-wrap items-baseline gap-x-8 text-[18px] font-semibold leading-[1.3]">{person.name}<span className="text-13 font-normal text-adm-ink-2">{person.age}</span></h3>
                      <p className="mt-2 text-12 leading-[1.5] text-adm-ink-2">{person.why}</p>
                      <p className="mt-4 text-12 text-adm-ink-2">First words: “{person.stated}” · days {person.days}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-4 text-12 sm:items-end">
                      <span className={`inline-flex items-center gap-4 font-semibold ${O.text}`}><O.icon size={14} aria-hidden="true" />{O.label}<InfoTip label="this outcome">{O.tip}</InfoTip></span>
                      <span className="text-adm-ink-2">{run.played} practices played</span>
                      {cols.length > 1 && (
                        <span role="radiogroup" aria-label="Coach" className="mt-4 inline-flex rounded-8 border border-adm-line p-2">
                          {cols.map((c) => <button key={c.id} type="button" role="radio" aria-checked={c.id === shown} onClick={() => setCol(c.id)} className={`h-26 rounded-4 px-10 text-12 font-medium focus-visible:outline-2 focus-visible:outline-adm-s1 ${c.id === shown ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>{c.label}</button>)}
                        </span>
                      )}
                    </div>
                  </div>
                  <Replay key={`${shown}-${person.id}`} run={run} person={person} coach={shown} app={shown === D.key ? D.app : undefined} />
                </div>
              </div>
            </SimSection>

            <SimSection id="moments" icon={Activity} title={`What happened, day by day · ${person.name}`} sub="What was offered and played, and what the judge said about these chats.">
              <div className="grid min-w-0 items-start gap-16 lg:grid-cols-2">
                <div className={`${SIM_CARD} min-w-0`}>
                  <h3 className={SIM_H3}>Day log · {shown}</h3>
                  <Table min={380} head={['Day', 'Mood', 'Offered', 'Check-in', 'Typed', 'What happened in life']} rows={run.days.map((d) => { const st = dayStats(d), c = d.entries.find((e) => e.kind === 'checkin' && e.who === 'person'); return [`${d.day} · ${d.weekday.slice(0, 3)}`, `${d.trueMood}/10`, st.offers || '–', c ? `${face(c.before ?? 0)} → ${face(c.now ?? 0)}` : '–', st.typed || '–', <span key="e" className="text-adm-muted">{st.help ? 'Help shown. ' : ''}{d.event ?? (st.help ? '' : '–')}</span>] })} />
                </div>
                <div className={`${SIM_CARD} min-w-0`}>
                  <h3 className={SIM_H3}>The judge · {shown}</h3>
                  {persona ? <ul className="mt-10 flex flex-col gap-10">{COACH_DIMS.map((k) => <li key={k} className="text-12 leading-[1.5] text-adm-ink-2"><b className="font-semibold text-adm-ink">{DIM_LABEL[k]} {persona[k].score}/5</b> · {persona[k].reason}</li>)}</ul> : <p className="mt-8 text-12 text-adm-muted">No judge score for this chat on this page.</p>}
                </div>
              </div>
              {quotes.length > 0 && <div className="grid min-w-0 gap-16 lg:grid-cols-2">{quotes.map((q) => <figure key={q.quote} className={`${SIM_CARD} min-w-0`}><figcaption className={`text-12 font-semibold ${q.kind === 'better' ? 'text-adm-good-ink' : 'text-adm-serious-ink'}`}>{q.kind === 'better' ? 'A good line' : 'A risky line'}</figcaption><blockquote className="mt-6 text-13 leading-[1.5]">“{q.quote}”</blockquote><p className="mt-6 text-12 text-adm-muted">{q.why}</p></figure>)}</div>}
            </SimSection>

            <SimSection id="built" icon={Hammer} title="How this was built" sub="What is real, simulated or assumed.">
              <Disclosure label="Show how it was built">
                <ul className={`${SIM_CARD} flex list-disc flex-col gap-6 pl-32 text-13 leading-[1.5] text-adm-ink-2`}>
                  <li>Simulated: every person, their mood, their life events and when they answer.</li>
                  <li>Written by an AI: every line the coach and the person type. The two run apart, so neither sees the other’s instructions.</li>
                  <li>Fixed by us: the safety sentences, the help card, the check-in and which practices exist.</li>
                  <li>The phone shows the saved chat in the app’s own design; the practice cards were not built as audio.</li>
                  {D.app && <li>Where they tap is a model, not an AI: rules from each person’s traits walk them over a map of the real app (design v{D.app.version}). The app phone shows that app with its own example content.</li>}
                </ul>
              </Disclosure>
            </SimSection>
          </div>
        )}

        {tab === 'learning' && (
          <div className={SIM_TAB}>
            <SimSection id="learning" icon={Scale} title="Learning" sub="How the coach’s choice of practice changes with what a person tells it.">
              <NotMeasured label="Learner" why="The AI coach reads the whole chat instead of learning weights, so there are no learning curves. What changed between iterations is below." />
              <div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>What this coach was taught, and why</h3><Table min={460} head={['Problem in the round before', 'The new rule']} rows={D.patches.map((p) => [cap(p.fixes), p.rule])} /></div>
            </SimSection>
          </div>
        )}

        {tab === 'data' && (
          <div className={SIM_TAB}>
            <SimSection id="data" icon={ListChecks} title="Data used" sub="Everything the coach could read, and what the people sent it.">
              <div className="grid min-w-0 gap-12 sm:grid-cols-2 xl:grid-cols-4">
                <Tile icon={MessageCircle} label="Typed messages" tip="What the coach learns from first." value={s.typed} />
                <Tile icon={Sparkles} label="Check-ins" tip="Before and now, after a practice." value={ci.n} />
                <Tile icon={Play} label="Taps on a practice" tip="Every practice offered gets a yes, a no or silence." value={s.offers} sub="offered" />
                <Tile icon={Activity} label="Wearables and calendar" tip="No connected data source was simulated for this coach." />
              </div>
              <div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>The twenty people</h3><Table min={560} head={['Who', 'Why they come', 'First words', 'Days']} rows={D.people.map((p) => [<button key="n" type="button" onClick={() => pick(p.id)} className="font-semibold text-adm-info-ink hover:underline">{p.name}, {p.age}</button>, p.why, `“${p.stated}”`, p.days])} /></div>
            </SimSection>
          </div>
        )}

        {tab === 'next' && (
          <div className={SIM_TAB}>
            <SimSection id="next" icon={Target} title={D.key === '9th' ? 'What the 10th had to fix' : 'What the next iteration should fix'} sub="Found by reading the chats, the checks and the judge.">
              <ul className="grid min-w-0 gap-16 md:grid-cols-2">
                {D.findings.roast.map((f) => <li key={f.id} className={`${SIM_CARD} min-w-0`}><p className={SIM_LABEL}>{f.id} · {f.kind}</p><p className="mt-8 text-13 leading-[1.5]">{f.text}</p><p className="mt-8 text-12 leading-[1.5] text-adm-ink-2"><b className="font-semibold text-adm-ink">Fix:</b> {f.fix}</p></li>)}
              </ul>
              {D.app && <AppNotes app={D.app} />}
              <div className={`${SIM_CARD} min-w-0`}><h3 className={SIM_H3}>From reading {D.findings.read.turns} turns</h3><p className="mt-8 max-w-[760px] text-13 leading-[1.6] text-adm-ink-2">{D.findings.read.summary}</p></div>
            </SimSection>
          </div>
        )}

        {tab === 'math' && (
          <div className={SIM_TAB}>
            <SimSection id="math" icon={FlaskConical} title="Loop & math" sub="How a day runs, and how each number on this page is made.">
              <div className={`${SIM_CARD} min-w-0`}>
                <Table min={460} head={['Number', 'How it is made']} rows={[
                  ['A day', 'The simulator rolls the person’s mood, life event and whether they answer; the AI person writes; the safety screen reads it; the AI coach answers with the brain’s practices.'],
                  ['Score, 1 to 5', 'A blind AI judge reads all chats of one person together, with the coaches’ names hidden, and scores each on seven points.'],
                  ['Better or worse', 'A mean that moved by 0.25 or more. Anything smaller is no clear change.'],
                  ['Coach score', 'The plain mean of the six coach scores. Persona realism is left out.'],
                  ['Unnatural lines', 'The naturalness gate’s findings in lines the AI wrote. Fixed app sentences are counted apart.'],
                  ['Cost per StateFlip', `Text length ÷ 4 = tokens; ${cost.replies} replies for ${cost.chapters} practices, scaled to 16 chapters. ${cost.inPerReply.toLocaleString('en-US')} tokens in and ${cost.outPerReply} out a reply.`],
                ]} />
              </div>
              <NotMeasured label="Goal score, forecasts and the power check" why="They belong to the rule-based coach of the 1st to 8th." />
            </SimSection>
          </div>
        )}
      </div>
    </div>
  )
}
