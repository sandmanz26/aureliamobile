import { Anchor, ArrowRight, Bot, ChevronDown, CircleAlert, CircleCheck, CircleX, Coins, Equal, FlaskConical, Minus, Scale, ShieldCheck, Triangle, Users, Wrench, type LucideIcon } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { realityLabel } from '../data/simulation/iterationCompare'
import { PLANT_KEYS, POWER, plantR, powerAt, powerLine, type PowerRates } from '../data/simulation/power'
import { RULE, VERDICT_SUB, VERDICT_TEXT, iterationVerdict, type GroupMark, type Mark, type Verdict } from '../data/simulation/verdict'
import { iterationById, type IterationEntry, type SimData } from '../data/simulation/simulation'
import { InfoTip } from './SimulationInfoTip'

/**
 * Simulation Board (U313, J420): the Results tab, regrouped. The product owner: "Results is unclear; I want to see at once
 * whether this iteration is better or not than the one before", and "group it". Five groups, each a heading with an
 * icon, the few things that answer it, and the rest behind "More detail": A verdict vs the previous iteration, B people,
 * C the AI, D cost, E caveats. The verdict is verdict.ts's rule, the same one the power check tested on planted changes.
 */

const MARK: Record<Mark, { icon: LucideIcon; word: string; cls: string; chip: string; rot?: boolean }> = {
  up: { icon: Triangle, word: 'better', cls: 'text-adm-good-ink', chip: 'border-adm-good/40 bg-adm-good/10 text-adm-good-ink' },
  down: { icon: Triangle, word: 'worse', cls: 'text-adm-critical-ink', chip: 'border-adm-critical/40 bg-adm-critical/10 text-adm-critical-ink', rot: true },
  flat: { icon: Equal, word: 'no clear change', cls: 'text-adm-ink-2', chip: 'border-adm-line bg-adm-hover text-adm-ink-2' },
  same: { icon: Equal, word: 'same', cls: 'text-adm-muted', chip: 'border-adm-line bg-adm-hover text-adm-muted' },
}
const VERDICT_STYLE: Record<Verdict, { mark: Mark; box: string; icon: LucideIcon; rot?: boolean }> = {
  better: { mark: 'up', box: 'border-adm-good/50 bg-adm-good/8', icon: Triangle },
  worse: { mark: 'down', box: 'border-adm-critical/50 bg-adm-critical/8', icon: Triangle, rot: true },
  mixed: { mark: 'flat', box: 'border-adm-gold bg-adm-gold/12', icon: Scale },
  same: { mark: 'same', box: 'border-adm-line bg-adm-surface', icon: Equal },
  'not-better': { mark: 'flat', box: 'border-adm-line bg-adm-surface', icon: Minus },
}
const GROUP_ICON: Record<GroupMark['id'], LucideIcon> = { people: Users, ai: Bot, cost: Coins }

function MarkIcon({ m, size = 11 }: { m: Mark; size?: number }) {
  const s = MARK[m]
  const I = s.icon
  return <I size={size} aria-hidden="true" className={`shrink-0 ${s.rot ? 'rotate-180' : ''} ${m === 'up' || m === 'down' ? 'fill-current' : ''}`} />
}

/** One chip per group: the group's mark and its headline measure's seed count ("12/20 seeds better"). */
function GroupChip({ g }: { g: GroupMark }) {
  const s = MARK[g.mark]
  const I = GROUP_ICON[g.id]
  const h = g.headline
  return (
    <li className={`inline-flex max-w-full flex-wrap items-center gap-x-6 gap-y-0 rounded-16 border px-10 py-4 text-12 ${s.chip}`} data-sim-iteration-verdict-group={g.id} data-mark={g.mark}>
      <I size={12} aria-hidden="true" className="shrink-0" />
      <b className="font-semibold">{g.label}</b>
      <MarkIcon m={g.mark} />
      <span>{s.word}</span>
      {h && <span className="whitespace-nowrap tabular-nums opacity-80" data-sim-chip-count>· {h.short} {g.mark === 'down' ? h.t.worse : h.t.better}/{h.t.n} seeds</span>}
      <InfoTip label={`${g.label}: each measure`}>
        <span className="block font-semibold">{g.label} · paired by seed, this − previous</span>
        {g.metrics.map((m) => (
          <span key={m.id} className="mt-4 flex items-start gap-4">
            <span className={MARK[m.mark].cls}><MarkIcon m={m.mark} /></span>
            <span>{m.label}: better in {m.t.better}, worse in {m.t.worse}, same in {m.t.same} of {m.t.n} · p {m.t.p}</span>
          </span>
        ))}
        <span className="mt-6 block text-adm-muted">The chip counts the seeds where {h?.label.toLowerCase()} was {g.mark === 'down' ? 'worse' : 'better'}. A clear move needs more seeds one way and a sign test p &lt; {RULE.p}; the group is better when a measure moved clearly up and none clearly down.</span>
      </InfoTip>
    </li>
  )
}

/** (A) The answer first: better, worse, mixed, same or not better than the previous iteration, by the board's rule. */
export function VerdictHeader({ d, it }: { d: SimData; it: IterationEntry }) {
  const run = d.iteration
  const v = useMemo(() => (run ? iterationVerdict(run) : null), [run])
  if (it.changes.baseline || !run || !v) {
    return (
      <section aria-label="Verdict" className="flex flex-wrap items-center gap-10 rounded-12 border border-adm-line bg-adm-surface px-14 py-12" data-sim-iteration-verdict="baseline">
        <span className="inline-flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-muted"><Anchor size={15} aria-hidden="true" /></span>
        <span className="min-w-0">
          <span className="block text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">{it.label} · the first run</span>
          <span className="block text-[20px] font-semibold leading-tight text-adm-ink">Baseline — nothing to compare</span>
          <span className="block text-12 text-adm-ink-2">Every later iteration is judged against the one before it.</span>
        </span>
      </section>
    )
  }
  const prev = iterationById(run.baseline)?.label ?? run.baseline
  const j = v.judgement
  const st = VERDICT_STYLE[j.verdict]
  const I = st.icon
  const word = j.verdict === 'same' ? `Same as ${prev}` : j.verdict === 'mixed' ? `Mixed against ${prev}` : `${VERDICT_TEXT[j.verdict]} than ${prev}`
  return (
    <section aria-label="Verdict" className={`space-y-10 rounded-12 border px-14 py-12 ${st.box}`} data-sim-iteration-verdict={j.verdict}>
      <div className="flex items-start gap-10">
        <span className={`inline-flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-surface ${MARK[st.mark].cls}`}><I size={15} aria-hidden="true" className={`${st.rot ? 'rotate-180' : ''} ${st.mark === 'up' || st.mark === 'down' ? 'fill-current' : ''}`} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">{it.label} vs {prev} · {j.n} seeds · {realityLabel(run, v.reality)}</p>
          <p className={`text-[20px] font-semibold leading-tight ${MARK[st.mark].cls === 'text-adm-muted' ? 'text-adm-ink' : MARK[st.mark].cls}`} data-sim-iteration-verdict-word>{word}</p>
          <p className="text-12 text-adm-ink-2">{VERDICT_SUB[j.verdict]}</p>
        </div>
        <InfoTip label="How the verdict is decided">
          <span className="block font-semibold">The rule (written before the runs)</span>
          <span className="mt-2 block">{RULE.text}</span>
          <span className="mt-6 block font-semibold">This iteration</span>
          {j.checks.map((c) => (
            <span key={c.id} className="mt-2 flex items-start gap-4">
              {c.ok ? <CircleCheck size={12} aria-hidden="true" className="mt-1 shrink-0 text-adm-good-ink" /> : <CircleX size={12} aria-hidden="true" className="mt-1 shrink-0 text-adm-critical-ink" />}
              <span>{c.label}: better in {c.t.better}, worse in {c.t.worse}, median Δ {c.t.median > 0 ? '+' : ''}{c.t.median}, p {c.t.p}</span>
            </span>
          ))}
          <span className="mt-6 block text-adm-muted">{powerLine()} “Worse” needs the same evidence as “better”.</span>
        </InfoTip>
      </div>
      <ul className="flex flex-wrap gap-6" aria-label="By group">{v.groups.map((g) => <GroupChip key={g.id} g={g} />)}</ul>
      {v.other && (
        <p className="flex flex-wrap items-center gap-4 text-12 text-adm-ink-2" data-sim-iteration-verdict-other={v.other.verdict}>
          <FlaskConical size={12} aria-hidden="true" className="text-adm-muted" /> {realityLabel(run, v.other.reality)}: <b className="font-semibold text-adm-ink">{VERDICT_TEXT[v.other.verdict]}</b>
          <span className="text-adm-muted">· {VERDICT_SUB[v.other.verdict]}</span>
        </p>
      )}
    </section>
  )
}

/**
 * J422 audit: an iteration whose verdict is read under an assumption (Iteration 4th: A-resp) still commits seed iter1 as
 * our rules are, and the values, outcome bar and feature needs read that file. Before, nothing on Results said so.
 */
export function RealityNote({ d }: { d: SimData }) {
  const run = d.iteration
  if (!run || (run.defaultReality ?? 'asIs') === 'asIs') return null
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-8 bg-adm-hover px-10 py-6 text-12 text-adm-ink-2" data-sim-reality-note>
      <FlaskConical size={12} aria-hidden="true" className="shrink-0 text-adm-muted" />
      <span>Values below: seed iter1, <b className="font-semibold text-adm-ink">{realityLabel(run, 'asIs')}</b>. The verdict above: {run.seeds.rows.length} seeds, {realityLabel(run, run.defaultReality ?? 'asIs')}.</span>
      <InfoTip label="Which run the values read">The committed run is seed iter1 under our rules. Under them nothing reads which practice leads a chapter, so people’s outcomes equal the previous iteration’s; the change shows only under the assumption, which is why the verdict reads it. Per-seed numbers under the assumption are in More detail.</InfoTip>
    </p>
  )
}

/** One group of the Results tab: a heading with an icon, a short line, what answers it, and the rest behind a disclosure. */
export function ResultGroup({ id, icon: Icon, title, sub, children, more, moreLabel }: { id: string; icon: LucideIcon; title: string; sub: string; children?: ReactNode; more?: ReactNode; moreLabel?: string }) {
  return (
    <section aria-labelledby={`sim-group-${id}`} className="min-w-0 space-y-12" data-sim-group={id}>
      <header className="flex flex-wrap items-baseline gap-x-8 gap-y-2 border-b border-adm-line pb-6">
        <span className="inline-flex size-24 shrink-0 items-center justify-center self-center rounded-full bg-adm-brand-soft text-adm-brand-ink"><Icon size={13} aria-hidden="true" /></span>
        <h2 id={`sim-group-${id}`} className="text-[15px] font-semibold text-adm-ink">{title}</h2>
        <p className="text-12 text-adm-muted">{sub}</p>
      </header>
      {children}
      {more && (
        <details className="group min-w-0 rounded-8 border border-adm-line bg-adm-surface" data-sim-more={id}>
          <summary className="flex cursor-pointer list-none items-center gap-6 px-12 py-8 text-12 font-semibold text-adm-ink-2 hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1 [&::-webkit-details-marker]:hidden">
            <ChevronDown size={13} aria-hidden="true" className="transition-transform group-open:rotate-180" /> More detail{moreLabel ? ` · ${moreLabel}` : ''}
          </summary>
          <div className="min-w-0 space-y-20 border-t border-adm-line px-12 pb-12 pt-12">{more}</div>
        </details>
      )}
    </section>
  )
}

/** (A) Changes → the attempts of an iteration that took more than one (Iteration 4th): one line, attempt 1 behind a disclosure. */
export function Attempts({ d }: { d: SimData }) {
  const at = d.iteration?.attempts
  if (!at || at.length < 2) return null
  const first = at[0], last = at[at.length - 1]
  const verdict = (ok: boolean) => (ok ? <span className="font-semibold text-adm-good-ink">improved</span> : <span className="font-semibold text-adm-critical-ink">not improved</span>)
  const pc = (x: number) => `${Math.round(x * 100)}%`
  const a = first.assumed
  return (
    <div className="min-w-0 space-y-6 rounded-8 bg-adm-hover px-10 py-8" data-sim-attempts={at.length}>
      <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink">
        <b className="font-semibold">Attempt 1</b> larger AKP pool <ArrowRight size={12} aria-hidden="true" className="text-adm-muted" /> {verdict(first.improvement.improved)}
        <ArrowRight size={12} aria-hidden="true" className="text-adm-muted" /> <Wrench size={12} aria-hidden="true" className="text-adm-muted" /> fix: {first.fix?.replace(/^Fix after its diagnosis: /, '') ?? 'one fix'}
        <ArrowRight size={12} aria-hidden="true" className="text-adm-muted" /> <b className="font-semibold">{last.label}</b> {verdict(last.improvement.improved)}
      </p>
      <details className="group" data-sim-attempt1>
        <summary className="flex cursor-pointer list-none items-center gap-4 text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted hover:text-adm-ink [&::-webkit-details-marker]:hidden">
          <ChevronDown size={12} aria-hidden="true" className="transition-transform group-open:rotate-180" /> Attempt 1 numbers
        </summary>
        <div className="mt-6 grid gap-8 text-12 text-adm-ink-2 md:grid-cols-2">
          <ul className="space-y-2">
            {first.improvement.checks.map((c) => (
              <li key={c.id} className="flex items-start gap-4">{c.ok ? <CircleCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /> : <CircleX size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" />}<span><b className="font-semibold text-adm-ink">{c.label}</b> · {c.detail}</span></li>
            ))}
          </ul>
          <ul className="space-y-2">
            {a && <li>Under A-resp, seed iter1: goal {a.first.flip}/{a.first.care}/{a.first.drop} → {a.second.flip}/{a.second.care}/{a.second.drop} · goal score {a.first.goal} → {a.second.goal} · felt uplift {a.first.feltUplift ?? a.first.uplift} → {a.second.feltUplift ?? a.second.uplift}</li>}
            {first.pool && <li>{first.pool.distinct} AKPs to choose from ({Math.min(...first.pool.rows.map((r) => r.size))}–{Math.max(...first.pool.rows.map((r) => r.size))} per stage)</li>}
            {first.diagnosis && <li>Diagnosis: explored {pc(first.diagnosis.fourth.explored)} of choices (3rd {pc(first.diagnosis.control.explored)}), first tries {pc(first.diagnosis.fourth.firstTries)}, {first.diagnosis.fourth.onePick} of {first.diagnosis.fourth.weights} weights learnt from one update or none</li>}
            <li>Corrected rule (felt uplift): {first.corrected.improved ? 'improved' : 'not improved'} ({VERDICT_TEXT[first.corrected.verdict as Verdict] ?? first.corrected.verdict})</li>
          </ul>
        </div>
      </details>
    </div>
  )
}

/** (E) Caveats: what the numbers are and are not, in a few lines. */
export function Caveats({ d, it }: { d: SimData; it: IterationEntry }) {
  const run = d.iteration
  const lines: { icon: LucideIcon; text: ReactNode }[] = [
    { icon: FlaskConical, text: <>Simulated: 10 made-up people and seeded rolls, never real users.</> },
    { icon: ShieldCheck, text: <><b className="font-semibold text-adm-ink">How we know the verdict works:</b> {powerLine()}</> },
    ...(run ? [{ icon: CircleAlert, text: <>Assumptions: {[run.assumption, ...(run.assumptions ?? [])].map((a) => a.id).join(', ')} (ours, set before looking, hidden from the brain). Under {realityLabel(run, 'assumed')} a result is about our assumption, not about people.</> }] : []),
    { icon: Scale, text: <>Association, not cause: a move that follows an AI action is never credited to it.</> },
    { icon: CircleAlert, text: <>A section an iteration did not measure is marked “not measured”, never filled from another run ({it.label}: {it.modules.length} sections).</> },
  ]
  return (
    <ul className="grid min-w-0 gap-6 text-12 text-adm-ink-2 md:grid-cols-2" data-sim-caveats>
      {lines.map((l, i) => {
        const I = l.icon
        return <li key={i} className="flex items-start gap-6 rounded-8 border border-adm-line bg-adm-surface px-10 py-6"><I size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-muted" /><span className="min-w-0">{l.text}</span></li>
      })}
    </ul>
  )
}


/** Loop & math → How we know this works: the verdict rule on planted changes with a known answer (the power check). */
export function HowWeKnow() {
  const p = POWER
  const at = powerAt()
  const ns = p.ns.filter((n) => n <= 100)
  const rows = [
    { k: 'null', label: 'No change (A/A)', want: 'never better', good: (x: PowerRates) => x.improved <= 0.1 },
    ...PLANT_KEYS.map((k) => ({ k, label: `Truly better, +${plantR(k)}`, want: plantR(k) === p.target ? 'target: found ≥ 80%' : 'found', good: (x: PowerRates) => x.improved >= 0.8 })),
  ]
  // J422 audit: a rate is never rounded to 0% or 100% unless it is exactly that (0.1% read as 0%, 99.9% as 100% before).
  const pc = (x: number) => (x > 0 && x < 0.005 ? '<1%' : x < 1 && x >= 0.995 ? '>99%' : `${Math.round(x * 100)}%`)
  return (
    <section aria-label="How we know this works" className="space-y-8" data-sim-howweknow>
      <h2 className="flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted"><ShieldCheck size={12} aria-hidden="true" /> How we know this works
        <InfoTip label="The power check">Pre-registered before it ran ({p.preregistered}). Base: {p.base}. Each arm is paired with the base on the same seed (same people, rolls, life events and hidden responses; checked {p.pairedChecks} times). {p.seedsTotal} seeds, resampled {p.resamples.toLocaleString('en')} times at each count. Rule: {p.rule}</InfoTip>
      </h2>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="min-w-0 rounded-8 border border-adm-line bg-adm-surface px-12 py-10">
          <p className="text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">Truly better practice found</p>
          <p className="mt-6 text-[28px] font-semibold leading-none tabular-nums text-adm-good-ink" data-sim-detection>{pc(at.target)}</p>
          <p className="mt-4 text-12 text-adm-ink-2">at {at.n} seeds · {at.blocks.improved} of {at.blocks.of} separate blocks · no-change called better {pc(at.nullImproved)}, worse {pc(at.nullWorse)}</p>
          <p className="mt-8 flex items-start gap-4 text-12 text-adm-ink"><CircleCheck size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /><span>Seeds kept at <b className="font-semibold">{p.adopted ?? '–'}</b>: the smallest count that passed{p.guards.length ? ` · ${p.guards.join(', ')} became a guard` : ' · every check could see the planted effect'}</span></p>
        </div>
        <div className="min-w-0 overflow-x-auto rounded-8 border border-adm-line bg-adm-surface px-12 py-10">
          <table className="w-full min-w-[420px] text-12" aria-label="How often the rule says better, by seeds">
            <thead>
              <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
                <th className="py-2 font-semibold">Planted change</th>
                {ns.map((n) => <th key={n} className="font-semibold">{n} seeds</th>)}
                <th className="font-semibold">Effect (felt)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.k} className="border-t border-adm-line" data-sim-power-row={r.k}>
                  <td className="py-4 pr-8"><span className="block font-medium text-adm-ink">{r.label}</span><span className="text-11 text-adm-muted">{r.want}</span></td>
                  {ns.map((n) => {
                    const x = p.corrected[String(n)][r.k]
                    return (
                      <td key={n} className="pr-8">
                        <span className="flex items-center gap-6">
                          <span className="h-8 w-[56px] shrink-0 rounded-full bg-adm-hover"><span className={`block h-8 rounded-full ${r.good(x) ? 'bg-adm-good' : 'bg-adm-critical'}`} style={{ width: `${Math.max(2, x.improved * 100)}%` }} /></span>
                          <b className={`tabular-nums ${r.good(x) ? 'text-adm-good-ink' : 'text-adm-critical-ink'}`}>{pc(x.improved)}</b>
                        </span>
                      </td>
                    )
                  })}
                  <td className="tabular-nums text-adm-ink-2">{p.effect[r.k].feltUplift > 0 ? '+' : ''}{p.effect[r.k].feltUplift} pts</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-11 text-adm-muted">Bar = how often the rule says “better”. Effect = median felt uplift change over {p.seedsTotal} seeds. The planted change helps every person in every chapter they play (under A-resp); a change that helps only a few people is smaller and may not be seen at 20 seeds.</p>
        </div>
      </div>
    </section>
  )
}
