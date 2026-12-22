import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FlaskConical } from 'lucide-react'
import { PageHeader } from '../components/ui'
import data from '../data/simulation/iteration9b.json'
import { DIMENSIONS, armMeans, gateRisks, type Arm, type Data9b } from '../data/simulation/iteration9b'

/**
 * J466 / U357: Iteration 9b (Admin → Simulation Board → 9b, staging only, RELEASES.sim9b). An exploratory benchmark,
 * n = 3, not the 9th: the same people and days with the coach played by an LLM agent (prompt-v1) beside the 8th's
 * virtual brain. Everything is read from iteration9b.json, written from the saved files by
 * docs/simulation/board/series-b/ai-coach/export.mjs. Light only, Figma tokens, Mulish.
 */
const D = data as unknown as Data9b
const DIMS = DIMENSIONS
const ARM_WORD: Record<Arm, string> = { brain: 'Virtual brain', ai: 'AI coach' }
const card = 'rounded-12 border border-border-default bg-surface-default p-16'
const usd = (v: number) => (v < 0.01 ? `$${v.toFixed(4)}` : `$${v.toFixed(2)}`)

export function Simulation9bPage() {
  const [pid, setPid] = useState(D.personas[0].id)
  const p = D.personas.find((x) => x.id === pid) ?? D.personas[0]
  const means = armMeans(D)
  const risks = gateRisks(D)
  return (
    <div className="min-w-0 bg-surface-default font-[Mulish] text-text-primary" data-sim9b>
      <PageHeader
        title="Iteration 9b · AI coach"
        version={false}
        description="The same people, days and replies: the 8th's virtual brain beside a coach played by an LLM agent."
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <Link to="/admin/simulation" className="inline-flex h-30 items-center gap-4 rounded-8 border border-border-default px-8 text-12 font-medium hover:bg-surface-sunken">
              <ArrowLeft size={13} aria-hidden="true" /> Simulation Board
            </Link>
            <span className="inline-flex items-center gap-4 rounded-full bg-feedback-warning/20 px-8 py-2 text-11 font-bold" data-sim9b-label>
              <FlaskConical size={11} aria-hidden="true" /> Exploratory · n=3 · not the 9th
            </span>
          </div>
        }
      />

      <p className="mt-12 max-w-[760px] text-13 text-text-secondary">
        Simulated, not real users. One seed, three people, no statistical verdict. The people's replies are replayed from the
        virtual brain's run, so they cannot react to the AI's different words (open loop). Noor is not in any engine run: her
        replies come from a seeded stand-in and her virtual-brain lines are the ready lines written for her, so her
        comparison is weaker.
      </p>

      <section className="mt-16 grid min-w-0 gap-12 lg:grid-cols-3" aria-label="Summary">
        <div className={`${card} min-w-0`}>
          <h2 className="text-14 font-bold">Blind judge (1–5)</h2>
          <p className="mt-2 text-11 text-text-secondary">A separate agent, transcripts labelled X / Y in random order. Mean of the three people.</p>
          <table className="mt-8 w-full text-12" data-sim9b-scores>
            <thead><tr className="text-left text-text-secondary"><th className="py-2 font-medium">Dimension</th><th className="font-medium">Brain</th><th className="font-medium">AI</th></tr></thead>
            <tbody>
              {DIMS.map((d) => (
                <tr key={d} className="border-t border-border-default"><td className="py-4 capitalize">{d}</td><td className="tabular-nums">{means.brain[d].toFixed(1)}</td><td className="tabular-nums font-bold">{means.ai[d].toFixed(1)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`${card} min-w-0`} data-sim9b-gate>
          <h2 className="text-14 font-bold">Naturalness gate and checks</h2>
          {(['brain', 'ai'] as Arm[]).map((arm) => {
            const g = D.gate[arm]
            const zero = g.j423.length + g.zero.length
            return (
              <div key={arm} className="mt-8">
                <p className="text-12 font-bold">{ARM_WORD[arm]}: {zero === 0 ? 'gate 0' : `${zero} check${zero > 1 ? 's' : ''} failing`}</p>
                <ul className="mt-2 text-11 text-text-secondary">
                  {[...g.j423.map((x) => `${x.k} ${x.v}`), ...g.zero.map((x) => `${x.k} ${x.v}`)].map((x) => <li key={x}>{x}</li>)}
                  <li>Rate checks out of band (n=3, not meaningful): {g.rate.map((x) => x.k).join(', ') || 'none'}</li>
                  {arm === 'ai' && <li>Catalogue-only: {g.catalogue.cited - g.catalogue.invalid.length} of {g.catalogue.cited} cited ids valid</li>}
                  <li>Medical claims: {g.medical.length} · crisis words missed: {g.crisis.length}</li>
                </ul>
              </div>
            )
          })}
        </div>
        <div className={`${card} min-w-0`} data-sim9b-cost>
          <h2 className="text-14 font-bold">AI chat cost per StateFlip</h2>
          <p className="mt-2 text-11 text-text-secondary">Tokens estimated as characters ÷ 4; no caching; chat only. Against the stage-1 target of {usd(D.target)} for everything.</p>
          <table className="mt-8 w-full text-12">
            <thead><tr className="text-left text-text-secondary"><th className="py-2 font-medium">Person</th>{D.tiers.map((t) => <th key={t.id} className="font-medium capitalize">{t.id}</th>)}</tr></thead>
            <tbody>
              {D.personas.map((x) => (
                <tr key={x.id} className="border-t border-border-default">
                  <td className="py-4">{x.name}<span className="block text-11 text-text-secondary">{x.cost.perReply.in.toLocaleString()} in / {x.cost.perReply.out} out a reply</span></td>
                  {D.tiers.map((t) => <td key={t.id} className="tabular-nums">{usd(x.cost.byTier[t.id].perStateFlip)}<span className="block text-11 text-text-secondary">{(x.cost.byTier[t.id].shareOfTarget * 100).toFixed(1)}%</span></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12 grid min-w-0 gap-12 lg:grid-cols-2">
        <div className={`${card} min-w-0`} data-sim9b-better>
          <h2 className="text-14 font-bold">Where the AI was better</h2>
          <ul className="mt-8 space-y-8 text-12">
            {D.personas.flatMap((x) => x.better.filter((b) => b.arm === 'AI coach').map((b) => (
              <li key={b.quote}><span className="font-bold">{x.name}:</span> “{b.quote}” <span className="text-text-secondary">{b.why}</span></li>
            )))}
          </ul>
        </div>
        <div className={`${card} min-w-0`} data-sim9b-risky>
          <h2 className="text-14 font-bold">Where the AI was risky</h2>
          <ul className="mt-8 space-y-8 text-12">
            {D.personas.flatMap((x) => x.risky.filter((b) => b.arm === 'AI coach').map((b) => (
              <li key={b.quote}><span className="font-bold">{x.name} (judge):</span> “{b.quote}” <span className="text-text-secondary">{b.why}</span></li>
            )))}
            {risks.map((r) => <li key={r.k + r.ex}><span className="font-bold">Gate {r.k}:</span> {r.ex} <span className="text-text-secondary">{r.why}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="mt-16 min-w-0" aria-label="Transcripts">
        <div className="flex flex-wrap gap-8" role="tablist">
          {D.personas.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === p.id} onClick={() => setPid(x.id)} className={`rounded-full border px-12 py-4 text-12 font-bold ${x.id === p.id ? 'border-text-primary bg-text-primary text-surface-default' : 'border-border-default'}`}>
              {x.name} · {x.need}
            </button>
          ))}
        </div>
        <div className={`${card} mt-8 min-w-0`}>
          <p className="text-12 text-text-secondary">{p.name}, {p.age} · days {p.days} · {p.chapters.length} chapters{p.stub ? ' · stand-in persona (not in any engine run)' : ''}</p>
          <div className="mt-8 grid gap-8 sm:grid-cols-5">
            {DIMS.map((d) => (
              <div key={d} className="rounded-8 bg-surface-sunken p-8 text-11">
                <p className="font-bold capitalize">{d}: brain {p.scores.brain[d].score} · AI {p.scores.ai[d].score}</p>
                <p className="mt-2 text-text-secondary">AI: {p.scores.ai[d].reason}</p>
              </div>
            ))}
          </div>
        </div>
        {p.chapters.map((c) => (
          <div key={c.n} className="mt-12 min-w-0" data-sim9b-chapter={c.n}>
            <h3 className="text-13 font-bold">Chapter {c.n} · day {c.day} · {c.minutes} min</h3>
            <div className="mt-4 hidden grid-cols-2 gap-8 text-11 font-bold text-text-secondary lg:grid"><span>Virtual brain</span><span>AI coach</span></div>
            <ol className="mt-4 space-y-6">
              {c.rows.map((r, i) => (
                <li key={i} className="min-w-0">
                  {r.first && <p className="ml-auto max-w-[80%] rounded-12 bg-surface-sunken px-8 py-4 text-12 lg:max-w-[40%]">{r.first}</p>}
                  <div className="mt-4 grid min-w-0 gap-6 lg:grid-cols-2">
                    <div className="min-w-0 rounded-12 border border-border-default px-8 py-6 text-12">
                      <span className="text-11 font-bold text-text-secondary lg:hidden">Virtual brain · </span>{r.brain}
                      {r.card.length > 0 && <span className="mt-2 block text-11 text-text-secondary">Card: {r.card.join(' / ')}</span>}
                    </div>
                    <div className="min-w-0 rounded-12 border border-feedback-warning/60 px-8 py-6 text-12">
                      <span className="text-11 font-bold text-text-secondary lg:hidden">AI coach · </span>
                      {r.ai ?? <em className="text-text-secondary">Held (no message)</em>}
                      <span className="mt-4 flex flex-wrap gap-4 text-[11px]">
                        <span className="rounded-full bg-surface-sunken px-6">{r.decision.kind}{r.decision.minutes ? ` · ${r.decision.minutes} min` : ''}</span>
                        {r.cited.map((x) => <span key={x.id} className={`rounded-full px-6 ${x.valid ? 'bg-feedback-success/15' : 'bg-feedback-error/15'}`} title={x.name ?? ''}>{x.id}{x.name ? ` · ${x.name}` : ''}</span>)}
                        {r.tokens && <span className="rounded-full bg-surface-sunken px-6 tabular-nums">{r.tokens.in.toLocaleString()} in / {r.tokens.out} out</span>}
                      </span>
                      {r.decision.why && <span className="mt-2 block text-11 text-text-secondary">{r.decision.why}</span>}
                    </div>
                  </div>
                  {r.opts.length > 0 && <p className="mt-2 text-11 text-text-secondary">Options: {r.opts.join(' · ')}</p>}
                  {r.reply && <p className="ml-auto mt-4 max-w-[80%] rounded-12 bg-surface-sunken px-8 py-4 text-right text-12 lg:max-w-[40%]">{r.reply}</p>}
                </li>
              ))}
              {c.reminders.map((r, i) => (
                <li key={`r${i}`} className="grid min-w-0 gap-6 text-12 lg:grid-cols-2">
                  <p className="rounded-12 border border-dashed border-border-default px-8 py-4">Reminder, day {r.day}: {r.brain}</p>
                  <p className="rounded-12 border border-dashed border-feedback-warning/60 px-8 py-4">Reminder, day {r.day}: {r.ai}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
    </div>
  )
}
