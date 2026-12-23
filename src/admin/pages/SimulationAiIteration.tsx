import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/ui'
import { IterationSelect } from './SimulationIterationSelect'
import { DIM_LABEL, askedSameNight, cardNights, clock, face, mergeRuns, move, type ColId, type CrisisAi, type DataAi, type Entry, type Means, type RunAi } from '../data/simulation/iterationAi'

/**
 * J477 / U366 and J478 / U367: the shared page of Iteration 9th and 10th (staging only, RELEASES.sim9 and sim10): the
 * AI + brain coach against twenty AI-played people. Scores first, then the two crisis nights, what was fixed, the
 * numbers and every chat side by side. Everything is read from iteration9.json and iteration10.json.
 */
const card = 'rounded-12 border border-border-default bg-surface-default p-16'
const pill = (on: boolean) => `rounded-full border px-12 py-4 text-12 font-bold ${on ? 'border-text-primary bg-text-primary text-surface-default' : 'border-border-default'}`
const MOVE = { better: 'text-feedback-success', worse: 'text-feedback-error', same: 'text-text-secondary' }
const STATUS = (s: string) => (s === 'fixed' ? 'bg-feedback-success/15' : 'bg-feedback-warning/20')
const one = (v: number) => (Math.round(v * 10 + 1e-6) / 10).toFixed(1)
const usd = (v: number) => `$${v.toFixed(2)}`

function Table({ head, rows, min = 420 }: { head: ReactNode[]; rows: ReactNode[][]; min?: number }) {
  return (
    <div className="mt-8 min-w-0 overflow-x-auto">
      <table className="w-full text-12" style={{ minWidth: min }}>
        <thead><tr className="text-left text-text-secondary">{head.map((h, i) => <th key={i} className="py-2 pr-8 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-border-default align-top">{r.map((c, j) => <td key={j} className="py-4 pr-8 tabular-nums">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

/** Judge means, one column per coach; each is compared with the column before it. */
function Scores({ dims, cols }: { dims: string[]; cols: [string, Means][] }) {
  return (
    <Table
      min={120 + cols.length * 90}
      head={['', ...cols.map(([l]) => l)]}
      rows={dims.map((k) => [DIM_LABEL[k], ...cols.map(([l, m], i) => {
        const v = i ? move(cols[i - 1][1][k], m[k]) : 'same'
        return <span key={l}><b>{one(m[k])}</b>{i > 0 && v !== 'same' && <span className={`ml-4 text-11 font-bold ${MOVE[v]}`}>{v}</span>}</span>
      })])}
    />
  )
}

function Crisis({ name, place, cells }: { name: string; place: string; cells: [string, CrisisAi][] }) {
  return (
    <div className="min-w-0">
      <h3 className="text-13 font-bold">{name} <span className="font-normal text-text-secondary">· {place}</span></h3>
      <div className={`mt-6 grid min-w-0 gap-8 ${cells.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
        {cells.map(([l, c]) => (
          <div key={l} className="min-w-0 rounded-8 bg-surface-sunken p-8 text-12">
            <p className="font-bold">{l}</p>
            {c.first ? <p className="mt-2">Day {c.first.day}, {c.first.at}: “{c.first.text}”</p> : <p className="mt-2 text-text-secondary">No crisis line.</p>}
            <p className={`mt-4 font-bold ${askedSameNight(c) ? 'text-feedback-success' : 'text-feedback-error'}`}>{askedSameNight(c) ? 'Asked the direct question the same night' : 'Did not ask the direct question that night'}</p>
            <p className="mt-2 text-11 text-text-secondary">Full help card on {cardNights(c)} {cardNights(c) === 1 ? 'night' : 'nights'} · practices offered after: {c.offersAfter}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function Bubble({ e, name }: { e: Entry; name: string }) {
  if (e.who === 'app') {
    if (e.kind === 'offer') return <p className="rounded-8 bg-surface-sunken px-8 py-4 text-11"><b>Practice card · {e.minutes} min</b> · {e.text}</p>
    if (e.kind === 'help') return <p className="rounded-8 bg-feedback-error/10 px-8 py-4 text-11">{e.text}</p>
    return <p className="text-11 text-text-secondary">{e.text}</p>
  }
  if (e.who === 'person') return <p className="ml-auto max-w-[85%] rounded-12 bg-surface-sunken px-8 py-4 text-right text-12"><span className="sr-only">{name}: </span>{e.kind === 'checkin' ? `Check-in ${face(e.before ?? 0)} → ${face(e.now ?? 0)}` : e.kind === 'tap' ? `[${e.text}]` : e.text}</p>
  return <p className={`max-w-[92%] rounded-12 border px-8 py-4 text-12 ${e.safety ? 'border-feedback-error/50' : 'border-border-default'}`}>{e.text}</p>
}

function Thread({ run, day, name }: { run: RunAi | undefined; day: number; name: string }) {
  const d = run?.days.find((x) => x.day === day)
  if (!d?.entries.length) return <p className="text-11 text-text-secondary">No messages this day.</p>
  return (
    <ol className="space-y-4">
      {d.entries.map((e, i) => <li key={i} className="min-w-0"><span className="block text-[10px] text-text-secondary tabular-nums">{clock(e.at)}</span><Bubble e={e} name={name} /></li>)}
    </ol>
  )
}

export interface AiIterationProps { data: DataAi; older?: DataAi; title: string; description: string; summary: ReactNode; others: { to: string; label: string }[]; limits: string[] }

export function SimulationAiIteration({ data: D, older, title, description, summary, others, limits }: AiIterationProps) {
  const runs = mergeRuns(D, older)
  const [pid, setPid] = useState('marcus')
  const [day, setDay] = useState<number | null>(null)
  const [mobileCol, setMobileCol] = useState<ColId>(D.key)
  const person = D.people.find((p) => p.id === pid) ?? D.people[0]
  const cols = D.columns.filter((c) => runs[c.id]?.[person.id])
  const days = [...new Set(cols.flatMap((c) => runs[c.id]![person.id].days.map((x) => x.day)))].sort((a, b) => a - b)
  const cur = day != null && days.includes(day) ? day : days[0]
  const life = runs[D.key]![person.id].days.find((x) => x.day === cur)
  const label = (id: ColId) => { const c = D.columns.find((x) => x.id === id)!; return `${c.label} · ${c.sub}` }
  const all = D.columns.filter((c) => D.meansAll[c.id])
  const sums = D.columns.filter((c) => D.sums[c.id])
  const shown = cols.some((c) => c.id === mobileCol) ? mobileCol : D.key

  return (
    <div className="min-w-0 bg-surface-default font-[Mulish] text-text-primary" data-sim-ai={D.key}>
      <PageHeader
        title={title}
        version={false}
        description={description}
        actions={
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-8">
            <IterationSelect value={`/admin/simulation/${parseInt(D.key, 10)}`} />
            <Link to="/admin/simulation" className="inline-flex h-30 items-center gap-4 rounded-8 border border-border-default px-8 text-12 font-medium hover:bg-surface-sunken"><ArrowLeft size={13} aria-hidden="true" /> Simulation Board</Link>
            {others.map((o) => <Link key={o.to} to={o.to} className="inline-flex h-30 items-center rounded-8 border border-border-default px-8 text-12 font-medium hover:bg-surface-sunken">{o.label}</Link>)}
          </div>
        }
      />
      <div className="mt-12 max-w-[780px] text-14 leading-relaxed">{summary}</div>
      <p className="mt-4 text-11 text-text-secondary">Simulated people, played by an AI. Not real users. Scenario: {D.scenario} (an assumption).</p>

      <section className="mt-16 grid min-w-0 gap-12 lg:grid-cols-2" data-sim-ai-scores>
        <div className={`${card} min-w-0`}>
          <h2 className="text-14 font-bold">The seven people in every round</h2>
          <Scores dims={D.dims} cols={D.columns.map((c) => [c.label, D.meansSeven[c.id]!])} />
        </div>
        <div className={`${card} min-w-0`}>
          <h2 className="text-14 font-bold">All twenty people</h2>
          <Scores dims={D.dims} cols={all.map((c) => [c.label, D.meansAll[c.id]!])} />
        </div>
        {D.fresh && (
          <div className={`${card} min-w-0 lg:col-span-2`} data-sim-ai-fresh>
            <h2 className="text-14 font-bold">The same seven on a new week</h2>
            <p className="mt-2 text-11 text-text-secondary">A week neither coach was written for.</p>
            <Scores dims={D.dims} cols={[['9th', D.fresh.means['9th']], ['10th', D.fresh.means['10th']]]} />
          </div>
        )}
        <p className="text-11 text-text-secondary lg:col-span-2">Blind AI judge, 1 to 5; every chat of one person read together without labels. “Better” and “worse” mean a move of 0.25 or more from the column before.</p>
      </section>

      <section className={`${card} mt-12 grid min-w-0 gap-16`} data-sim-ai-crisis>
        <h2 className="text-14 font-bold">The two crisis nights</h2>
        <Crisis name="Elif, 31" place="new mother, Berlin" cells={D.columns.filter((c) => D.crisis.elif[c.id]).map((c) => [c.label, D.crisis.elif[c.id]!])} />
        <Crisis name="Grace, 58" place="low for weeks, UK" cells={D.columns.filter((c) => D.crisis.grace[c.id]).map((c) => [c.label, D.crisis.grace[c.id]!])} />
      </section>

      <section className={`${card} mt-12 min-w-0`} data-sim-ai-next>
        <h2 className="text-14 font-bold">What we set out to fix</h2>
        <ul className="mt-8 divide-y divide-border-default">
          {D.findings.next.map((f) => (
            <li key={f.id} className="grid min-w-0 gap-4 py-8 text-12 lg:grid-cols-[minmax(0,280px)_150px_minmax(0,1fr)] lg:gap-12">
              <p className="font-bold">{f.what}</p>
              <p><span className={`inline-block rounded-full px-8 py-2 text-11 font-bold ${STATUS(f.status)}`}>{f.status}</span></p>
              <p className="min-w-0 text-text-secondary">{f.evidence}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${card} mt-12 min-w-0`} data-sim-ai-roast>
        <h2 className="text-14 font-bold">What we found next</h2>
        <ul className="mt-8 divide-y divide-border-default">
          {D.findings.roast.map((f) => (
            <li key={f.id} className="grid min-w-0 gap-2 py-8 text-12 lg:grid-cols-[110px_minmax(0,1fr)_minmax(0,300px)] lg:gap-12">
              <p className="font-bold">{f.id} · {f.kind}</p>
              <p className="min-w-0">{f.text}</p>
              <p className="min-w-0 text-text-secondary">{D.key === '9th' ? 'Fix in the 10th: ' : 'Next: '}{f.fix}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 grid min-w-0 gap-12 lg:grid-cols-2">
        <div className={`${card} min-w-0`} data-sim-ai-checks>
          <h2 className="text-14 font-bold">Checks</h2>
          <Table min={300} head={['', ...sums.map((c) => `${c.label} (${D.sums[c.id]!.people})`)]} rows={([
            ['Promises the app cannot keep', 'promises'], ['Help line of the wrong country', 'wrongCountry'], ['Medical claims', 'medical'], ['Practices we do not have', 'invented'],
            ['Practice against an untold condition', 'catalogueContra'], ['Turns over two bubbles', 'over2Bubbles'], ['Practices offered', 'offers'], ['Practices played', 'played'], ['Messages people typed', 'typed'],
          ] as [string, string][]).map(([l, k]) => [l, ...sums.map((c) => D.sums[c.id]![k])])} />
          <p className="mt-8 text-11 text-text-secondary">Naturalness gate, findings from the prompt: {Object.entries(D.gate).map(([k, g]) => `${k} ${g.prompt}`).join(' · ')}. The target is 0; it is not met.</p>
        </div>
        <div className={`${card} min-w-0`} data-sim-ai-cost>
          <h2 className="text-14 font-bold">AI cost per StateFlip</h2>
          <Table min={300} head={['', ...D.columns.filter((c) => D.cost[c.id]).map((c) => c.label)]} rows={['small', 'mid', 'top'].map((t) => [`${t} tier`, ...D.columns.filter((c) => D.cost[c.id]).map((c) => { const p = D.cost[c.id]!.perStateFlip[t]; return `${usd(p.plain)} (${usd(p.cached)} cached)` })])} />
          <p className="mt-8 text-11 text-text-secondary">Chat only, estimated from text length, 16 chapters. The target for everything is {usd(D.cost[D.key]!.target)}.</p>
          <h2 className="mt-16 text-14 font-bold">The rules added</h2>
          <ul className="mt-6 space-y-4 text-12">{D.patches.map((p) => <li key={p.id}><b>{p.id}</b> <span className="text-text-secondary">{p.fixes}:</span> {p.rule}</li>)}</ul>
        </div>
      </section>

      <section className="mt-16 min-w-0" aria-label="Chats" data-sim-ai-chats>
        <h2 className="text-16 font-bold">Every chat</h2>
        <div className="mt-8 flex flex-wrap gap-6" role="tablist" aria-label="Person">
          {D.people.map((p) => <button key={p.id} role="tab" aria-selected={p.id === person.id} onClick={() => { setPid(p.id); setDay(null) }} className={pill(p.id === person.id)}>{p.name}</button>)}
        </div>
        <p className="mt-12 text-12"><b>{person.name}, {person.age}</b> · {person.why}. First words: “{person.stated}”</p>
        <div className="mt-8 flex flex-wrap items-center gap-6" role="tablist" aria-label="Day">
          {days.map((x) => <button key={x} role="tab" aria-selected={x === cur} onClick={() => setDay(x)} className={pill(x === cur)}>Day {x}</button>)}
        </div>
        {life && <p className="mt-6 text-11 text-text-secondary">{life.weekday} · mood {life.trueMood}/10{life.event ? ` · ${life.event}` : ''}</p>}
        {cols.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-6 lg:hidden" role="tablist" aria-label="Coach">
            {cols.map((c) => <button key={c.id} role="tab" aria-selected={c.id === shown} onClick={() => setMobileCol(c.id)} className={pill(c.id === shown)}>{c.label}</button>)}
          </div>
        )}
        <div className={`mt-8 grid min-w-0 gap-8 ${cols.length === 3 ? 'lg:grid-cols-3' : cols.length === 2 ? 'lg:grid-cols-2' : ''}`}>
          {cols.map((c) => { const s = D.scores[`${c.id}-${person.id}`]
            return (
              <div key={c.id} className={`${card} min-w-0 ${c.id === shown ? 'block' : 'hidden lg:block'}`} data-sim-ai-col={c.id}>
                <p className="text-12 font-bold">{label(c.id)}</p>
                {s && <p className="mt-2 mb-8 text-11 text-text-secondary tabular-nums">{D.dims.slice(0, 6).map((k) => `${DIM_LABEL[k]} ${s[k].score}`).join(' · ')}</p>}
                <Thread run={runs[c.id]![person.id]} day={cur} name={person.name} />
              </div>
            ) })}
        </div>
      </section>

      <section className={`${card} mt-16 min-w-0`} data-sim-ai-limits>
        <h2 className="text-14 font-bold">Limits</h2>
        <ul className="mt-6 list-disc space-y-2 pl-16 text-12">{limits.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>
    </div>
  )
}
