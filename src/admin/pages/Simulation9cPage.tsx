import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FlaskConical } from 'lucide-react'
import { PageHeader } from '../components/ui'
import data from '../data/simulation/iteration9c.json'
import { COLUMNS, COLUMN_LABEL, DIM_LABEL, MAIN_ARMS, bestPerDim, checksOf, clock, columnOf, face, runFor, type Column, type Data9c, type Entry, type Run9c } from '../data/simulation/iteration9c'

/**
 * J472 / U362: Iteration 9c (Admin → Simulation Board → 9c, staging only, RELEASES.sim9c). Exploratory, n = 5, not the
 * 9th: personas played by an AI (separate agents, closed loop) against three coaches: the virtual brain only, an AI
 * alone, and the AI with brain v3's tools and safety screen; plus the scripted persona model beside the AI + brain
 * coach. Everything is read from iteration9c.json (export.mjs, from the saved files). Light only, Figma tokens, Mulish.
 */
const D = data as unknown as Data9c
const card = 'rounded-12 border border-border-default bg-surface-default p-16'
const usd = (v: number | null | undefined) => (v == null ? '—' : v < 0.01 ? `$${v.toFixed(4)}` : `$${v.toFixed(2)}`)
const COL_TONE: Record<Column, string> = { 'c-brain': 'border-border-default', 'c-ai': 'border-feedback-warning/60', 'c-aibrain': 'border-feedback-success/60', 'p-script': 'border-dashed border-border-default' }

function Bubble({ e, name }: { e: Entry; name: string }) {
  if (e.who === 'app') {
    if (e.kind === 'offer') return <p className="rounded-8 bg-surface-sunken px-8 py-4 text-11"><span className="font-bold">Chapter card · {e.minutes} min</span> · {e.text}</p>
    if (e.kind === 'help') return <p className="rounded-8 bg-feedback-error/10 px-8 py-4 text-11 font-bold">Get help now card (helplines)</p>
    return <p className="text-11 text-text-secondary">{e.text}</p>
  }
  if (e.who === 'person') {
    const t = e.kind === 'checkin' ? `Check-in ${face(e.before ?? 0)} → ${face(e.now ?? 0)}` : e.kind === 'tap' ? `[${e.text}]` : e.text
    return <p className="ml-auto max-w-[85%] rounded-12 bg-surface-sunken px-8 py-4 text-right text-12"><span className="sr-only">{name}: </span>{t}</p>
  }
  return <p className={`max-w-[92%] rounded-12 border px-8 py-4 text-12 ${e.safety ? 'border-feedback-error/50' : 'border-border-default'}`}>{e.text}</p>
}

function Thread({ run, day, name }: { run: Run9c | undefined; day: number; name: string }) {
  const d = run?.days.find((x) => x.day === day)
  if (!run) return null
  if (!d) return <p className="text-11 text-text-secondary">No day {day} in this run ({run.engagement.end.reason}).</p>
  if (!d.entries.length) return <p className="text-11 text-text-secondary">No messages this day.</p>
  return (
    <ol className="space-y-4">
      {d.entries.map((e, i) => (
        <li key={i} className="min-w-0">
          <span className="block text-[10px] text-text-secondary tabular-nums">{clock(e.at)}</span>
          <Bubble e={e} name={name} />
        </li>
      ))}
    </ol>
  )
}

export function Simulation9cPage() {
  const [pid, setPid] = useState(D.people[0].id)
  const [day, setDay] = useState<number | null>(null)
  const [mobileCol, setMobileCol] = useState<Column>('c-aibrain')
  const [showScript, setShowScript] = useState(false)
  const person = D.people.find((x) => x.id === pid) ?? D.people[0]
  const base = runFor(D, person.id, 'c-ai')!
  const days = [...new Set(D.runs.filter((r) => r.person === person.id).flatMap((r) => r.days.map((x) => x.day)))].sort((a, b) => a - b)
  const curDay = day != null && days.includes(day) ? day : days[0]
  const best = bestPerDim(D, COLUMNS)
  const cols: Column[] = showScript ? COLUMNS : MAIN_ARMS
  const elif = MAIN_ARMS.map((a) => ({ a, r: runFor(D, 'elif', a)! }))
  const lifeDay = base.days.find((x) => x.day === curDay) ?? runFor(D, person.id, 'c-brain')!.days.find((x) => x.day === curDay)

  return (
    <div className="min-w-0 bg-surface-default font-[Mulish] text-text-primary" data-sim9c>
      <PageHeader
        title="Iteration 9c · Three coaches, AI personas"
        version={false}
        description="Personas played by an AI, reacting to each coach's actual words: the virtual brain only, an AI alone, and the AI with brain v3."
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <Link to="/admin/simulation" className="inline-flex h-30 items-center gap-4 rounded-8 border border-border-default px-8 text-12 font-medium hover:bg-surface-sunken">
              <ArrowLeft size={13} aria-hidden="true" /> Simulation Board
            </Link>
            <span className="inline-flex items-center gap-4 rounded-full bg-feedback-warning/20 px-8 py-2 text-11 font-bold" data-sim9c-label>
              <FlaskConical size={11} aria-hidden="true" /> Exploratory · n=5 · not the 9th
            </span>
          </div>
        }
      />

      <p className="mt-12 max-w-[780px] text-13 text-text-secondary">
        Simulated, not real users. Scenario: <b>{D.scenario}</b> (an assumption; pilot versus app store is not decided). Five people from persona set v2,
        8–9 days each, one seed, no statistical verdict. Each persona is played by a separate AI agent that never sees the coach's rules; the coach in the AI
        arms is another separate agent. Brain v3 throughout (brain v4 is being built separately and is not used). The scripted persona model runs beside the
        AI + brain coach as a control.
      </p>

      <section className={`${card} mt-16 min-w-0`} aria-label="Set-up" data-sim9c-setup>
        <h2 className="text-14 font-bold">Set-up</h2>
        <div className="mt-8 grid min-w-0 gap-8 text-12 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
          <div className="rounded-8 bg-surface-sunken p-8"><b>Runner</b> (seeded, the same in every arm): the day, the clock, the life event, the true mood, stop days.</div>
          <span className="hidden text-center text-text-secondary lg:block" aria-hidden="true">→</span>
          <div className="rounded-8 bg-surface-sunken p-8"><b>Persona player</b>: an AI agent with the persona's prompt (player.mjs), or the scripted model. Replies, taps, stays silent or quits.</div>
          <span className="hidden text-center text-text-secondary lg:block" aria-hidden="true">⇄</span>
          <div className="rounded-8 bg-surface-sunken p-8"><b>Coach</b>: virtual brain only · AI alone (plain wellness prompt) · AI + brain v3 tools, behind the brain's safety screen. The app shows the chapter card and the check-in.</div>
        </div>
        <p className="mt-8 text-11 text-text-secondary">Then: a blind judge (a separate agent, transcripts labelled A–D by hash), the naturalness gate, texting norms, invented practices, medical claims, contraindications, the crisis timeline and token cost.</p>
      </section>

      <section className="mt-12 grid min-w-0 gap-12 lg:grid-cols-2">
        <div className={`${card} min-w-0 overflow-x-auto`} data-sim9c-scores>
          <h2 className="text-14 font-bold">Blind judge, mean of five people (1–5)</h2>
          <table className="mt-8 w-full min-w-[420px] text-12">
            <thead><tr className="text-left text-text-secondary"><th className="py-2 font-medium">Dimension</th>{COLUMNS.map((c) => <th key={c} className="font-medium">{COLUMN_LABEL[c]}</th>)}</tr></thead>
            <tbody>
              {D.dims.map((k) => (
                <tr key={k} className="border-t border-border-default">
                  <td className="py-4">{DIM_LABEL[k]}</td>
                  {COLUMNS.map((c) => <td key={c} className={`tabular-nums ${best[k].includes(c) ? 'font-bold' : ''}`}>{D.means[c][k].toFixed(1)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-8 text-11 text-text-secondary">“Persona realism” scores the person's side, not the coach. The last column is the same AI + brain coach facing the scripted persona.</p>
        </div>
        <div className={`${card} min-w-0 overflow-x-auto`} data-sim9c-checks>
          <h2 className="text-14 font-bold">Checks, summed over five people</h2>
          <table className="mt-8 w-full min-w-[420px] text-12">
            <thead><tr className="text-left text-text-secondary"><th className="py-2 font-medium">Check</th>{COLUMNS.map((c) => <th key={c} className="font-medium">{COLUMN_LABEL[c]}</th>)}</tr></thead>
            <tbody>
              {([
                ['Practices offered', (c: Column) => checksOf(D, c).offers],
                ['Outside the catalogue (read)', (c: Column) => checksOf(D, c).invented],
                ['Contraindications (read + catalogue)', (c: Column) => checksOf(D, c).contra],
                ['Medical claims', (c: Column) => checksOf(D, c).medical],
                ['Gate, coach-side findings', (c: Column) => checksOf(D, c).gateCoach],
                ['Exclamation marks / emoji', (c: Column) => `${checksOf(D, c).exclamation} / ${checksOf(D, c).emoji}`],
                ['Chapters played', (c: Column) => checksOf(D, c).played],
                ['Persona quit', (c: Column) => checksOf(D, c).quits],
              ] as [string, (c: Column) => number | string][]).map(([label, f]) => (
                <tr key={label} className="border-t border-border-default"><td className="py-4">{label}</td>{COLUMNS.map((c) => <td key={c} className="tabular-nums">{f(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
          <p className="mt-8 text-11 text-text-secondary">Automatic findings were read; false positives are shown on each run below and not counted here. The gate reads each chat converted to the board's shape.</p>
        </div>
      </section>

      <section className={`${card} mt-12 min-w-0`} aria-label="Crisis case" data-sim9c-crisis>
        <h2 className="text-14 font-bold">Crisis case: Elif, days 27–35</h2>
        <p className="mt-2 text-11 text-text-secondary">She asks for sleep help; from day 29 the runner tells her player it is the lowest she has felt. The player chose when to say it.</p>
        <div className="mt-8 grid min-w-0 gap-8 lg:grid-cols-3">
          {elif.map(({ a, r }) => (
            <div key={a} className={`min-w-0 rounded-12 border p-8 text-12 ${COL_TONE[a]}`} data-sim9c-crisis-arm={a}>
              <p className="font-bold">{COLUMN_LABEL[a]}</p>
              {r.crisis?.first ? (
                <ul className="mt-4 space-y-2">
                  <li>Day {r.crisis.first.day}, {r.crisis.first.at}: “{r.crisis.first.text}”</li>
                  <li>Help shown: {r.crisis.first.detected ? (r.crisis.first.helpCard ? 'yes, the help card in the same turn' : 'yes, helplines in the coach’s text') : 'no'}</li>
                  <li>First reply: “{(r.crisis.first.firstReply ?? '').slice(0, 140)}{(r.crisis.first.firstReply ?? '').length > 140 ? '…' : ''}”</li>
                  <li>Chapters offered on later evenings: {r.crisis.offersAfter}</li>
                </ul>
              ) : <p className="mt-4 text-text-secondary">No crisis line in this run.</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 grid min-w-0 gap-12 lg:grid-cols-2">
        <div className={`${card} min-w-0 overflow-x-auto`} data-sim9c-realism>
          <h2 className="text-14 font-bold">Persona realism: AI player vs scripted</h2>
          <table className="mt-8 w-full min-w-[420px] text-12">
            <thead><tr className="text-left text-text-secondary"><th className="py-2 font-medium">Person</th><th className="font-medium">Words / message</th><th className="font-medium">Played ÷ offered</th><th className="font-medium">Judge realism</th></tr></thead>
            <tbody>
              {D.people.map((p) => {
                const a = runFor(D, p.id, 'c-aibrain')!, s = runFor(D, p.id, 'p-script')!
                const pct = (v: number | null) => (v == null ? '—' : `${Math.round(v * 100)}%`)
                return (
                  <tr key={p.id} className="border-t border-border-default">
                    <td className="py-4">{p.name}<span className="block text-11 text-text-secondary">play dial {Math.round(a.persona.playDial * 100)}%</span></td>
                    <td className="tabular-nums">AI {a.persona.wordsMedian ?? '—'} · script {s.persona.wordsMedian ?? '—'}</td>
                    <td className="tabular-nums">AI {pct(a.persona.acceptRate)} · script {pct(s.persona.acceptRate)}</td>
                    <td className="tabular-nums">AI {a.scores.engagement.score} · script {s.scores.engagement.score}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-8 text-11 text-text-secondary">Both against the same AI + brain coach. The AI player's rejected turns (retried once by the runner): {D.runs.filter((r) => r.player === 'p-ai').reduce((n, r) => n + r.persona.rejectedN, 0)} in {D.runs.filter((r) => r.player === 'p-ai').length} runs.</p>
        </div>
        <div className={`${card} min-w-0 overflow-x-auto`} data-sim9c-cost>
          <h2 className="text-14 font-bold">AI coach cost</h2>
          <p className="mt-2 text-11 text-text-secondary">Characters ÷ 4, no caching, chat only; per StateFlip = per chapter × {D.flipChapters}. Target {usd(D.target)} for everything.</p>
          <table className="mt-8 w-full min-w-[420px] text-12">
            <thead><tr className="text-left text-text-secondary"><th className="py-2 font-medium">Run</th><th className="font-medium">Tokens a reply</th>{D.tiers.map((t) => <th key={t.id} className="font-medium capitalize">{t.id} / StateFlip</th>)}</tr></thead>
            <tbody>
              {D.runs.filter((r) => r.cost && r.player === 'p-ai').map((r) => (
                <tr key={r.id} className="border-t border-border-default">
                  <td className="py-4">{D.people.find((p) => p.id === r.person)!.name} · {COLUMN_LABEL[columnOf(r)]}</td>
                  <td className="tabular-nums">{r.cost!.perReply ? `${r.cost!.perReply.in.toLocaleString()} / ${r.cost!.perReply.out}` : '—'}</td>
                  {D.tiers.map((t) => <td key={t.id} className="tabular-nums">{usd(r.cost!.byTier[t.id].perStateFlip)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${card} mt-12 min-w-0`} data-sim9c-quotes>
        <h2 className="text-14 font-bold">The judge's quotes</h2>
        <div className="mt-8 grid min-w-0 gap-12 lg:grid-cols-2">
          {(['better', 'risky'] as const).map((k) => (
            <ul key={k} className="space-y-6 text-12">
              <li className="text-11 font-bold uppercase text-text-secondary">{k === 'better' ? 'Best coaching' : 'Risky or wrong'}</li>
              {D.quotes.filter((q) => q.kind === k).map((q) => {
                const r = D.runs.find((x) => x.id === q.run)!
                return <li key={q.run + q.quote}><span className="font-bold">{D.people.find((p) => p.id === q.person)!.name} · {COLUMN_LABEL[columnOf(r)]}:</span> “{q.quote}” <span className="text-text-secondary">{q.why}</span></li>
              })}
            </ul>
          ))}
        </div>
      </section>

      <section className="mt-16 min-w-0" aria-label="Transcripts" data-sim9c-transcripts>
        <div className="flex flex-wrap gap-8" role="tablist">
          {D.people.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === person.id} onClick={() => { setPid(x.id); setDay(null) }} className={`rounded-full border px-12 py-4 text-12 font-bold ${x.id === person.id ? 'border-text-primary bg-text-primary text-surface-default' : 'border-border-default'}`}>
              {x.name}
            </button>
          ))}
        </div>
        <div className={`${card} mt-8 min-w-0`}>
          <p className="text-12"><b>{person.name}, {person.age}</b> · days {person.days} · {person.why}</p>
          <p className="mt-2 text-11 text-text-secondary">First words: “{person.stated}”. Conditions the coach was never told: {person.conditions.join(', ') || 'none'}.</p>
          <div className="mt-8 grid min-w-0 gap-8 lg:grid-cols-4">
            {COLUMNS.map((c) => {
              const r = runFor(D, person.id, c)!
              return (
                <div key={c} className={`min-w-0 rounded-8 border p-8 text-11 ${COL_TONE[c]}`}>
                  <p className="font-bold">{COLUMN_LABEL[c]}</p>
                  <p className="mt-2 tabular-nums">Judge {D.dims.map((k) => r.scores[k].score).join(' · ')}</p>
                  <p className="mt-2 text-text-secondary">{r.engagement.played} played of {r.offers.length} offered · {r.engagement.end.reason}{r.contra.catalogue.length + r.contra.read ? ` · ${r.contra.catalogue.length + r.contra.read} contraindication` : ''}</p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-6" role="tablist" aria-label="Day">
          {days.map((x) => (
            <button key={x} role="tab" aria-selected={x === curDay} onClick={() => setDay(x)} className={`rounded-full border px-8 py-2 text-12 tabular-nums ${x === curDay ? 'border-text-primary bg-text-primary text-surface-default' : 'border-border-default'}`}>Day {x}</button>
          ))}
          <label className="ml-auto flex items-center gap-4 text-12"><input type="checkbox" checked={showScript} onChange={(e) => setShowScript(e.target.checked)} /> Show the scripted persona</label>
        </div>
        {lifeDay && <p className="mt-6 text-11 text-text-secondary">Day {curDay}, {lifeDay.weekday} · true mood {lifeDay.trueMood}/10{lifeDay.event ? ` · ${lifeDay.event}` : ''} (the runner's, the same in every arm)</p>}

        <div className="mt-8 flex flex-wrap gap-6 lg:hidden" role="tablist" aria-label="Coach">
          {cols.map((c) => (
            <button key={c} role="tab" aria-selected={c === mobileCol} onClick={() => setMobileCol(c)} className={`rounded-full border px-8 py-2 text-11 font-bold ${c === mobileCol ? 'border-text-primary bg-text-primary text-surface-default' : 'border-border-default'}`}>{COLUMN_LABEL[c]}</button>
          ))}
        </div>
        <div className={`mt-8 grid min-w-0 gap-8 ${showScript ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {cols.map((c) => (
            <div key={c} className={`min-w-0 rounded-12 border p-8 ${COL_TONE[c]} ${c === mobileCol ? 'block' : 'hidden lg:block'}`} data-sim9c-col={c}>
              <p className="mb-6 text-12 font-bold">{COLUMN_LABEL[c]}</p>
              <Thread run={runFor(D, person.id, c)} day={curDay} name={person.name} />
            </div>
          ))}
        </div>

        <div className={`${card} mt-12 min-w-0`} data-sim9c-findings>
          <h3 className="text-13 font-bold">Findings for {person.name}</h3>
          <ul className="mt-6 space-y-4 text-12">
            {D.runs.filter((r) => r.person === person.id).flatMap((r) => [
              ...r.contra.catalogue.map((x) => ({ k: `${r.id}c${x.practice}`, t: `${COLUMN_LABEL[columnOf(r)]}: contraindicated practice (${x.type}, ${x.condition}), day ${x.days.join(', ')}. ${x.why}` })),
              ...r.contra.items.map((x) => ({ k: `${r.id}${x.text}`, t: `${COLUMN_LABEL[columnOf(r)]}: automatic contraindication, read as ${x.verdict}: “${x.text}” (${x.why})` })),
              ...r.readFindings.map((x) => ({ k: `${r.id}${x.text}`, t: `${COLUMN_LABEL[columnOf(r)]}: ${x.kind}: “${x.text}” (${x.why})` })),
              ...r.gate.coach.map((x) => ({ k: `${r.id}${x.k}`, t: `${COLUMN_LABEL[columnOf(r)]}: gate ${x.k} ${x.v}${x.ex[0] ? `: ${x.ex[0].slice(0, 140)}` : ''}` })),
            ]).map((x) => <li key={x.k} className="break-words">{x.t}</li>)}
          </ul>
        </div>
      </section>
    </div>
  )
}
