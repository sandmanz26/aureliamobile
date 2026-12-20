import { Anchor, ArrowRight, Bot, CircleAlert, CircleCheck, CircleX, Coins, Equal, FlaskConical, Minus, Scale, ShieldCheck, Triangle, Users, Wrench, type LucideIcon } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Disclosure } from './SimulationSection'
import { SIM_CARD, SIM_H3, SIM_LABEL, VERDICT_PILL as PILL } from './simulationUi'
import { realityLabel } from '../data/simulation/iterationCompare'
import { ARM3_LABEL, ARM3_ORDER, ARM3_WANT, ARM_LABEL, ARM_ORDER, ARM_WANT, LEARNER, POWER, POWER3, learnerRow, meetsBar3, power31Line, power3Line, powerAt, powerLine, powerPct, type ArmKey, type PowerRates } from '../data/simulation/power'
import { RULE, RULE3, RULE3_1, VERDICT_SUB, VERDICT_SUB3, VERDICT_TEXT, iterationVerdict, pairsOf, ruleOf, type Check, type GroupMark, type Judgement, type Mark, type Verdict } from '../data/simulation/verdict'
import { iterationById, type IterationEntry, type SimData } from '../data/simulation/simulation'
import type { IterationRun } from '../data/simulation/iterationCompare'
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
  mixed: { mark: 'flat', box: 'border-adm-warning/60 bg-adm-warning/10', icon: Scale },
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
    <li className={`inline-flex max-w-full flex-wrap items-center gap-x-6 gap-y-2 rounded-16 border px-12 py-6 text-12 ${s.chip}`} data-sim-iteration-verdict-group={g.id} data-mark={g.mark}>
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
        <span className="mt-6 block text-adm-muted">The chip counts the seeds where {h?.label.toLowerCase()} was {g.mark === 'down' ? 'worse' : 'better'}. A clear move needs more seeds one way and a sign test p &lt; {RULE.p}; the group is better when a measure moved clearly up and none clearly down. Chips are diagnostics with no multiplicity control (about one in 20 can move by luck); the verdict above is the rule.</span>
      </InfoTip>
    </li>
  )
}

/** One check of the rule in the verdict's ⓘ (rule v3: a co-primary says whether it is held, the condition on the other). */
function CheckLine({ c }: { c: Check }) {
  const ok = c.coPrimary ? c.ok || !!c.held : c.ok
  return (
    <span className="mt-2 flex items-start gap-4">
      {ok ? <CircleCheck size={12} aria-hidden="true" className="mt-1 shrink-0 text-adm-good-ink" /> : <CircleX size={12} aria-hidden="true" className="mt-1 shrink-0 text-adm-critical-ink" />}
      <span>{c.coPrimary ? 'Co-primary · ' : c.guard ? 'Guard · ' : 'Primary · '}{c.label}: better in {c.t.better}, worse in {c.t.worse}, median Δ {c.t.median > 0 ? '+' : ''}{c.t.median}, p {c.t.p}{c.pAdj !== undefined ? ` (Holm ${c.pAdj})` : ''}{c.coPrimary ? (c.ok ? ' · clearly better' : c.held ? ' · held' : ' · not held') : ''}</span>
    </span>
  )
}

/**
 * J438 (O81, decided 20 Dec 2026): rule v3.1 judges safety pauses per chapter played; the raw count stays on the page,
 * beside the rate, so a rise in pauses that comes only from more chapters played is never hidden.
 */
function CareCountNote({ run }: { run: IterationRun }) {
  const ps = pairsOf(run, run.defaultReality ?? 'asIs').filter((x) => x && x.first && x.second)
  const sum = (k: 'first' | 'second', f: 'care' | 'played') => ps.reduce((a, x) => a + (x[k][f] ?? 0), 0)
  const c1 = sum('first', 'care'), c2 = sum('second', 'care'), p1 = sum('first', 'played'), p2 = sum('second', 'played')
  const per = (c: number, p: number) => (p ? (c / p) * 100 : 0).toFixed(2)
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-care-count={`${c1}-${c2}`}>
      <ShieldCheck size={12} aria-hidden="true" className="text-adm-muted" />
      <span>Safety pauses, all {ps.length} seeds: <b className="font-semibold tabular-nums text-adm-ink">{c1} → {c2}</b> counted, <b className="font-semibold tabular-nums text-adm-ink">{per(c1, p1)} → {per(c2, p2)}</b> per 100 chapters played (the guard reads the rate per seed).</span>
    </p>
  )
}

/** J438: an attempt's labelled secondary comparison (attempt 2 vs the first attempt, same seeds), never the verdict. */
function SecondaryLine({ run }: { run: IterationRun }) {
  const x = (run as IterationRun & { vsFifth?: { verdict: Verdict; checks: { id: string; t: { better: number; worse: number; p: number } }[] } }).vsFifth
  if (!x) return null
  const c = (id: string) => x.checks.find((k) => k.id === id)!.t
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-secondary={x.verdict}>
      <span className="inline-flex items-center rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold uppercase tracking-[0.04em] text-adm-ink">Secondary · not the verdict</span>
      <span>vs Iteration 5th (the way back alone), same seeds: <b className="font-semibold text-adm-ink">{VERDICT_TEXT[x.verdict]}</b></span>
      <span className="text-adm-muted">· mood {c('mood').better} / {c('mood').worse}, retention {c('played').better} / {c('played').worse} seeds better / worse (p {c('played').p})</span>
    </p>
  )
}

/**
 * J439: an attempt of the 7th on is judged twice, as pre-registered: on its discovery seeds (the verdict above) and on fresh
 * confirmation seeds run after. Only Better on both counts as good; both are shown, whatever they say.
 */
type Confirmation = { seeds: string[]; verdict: Verdict; checks: { id: string; t: { better: number; worse: number; median: number; p: number }; pAdj?: number }[] }
function ConfirmationLine({ run }: { run: IterationRun }) {
  const x = run as IterationRun & { confirmation?: Confirmation; good?: { good: boolean }; attempt?: number }
  if (!x.confirmation) return null
  const c = (id: string) => x.confirmation!.checks.find((k) => k.id === id)!.t
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-confirmation={x.confirmation.verdict} data-sim-good={x.good?.good ? 'yes' : 'no'}>
      <span className="inline-flex items-center rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold uppercase tracking-[0.04em] text-adm-ink">Confirmation · {x.confirmation.seeds.length} fresh seeds</span>
      <span>The same comparison, run after: <b className="font-semibold text-adm-ink">{VERDICT_TEXT[x.confirmation.verdict]}</b></span>
      <span className="text-adm-muted">· mood {c('mood').better} / {c('mood').worse} (median {c('mood').median > 0 ? '+' : ''}{c('mood').median}), retention {c('played').better} / {c('played').worse} seeds better / worse</span>
      <span className="font-semibold text-adm-ink">· {x.good?.good ? `Good: Better on both sets (attempt ${x.attempt ?? 1})` : `Not good: Better is needed on both sets (attempt ${x.attempt ?? 1})`}</span>
    </p>
  )
}

/**
 * J440: an attempt with a registered assumption shows that assumption at zero (its sensitivity reading, discovery seeds),
 * reported beside the verdict and never judged.
 */
type Sensitivity = { assumption: string; at: string; verdict: Verdict; judged: false; rows: unknown[]; checks: { id: string; t: { better: number; worse: number; median: number; p: number } }[] }
function SensitivityLine({ run }: { run: IterationRun }) {
  const x = run as IterationRun & { sensitivity?: Sensitivity }
  if (!x.sensitivity) return null
  const c = (id: string) => x.sensitivity!.checks.find((k) => k.id === id)!.t
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-sensitivity={x.sensitivity.verdict}>
      <span className="inline-flex items-center rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold uppercase tracking-[0.04em] text-adm-ink">Sensitivity · not judged</span>
      <span>{x.sensitivity.assumption} at {x.sensitivity.at}; the same {x.sensitivity.rows.length} seeds: <b className="font-semibold text-adm-ink">{VERDICT_TEXT[x.sensitivity.verdict]}</b></span>
      <span className="text-adm-muted">· mood {c('mood').better} / {c('mood').worse} (median {c('mood').median > 0 ? '+' : ''}{c('mood').median}), retention {c('played').better} / {c('played').worse} seeds better / worse</span>
    </p>
  )
}

/** (A) The answer first: better, worse, mixed, same or not better than the previous iteration, by the board's rule. */
export function VerdictHeader({ d, it }: { d: SimData; it: IterationEntry }) {
  const run = d.iteration
  const v = useMemo(() => (run ? iterationVerdict(run) : null), [run])
  if (it.changes.baseline || !run || !v) {
    return (
      <section aria-label="Verdict" className="flex flex-wrap items-start gap-14 rounded-12 border border-adm-line bg-adm-surface px-20 py-18" data-sim-iteration-verdict="baseline">
        <span className="inline-flex size-40 shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-muted"><Anchor size={18} aria-hidden="true" /></span>
        <span className="flex min-w-0 flex-col gap-6">
          <span className="flex flex-wrap items-center gap-8">
            <span className="inline-flex items-center rounded-full bg-adm-hover px-10 py-2 text-12 font-bold text-adm-ink-2 ring-1 ring-inset ring-adm-line">Baseline</span>
            <span className={SIM_LABEL}>{it.label} · the first run</span>
          </span>
          <span className="block text-[24px] font-semibold leading-[1.2] tracking-[-0.01em] text-adm-ink">Baseline: nothing to compare</span>
          <span className="block text-13 text-adm-ink-2">Every later iteration is judged against the one before it.</span>
        </span>
      </section>
    )
  }
  const prev = iterationById(run.baseline)?.label ?? run.baseline
  const j = v.judgement
  const st = VERDICT_STYLE[j.verdict]
  const I = st.icon
  const word = j.verdict === 'same' ? `Same as ${prev}` : j.verdict === 'mixed' ? `Mixed against ${prev}` : `${VERDICT_TEXT[j.verdict]} than ${prev}`
  // J438: a run that carries its own rule (the 5th's attempt 2: rule v3.1) is shown by it, not by its number.
  const rule = run.rule ? (run.rule.careGuard === 'rate' ? RULE3_1 : RULE3) : ruleOf(run.n)
  const amend = 'amendment' in rule ? `.${String(rule.amendment).split('.')[1]}` : ''
  const ph31 = v.postHocV31
  const sub = (x: Judgement | Verdict) => { const vv = typeof x === 'string' ? x : x.verdict; return (rule.version === 3 ? VERDICT_SUB3[vv] : undefined) ?? VERDICT_SUB[vv] }
  const ph = v.postHocV3
  return (
    <section aria-label="Verdict" className={`flex flex-col gap-16 rounded-12 border px-16 py-16 sm:px-20 sm:py-18 ${st.box}`} data-sim-iteration-verdict={j.verdict}>
      <div className="flex items-start gap-14">
        <span className={`hidden size-40 shrink-0 items-center justify-center rounded-full bg-adm-surface sm:inline-flex ${MARK[st.mark].cls}`}><I size={18} aria-hidden="true" className={`${st.rot ? 'rotate-180' : ''} ${st.mark === 'up' || st.mark === 'down' ? 'fill-current' : ''}`} /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex flex-wrap items-center gap-8">
            <span className={`inline-flex items-center rounded-full px-10 py-2 text-12 font-bold ${PILL[j.verdict]}`} data-sim-verdict-pill>{VERDICT_TEXT[j.verdict]}</span>
            <p className={SIM_LABEL}>{it.label} vs {prev} · {j.n} seeds · {realityLabel(run, v.reality)}</p>
          </div>
          <p className={`text-[20px] font-semibold leading-[1.2] sm:text-[24px] tracking-[-0.01em] ${MARK[st.mark].cls === 'text-adm-muted' ? 'text-adm-ink' : MARK[st.mark].cls}`} data-sim-iteration-verdict-word>{word}</p>
          <p className="text-13 text-adm-ink-2">{sub(j)}</p>
        </div>
        <InfoTip label="How the verdict is decided">
          <span className="block font-semibold">The rule (written before the runs) · rule v{rule.version}{amend}</span>
          <span className="mt-2 block" data-sim-rule-text={`${rule.version}${amend}`}>{rule.text}</span>
          {amend && <span className="mt-2 block text-adm-muted" data-sim-rule-amendment>Amendment decided {RULE3_1.decided}.</span>}
          <span className="mt-6 block font-semibold">This iteration</span>
          {j.checks.map((c) => <CheckLine key={c.id} c={c} />)}
          <span className="mt-6 block text-adm-muted">{amend ? power31Line() : rule.version === 3 ? power3Line() : powerLine()} “Worse” needs the same evidence as “better”. Goal score and the chips below are diagnostics, never judged; chips have no multiplicity control, so about one in 20 can move by luck.</span>
          {rule.version === 2 && <span className="mt-6 block" data-sim-rule-change><b className="font-semibold">From Iteration 7th the rule changes (rule v3).</b> {RULE3.change}</span>}
          {ph && (
            <>
              <span className="mt-6 block font-semibold">Post hoc, for information, not the verdict: rule v3 would say {VERDICT_TEXT[ph.verdict]}</span>
              {ph.checks.map((c) => <CheckLine key={c.id} c={c} />)}
              <span className="mt-2 block text-adm-muted">Rule v3 was written after this iteration’s result was seen, so this line can never count; it is computed with the rule exactly as pre-registered (J434), on the same seeds, with no tuning.</span>
            </>
          )}
          {ph31 && (
            <>
              <span className="mt-6 block font-semibold">Post hoc, for information, not the verdict: rule v3.1 (pauses per chapter played) would say {VERDICT_TEXT[ph31.verdict]}</span>
              {ph31.checks.map((c) => <CheckLine key={c.id} c={c} />)}
              <span className="mt-2 block text-adm-muted">Rule v3.1 was decided on 20 Dec 2026 (J438), after this result was seen, so this line can never count either.</span>
            </>
          )}
        </InfoTip>
      </div>
      <div className="flex min-w-0 flex-col gap-8 sm:pl-54">
        <p className={SIM_LABEL}>By group · seeds that moved</p>
        <ul className="flex flex-wrap gap-8" aria-label="By group">{v.groups.map((g) => <GroupChip key={g.id} g={g} />)}</ul>
        {v.other && (
          <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-iteration-verdict-other={v.other.verdict}>
            <FlaskConical size={12} aria-hidden="true" className="text-adm-muted" /> {realityLabel(run, v.other.reality)}: <b className="font-semibold text-adm-ink">{VERDICT_TEXT[v.other.verdict]}</b>
            <span className="text-adm-muted">· {sub(v.other.verdict)}</span>
          </p>
        )}
        {ph && (
          <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-posthoc-v3={ph.verdict}>
            <span className="inline-flex items-center rounded-full bg-adm-warning/18 px-8 py-1 text-11 font-semibold uppercase tracking-[0.04em] text-adm-ink">Post hoc · for information, not the verdict</span>
            <span>Rule v3 (applies from 7th) would say <b className="font-semibold text-adm-ink">{VERDICT_TEXT[ph.verdict]}</b></span>
            <span className="text-adm-muted">· mood {ph.checks[0].t.better} / {ph.checks[0].t.worse}, retention {ph.checks[1].t.better} / {ph.checks[1].t.worse} seeds better / worse</span>
          </p>
        )}
        {ph31 && (
          <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-12 text-adm-ink-2" data-sim-posthoc-v31={ph31.verdict}>
            <span className="inline-flex items-center rounded-full bg-adm-warning/18 px-8 py-1 text-11 font-semibold uppercase tracking-[0.04em] text-adm-ink">Post hoc · for information, not the verdict</span>
            <span>Rule v3.1 (safety pauses per chapter played) would say <b className="font-semibold text-adm-ink">{VERDICT_TEXT[ph31.verdict]}</b></span>
          </p>
        )}
        {run.rule?.careGuard === 'rate' && <CareCountNote run={run} />}
        {run.rule?.attempt && <SecondaryLine run={run} />}
        <ConfirmationLine run={run} />
        <SensitivityLine run={run} />
      </div>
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
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-8 bg-adm-hover px-12 py-8 text-12 leading-[1.5] text-adm-ink-2" data-sim-reality-note>
      <FlaskConical size={12} aria-hidden="true" className="shrink-0 text-adm-muted" />
      <span>Values below: seed iter1, <b className="font-semibold text-adm-ink">{realityLabel(run, 'asIs')}</b>. The verdict above: {run.seeds.rows.length} seeds, {realityLabel(run, run.defaultReality ?? 'asIs')}.</span>
      <InfoTip label="Which run the values read">The committed run is seed iter1 under our rules. Under them nothing reads which practice leads a chapter, so people’s outcomes equal the previous iteration’s; the change shows only under the assumption, which is why the verdict reads it. Per-seed numbers under the assumption are in More detail.</InfoTip>
    </p>
  )
}

/** (A) Changes → the attempts of Iteration 4th: two attempts (learner L-v1, 20 seeds, rule version 1) and the J430 re-run. */
export function Attempts({ d }: { d: SimData }) {
  const at = d.iteration?.attempts
  if (!at || at.length < 2) return null
  const first = at[0]
  const verdict = (v: string) => <span className={`font-semibold ${v === 'better' ? 'text-adm-good-ink' : v === 'worse' ? 'text-adm-critical-ink' : 'text-adm-ink'}`}>{VERDICT_TEXT[v as Verdict] ?? v}</span>
  const pc = (x: number) => `${Math.round(x * 100)}%`
  const a = first.assumed
  return (
    <div className="flex min-w-0 flex-col gap-12 rounded-8 bg-adm-hover px-14 py-12" data-sim-attempts={at.length}>
      <ul className="flex flex-col gap-6 text-13 leading-[1.5] text-adm-ink">
        {at.map((x) => (
          <li key={x.n} className="flex flex-wrap items-center gap-x-6 gap-y-2" data-sim-attempt={x.n}>
            <b className="font-semibold">{x.label}</b>
            <span className="text-adm-ink-2">{x.n === 1 ? 'far more AKPs (wide pool)' : x.n === 2 ? 'a slightly larger pool (shortlist of 7)' : 'wide pool again, fixed learner, fresh seeds'} · learner {x.learner ?? 'L-v1'} · {x.seeds ?? 20} seeds</span>
            <ArrowRight size={12} aria-hidden="true" className="text-adm-muted" />
            {x.n < 3 ? <>rule v1 {verdict(x.corrected.verdict)} <ArrowRight size={12} aria-hidden="true" className="text-adm-muted" /> rule v2 {verdict(x.rule2?.verdict ?? '–')}</> : <>rule v2 {verdict(x.corrected.verdict)}</>}
            {x.n === 1 && <span className="text-adm-muted">· then <Wrench size={12} aria-hidden="true" className="inline" /> {first.fix?.replace(/^Fix after its diagnosis: /, '') ?? 'one fix'}</span>}
          </li>
        ))}
      </ul>
      <p className="text-12 leading-[1.5] text-adm-ink-2">Attempt 2 tested a slightly larger pool (the plan’s own leads plus 3 to 5 others), not “far more AKPs”. Attempts 1 and 2 used a learner biased toward untried practices and 20 seeds; their “worse” came from more safety referrals when the lead switched often, a model artefact pending the clinical lead, not evidence that more practices make things worse.</p>
      <Disclosure label="Attempt 1 numbers" data={{ 'data-sim-attempt1': '' }} inner="grid gap-16 text-12 leading-[1.5] text-adm-ink-2 md:grid-cols-2">
          <ul className="flex flex-col gap-6">
            {first.improvement.checks.map((c) => (
              <li key={c.id} className="flex items-start gap-4">{c.ok ? <CircleCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /> : <CircleX size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" />}<span><b className="font-semibold text-adm-ink">{c.label}</b> · {c.detail}</span></li>
            ))}
          </ul>
          <ul className="flex flex-col gap-6">
            {a && <li>Under A-resp, seed iter1: goal {a.first.flip}/{a.first.care}/{a.first.drop} → {a.second.flip}/{a.second.care}/{a.second.drop} · goal score {a.first.goal} → {a.second.goal} · felt uplift {a.first.feltUplift ?? a.first.uplift} → {a.second.feltUplift ?? a.second.uplift}</li>}
            {first.pool && <li>{first.pool.distinct} AKPs to choose from ({Math.min(...first.pool.rows.map((r) => r.size))}–{Math.max(...first.pool.rows.map((r) => r.size))} per stage)</li>}
            {first.diagnosis && <li>Diagnosis: explored {pc(first.diagnosis.fourth.explored)} of choices (3rd {pc(first.diagnosis.control.explored)}), first tries {pc(first.diagnosis.fourth.firstTries)}, {first.diagnosis.fourth.onePick} of {first.diagnosis.fourth.weights} weights learnt from one update or none</li>}
            <li>Rule v1 (felt uplift): {VERDICT_TEXT[first.corrected.verdict as Verdict] ?? first.corrected.verdict} · rule v2: {VERDICT_TEXT[(first.rule2?.verdict ?? '') as Verdict] ?? '–'}</li>
          </ul>
      </Disclosure>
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
    <ul className="grid min-w-0 gap-12 text-13 leading-[1.5] text-adm-ink-2 md:grid-cols-2" data-sim-caveats>
      {lines.map((l, i) => {
        const I = l.icon
        return <li key={i} className="flex items-start gap-10 rounded-8 bg-adm-hover px-14 py-12"><I size={14} aria-hidden="true" className="mt-3 shrink-0 text-adm-muted" /><span className="min-w-0">{l.text}</span></li>
      })}
    </ul>
  )
}


/** Loop & math → How we know this works: the verdict rule on planted changes with a known answer (the power check), and the learner test. */
export function HowWeKnow() {
  const p = POWER
  const at = powerAt()
  const ns = p.ns.filter((n) => n <= 100)
  const good = (k: ArmKey, x: PowerRates) => (k === 'null' ? x.improved <= 0.05 && x.flaggedWorse <= 0.1 : k.startsWith('gold') ? x.improved >= 0.8 : x.improved >= 0.8)
  const pc = powerPct
  const L1 = learnerRow('v1', 'wide', 0), L2 = learnerRow('v2', 'wide', 0), G1 = learnerRow('v1', 'short', 1), G2 = learnerRow('v2', 'short', 1)
  return (
    <section aria-label="How we know this works" className="flex min-w-0 flex-col gap-16" data-sim-howweknow>
      <h3 className={SIM_H3}><ShieldCheck size={15} aria-hidden="true" className="text-adm-muted" /> The verdict rule, tested on planted changes
        <InfoTip label="The power check">Pre-registered before it ran ({p.preregistered}). Base: {p.base}. Each arm is paired with the base on the same seed (same people, rolls, life events and hidden responses; checked {p.pairedChecks} times). {p.seedsTotal} fresh seeds ({p.seeds}), resampled {p.resamples.toLocaleString('en')} times at each count. Rule version {p.ruleVersion}: {p.rule} Adoption: {p.adoption}.</InfoTip>
      </h3>
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-16">
          <div className={`${SIM_CARD} min-w-0`}>
            <p className={SIM_LABEL}>Helps 3 of 10 people, found</p>
            <p className="mt-6 text-[28px] font-semibold leading-none tabular-nums text-adm-good-ink" data-sim-detection>{pc(at.het)}</p>
            <p className="mt-4 text-12 text-adm-ink-2">at {at.n} seeds · everyone +{p.target}: {pc(at.target)} · no-change called better {pc(at.nullImproved)}, worse {pc(at.nullWorse)}</p>
            <p className="mt-8 flex items-start gap-4 text-12 text-adm-ink">{p.underpowered ? <CircleAlert size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" /> : <CircleCheck size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" />}<span>Seeds kept at <b className="font-semibold" data-sim-adopted>{p.adopted}</b>{p.underpowered ? ': no count up to 200 met the bar (underpowered)' : ': the smallest count that passed'}</span></p>
            <p className="mt-4 text-12 text-adm-ink-2">Iteration 4th’s own mechanism (a better practice in the wide pool the learner has to find, +0.5): found {pc(at.gold)} at {at.n} seeds, {at.goldBlocks.improved} of {at.goldBlocks.of} blocks of 20.</p>
          </div>
          <div className={`${SIM_CARD} min-w-0`} data-sim-learner-test={LEARNER.pass.ok ? 'pass' : 'fail'}>
            <p className={SIM_LABEL}>The learner, tested <InfoTip label="The learner test">Pre-registered ({LEARNER.preregistered}). {LEARNER.seedsTotal} fresh seeds ({LEARNER.seeds}); a planted better practice per plan and stage. (a) {LEARNER.pass.a.detail}. (b) {LEARNER.pass.b.detail}. {LEARNER.exploratory}</InfoTip></p>
            <ul className="mt-6 flex flex-col gap-4 text-12 text-adm-ink-2">
              <li className="flex items-start gap-4">{LEARNER.pass.a.ok ? <CircleCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /> : <CircleX size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" />}<span>No pull toward untried practices: {pc(L2.below)} of tried practices below the prior (was {pc(L1.below)}); first tries {pc(L2.firstTries)} (was {pc(L1.firstTries)}); lead changed {pc(L2.switchRate)} of chapters (was {pc(L1.switchRate)}).</span></li>
              <li className="flex items-start gap-4">{LEARNER.pass.b.ok ? <CircleCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /> : <CircleX size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" />}<span>Picks a planted better practice (+1, shortlist) in {pc(G2.goldShare2)} of later choices, chance {pc(G2.chance2)} (was {pc(G1.goldShare2)}): {LEARNER.pass.b.ok ? 'passed' : 'not more often than before: failed the bar'}. Its estimate ranks it higher than before (exploratory): {G2.goldRank !== undefined && G1.goldRank !== undefined ? `${pc(G2.goldRank)} of tried practices above it, was ${pc(G1.goldRank)}` : '–'}.</span></li>
            </ul>
          </div>
        </div>
        <div className={`${SIM_CARD} min-w-0 overflow-x-auto`}>
          <table className="w-full min-w-[420px] text-12" aria-label="How often the rule says better, by seeds">
            <thead>
              <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
                <th className="py-2 font-semibold">Planted change</th>
                {ns.map((n) => <th key={n} className="font-semibold">{n}</th>)}
                <th className="font-semibold">Effect (mood per person)</th>
              </tr>
            </thead>
            <tbody>
              {ARM_ORDER.map((k) => (
                <tr key={k} className="border-t border-adm-line" data-sim-power-row={k}>
                  <td className="py-4 pr-8"><span className="block font-medium text-adm-ink">{ARM_LABEL[k]}</span><span className="text-11 text-adm-muted">{ARM_WANT[k]}{k === 'null' ? ` · flagged worse ${pc(p.corrected[String(at.n)].null.flaggedWorse)} at ${at.n}` : ''}</span></td>
                  {ns.map((n) => {
                    const x = p.corrected[String(n)][k]
                    const v = x.improved
                    const ok = good(k, x)
                    return (
                      <td key={n} className="pr-8">
                        <span className="flex items-center gap-6">
                          <span className="h-8 w-[40px] shrink-0 rounded-full bg-adm-hover"><span className={`block h-8 rounded-full ${ok ? 'bg-adm-good' : 'bg-adm-critical'}`} style={{ width: `${Math.max(2, v * 100)}%` }} /></span>
                          <b className={`tabular-nums ${ok ? 'text-adm-good-ink' : 'text-adm-critical-ink'}`}>{pc(v)}</b>
                        </span>
                      </td>
                    )
                  })}
                  <td className="tabular-nums text-adm-ink-2">{p.effect[k].moodPerPerson > 0 ? '+' : ''}{p.effect[k].moodPerPerson}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-11 text-adm-muted">Columns are seed counts. Bar = how often the rule says “better” (no change: green while ≤ 5% better and ≤ 10% flagged worse; its flagged-worse rate rises with more seeds because the 400 seeds are resampled, a finite-sample effect). Effect = the median change in mood per person over {p.seedsTotal} seeds. A better practice the learner has to find is far harder to see than one given to every chapter.</p>
        </div>
      </div>
    </section>
  )
}

/** Loop & math → rule version 3 (J434, from Iteration 7th): the rule, and its power check on planted changes. */
export function HowWeKnowV3() {
  const p = POWER3
  const ns = p.ns.filter((n) => n <= 100)
  const pc = powerPct
  const r20 = p.corrected['20']
  return (
    <section aria-label="Rule version 3, from Iteration 7th" className="flex min-w-0 flex-col gap-16" data-sim-rule-v3>
      <h3 className={SIM_H3}><Scale size={15} aria-hidden="true" className="text-adm-muted" /> From Iteration 7th: mood and retention (rule v3)
        <InfoTip label="Rule version 3">{RULE3.written}. The product owner, asked what a retention change like 5th is judged on from the next iteration: “Mood dan retensi” (mood and retention). {RULE3.text} Iterations 1st to 6th keep their own verdicts (rule v2).</InfoTip>
      </h3>
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className={`${SIM_CARD} min-w-0`}>
          <p className={SIM_LABEL}>The rule changes from 7th</p>
          <ul className="mt-6 flex flex-col gap-6 text-12 leading-[1.5] text-adm-ink-2">
            <li className="flex items-start gap-4"><CircleCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /><span><b className="font-semibold text-adm-ink">Two co-primaries</b>, Holm across them: mood per person (as before) and retention, chapters played per person.</span></li>
            <li className="flex items-start gap-4"><CircleCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" /><span><b className="font-semibold text-adm-ink">Better</b> = one clearly better and the other held. Mood is held unless it drops clearly (no Holm discount) or its median change is below −{RULE3.moodMargin}; retention unless it drops clearly.</span></li>
            <li className="flex items-start gap-4"><ShieldCheck size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-muted" /><span><b className="font-semibold text-adm-ink">Guards</b>: end outcome, and safety pauses must not rise. Goal score and cost are shown, never judged.</span></li>
            <li className="flex items-start gap-4"><CircleAlert size={12} aria-hidden="true" className="mt-2 shrink-0 text-adm-muted" /><span>1st to 6th keep their verdicts (rule v2). 5th and 6th show what rule v3 would say, labelled post hoc, never the verdict.</span></li>
          </ul>
          <p className="mt-8 flex items-start gap-4 text-12 text-adm-ink">{p.underpowered ? <CircleAlert size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" /> : <CircleCheck size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" />}<span>Seeds: <b className="font-semibold" data-sim-v3-adopted>{p.adopted}</b>{p.underpowered ? ', no count met the pre-registered bar (underpowered): the safety-pause guard rises with more people playing, so a retention gain like 5th’s is called better in ' + pc(r20['ret0.1'].improved) + ' at 20 seeds and less with more. Open: pauses as a count or a rate.' : ': the smallest count that passed.'}</span></p>
        </div>
        <div className={`${SIM_CARD} min-w-0 overflow-x-auto`}>
          <table className="w-full min-w-[560px] text-12" aria-label="How often rule version 3 says better, by seeds">
            <thead>
              <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
                <th className="py-2 font-semibold">Planted change</th>
                {ns.map((n) => <th key={n} className="font-semibold">{n}</th>)}
                <th className="font-semibold">Effect</th>
              </tr>
            </thead>
            <tbody>
              {ARM3_ORDER.map((k) => (
                <tr key={k} className="border-t border-adm-line" data-sim-power3-row={k}>
                  <td className="min-w-[150px] py-4 pr-8"><span className="block font-medium text-adm-ink">{ARM3_LABEL[k]}</span><span className="text-11 text-adm-muted">{ARM3_WANT[k].want}{k.startsWith('ret0.1') ? ` · pause guard ${pc(r20[k].guardWorse)} at 20` : ''}</span></td>
                  {ns.map((n) => {
                    const x = p.corrected[String(n)][k]
                    const ok = meetsBar3(k, x)
                    const cls = ok === null ? 'bg-adm-ink-2' : ok ? 'bg-adm-good' : 'bg-adm-critical'
                    const txt = ok === null ? 'text-adm-ink' : ok ? 'text-adm-good-ink' : 'text-adm-critical-ink'
                    return (
                      <td key={n} className="pr-8">
                        <span className="flex items-center gap-6">
                          <span className="h-8 w-[40px] shrink-0 rounded-full bg-adm-hover"><span className={`block h-8 rounded-full ${cls}`} style={{ width: `${Math.max(2, x.improved * 100)}%` }} /></span>
                          <b className={`tabular-nums ${txt}`}>{pc(x.improved)}</b>
                        </span>
                      </td>
                    )
                  })}
                  <td className="whitespace-nowrap tabular-nums text-adm-ink-2"><span className="block">mood {p.effect[k].moodPerPerson > 0 ? '+' : ''}{p.effect[k].moodPerPerson}</span><span className="block">played {p.effect[k].played > 0 ? '+' : ''}{p.effect[k].played}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-11 text-adm-muted">Columns are seed counts. Bar = how often rule v3 says “better” over {p.resamples.toLocaleString('en')} resamples of {p.seedsTotal} fresh seeds ({p.seeds}) under A-resp, the only reality where a no-change run is not identical by construction. Green meets its pre-registered bar, red misses it, grey is reported only. Effect = the median change over the {p.seedsTotal} seeds (mood per person; chapters played, all 10 people).</p>
        </div>
      </div>
    </section>
  )
}
