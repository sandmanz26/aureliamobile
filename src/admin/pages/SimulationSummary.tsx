import {
  ArrowRight, CircleCheck, CircleDollarSign, CircleDot, CirclePause, FlaskConical, Gavel, HeartPulse, Lightbulb, Link2, ListChecks, Route, Scale, Search, ShieldAlert, Sparkles, Triangle, Users, Wrench, type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Drawer } from '../components/Drawer'
import { InfoTip } from './SimulationInfoTip'
import { SIM_H3, SIM_LABEL, VERDICT_PILL } from './simulationUi'
import { VERDICT_TEXT, type Mark } from '../data/simulation/verdict'
import { fmtDelta, fmtValue } from '../data/simulation/trend'
import { ordinal } from '../data/simulation/iterationCompare'
import { PAGE_ITERATIONS } from '../data/simulation/pageIterations'
import {
  MOOD, NEXT_STATUS_TEXT, OPEN_DECISIONS, PLAYED, findings, glance, maxDelta, needsDigest, needsSource, nextDigest, ownerRows, seriesRows, stepKey, stepShort,
  type FindingIcon, type NeedsDigest, type SeriesRow,
} from '../data/simulation/progressSummary'
import type { PriorityLevel, NeedStatus } from '../data/simulation/featureNeeds'
import type { PlanItem } from '../data/simulation/nextIteration'
import { OwnerSummary } from './SimulationOwnerMetrics'
import { pctText, reportOf } from '../data/simulation/libraryReport'

/**
 * Simulation Board → Progress summary (J437 / U330). The product owner: "add one button in the header to see a progress
 * summary". The button sits in the page header's action row (no extra height); the summary is a portalled sheet
 * (Drawer: focus kept inside, Escape closes, focus returns to the button), full height below lg and 720px wide above,
 * and it opens from the URL too (`?summary=1`), so it can be shared. Every number comes from progressSummary.ts.
 */

const GOLD = 'bg-[linear-gradient(90deg,#FFE682_0%,#F2B705_55%,#FF881B_100%)] text-adm-sidebar'

export function SummaryButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={open}
      data-sim-summary-button
      className={`-my-2 inline-flex h-24 min-w-28 shrink-0 items-center justify-center gap-6 rounded-8 px-7 text-12 sm:my-0 sm:h-30 sm:px-10 font-semibold shadow-sm hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-s1 active:translate-y-[1px] ${GOLD}`}
    >
      <ListChecks size={14} aria-hidden="true" className="shrink-0" />
      <span className="sr-only sm:not-sr-only">Progress summary</span>
    </button>
  )
}

/* ------------------------------------------------------------ small parts */

const MARK_BAR: Record<Mark, string> = { up: 'fill-adm-good', down: 'fill-adm-critical', flat: 'fill-adm-muted', same: 'fill-adm-line' }
const MARK_TEXT: Record<Mark, string> = { up: 'text-adm-good-ink', down: 'text-adm-critical-ink', flat: 'text-adm-ink-2', same: 'text-adm-muted' }

/** One measure's paired change as a bar from the middle line: right = better for the measure. */
function DeltaBar({ row, k }: { row: SeriesRow; k: 'mood' | 'played' }) {
  const p = row[k]
  const m = k === 'mood' ? MOOD : PLAYED
  if (!p) return null
  const W = 64, H = 10, mid = W / 2
  const w = (Math.abs(p.delta) / maxDelta(ROWS, k)) * (mid - 1)
  const x = p.delta >= 0 ? mid : mid - w
  return (
    <span className="inline-flex min-w-0 items-center gap-6 text-11" data-sim-summary-delta={k} data-mark={p.mark}>
      <span className="w-[52px] shrink-0 text-adm-muted">{k === 'mood' ? 'Mood' : 'Retention'}</span>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="shrink-0">
        <rect x={0} y={H / 2 - 0.5} width={W} height={1} className="fill-adm-line" />
        <rect x={mid - 0.5} y={0} width={1} height={H} className="fill-adm-axis" />
        {w > 0.5 && <rect x={x} y={2} width={w} height={H - 4} rx={1.5} className={MARK_BAR[p.mark]} />}
      </svg>
      <span className={`whitespace-nowrap tabular-nums ${MARK_TEXT[p.mark]}`}>
        {p.mark === 'up' ? <Triangle size={8} aria-hidden="true" className="mr-2 inline fill-current align-baseline" /> : null}
        {fmtDelta(m, p.delta)}
      </span>
      <span className="sr-only">{`${m.label}: ${fmtValue(m, p.prev)} to ${fmtValue(m, p.now)}, better in ${p.better} and worse in ${p.worse} of ${p.n} seeds.`}</span>
    </span>
  )
}

function Section({ id, icon: I, title, tip, children, extra }: { id: string; icon: LucideIcon; title: string; tip?: ReactNode; extra?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`sim-summary-${id}`} data-sim-summary-section={id} className="flex min-w-0 flex-col gap-12">
      <h3 id={`sim-summary-${id}`} className={SIM_H3}>
        <I size={16} aria-hidden="true" />
        {title}
        {tip && <InfoTip label={title}>{tip}</InfoTip>}
        {extra}
      </h3>
      {children}
    </section>
  )
}

const ROWS = seriesRows()
/** J441: the business owner's metrics, one row per iteration (the trend snapshot's `owner`). */
const OWNER_ROWS = ownerRows(ROWS)

/**
 * J444: one coverage line and the Why per row, from the one export (seriesB-report.json), the same numbers as the board's
 * Coverage, Why and Headroom and the PDF report.
 */
function CoverageLine({ id }: { id: string }) {
  const rep = reportOf(id)
  if (!rep) return null
  const c = rep.coverage
  const mood = rep.headroom.metrics.find((m) => m.id === 'mood')
  return (
    <div className="flex min-w-0 flex-col gap-2" data-sim-summary-coverage={rep.key}>
      <p className="flex min-w-0 flex-wrap items-center gap-x-10 gap-y-2 text-11 tabular-nums text-adm-muted">
        <span className="inline-flex items-center gap-2"><Users size={11} aria-hidden="true" />{c.personas.n}/{c.personas.of}</span>
        <span>StateFlips {c.needs.stateflips}/{c.needs.stateflipsOf}</span>
        <span>practices {c.akps.inRun} · {pctText(c.akps.pctInRun)}</span>
        <span>coach {c.coach.on}/{c.coach.of}</span>
        {mood && mood.remainingPct !== null && mood.remainingPct !== undefined && <span data-sim-summary-headroom={mood.remainingPct}>mood headroom {mood.remainingPct <= 0.05 ? '0%' : pctText(mood.remainingPct)}</span>}
        <InfoTip label={`${rep.short}: coverage`}>{rep.different} Practices the run names, of the {c.akps.ofWellness} wellness strategies; coach behaviours on of {c.coach.of}; mood headroom = how far from the simulation’s own ceiling (not the product’s real limit).</InfoTip>
      </p>
      {!rep.why.baseline && <p className="text-11 leading-[1.45] text-adm-ink-2" data-sim-summary-why={rep.key}>{rep.why.sentence}</p>}
    </div>
  )
}

/* ------------------------------------------------------------ 1 · the series */

/** J480: the AI-coach iterations (9th, 10th) end the list; an AI judge scored them, so no rule verdict and no bars. */
function PageRow({ r }: { r: (typeof PAGE_ITERATIONS)[number] }) {
  return (
    <li data-sim-summary-page={r.short} className="grid min-w-0 grid-cols-[36px_minmax(0,1fr)] gap-x-10 border-t border-adm-line py-10">
      <span className={`mt-2 inline-flex h-24 min-w-32 items-center justify-center rounded-full px-2 text-11 font-bold tabular-nums ${r.n === PAGE_ITERATIONS[0].n ? GOLD : 'bg-adm-hover text-adm-ink'}`}>{r.short}</span>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-wrap items-start gap-x-10 gap-y-4">
          <p className="min-w-0 flex-1 basis-[220px] text-13 font-medium leading-[1.45] text-adm-ink">{r.changed}</p>
          <span className="flex shrink-0 flex-wrap items-center gap-6">
            <span className={`rounded-full px-8 py-1 text-11 font-semibold ${VERDICT_PILL[r.better ? 'better' : 'not-better']}`}>{r.result}</span>
            <span className="inline-flex items-center gap-2 text-11 text-adm-muted">AI judge<InfoTip label={`${r.short}: how it was scored`}>An AI coach with AI-played people, scored 1 to 5 by an AI judge. The iterations above use a rule-based coach and paired seeds, so the two groups are not on one scale and this one is not in the trend.</InfoTip></span>
          </span>
        </div>
        <p className="text-11 text-adm-muted">{r.ran}</p>
        <Link to={r.to} className="u-tap inline-flex w-fit items-center gap-4 text-12 font-semibold text-adm-info-ink hover:underline">Open the {r.short}<ArrowRight size={12} aria-hidden="true" /></Link>
      </div>
    </li>
  )
}

function SeriesList() {
  return (
    <ol aria-label="Iterations, oldest first" className="flex min-w-0 flex-col">
      {ROWS.map((r, i) => (
        <li key={r.id} data-sim-summary-row={stepKey(r.id)} data-verdict={r.verdict ?? 'baseline'} className={`grid min-w-0 grid-cols-[36px_minmax(0,1fr)] gap-x-10 py-10 ${i ? 'border-t border-adm-line' : ''}`}>
          <span className={`mt-2 inline-flex h-24 min-w-32 items-center justify-center rounded-full px-2 text-11 font-bold tabular-nums ${i === ROWS.length - 1 && !PAGE_ITERATIONS.length ? GOLD : 'bg-adm-hover text-adm-ink'}`} title={r.short}>{stepShort(r.id)}</span>
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex min-w-0 flex-wrap items-start gap-x-10 gap-y-4">
              <p className="min-w-0 flex-1 basis-[220px] text-13 font-medium leading-[1.45] text-adm-ink">{r.changed}</p>
              <span className="flex shrink-0 flex-wrap items-center gap-6">
                {r.baseline ? (
                  <span className="rounded-full px-8 py-1 text-11 font-semibold text-adm-muted ring-1 ring-inset ring-adm-line">Baseline</span>
                ) : (
                  <>
                    <span className={`rounded-full px-8 py-1 text-11 font-semibold ${VERDICT_PILL[r.verdict!]}`} data-sim-summary-verdict>{VERDICT_TEXT[r.verdict!]}</span>
                    <span className="text-11 text-adm-muted" data-sim-summary-rule={r.amendment ?? r.rule}>rule v{r.amendment ?? r.rule}</span>
                    {r.attempt && <span className="text-11 text-adm-muted" data-sim-summary-attempt={r.attempt}>attempt {r.attempt}</span>}
                    {r.aResp && (
                      <span className="inline-flex items-center gap-2 text-11 text-adm-muted" data-sim-summary-aresp>
                        under A-resp
                        <InfoTip label={`${r.short}: judged under A-resp`}>Judged under A-resp, an assumption: each person responds differently to each practice. As our rules are, no product change can move mood, so that reading is shown as the null check (the same). Decided 20 Dec 2026 (O84) for every step from the 8th. The real pilot must verify it: it logs which practice each check-in follows.</InfoTip>
                      </span>
                    )}
                  </>
                )}
                {r.underpowered && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-adm-warning/20 px-8 py-1 text-11 font-semibold text-adm-ink" data-sim-summary-underpowered>
                    Underpowered
                    <InfoTip label={`${r.short}: underpowered`}>Its own power check, run before it on fresh seeds, found the change too small to see at any seed count up to 100, so 20 seeds were run as pre-registered. Not better here does not mean no effect.</InfoTip>
                  </span>
                )}
              </span>
            </div>
            <p className="text-11 text-adm-muted">{r.ran}{r.against ? ` · vs ${r.against}` : ''}</p>
            {!r.baseline && (
              <div className="flex min-w-0 flex-wrap gap-x-16 gap-y-4">
                <DeltaBar row={r} k="mood" />
                <DeltaBar row={r} k="played" />
              </div>
            )}
            <CoverageLine id={r.id} />
            {r.postHoc && (
              <p className="flex flex-wrap items-center gap-x-6 text-11 text-adm-muted" data-sim-summary-posthoc={r.postHoc.verdict}>
                <FlaskConical size={11} aria-hidden="true" className="shrink-0" />
                <span>Post hoc, for information: rule v3 would say <b className="font-semibold text-adm-ink-2">{VERDICT_TEXT[r.postHoc.verdict]}</b></span>
                <InfoTip label={`${r.short}: post hoc rule v3`}>
                  <span className="block">Rule v3 (mood and retention) was written after this result was seen, so this line never counts; the verdict stays {VERDICT_TEXT[r.verdict!]} by rule v{r.rule}.</span>
                  {r.postHoc.checks.map((c) => <span key={c.id} className="mt-2 block tabular-nums">{c.id === 'played' ? 'retention' : c.id === 'care' ? 'safety pauses' : c.id === 'end' ? 'end outcome' : 'mood'}: better in {c.better}, worse in {c.worse} of {c.n} · p {c.p}</span>)}
                </InfoTip>
              </p>
            )}
            {r.postHoc31 && (
              <p className="flex flex-wrap items-center gap-x-6 text-11 text-adm-muted" data-sim-summary-posthoc31={r.postHoc31.verdict}>
                <FlaskConical size={11} aria-hidden="true" className="shrink-0" />
                <span>Post hoc, for information: rule v3.1 would say <b className="font-semibold text-adm-ink-2">{VERDICT_TEXT[r.postHoc31.verdict]}</b></span>
                <InfoTip label={`${r.short}: post hoc rule v3.1`}>
                  <span className="block">Rule v3.1 reads the safety-pause guard as pauses per chapter played (decided 2026-12-20, J438), after this result was seen, so this line never counts; the verdict stays {VERDICT_TEXT[r.verdict!]} by rule v{r.rule}.</span>
                  {r.postHoc31.checks.map((c) => <span key={c.id} className="mt-2 block tabular-nums">{c.id === 'played' ? 'retention' : c.id === 'care' ? 'safety pauses per chapter' : c.id === 'end' ? 'end outcome' : 'mood'}: better in {c.better}, worse in {c.worse} of {c.n} · p {c.p}</span>)}
                </InfoTip>
              </p>
            )}
          </div>
        </li>
      ))}
      {[...PAGE_ITERATIONS].reverse().map((r) => <PageRow key={r.n} r={r} />)}
    </ol>
  )
}

/* ------------------------------------------------------------ 2 · what we learned */

const FINDING_ICON: Record<FindingIcon, LucideIcon> = { retention: Route, mood: HeartPulse, verdict: Gavel, guard: ShieldAlert, practices: Search }

/* ------------------------------------------------------------ 3 · needs */

const LEVEL_CLS: Record<PriorityLevel, string> = { High: 'bg-adm-critical/12 text-adm-critical-ink', Medium: 'bg-adm-warning/20 text-adm-ink', Low: 'bg-adm-hover text-adm-ink-2' }
const STATUS_TEXT: Record<NeedStatus, string> = { missing: 'Missing', partial: 'Partial', exists: 'Exists' }

function Skeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-8" data-sim-summary-loading>
      {[0, 1, 2].map((i) => <span key={i} className="h-14 rounded-4 bg-adm-hover motion-safe:animate-pulse" style={{ width: `${88 - i * 14}%` }} />)}
    </div>
  )
}

function Needs({ digest, error }: { digest: NeedsDigest | null; error: boolean }) {
  const from = ROWS.find((r) => r.id === digest?.from)?.short
  return (
    <>
      <Section id="needs" icon={Wrench} title="What the chat engine still needs" tip={<>The features the newest run shows are needed and that are missing or partial in the code, highest priority first: the cards the Next iteration tab puts on top. From simulation; confirm with real users.</>}>
        {error ? <p className="text-12 text-adm-critical-ink">The newest run could not be loaded.</p> : !digest ? <Skeleton /> : (
          <>
            <ol aria-label="Features to build" className="flex flex-col gap-6">
              {digest.features.map((n) => (
                <li key={n.id} data-sim-summary-need={n.id} className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-2 text-13 text-adm-ink">
                  <span className="min-w-0 flex-1 basis-[200px]">{n.name}</span>
                  <span className="text-11 text-adm-muted">{STATUS_TEXT[n.status]}</span>
                  <span className={`rounded-full px-8 py-1 text-11 font-semibold ${LEVEL_CLS[n.level]}`} title={`Priority ${n.priority}`}>{n.level}</span>
                </li>
              ))}
            </ol>
            <p className="text-11 text-adm-muted">{digest.features.length} of {digest.featuresAll} from Iteration {from}’s run · all on the Next iteration tab</p>
          </>
        )}
      </Section>
      <Section
        id="ui"
        icon={CirclePause}
        title="UI/UX notes"
        tip="The product owner put UI and UX feedback on hold: these are what the newest run’s phone showed, kept as notes, not scheduled."
        extra={<span className="rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold text-adm-ink-2 ring-1 ring-inset ring-adm-line" data-sim-summary-held>Held as notes</span>}
      >
        {error ? null : !digest ? <Skeleton /> : (
          <>
            <ul aria-label="UI notes held" className="flex flex-col gap-6">
              {digest.ui.map((n) => (
                <li key={n.id} data-sim-summary-ui={n.id} className="flex min-w-0 flex-col text-13 text-adm-ink-2">
                  <span>{n.what}</span>
                  <span className="text-11 text-adm-muted">{n.where}</span>
                </li>
              ))}
            </ul>
            <p className="text-11 text-adm-muted">{digest.ui.length} of {digest.uiAll} from Iteration {from}’s run</p>
          </>
        )}
      </Section>
    </>
  )
}

/* ------------------------------------------------------------ 5 · next */

const PLAN_ICON: Record<PlanItem['kind'], LucideIcon> = { change: Sparkles, variant: FlaskConical, fix: CircleCheck, gap: CircleDot }

/* ------------------------------------------------------------ the sheet */

export function ProgressSummarySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const g = useMemo(() => glance(ROWS), [])
  const fs = useMemo(() => findings(ROWS), [])
  const nx = useMemo(() => nextDigest(), [])
  // J480: the 9th and 10th ran on the AI-coach track, so the next one comes after them; the plan below is the rule-based coach's.
  const nextShort = PAGE_ITERATIONS.length ? ordinal(PAGE_ITERATIONS[0].n + 1) : nx.short
  const src = needsSource()
  const [digest, setDigest] = useState<NeedsDigest | null>(null)
  const [error, setError] = useState(false)
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')
  useEffect(() => {
    if (!open || digest || !src) return
    let live = true
    src.load().then((d) => { if (live) setDigest(needsDigest(d, src.id)) }, () => { if (live) setError(true) })
    return () => { live = false }
  }, [open, digest, src])

  const copy = () => {
    const u = new URL(window.location.href)
    u.searchParams.set('summary', '1')
    const done = (ok: boolean) => setCopied(ok ? 'ok' : 'fail')
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(u.toString()).then(() => done(true), () => done(false))
    else done(false)
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      wide
      kicker="Simulation Board"
      title="Progress summary"
      icon={<span className={`flex size-40 items-center justify-center rounded-full ${GOLD}`}><ListChecks size={18} aria-hidden="true" /></span>}
      meta={<span className="inline-flex items-center gap-4 text-12"><Sparkles size={12} aria-hidden="true" className="text-adm-muted" />Series B · simulated, not real users</span>}
      footer={
        <>
          <button type="button" onClick={copy} className="inline-flex min-h-32 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-13 font-semibold text-adm-ink-2 hover:bg-adm-hover hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1" data-sim-summary-copy>
            <Link2 size={14} aria-hidden="true" /> Copy link
          </button>
          <span role="status" className="text-12 text-adm-muted">{copied === 'ok' ? 'Link copied' : copied === 'fail' ? 'Copy the address bar: it opens this summary' : ''}</span>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-32 text-13" data-sim-summary>
        {/* At a glance */}
        <ul aria-label="At a glance" className="grid grid-cols-3 gap-8">
          {[
            { k: 'iterations', label: 'Iterations', value: String(g.iterations + PAGE_ITERATIONS.length), sub: 'run' },
            { k: 'better', label: 'Better', value: `${g.better} / ${g.steps}`, sub: 'steps, own rule' },
            { k: 'next', label: 'Next', value: nextShort, sub: PAGE_ITERATIONS.length ? 'not planned' : `rule v${g.nextRule}` },
          ].map((t) => (
            <li key={t.k} className="min-w-0 rounded-8 border border-adm-line px-10 py-8" data-sim-summary-glance={t.k}>
              <p className={SIM_LABEL}>{t.label}</p>
              <p className="text-[22px] font-semibold leading-[1.2] tabular-nums text-adm-ink">{t.value}</p>
              <p className="truncate text-11 text-adm-muted">{t.sub}</p>
            </li>
          ))}
        </ul>

        <Section id="series" icon={Route} title="The series at a glance" tip={<>Each iteration against the one before it, paired by seed over its 20 seeds: the verdict by the rule pre-registered for it, and the mean change in mood per person and in retention (chapters played). Bars: right of the line is better, green a clear move (sign test p &lt; 0.05), grey no clear change. Levels are not chained across runs (fresh seeds).</>}>
          <SeriesList />
        </Section>

        <Section id="owner" icon={CircleDollarSign} title="The business owner’s metrics" tip={<>The Cost report’s four, from each iteration’s own run and the same cost model: cost to make one chapter, cost to help one person reach their StateFlip, chapters to it for the middle person, profit per person helped at the report’s price. Shown, never judged. The cost ticker plays on the board’s Simulation tab.</>}>
          <OwnerSummary rows={OWNER_ROWS} />
        </Section>

        <Section id="learned" icon={Lightbulb} title="What we learned">
          <ul aria-label="Findings" className="flex flex-col gap-10">
            {fs.map((f) => {
              const I = FINDING_ICON[f.icon]
              return (
                <li key={f.id} data-sim-summary-finding={f.id} className="flex min-w-0 items-start gap-10">
                  <span className="mt-1 inline-flex size-24 shrink-0 items-center justify-center rounded-full bg-adm-brand-soft text-adm-brand-ink"><I size={13} aria-hidden="true" /></span>
                  <p className="min-w-0 flex-1 leading-[1.5] text-adm-ink">{f.text} <InfoTip label={`Finding: ${f.id}`}>{f.tip}</InfoTip></p>
                </li>
              )
            })}
          </ul>
        </Section>

        <Needs digest={digest} error={error} />

        <Section id="decisions" icon={Scale} title="Open decisions" tip="The decisions the next iterations wait on, from the journal’s Open items.">
          <ul aria-label="Open decisions" className="flex flex-col gap-8">
            {OPEN_DECISIONS.map((o) => (
              <li key={o.id} data-sim-summary-decision={o.id} className="flex min-w-0 items-start gap-10">
                <span className="mt-1 shrink-0 rounded-4 bg-adm-hover px-6 py-1 text-11 font-semibold tabular-nums text-adm-ink-2">{o.id}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-6 text-13 font-medium text-adm-ink">{o.title}<InfoTip label={o.id}>{o.why}</InfoTip></p>
                  <p className="flex items-center gap-4 text-11 text-adm-muted"><Users size={11} aria-hidden="true" />{o.owner}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="next" icon={ArrowRight} title="Next" tip={nx.tip}>
          <div className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line px-14 py-12" data-sim-summary-next={nx.status}>
            <p className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <b className="text-15 font-semibold text-adm-ink">Iteration {nextShort}</b>
              <span className="rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold text-adm-ink-2 ring-1 ring-inset ring-adm-line">{NEXT_STATUS_TEXT[nx.status]}</span>
              {!PAGE_ITERATIONS.length && <span className="text-12 text-adm-ink-2">judged by rule v{nx.rule}</span>}
              {!PAGE_ITERATIONS.length && nx.ruleUnderpowered && (
                <span className="inline-flex items-center gap-2 rounded-full bg-adm-warning/20 px-8 py-1 text-11 font-semibold text-adm-ink">
                  Underpowered
                  <InfoTip label={`Rule v${nx.rule}: underpowered`}>No seed count met the bar in rule v{nx.rule}’s power check (adopted {nx.adopted}, as pre-registered): safety pauses, counted, hold back most retention gains. Open decision O81.</InfoTip>
                </span>
              )}
            </p>
            {PAGE_ITERATIONS.length > 0 && <p className="text-12 text-adm-muted">Kept from the 8th for the rule-based coach, not run:</p>}
            <ul aria-label="Before the next iteration" className="flex flex-col gap-6">
              {nx.plan.map((p) => {
                const I = PLAN_ICON[p.kind]
                return (
                  <li key={p.id} data-sim-summary-plan={p.id} className="flex min-w-0 items-start gap-8 text-13">
                    <I size={13} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" />
                    <span className="min-w-0 flex-1 text-adm-ink">{p.title}{!PAGE_ITERATIONS.length && <span className="text-11 text-adm-muted"> · {p.when}</span>}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </Section>
      </div>
    </Drawer>
  )
}
