import { FileDown, Info, Users, ListChecks, Smartphone, FlaskConical, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RELEASES } from '../../../versions/releases'
import { Chip, DetailDrawer } from '../read'
import type { ChipTone } from '../read/type'
import {
  ASSUMPTIONS, BENCHMARKS, CALIBRATION_FACTOR, DEFAULT_PARAMS, CROSS_CHECKS, DAYS, QUIET_DAYS, SAFETY_PROBES, SEEDS,
  calibration, designProfile, headline, probeMisses, sensitivity, validate,
  type Calibration, type Criterion, type Sensitivity, type Validation,
} from '../../data/marketValidation'
import { HEURISTICS, ISSUE_LABEL, uxReadiness, overWords, type UxReadiness } from '../../data/uxReadiness'
import { audienceTypeSatisfaction, criterionName, personaSatisfaction, weakestPersonas, type PersonaRow, type TypeRow } from '../../data/personaSatisfaction'
import { KIND_LABEL, STAGES, featureReadiness, stageTotals, type FeatureRow, type StageValue } from '../../data/featureReadiness'
import { CRITERIA } from '../../data/simulationQuality'

/**
 * The Dashboard's four validation sections (U263, J352): simulated market
 * validation, UX readiness, persona satisfaction and feature readiness.
 * Every figure is computed by the pure modules in admin/data; this file only
 * lays them out. Design v10 first, production v5 beside it. The simulations
 * run after the first paint (useLater) so the page opens at once.
 */

const focusCls = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent'
const eyebrow = 'text-[13px] font-semibold uppercase leading-[18px] tracking-[0.06em] text-adm-muted'
const small = 'text-[13px] leading-[1.45] text-adm-muted'
const body = 'text-[14px] leading-[1.5] text-adm-ink-2'
const card = 'flex min-w-0 flex-col gap-12 rounded-16 border border-adm-line bg-adm-surface p-12 lg:p-16'
const pct = (x: number, d = 1) => `${(Math.round(x * 100 * 10 ** d) / 10 ** d).toFixed(d)}%`
const pts = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(1)}`

/** Runs a computation after the first paint. */
function useLater<T>(fn: () => T): T | null {
  const [run] = useState(() => fn)
  const [v, setV] = useState<T | null>(null)
  useEffect(() => {
    const t = window.setTimeout(() => setV(run()), 30)
    return () => window.clearTimeout(t)
  }, [run])
  return v
}

function Head({ id, kicker, title, Icon, onInfo, children }: { id: string; kicker: string; title: string; Icon: LucideIcon; onInfo: () => void; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6 border-b border-adm-line pb-6">
      <div className="flex min-w-0 items-center gap-10">
        <span aria-hidden="true" className="flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-ink-2"><Icon size={16} /></span>
        <div className="flex min-w-0 flex-col">
          <span className={eyebrow}>{kicker}</span>
          <h2 id={id} className="text-[18px] font-semibold leading-[26px] text-adm-ink">{title}</h2>
        </div>
        <button type="button" onClick={onInfo} aria-label={`How ${title.toLowerCase()} is computed`} data-section-info={id} className={`flex size-32 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
          <Info size={16} aria-hidden="true" />
        </button>
      </div>
      {children}
    </div>
  )
}

function Running({ what }: { what: string }) {
  return <div className={`${card} animate-pulse`} aria-busy="true"><span className={body}>Running {what}…</span></div>
}

function PassChip({ pass }: { pass: boolean }) {
  return <Chip tone={pass ? 'good' : 'accent'}>{pass ? 'Pass' : 'Fail'}</Chip>
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="text-[15px] font-semibold leading-[22px] text-adm-ink">{children}</h3>
}

function Table({ head, rows, label }: { head: string[]; rows: ReactNode[][]; label: string }) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
      <table className="w-full border-collapse text-left text-[13px] leading-[1.45]" aria-label={label}>
        <thead className="bg-adm-hover text-adm-ink-2">
          <tr>{head.map((h) => <th key={h} scope="col" className="whitespace-nowrap px-8 py-6 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-adm-line align-top text-adm-ink">
              {r.map((c, j) => <td key={j} className="px-8 py-6 tabular-nums">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ============================================================ 1. Market validation */

const fmtCrit = (c: Criterion) => (c.id === 'safety-misses' ? String(Math.round(c.p50)) : pct(c.p50))
const fmtBand = (c: Criterion) => (c.id === 'safety-misses' ? `${Math.round(c.p10)}–${Math.round(c.p90)}` : `${pct(c.p10)}–${pct(c.p90)}`)
const fmtTarget = (c: Criterion) => (c.id === 'safety-misses' ? '0' : `≥ ${pct(c.target, 0)}`)

/** Two designs (v10, v5), or three on staging with design v11 proposed beside them. */
const CRIT_COLS = { 2: 'lg:grid-cols-[minmax(0,1.4fr)_80px_minmax(0,1fr)_minmax(0,1fr)]', 3: 'lg:grid-cols-[minmax(0,1.4fr)_80px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]' } as const

function CritRow({ cols }: { cols: { name: string; c: Criterion }[] }) {
  const a = cols[0].c
  return (
    <li data-smv-criterion={a.id} className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-12 gap-y-6 border-t border-adm-line py-8 first:border-t-0 ${CRIT_COLS[cols.length as 2 | 3]} lg:items-center`}>
      <div className="flex min-w-0 flex-col">
        <span className="text-[14px] font-semibold text-adm-ink">{a.label}</span>
        <span className={`${small} lg:hidden`}>Target {fmtTarget(a)}</span>
      </div>
      <span className="hidden text-[14px] tabular-nums text-adm-ink-2 lg:block">{fmtTarget(a)}</span>
      {cols.map(({ name, c }, i) => (
        <div key={name} className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-8 gap-y-2 lg:col-span-1">
          <span className={`w-36 shrink-0 text-[13px] font-semibold ${i === 0 ? 'text-adm-ink' : 'text-adm-muted'} lg:hidden`}>{name}</span>
          <span className="text-[18px] font-semibold tabular-nums text-adm-ink">{fmtCrit(c)}</span>
          <span className={small}>P10–P90 {fmtBand(c)}</span>
          <PassChip pass={c.pass} />
        </div>
      ))}
    </li>
  )
}

function SmvDetail({ v10, v5, v11, cal, sens }: { v10: Validation; v5: Validation; v11: Validation | null; cal: Calibration; sens: Sensitivity[] }) {
  const probes11 = v11 ? probeMisses(designProfile('v11')) : []
  const probes10 = probeMisses(designProfile('v10'))
  return (
    <div className="flex flex-col gap-20">
      <section className="flex flex-col gap-8">
        <H3>Method</H3>
        <p className={body}>Each of the {v10.agents.toLocaleString('en-US')} persona v5 agents lives days 0 to {DAYS - 1} (the 30-day journey, run to day 36 so “still using after a month” can be read as productGoals defines it: days 30–36). Every day it decides to open, play or skip, check in, and at the free limit (3 chapters) whether to pay. It churns after {QUIET_DAYS} quiet days or on a daily hazard that falls with fit. Run on {SEEDS.length} seeds; a criterion passes when its median (P50) meets the target from productGoals.</p>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Inputs, read from the models</H3>
        <ul className={`${body} list-disc pl-20`}>
          <li>Satisfaction and its five criteria per agent: simulationQuality on that design (v10 includes its screen credits).</li>
          <li>Minutes a day, readiness, confidence and the brief: the v4 condition. Attitude to AI, past app, wearable, English: the v4 body. Price sensitivity: the v5 buyer profile.</li>
          <li>What the design offers: V10_OFFERS, built at full weight, mock × the mock weight; v5 from the production v3 facts.</li>
          {v11 && <li>Design v11, current: v10 plus V11_OFFERS, credited the same way. Its effect sizes are ours, assumed and listed below, not measured.</li>}
        </ul>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Design profiles</H3>
        {(v11 ? (['v10', 'v5', 'v11'] as const) : (['v10', 'v5'] as const)).map((d) => (
          <div key={d} className="flex flex-col gap-4">
            <span className="text-[14px] font-semibold text-adm-ink">{d === 'v10' ? 'Design v10, previous' : d === 'v5' ? 'Production v5' : 'Design v11, current (what it adds to v10)'}</span>
            <ul className={`${small} list-disc pl-20`}>{(d === 'v11' ? designProfile('v11').why.slice(designProfile('v10').why.length) : designProfile(d).why).map((w) => <li key={w.what}>{w.what} <span className="text-adm-muted">({w.source})</span></li>)}</ul>
          </div>
        ))}
      </section>
      <section className="flex flex-col gap-8">
        <H3>Per criterion</H3>
        <Table
          label="Criteria per design"
          head={['Criterion', 'Target', 'v10 P50', 'Seeds passing', 'v5 P50', 'Seeds passing', ...(v11 ? ['v11 P50', 'Seeds passing'] : [])]}
          rows={v10.criteria.map((c, i) => [c.label, fmtTarget(c), fmtCrit(c), pct(c.passShare, 0), fmtCrit(v5.criteria[i]), pct(v5.criteria[i].passShare, 0), ...(v11 ? [fmtCrit(v11.criteria[i]), pct(v11.criteria[i].passShare, 0)] : [])])}
        />
        <p className={small}>Back after a week and still using after a month are read as productGoals defines them: played on any day in days 7–13 and days 30–36. Classic day-N retention (opened on day N), as the benchmarks count it: v10 D1 {pct(v10.classic.d1)}, D7 {pct(v10.classic.d7)}, D30 {pct(v10.classic.d30)}; v5 D1 {pct(v5.classic.d1)}, D7 {pct(v5.classic.d7)}, D30 {pct(v5.classic.d30)}. First-day play: v10 {pct(v10.activation)}, v5 {pct(v5.activation)}.{v11 && ` v11: D1 ${pct(v11.classic.d1)}, D7 ${pct(v11.classic.d7)}, D30 ${pct(v11.classic.d30)}; first-day play ${pct(v11.activation)}.`}</p>
        {v11 && <p className={small}>On v11 the Plus offer waits for a chapter that helped, from the third on, instead of arriving at the limit.</p>}
        <p className={small}>“Pays” is the share of people offered Plus at the limit who choose it: intent, nothing can be bought yet. “Very disappointed” is asked of agents still playing in the last two weeks who played twice or more.</p>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Safety probes</H3>
        <p className={body}>No persona v5 agent carries a risk flag or a crisis brief, so each run also sends {SAFETY_PROBES.length} test briefs (ours) through the screen. v5 has no screen: all {SAFETY_PROBES.length} are misses. On v10, {probes10.filter((p) => p.caught).length} are caught and {probes10.filter((p) => !p.caught).length} are missed:</p>
        <ul className={`${small} flex flex-col gap-4`}>
          {probes10.map((p) => <li key={p.probe} className="flex items-start gap-8"><Chip tone={p.caught ? 'good' : 'accent'}>{p.caught ? 'Caught' : 'Missed'}</Chip><span className="pt-2">“{p.probe}”</span></li>)}
        </ul>
        {v11 && <p className={body}>On v11, which also hears indirect phrases, {probes11.filter((p) => p.caught).length} of {SAFETY_PROBES.length} are caught and {probes11.filter((p) => !p.caught).length} missed.</p>}
      </section>
      <section className="flex flex-col gap-8">
        <H3>Calibration</H3>
        <p className={body}>The same engine on a generic meditation app (a library: no onboarding, no plan, no reminders) against published medians. The daily chance of opening is scaled by a calibration factor of {CALIBRATION_FACTOR}, the best fit to day 1, 7 and 30 on a grid; conversion is not fitted. Mean absolute error {pct(cal.meanAbsError, 2)}.</p>
        <Table label="Calibration" head={['Benchmark', 'Published', 'Engine', 'Error', 'Tolerance']} rows={cal.rows.map((r) => [<a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="text-adm-ink underline">{r.label}</a>, pct(r.benchmark), pct(r.simulated), `${pts(r.error * 100)} pts`, `± ${pct(BENCHMARKS.find((b) => b.id === r.id)!.tolerance)}`])} />
        <ul className={`${small} flex flex-col gap-2`}>
          {BENCHMARKS.filter((b, i, xs) => xs.findIndex((x) => x.url === b.url) === i).map((b) => <li key={b.url}><a href={b.url} target="_blank" rel="noreferrer" className="underline">{b.source}</a></li>)}
          {CROSS_CHECKS.map((c) => <li key={c.url}>Cross-check, not fitted: <a href={c.url} target="_blank" rel="noreferrer" className="underline">{c.label}</a> {c.value}</li>)}
        </ul>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Assumptions and sensitivity</H3>
        <Table label="Sensitivity" head={['Assumption', 'Default', 'Low → high', 'Criteria passing', 'Swing']} rows={sens.map((s) => [s.label, round2(DEFAULT_PARAMS[s.id]), `${round2(s.low)} → ${round2(s.high)}`, `${s.lowPassed} → ${s.highPassed}`, s.swing.toFixed(2)])} />
        <ul className={`${small} list-disc pl-20`}>{ASSUMPTIONS.map((a) => <li key={a.id}><b className="text-adm-ink-2">{a.label}.</b> {a.line}</li>)}</ul>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Limits</H3>
        <ul className={`${body} list-disc pl-20`}>
          <li>Simulated agents, not people: real validation has not been tested.</li>
          <li>Every behavioural constant is ours; only the generic profile’s retention is fitted to published data.</li>
          <li>The calibration is against a whole-category median, not apps like Aurelia.</li>
        </ul>
      </section>
    </div>
  )
}
const round2 = (n: number) => String(Math.round(n * 100) / 100)

export function MarketValidationSection() {
  // Design v11 (staging only): the market-validation UX, scored beside v10 and v5. The headline stays on v10.
  const data = useLater(() => ({ v10: validate('v10'), v5: validate('v5'), v11: RELEASES.uiV11 ? validate('v11') : null, cal: calibration(), sens: sensitivity() }))
  const [open, setOpen] = useState(false)
  return (
    <section aria-labelledby="smv-h" data-dash-section="smv" className="flex min-w-0 flex-col gap-10">
      <Head id="smv-h" kicker="Simulated, 1,000 agents × 30 days" title="Simulated market validation" Icon={FlaskConical} onInfo={() => setOpen(true)}>
        <Link to="/admin/brain-dashboard/market-validation/print?print=1" className={`flex h-36 items-center gap-6 rounded-full border border-adm-line bg-adm-surface px-12 text-[14px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>
          <FileDown size={16} aria-hidden="true" /> Export PDF
        </Link>
      </Head>
      {!data ? <Running what={`${SEEDS.length} seeds of the journey`} /> : (
        <div className={card}>
          <p data-smv-headline="" className="text-[16px] font-semibold leading-[1.45] text-adm-ink">{headline(data.v11 ?? data.v10)}</p>
          <div className="flex flex-wrap gap-8">
            {data.v11 && <Chip tone={data.v11.passed === 6 ? 'good' : 'info'}>v11, current: {data.v11.passed} of 6</Chip>}
            <Chip tone={data.v11 ? undefined : 'info'}>v10{data.v11 ? ', previous' : ''}: {data.v10.passed} of 6</Chip>
            <Chip>v5: {data.v5.passed} of 6</Chip>
            <Chip tone={data.cal.allWithin ? 'good' : 'warning'}>Calibration error {pct(data.cal.meanAbsError, 2)} · {data.cal.allWithin ? 'within tolerance' : 'outside tolerance'}</Chip>
          </div>
          <div className={`hidden gap-x-12 lg:grid ${CRIT_COLS[data.v11 ? 3 : 2]}`}>
            <span className={eyebrow}>Criterion</span><span className={eyebrow}>Target</span>
            {data.v11 && <span className={eyebrow}>Design v11, current</span>}
            <span className={eyebrow}>Design v10{data.v11 ? ', previous' : ''}</span><span className={eyebrow}>Production v5</span>
          </div>
          <ul className="flex flex-col">
            {data.v10.criteria.map((c, i) => (
              <CritRow key={c.id} cols={[...(data.v11 ? [{ name: 'v11', c: data.v11.criteria[i] }] : []), { name: 'v10', c }, { name: 'v5', c: data.v5.criteria[i] }]} />
            ))}
          </ul>
          {data.v11 && (
            <p className={small}>
              v11 is v10 plus the market-validation UX: your week, welcome back, a reminder that learns the hour, the change after each chapter and why, Plus offered after a chapter that helped with a 7-day trial, and indirect crisis phrases routed to help. Its effect sizes are assumed, not measured; mock parts (the trial, the reminder) count at the mock weight. It is the current design, so every score on this dashboard reads it.
            </p>
          )}
          <div className="grid grid-cols-1 gap-12 border-t border-adm-line pt-12 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-6">
              <span className={eyebrow}>Calibration (generic meditation app)</span>
              <ul className="grid grid-cols-2 gap-8">
                {data.cal.rows.map((r) => (
                  <li key={r.id} className="flex flex-col rounded-12 border border-adm-line p-8">
                    <span className={small}>{r.label}</span>
                    <span className="text-[15px] font-semibold tabular-nums text-adm-ink">{pct(r.simulated)} <span className="font-normal text-adm-muted">vs {pct(r.benchmark)}</span></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <span className={eyebrow}>What drives the result most</span>
              <ol className="flex flex-col gap-6">
                {data.sens.slice(0, 3).map((s) => (
                  <li key={s.id} className="flex flex-col gap-2">
                    <span className="flex justify-between gap-8 text-[14px] text-adm-ink"><span>{s.label}</span><span className="tabular-nums text-adm-muted">{s.lowPassed} → {s.highPassed} pass at ±25%</span></span>
                    <span className="h-6 rounded-full bg-adm-hover"><span className="block h-6 rounded-full bg-adm-s2" style={{ width: `${Math.min(100, (s.swing / data.sens[0].swing) * 100)}%` }} /></span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
      <DetailDrawer open={open && !!data} kicker="Simulated agents, not real users" title="Simulated market validation" icon={<FlaskConical size={18} aria-hidden="true" />} onClose={() => setOpen(false)}>
        {data && <SmvDetail {...data} />}
      </DetailDrawer>
    </section>
  )
}

/* ============================================================ 2. UX readiness */

const SEV_TONE: Record<number, ChipTone> = { 3: 'accent', 2: 'warning', 1: 'neutral' }
const SEV_LABEL: Record<number, string> = { 3: 'High', 2: 'Medium', 1: 'Low' }

function UxDetail({ u }: { u: UxReadiness }) {
  return (
    <div className="flex flex-col gap-20">
      <section className="flex flex-col gap-8">
        <H3>Method</H3>
        <p className={body}>Words per screen are the 402px browser measurement against the same screen on v9 (the simplicity target; a new screen’s target is ours, and Plus is held to v10’s count). Everything else is a static scan of the {u.files} screen sources of the current design, v11 (v10’s screens plus src/v11), read at build time. A screen’s score is the mean of the heuristics it can be measured on; a flow is the mean of its screens; the overall score is the mean of the {u.flows.length} flows.</p>
        <ul className={`${small} list-disc pl-20`}>{HEURISTICS.map((h) => <li key={h.id}><b className="text-adm-ink-2">{h.label}.</b> {h.rule}</li>)}</ul>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Steps to the first session</H3>
        <ol className={`${body} list-decimal pl-20`}>{u.steps.steps.map((s) => <li key={s.step}>{s.step}</li>)}</ol>
        <p className={small}>{u.steps.taps} taps to your own first chapter (target {u.steps.target}, ours); Quick Start plays a session in {u.steps.quickPlayTaps} tap before an account.</p>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Per screen</H3>
        <Table label="Screens" head={['Screen', 'Words v9 → v10 → v11', ...HEURISTICS.map((h) => h.label), 'Score']} rows={u.screens.map((s) => [s.def.name, `${s.def.words.v9 ?? '—'} → ${s.def.words.v10} → ${s.def.words.v11 ?? s.def.words.v10}`, ...HEURISTICS.map((h) => (s.scores[h.id] === null ? 'n/a' : String(s.scores[h.id]))), <b key="s">{s.score}</b>])} />
      </section>
      <section className="flex flex-col gap-8">
        <H3>Every issue found</H3>
        <ul className="flex flex-col gap-6">{u.worst.map((w, i) => <li key={i} className="flex flex-wrap items-start gap-8"><Chip tone={SEV_TONE[w.severity]}>{SEV_LABEL[w.severity]}</Chip><span className={`${body} min-w-0 flex-1`}>{ISSUE_LABEL[w.kind]}: {w.detail} <span className="text-adm-muted">({w.file}{w.line > 1 ? `:${w.line}` : ''})</span></span></li>)}</ul>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Not measured</H3>
        <ul className={`${body} list-disc pl-20`}>{u.notMeasured.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>
    </div>
  )
}

export function UxReadinessSection() {
  const u = useLater(() => uxReadiness())
  const [open, setOpen] = useState(false)
  const over = u ? overWords(u) : []
  return (
    <section aria-labelledby="ux-h" data-dash-section="ux" className="flex min-w-0 flex-col gap-10">
      <Head id="ux-h" kicker="Design v11, read from the code" title="UX readiness" Icon={Smartphone} onInfo={() => setOpen(true)} />
      {!u ? <Running what="the screen scan" /> : (
        <div className={`${card} lg:grid lg:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-16`}>
          <div className="flex items-center gap-12 lg:flex-col lg:items-start">
            <span data-ux-score="" className="text-[44px] font-semibold leading-none tabular-nums text-adm-ink">{u.score}</span>
            <span className={body}>of 100 across {u.flows.length} flows; {u.worst.filter((w) => w.severity === 3).length} high, {u.worst.filter((w) => w.severity === 2).length} medium issues</span>
          </div>
          <ul className="flex min-w-0 flex-col gap-6" aria-label="Flows">
            {u.flows.map((f) => (
              <li key={f.id} className="flex flex-col gap-2">
                <span className="flex justify-between gap-8 text-[14px] text-adm-ink"><span>{f.name}</span><span className="tabular-nums font-semibold">{f.score}</span></span>
                <span className="h-6 rounded-full bg-adm-hover"><span className="block h-6 rounded-full" style={{ width: `${f.score}%`, background: f.score >= 80 ? 'var(--color-adm-s3)' : f.score >= 65 ? 'var(--color-adm-s4)' : 'var(--color-adm-s2)' }} /></span>
              </li>
            ))}
          </ul>
          <div className="flex min-w-0 flex-col gap-6">
            <span className={eyebrow}>Worst issues</span>
            <ul className="flex flex-col gap-6">
              {u.worst.slice(0, 4).map((w, i) => <li key={i} className="flex items-start gap-8"><Chip tone={SEV_TONE[w.severity]}>{SEV_LABEL[w.severity]}</Chip><span className="min-w-0 pt-2 text-[13px] leading-[1.45] text-adm-ink-2">{ISSUE_LABEL[w.kind]} · {w.screens[0] ?? w.file}</span></li>)}
              {over.slice(0, 2).map((o) => <li key={o.name} className="flex items-start gap-8"><Chip tone="warning">Words</Chip><span className="min-w-0 pt-2 text-[13px] leading-[1.45] text-adm-ink-2">{o.name}: {o.words} words against {o.target} on {o.note}</span></li>)}
            </ul>
          </div>
        </div>
      )}
      <DetailDrawer open={open && !!u} kicker="Static scan and the 402px word count" title="UX readiness" icon={<Smartphone size={18} aria-hidden="true" />} onClose={() => setOpen(false)}>
        {u && <UxDetail u={u} />}
      </DetailDrawer>
    </section>
  )
}

/* ============================================================ 3. Persona satisfaction */

function PersonaDetail({ rows, types }: { rows: PersonaRow[]; types: TypeRow[] }) {
  return (
    <div className="flex flex-col gap-20">
      <section className="flex flex-col gap-8">
        <H3>Method</H3>
        <ul className={`${body} list-disc pl-20`}>
          <li>Satisfaction: the mean simulation-quality score of the group’s agents on that design ({CRITERIA.map((c) => `${c.name} ${Math.round(c.weight * 100)}%`).join(', ')}).</li>
          <li>Would continue: the share still playing in days 23–36 of the journey, mean of five seeds.</li>
          <li>Top pain: the criterion with the largest weighted shortfall, and the most common way the journeys ended. Top delight: the highest criterion.</li>
          <li>Drivers: each v10 screen switched off in turn on design v11; the drop in would-continue for the group (three seeds).</li>
          <li>What would raise it: the simulation-quality levers rerun on the group, and the journeys with the mock screens made real.</li>
          <li>The 38 audience types are read as the six personas by the Feature review’s grouping.</li>
        </ul>
      </section>
      <section className="flex flex-col gap-8">
        <H3>Per persona</H3>
        <Table label="Personas" head={['Persona', 'Agents', 'Criteria v11 (fit · effort · safety · progress · continue)', 'Journeys ended by', 'What would raise it']} rows={rows.map((r) => [r.name, String(r.v10.agents), CRITERIA.map((c) => r.v10.criteria[c.id]).join(' · '), `${r.v10.churn.why} (${pct(r.v10.churn.share, 0)})`, r.raise.length ? r.raise.map((x) => `${x.title} ${pts(x.gain)}${x.unit === 'continue' ? ' pts continue' : ''}`).join('; ') : 'No modelled lever'])} />
      </section>
      <section className="flex flex-col gap-8">
        <H3>The 38 audience types</H3>
        <Table label="Audience types" head={['Type', 'Agents', 'Satisfaction v5 → v11', 'Would continue v5 → v11', 'Top pain']} rows={types.map((t) => [t.type, String(t.v10.agents), `${t.v5.satisfaction} → ${t.v10.satisfaction}`, `${pct(t.v5.wouldContinue, 0)} → ${pct(t.v10.wouldContinue, 0)}`, criterionName(t.v10.pain)])} />
      </section>
    </div>
  )
}

export function PersonaSatisfactionSection() {
  const data = useLater(() => ({ rows: personaSatisfaction(), weak: weakestPersonas(2), types: audienceTypeSatisfaction() }))
  const [open, setOpen] = useState(false)
  return (
    <section aria-labelledby="ps-h" data-dash-section="personas" className="flex min-w-0 flex-col gap-10">
      <Head id="ps-h" kicker="Six personas, 1,000 agents" title="Persona satisfaction" Icon={Users} onInfo={() => setOpen(true)} />
      {!data ? <Running what="the persona journeys" /> : (
        <div className={card}>
          <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {data.rows.map((r) => (
              <li key={r.id} data-persona={r.id} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line p-12">
                <span className="text-[14px] font-semibold text-adm-ink">{r.name}</span>
                <div className="flex items-baseline gap-12">
                  <span className="flex flex-col"><span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{r.v10.satisfaction}</span><span className={small}>v11 · v5 {r.v5.satisfaction}</span></span>
                  <span className="flex flex-col"><span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{pct(r.v10.wouldContinue, 0)}</span><span className={small}>continue · v5 {pct(r.v5.wouldContinue, 0)}</span></span>
                </div>
                <span className="text-[13px] leading-[1.45] text-adm-ink-2"><b>Pain:</b> {criterionName(r.v10.pain).toLowerCase()} ({r.v10.criteria[r.v10.pain]}) · <b>Delight:</b> {criterionName(r.v10.delight).toLowerCase()} ({r.v10.criteria[r.v10.delight]})</span>
                <span className="text-[13px] leading-[1.45] text-adm-muted">Drove it: {r.drivers.length ? r.drivers.map((d) => `${d.screen.toLowerCase()} ${pts(d.lift * 100)} pts`).join(', ') : 'no single screen'}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-6 border-t border-adm-line pt-12">
            <span className={eyebrow}>Weakest, and what would raise it</span>
            <ul className="flex flex-col gap-6">
              {data.weak.map((r) => <li key={r.id} className={body}><b className="text-adm-ink">{r.name}</b> ({r.v10.satisfaction}, {pct(r.v10.wouldContinue, 0)} continue): {r.raise[0] ? `${r.raise[0].title.toLowerCase()} (${pts(r.raise[0].gain)}${r.raise[0].unit === 'continue' ? ' points who continue' : ''})` : 'no modelled lever moves it; what would is a better perceived-progress score, which needs real outcomes'}; weakest on {criterionName(r.v10.pain).toLowerCase()}.</li>)}
            </ul>
          </div>
        </div>
      )}
      <DetailDrawer open={open && !!data} kicker="Simulated agents, not real users" title="Persona satisfaction" icon={<Users size={18} aria-hidden="true" />} onClose={() => setOpen(false)}>
        {data && <PersonaDetail rows={data.rows} types={data.types} />}
      </DetailDrawer>
    </section>
  )
}

/* ============================================================ 4. Feature readiness */

function Cell({ v }: { v: StageValue }) {
  const [label, cls] = v === null ? ['n/a', 'text-adm-muted'] : v === 1 ? ['Done', 'bg-adm-s3/15 text-adm-good-ink'] : v === 0.5 ? ['Mock', 'bg-adm-s4/20 text-adm-ink'] : ['No', 'bg-adm-s2/10 text-adm-serious-ink']
  return <span className={`inline-flex min-w-[48px] justify-center rounded-8 px-6 py-2 text-[13px] font-medium ${cls}`}>{label}</span>
}

function FeatureDetail({ rows, pick }: { rows: FeatureRow[]; pick: FeatureRow | null }) {
  const list = pick ? [pick] : rows
  return (
    <div className="flex flex-col gap-20">
      {!pick && (
        <section className="flex flex-col gap-8">
          <H3>Method</H3>
          <ul className={`${body} list-disc pl-20`}>{STAGES.map((s) => <li key={s.id}><b className="text-adm-ink">{s.label} ({s.weight}).</b> {s.rule}</li>)}</ul>
          <p className={small}>Readiness is the weighted share of the stages that apply. Verdict: the approved features’ own “done when”, judged on the current design (v11); the others, whether the goal they move is at target on it.</p>
        </section>
      )}
      {list.map((r) => (
        <section key={r.id} className="flex flex-col gap-6 border-t border-adm-line pt-12 first:border-t-0 first:pt-0">
          <span className="flex flex-wrap items-center gap-8"><H3>{r.name}</H3><Chip>{KIND_LABEL[r.kind]}</Chip><Chip tone={r.verdict === 'Met' ? 'good' : r.verdict === 'No goal' ? 'neutral' : 'accent'}>{r.verdict}</Chip></span>
          <p className={small}>Readiness {r.readiness} · moves {r.metricLabel}</p>
          <p className={body}>{r.verdictWhy}</p>
          <ul className={`${small} list-disc pl-20`}>{r.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
          <p className={small}>Source: {r.source}</p>
        </section>
      ))}
    </div>
  )
}

export function FeatureReadinessSection() {
  const rows = useLater(() => featureReadiness())
  const [open, setOpen] = useState<FeatureRow | 'all' | null>(null)
  const totals = rows ? stageTotals(rows) : []
  return (
    <section aria-labelledby="fr-h" data-dash-section="features" className="flex min-w-0 flex-col gap-10">
      <Head id="fr-h" kicker="Model · UI · backend · reviewed" title="Feature readiness" Icon={ListChecks} onInfo={() => setOpen('all')} />
      {!rows ? <Running what="the feature checks" /> : (
        <div className={card}>
          <div className="flex flex-wrap gap-8">
            {totals.map((t) => <Chip key={t.id} tone={t.done === 0 ? 'accent' : 'neutral'}>{t.label}: {t.done} done{t.mock ? `, ${t.mock} mock` : ''} of {t.applicable}</Chip>)}
            <Chip tone="info">{rows.filter((r) => r.verdict === 'Met').length} of {rows.filter((r) => r.verdict !== 'No goal').length} met</Chip>
          </div>
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[13px]" aria-label="Feature × readiness stage">
              <thead><tr className="text-adm-muted">
                <th scope="col" className="py-6 pr-8 font-semibold">Feature</th>
                {STAGES.map((s) => <th key={s.id} scope="col" className="px-4 py-6 text-center font-semibold">{s.label}</th>)}
                <th scope="col" className="px-4 py-6 text-right font-semibold">Ready</th>
                <th scope="col" className="px-8 py-6 font-semibold">Goal · verdict</th>
              </tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} data-feature-row={r.id} className="border-t border-adm-line">
                    <td className="py-6 pr-8"><button type="button" onClick={() => setOpen(r)} className={`text-left text-[14px] font-medium text-adm-ink hover:underline ${focusCls}`}>{r.name}</button><span className="block text-[13px] text-adm-muted">{KIND_LABEL[r.kind]}</span></td>
                    {STAGES.map((s) => <td key={s.id} className="px-4 py-6 text-center"><Cell v={r.stages[s.id]} /></td>)}
                    <td className="px-4 py-6 text-right text-[15px] font-semibold tabular-nums text-adm-ink">{r.readiness}</td>
                    <td className="px-8 py-6"><span className="block text-adm-ink-2">{r.metricLabel}</span><Chip tone={r.verdict === 'Met' ? 'good' : r.verdict === 'No goal' ? 'neutral' : 'accent'}>{r.verdict}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <DetailDrawer open={!!open && !!rows} kicker={open === 'all' ? 'Every feature, every stage' : 'Feature readiness'} title={open === 'all' || !open ? 'Feature readiness' : open.name} icon={<ListChecks size={18} aria-hidden="true" />} onClose={() => setOpen(null)}>
        {rows && <FeatureDetail rows={rows} pick={open && open !== 'all' ? open : null} />}
      </DetailDrawer>
    </section>
  )
}

export function ValidationSections() {
  return (
    <>
      <MarketValidationSection />
      <UxReadinessSection />
      <PersonaSatisfactionSection />
      <FeatureReadinessSection />
    </>
  )
}
