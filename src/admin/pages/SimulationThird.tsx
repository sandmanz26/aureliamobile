import { Bot, CalendarClock, CircleCheck, CircleX, FlaskConical, Gauge, Layers, MessageSquareText, Puzzle, Scale, Shield, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { COMPARE_ROWS, ablationDiff, realityLabel, type IterationRun, type Reality } from '../data/simulation/iterationCompare'
import { FORMAT_LABEL, type CheckinFormat, type SimData } from '../data/simulation/simulation'
import { SIM_H3, SIM_H4, SIM_LABEL, SIM_TILE } from './simulationUi'
import { InfoTip } from './SimulationInfoTip'

/**
 * Simulation Board (U311 / U312): the sections Iteration 3rd and 4th add. Each reads only what its generator wrote
 * (SimData.iteration): the per-change ablations, how replies read, the Insight agent's score, the life events and the
 * improvement test written before Iteration 4th ran. Pure display; computes no outcome.
 */

const HEAD = SIM_LABEL
const CARD = SIM_TILE
const pText = (p: number) => (p < 0.001 ? '< 0.001' : `${p}`)
const ABL_LABEL: Record<string, { label: string; tip: string }> = {
  formats: { label: 'Check-in formats', tip: 'Only the check-in in rotating formats (a face, a word, now and then a number); the brain reads a band for a face or a word.' },
  variety: { label: 'AI reply variety', tip: 'Only the new cards: plan, weekly data, ranking bars, titled insights, Apply / Review changes.' },
  once: { label: 'Insight once', tip: 'Only: an insight shows once, and again only when it changed.' },
  agent: { label: 'Insight agent', tip: 'Only the Insight agent: a shorter chapter and a morning reminder on a known life event (it also records card and hold).' },
}
const ROWS = ['flip', 'care', 'goal', 'uplift', 'feltUplift', 'usd'].map((id) => COMPARE_ROWS.find((r) => r.id === id)!)

function Switch({ it, value, onChange }: { it: IterationRun; value: Reality; onChange: (r: Reality) => void }) {
  return (
    <span role="radiogroup" aria-label="Reality" className="ml-auto inline-flex rounded-8 border border-adm-line bg-adm-surface p-2 text-12">
      {(['asIs', 'assumed'] as Reality[]).map((r) => (
        <button key={r} type="button" role="radio" aria-checked={value === r} onClick={() => onChange(r)} className={`rounded-4 px-8 py-2 font-medium ${value === r ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>{realityLabel(it, r)}</button>
      ))}
    </span>
  )
}

/** Results → each change alone against the control, 20 seeds: which change carries the result. */
export function Ablations({ d }: { d: SimData }) {
  const it = d.iteration
  const [reality, setReality] = useState<Reality>('asIs')
  if (!it?.ablations) return null
  const ids = it.ablations.ids
  return (
    <section aria-label="Each change alone" className="flex min-w-0 flex-col gap-16" data-sim-ablations>
      <div className="flex flex-wrap items-center gap-8">
        <h3 className={SIM_H3}><Puzzle size={12} aria-hidden="true" /> Each change alone vs control · {it.seeds.rows.length} seeds<InfoTip label="Ablations">{it.ablations.note} Cell: median of (change alone − control) over the seeds; under it, better · worse in how many seeds, and the two-sided sign test p. Five changes at once make attribution unclear: this is the cheap check.</InfoTip></h3>
        <Switch it={it} value={reality} onChange={setReality} />
      </div>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-13">
          <thead>
            <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
              <th className="py-4 font-semibold">Change alone</th>
              {ROWS.map((r) => <th key={r.id} className="font-semibold">{r.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {ids.map((id) => (
              <tr key={id} className="border-t border-adm-line" data-sim-ablation={id}>
                <td className="py-6 pr-8"><span className="inline-flex items-center gap-4 text-adm-ink">{ABL_LABEL[id]?.label ?? id}<InfoTip label={ABL_LABEL[id]?.label ?? id}>{ABL_LABEL[id]?.tip ?? id}</InfoTip></span></td>
                {ROWS.map((row) => {
                  const s = ablationDiff(it, reality, id, row)
                  if (!s) return <td key={row.id} className="text-adm-muted">–</td>
                  const cls = s.better === 0 && s.worse === 0 ? 'text-adm-muted' : row.neutral ? 'text-adm-ink-2' : s.p <= 0.1 ? (s.better > s.worse ? 'text-adm-good-ink' : 'text-adm-critical-ink') : 'text-adm-ink-2'
                  return (
                    <td key={row.id} className={`tabular-nums ${cls}`}>
                      <b className="text-[15px]">{s.better === 0 && s.worse === 0 ? 'same' : row.delta(s.median)}</b>
                      <span className="block text-11 text-adm-muted">{s.better}↑ {s.worse}↓ · p {pText(s.p)}</span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

const CARD_LABEL: Record<string, string> = { plan: 'Plan cards', weekly: 'Weekly data', ranking: 'Ranking bars', insight: 'Insight cards', apply: 'Apply / Review taps' }

/** Results → how the exchanges read: check-in formats, card kinds, and the ways people answered. */
export function ReplyVariety({ d }: { d: SimData }) {
  const it = d.iteration
  const m = it?.asIs.second
  const c = it?.asIs.first
  if (!it || !m?.formats || !m.cards || !m.replies) return null
  const fm = m.formats
  const total = Object.values(fm).reduce((a, b) => a + b, 0) || 1
  const stat = (icon: LucideIcon, label: string, value: string, sub: string, tip: string) => {
    const I = icon
    return (
      <div className={`${CARD} min-w-0`}>
        <p className={HEAD}><I size={12} aria-hidden="true" /> {label}<InfoTip label={label}>{tip}</InfoTip></p>
        <p className="mt-6 text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{value}</p>
        <p className="mt-4 text-12 text-adm-ink-2">{sub}</p>
      </div>
    )
  }
  return (
    <section aria-label="How the exchanges read" className="flex min-w-0 flex-col gap-16" data-sim-variety>
      <h3 className={SIM_H3}><MessageSquareText size={12} aria-hidden="true" /> How the exchanges read · seed iter1<InfoTip label="How the exchanges read">Counted from this run’s chat. Iteration 3rd’s product beside the control’s (Iteration 2nd’s product, same people and life).</InfoTip></h3>
      <div className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${CARD} min-w-0`}>
          <h4 className={SIM_H4}><Gauge size={13} aria-hidden="true" /> Check-in formats<InfoTip label="Check-in formats">The coach no longer ends every check-in with “Mood 0–10, before and after”: a face, a word, and only now and then a number. The control asks the number every time ({c?.checkins ?? 0} check-ins).</InfoTip></h4>
          <div className="mt-8 flex h-10 overflow-hidden rounded-full" aria-hidden="true">
            {(Object.keys(fm) as CheckinFormat[]).map((k, i) => <span key={k} style={{ width: `${(fm[k] / total) * 100}%` }} className={['bg-adm-s1', 'bg-adm-s2', 'bg-adm-s3'][i % 3]} />)}
          </div>
          <ul className="mt-6 space-y-2 text-12 text-adm-ink-2">
            {(Object.keys(fm) as CheckinFormat[]).map((k) => <li key={k} className="flex justify-between"><span>{FORMAT_LABEL[k]}</span><b className="tabular-nums text-adm-ink">{fm[k]}</b></li>)}
          </ul>
        </div>
        {stat(Layers, 'Card kinds', `${Object.values(m.cards).filter((x) => x > 0).length}`, Object.entries(m.cards).map(([k, v]) => `${CARD_LABEL[k] ?? k} ${v}`).join(' · '), 'Cards shown in chapters played: the plan, a weekly data card (example readings, simulated), “What helps you most” bars from the person’s own check-ins, titled insight cards, and Apply / Review changes taps on the change message. Numbers come from the run only.')}
        {stat(MessageSquareText, 'Real answers', `${m.replies.deflect + m.replies.aside}`, `${m.replies.deflect} non-answers · ${m.replies.aside} about something else · ${m.replies.typos} typos`, 'Typed answers that were a non-answer (“idk”, “pass”) or about what was going on instead (only on life-event days). Content only: who answers is still the talk and tap rule.')}
        {stat(CalendarClock, 'Late replies · told', `${m.replies.late} · ${m.replies.told}`, `late replies · unprompted messages (${m.known ?? 0} events known)`, 'Replies that came 15 minutes to 4 hours later, and messages people sent without being asked when a life event started. An event is known when told or when it is in a connected calendar.')}
      </div>
    </section>
  )
}

/** Results → the Insight agent, scored like the other agents. */
export function InsightAgentScore({ d }: { d: SimData }) {
  const it = d.iteration
  const [reality, setReality] = useState<Reality>('asIs')
  const a = it?.insightAgent?.[reality]
  if (!it?.insightAgent || !a) return null
  const max = Math.max(1, ...a.rows.map((r) => Math.abs(r.points)))
  return (
    <section aria-label="Insight agent" className={`${CARD} flex min-w-0 flex-col gap-12`} data-sim-insight-agent>
      <div className="flex flex-wrap items-center gap-8">
        <h3 className={SIM_H3}><Bot size={15} aria-hidden="true" /> Insight agent · {a.n} actions · {a.total > 0 ? '+' : ''}{a.total} pts<InfoTip label="Insight agent">{it.insightAgent.rule} Seed iter1. The same goal-score points every agent is ranked on; the agent does not yet drop an action type when its points fall (that needs real people).</InfoTip></h3>
        <Switch it={it} value={reality} onChange={setReality} />
      </div>
      <ul className="space-y-6">
        {a.rows.map((r) => (
          <li key={r.action} className="grid grid-cols-[90px_minmax(0,1fr)_120px] items-center gap-8 text-13" data-sim-agent-action={r.action}>
            <span className="font-medium capitalize text-adm-ink">{r.action}</span>
            <span className="relative h-10 rounded-full bg-adm-hover">
              <span className={`absolute top-0 h-10 rounded-full ${r.points >= 0 ? 'left-1/2 bg-adm-good' : 'right-1/2 bg-adm-critical'}`} style={{ width: `${(Math.abs(r.points) / max) * 50}%` }} />
              <span className="absolute left-1/2 top-[-2px] h-14 w-px bg-adm-axis" />
            </span>
            <span className="text-right tabular-nums text-adm-ink-2"><b className={r.points >= 0 ? 'text-adm-good-ink' : 'text-adm-critical-ink'}>{r.points > 0 ? '+' : ''}{r.points}</b> · {r.n}× · {r.plus}↑ {r.minus}↓</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Data used → the life events (assumption A-life), per person, on the journey's days. */
export function LifeEvents({ d }: { d: SimData }) {
  const it = d.iteration
  const life = it?.life
  const days = 45
  const people = useMemo(() => d.personas.map((p) => ({ id: p.id, name: p.name, events: life?.[p.id] ?? [], end: p.end.ch, last: p.chapters.at(-1)?.play.attempts.at(-1)?.day ?? 0 })), [d, life])
  if (!life) return null
  const a = it?.assumptions?.find((x) => x.id === 'A-life')
  const TONE: Record<string, string> = { good: 'bg-adm-good/60', 'bad-news': 'bg-adm-critical/60', sick: 'bg-adm-serious/60', 'sick-kid': 'bg-adm-serious/60' }
  return (
    <section aria-label="Life events" className={`${CARD} flex min-w-0 flex-col gap-12`} data-sim-life>
      <h3 className={SIM_H3}><CalendarClock size={15} aria-hidden="true" /> Life events · seed iter1<InfoTip label="A-life">{a?.note ?? ''} Set {a?.set ?? ''}.</InfoTip></h3>
      <ul className="space-y-4">
        {people.map((p) => (
          <li key={p.id} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-8 text-12">
            <span className="font-medium text-adm-ink">{p.name}</span>
            <span className="relative h-16 rounded-4 bg-adm-hover">
              <span className="absolute inset-y-0 left-0 rounded-4 bg-adm-axis/25" style={{ width: `${(Math.min(days, p.last) / days) * 100}%` }} title={`journey to day ${p.last}`} />
              {p.events.map((e) => (
                <span key={`${e.type}-${e.from}`} className={`absolute inset-y-[2px] rounded-4 ${TONE[e.type] ?? 'bg-adm-s1/60'}`} style={{ left: `${((e.from - 1) / days) * 100}%`, width: `${Math.max(1.5, (e.to - e.from + 1) / days * 100)}%` }} title={`${e.label}: ${e.what}, days ${e.from}–${e.to} (play ${e.play >= 0 ? '+' : ''}${e.play}, mood ${e.mood >= 0 ? '+' : ''}${e.mood})`} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-11 text-adm-muted">Grey: the days the journey ran · coloured: events (hover for what, when and the assumed effect) · days 1–{days}</p>
    </section>
  )
}

/** Results → the improvement test, written down before Iteration 4th ran, and its verdict. */
export function ImprovementVerdict({ d }: { d: SimData }) {
  const t = d.iteration?.improvement
  if (!t) return null
  return (
    <section aria-label="Improvement test" className={`${CARD} flex min-w-0 flex-col gap-12`} data-sim-improvement={t.improved ? 'yes' : 'no'}>
      <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
        <h3 className={SIM_H3}><Scale size={15} aria-hidden="true" /> Improved? · the test written before the run<InfoTip label="The test">{t.rule} Written {t.written}.</InfoTip></h3>
        <span className={`ml-auto inline-flex items-center gap-4 rounded-full px-8 py-2 text-12 normal-case tracking-normal ${t.improved ? 'bg-adm-good/15 text-adm-good-ink' : 'bg-adm-critical/12 text-adm-critical-ink'}`}>{t.improved ? <CircleCheck size={12} aria-hidden="true" /> : <CircleX size={12} aria-hidden="true" />}{t.improved ? 'Improved' : 'Not improved'}</span>
      </div>
      <ul className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        {t.checks.map((c) => (
          <li key={c.id} className="flex items-start gap-6 rounded-8 bg-adm-hover px-10 py-8 text-12" data-sim-improvement-check={c.ok ? 'ok' : 'fail'}>
            {c.ok ? <CircleCheck size={14} className="mt-1 shrink-0 text-adm-good-ink" aria-hidden="true" /> : <CircleX size={14} className="mt-1 shrink-0 text-adm-critical-ink" aria-hidden="true" />}
            <span><b className="font-semibold text-adm-ink">{c.label}</b><span className="block text-adm-ink-2">{c.detail}</span></span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Results → the safety line of Iteration 3rd on: guard passed, referral intact, example readings labelled. */
export function SafetyLine({ d }: { d: SimData }) {
  const s = d.iteration?.safety
  if (!s) return null
  return (
    <p className="flex flex-wrap items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 py-6 text-12 text-adm-ink-2" data-sim-safety>
      <Shield size={13} aria-hidden="true" className="text-adm-good-ink" /> <b className="font-semibold text-adm-ink">Safe</b> {s.guarded} texts passed the diagnosis guard · referral {s.referralsKept ? 'intact' : 'broken'} · example readings labelled<InfoTip label="Safety">{s.note}</InfoTip>
      <FlaskConical size={12} aria-hidden="true" className="ml-auto" /> simulated, not real users
    </p>
  )
}

/** Results (U312) → Iteration 4th: the pool it chose from, and what the learner did with it (the diagnosis). */
export function PoolDiagnosis({ d }: { d: SimData }) {
  const it = d.iteration
  const p = it?.pool, g = it?.diagnosis
  if (!p || !g) return null
  const pc = (x: number) => `${Math.round(x * 100)}%`
  const sizes = p.rows.map((r) => r.size)
  const rows: { label: string; tip: string; a: string; b: string; worse: boolean }[] = [
    { label: 'Pool per choice', tip: 'Mean number of candidates the learner chose among.', a: g.control.poolMean.toFixed(1), b: g.fourth.poolMean.toFixed(1), worse: false },
    { label: 'Explored', tip: 'Choices where the pick was not the highest-weight candidate (a Thompson draw won over the current best).', a: pc(g.control.explored), b: pc(g.fourth.explored), worse: g.fourth.explored > g.control.explored },
    { label: 'First tries', tip: 'Choices that led with an AKP never led before in this run: learning, not using what was learnt.', a: pc(g.control.firstTries), b: pc(g.fourth.firstTries), worse: g.fourth.firstTries > g.control.firstTries },
    { label: 'Weights barely learnt', tip: it?.learner ? 'Practices with an estimate from a single update, of all the learner updated (learner L-v2 keeps no estimate for a practice it never tried).' : 'AKPs with a weight from one update or none at the end of the run, of all with a weight.', a: `${g.control.onePick} of ${g.control.weights}`, b: `${g.fourth.onePick} of ${g.fourth.weights}`, worse: g.fourth.onePick / Math.max(1, g.fourth.weights) > g.control.onePick / Math.max(1, g.control.weights) },
    { label: 'Pick vs random', tip: 'Mean hidden response (A-resp) of the pick, against a random pick from the same pool. The gap is what the learning found.', a: `${g.control.chosen.toFixed(2)} vs ${g.control.random.toFixed(2)}`, b: `${g.fourth.chosen.toFixed(2)} vs ${g.fourth.random.toFixed(2)}`, worse: g.fourth.chosen - g.fourth.random < g.control.chosen - g.control.random },
    ...(g.fourth.switchRate !== undefined && g.control.switchRate !== undefined ? [{ label: 'Lead changed', tip: 'Share of a person’s consecutive played chapters where the lead practice changed. Learner L-v2 keeps a lead for two chapters of a stage unless it was followed by a clear drop.', a: pc(g.control.switchRate), b: pc(g.fourth.switchRate), worse: g.fourth.switchRate > g.control.switchRate }] : []),
    ...(g.fourth.below !== undefined && g.control.below !== undefined ? [{ label: 'Tried, estimated below average', tip: 'Share of practices the learner tried whose shared estimate is below the person’s average. About half means no pull toward untried practices (the old learner had about three in four below its prior).', a: pc(g.control.below), b: pc(g.fourth.below), worse: false }] : []),
  ]
  return (
    <section aria-label="Pool and diagnosis" className="flex min-w-0 flex-col gap-16" data-sim-pool>
      <h3 className={SIM_H3}><Layers size={12} aria-hidden="true" /> The pool and what the learner did · seed iter1 · A-resp{it?.learner ? ` · learner ${it.learner.id}` : ''}<InfoTip label="Pool">{p.rule}. Candidates: Wellness practices of the catalogue ({p.wellnessScript} of {p.catalogue.toLocaleString('en')} AKPs) that serve the StateFlip area and the chapter’s stage, not dormant, not unfit, plus the plan’s own leads.{p.shortlist ? ` The fix: a shortlist of ${p.shortlist} per stage (each tried about ${p.triesEach} times in ${p.stageChapters} chapters a stage).` : ''}</InfoTip></h3>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className={`${CARD} min-w-0`}>
          <h4 className={SIM_H4}>Practices (AKPs) to choose from</h4>
          <p className="mt-6 text-[28px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-pool-distinct>{p.distinct}</p>
          <p className="mt-4 text-12 text-adm-ink-2">{Math.min(...sizes)}–{Math.max(...sizes)} per stage · Iteration 3rd: the plan’s own {g.control.poolMean.toFixed(1)} on average</p>
        </div>
        <div className={`${CARD} min-w-0 overflow-x-auto`}>
          <table className="w-full text-13">
            <thead><tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted"><th className="py-2 font-semibold">What the learner did</th><th className="font-semibold">3rd · plan’s leads</th><th className="font-semibold">This run</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-adm-line" data-sim-diag={r.label}>
                  <td className="py-4 pr-8"><span className="inline-flex items-center gap-4 text-adm-ink">{r.label}<InfoTip label={r.label}>{r.tip}</InfoTip></span></td>
                  <td className="tabular-nums text-adm-ink-2">{r.a}</td>
                  <td className={`tabular-nums font-semibold ${r.worse ? 'text-adm-critical-ink' : 'text-adm-ink'}`}>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
