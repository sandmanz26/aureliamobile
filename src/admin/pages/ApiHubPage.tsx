import { ExternalLink, Swords, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { MEDIA, supplier } from '../data/costModel'
import {
  DEFAULT_QUALITY_WEIGHT,
  FUNCTIONS,
  FUNCTION_LABEL,
  QUALITY_SIGNALS,
  SPEC_RULE,
  STATUS_NOTE,
  STATUS_TEXT,
  TASKS,
  TASK_LABEL,
  TASK_USAGE,
  TOURNAMENT_LIMITS,
  arms,
  hubEntries,
  hubSummary,
  tournamentEffect,
  type FigureLabel,
  type HubEntry,
  type Status,
} from '../data/apiHub'

/**
 * Admin → AI brain → API Hub (U196, J269; A48, with the A47 AI-model
 * tournament). Summary, then every supplier per task, then the tournament
 * simulation. Data and formulas in data/apiHub.ts (reads the Cost report's
 * catalogue). Staging only (RELEASES.apiHub). Tournament colours follow
 * /admin/big-picture (Tournament s2, Chapter s3, StateFlip s5).
 */

const usd = (x: number) => (x < 0.01 && x > 0 ? `$${x.toFixed(4)}` : `$${x.toFixed(x < 1 ? 3 : 2)}`)
const linkCls = 'inline-flex min-w-0 items-center gap-4 break-words font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink'

const LABEL_CLS: Record<FigureLabel, string> = {
  'list-price': 'border-adm-s1/40 bg-adm-s1/10 text-adm-info-ink',
  assumption: 'border-adm-s4/50 bg-adm-s4/10 text-adm-ink',
  computed: 'border-adm-s3/45 bg-adm-s3/10 text-adm-good-ink',
}
const LABEL_TEXT: Record<FigureLabel, string> = { 'list-price': 'list price', assumption: 'assumption', computed: 'computed' }

function Tag({ l, children }: { l: FigureLabel; children?: ReactNode }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-6 py-0 text-11 font-semibold ${LABEL_CLS[l]}`}>{children ?? LABEL_TEXT[l]}</span>
}

const STATUS_CLS: Record<Status, string> = {
  'in-use': 'bg-adm-s3 text-white',
  candidate: 'border border-adm-line bg-adm-surface text-adm-ink-2',
  'not-integrated': 'border border-dashed border-adm-ink-2/50 text-adm-muted',
}

function Section({ num, title, lead, children }: { num: number; title: string; lead: string; children: ReactNode }) {
  return (
    <section className="mt-32 lg:mt-48" aria-labelledby={`hub-${num}`}>
      <div className="flex items-baseline gap-10">
        <span className="text-12 font-semibold tabular-nums text-adm-muted">{String(num).padStart(2, '0')}</span>
        <h2 id={`hub-${num}`} className="text-17 font-semibold text-adm-ink">{title}</h2>
      </div>
      <p className="mt-4 max-w-[680px] text-13 text-adm-ink-2">{lead}</p>
      <div className="mt-16">{children}</div>
    </section>
  )
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-12 border border-adm-line bg-adm-surface p-12">
      <div className="text-21 font-semibold tabular-nums text-adm-ink">{value}</div>
      <div className="text-12 text-adm-ink-2">{label}</div>
    </div>
  )
}

function SupplierCard({ e }: { e: HubEntry }) {
  return (
    <article data-supplier={e.id} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <h4 className="text-14 font-semibold text-adm-ink">{e.name}</h4>
          <p className="text-12 text-adm-muted">{e.vendor}</p>
        </div>
        <span className={`whitespace-nowrap rounded-full px-8 py-2 text-11 font-semibold ${STATUS_CLS[e.status]}`}>{STATUS_TEXT[e.status]}</span>
      </div>
      <p className="text-13 text-adm-ink">
        {e.price} <Tag l={e.priceLabel === 'list price' ? 'list-price' : 'assumption'}>{e.priceLabel}</Tag>
      </p>
      <p className="text-11 text-adm-muted">
        Read {e.date} ·{' '}
        {e.sourceUrl.startsWith('http') ? (
          <a className={linkCls} href={e.sourceUrl} target="_blank" rel="noreferrer">source <ExternalLink size={11} aria-hidden /></a>
        ) : (
          <Link className={linkCls} to={e.sourceUrl}>source</Link>
        )}
      </p>
      <p className="text-12 text-adm-ink-2">
        Pipeline: <Link className={linkCls} to={e.step.to}>{e.step.label}</Link>
      </p>
      <details className="text-12">
        <summary className="cursor-pointer font-medium text-adm-ink">Integration checklist <Tag l="assumption">to confirm</Tag></summary>
        <ul className="mt-6 flex flex-col gap-4 text-adm-ink-2">
          <li><span className="text-adm-muted">API key:</span> {e.checklist.apiKey}</li>
          <li><span className="text-adm-muted">Rate limits:</span> {e.checklist.rateLimits}</li>
          <li><span className="text-adm-muted">Licence:</span> {e.checklist.licence}</li>
          {e.pros.slice(0, 1).map((p) => <li key={p}><span className="text-adm-muted">For:</span> {p}</li>)}
          {e.cons.slice(0, 1).map((p) => <li key={p}><span className="text-adm-muted">Against:</span> {p}</li>)}
        </ul>
      </details>
    </article>
  )
}

function UsageTable() {
  return (
    <div className="overflow-x-auto rounded-12 border border-adm-line bg-adm-surface">
      <table className="w-full min-w-[720px] text-left text-12">
        <thead className="text-adm-muted">
          <tr className="border-b border-adm-line">
            <th className="p-8 font-semibold">Task</th>
            {FUNCTIONS.map((f) => <th key={f} className="p-8 font-semibold">{FUNCTION_LABEL[f]}</th>)}
          </tr>
        </thead>
        <tbody>
          {TASKS.map((t) => (
            <tr key={t} className="border-b border-adm-line last:border-0 align-top">
              <th className="p-8 font-semibold text-adm-ink">{TASK_LABEL[t]}</th>
              {FUNCTIONS.map((f) => <td key={f} className="p-8 text-adm-ink-2">{TASK_USAGE[t][f] ?? <span className="text-adm-muted">—</span>}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Tournament() {
  const [w, setW] = useState(DEFAULT_QUALITY_WEIGHT)
  const effect = useMemo(() => tournamentEffect(w), [w])
  const pct = Math.round(w * 100)
  const delta = (a: number, b: number) => {
    const d = (a - b) / b
    return `${d >= 0 ? '+' : ''}${Math.round(d * 100)}% vs Balanced`
  }
  return (
    <>
      <div className="rounded-16 border border-adm-s2/45 bg-adm-s2/10 p-16 text-13 text-adm-ink">
        <p className="flex items-center gap-6 font-semibold text-adm-serious-ink"><Swords size={15} aria-hidden /> What it is</p>
        <p className="mt-6">
          For each task, the candidate suppliers compete on real chapters. Each one is scored on quality (what people do and say after a chapter) and on cost; the best score is the <b>champion</b> and gets most of the traffic, the others keep a small share so they can still win. This is separate from the AKP tournaments, which compete content, not suppliers.
        </p>
        <p className="mt-6 font-semibold">This page is a simulation. A real tournament needs the backend and real users.</p>
      </div>

      <h3 className="mt-20 text-14 font-semibold text-adm-ink">Scoring criteria</h3>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <ul className="flex flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-12 text-12">
          <li className="font-semibold text-adm-ink">Quality score (0–100), from four signals</li>
          {QUALITY_SIGNALS.map((s) => (
            <li key={s.id} className="flex items-start justify-between gap-8 text-adm-ink-2">
              <span><b className="text-adm-ink">{s.name}</b>: {s.how}</span>
              <span className="flex shrink-0 items-center gap-4 tabular-nums">{Math.round(s.weight * 100)}% <Tag l="assumption" /></span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-12 text-12 text-adm-ink-2">
          <p className="font-semibold text-adm-ink">Cost score (0–100)</p>
          <p>Cost of the task in one 10-minute chapter, from the list price × the cost model’s usage <Tag l="computed" />. The cheapest candidate scores 100, the others (cheapest + 1¢) ÷ (their cost + 1¢); the 1¢ keeps a free option from zeroing every paid one <Tag l="assumption" />.</p>
          <p className="font-semibold text-adm-ink">Score = w × quality + (1 − w) × cost score</p>
          <p className="text-adm-muted">{SPEC_RULE}</p>
        </div>
      </div>

      <div className="mt-20 rounded-12 border border-adm-line bg-adm-surface p-12">
        <label htmlFor="hub-weight" className="flex flex-wrap items-center justify-between gap-8 text-13 font-semibold text-adm-ink">
          <span>Quality vs cost weight</span>
          <span className="tabular-nums text-adm-ink-2">quality {pct}% · cost {100 - pct}%</span>
        </label>
        <input id="hub-weight" type="range" min={0} max={100} step={5} value={pct} onChange={(e) => setW(Number(e.target.value) / 100)} className="mt-8 w-full accent-adm-s2" />
        <div className="flex justify-between text-11 text-adm-muted"><span>Cheapest wins</span><span>Best quality wins</span></div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-12 border border-adm-s3/45 bg-adm-s3/10 p-12">
          <p className="text-12 text-adm-good-ink">Cost per chapter (10 min) <Tag l="computed" /></p>
          <p className="mt-4 text-21 font-semibold tabular-nums text-adm-ink">{usd(effect.perChapter)}</p>
          <p className="text-12 text-adm-ink-2">Today's estimate (Balanced option) {usd(effect.balancedPerChapter)} · {delta(effect.perChapter, effect.balancedPerChapter)}</p>
        </div>
        <div className="rounded-12 border border-adm-s5/40 bg-adm-s5/10 p-12">
          <p className="text-12 text-adm-s5">Cost per StateFlip (sleep model) <Tag l="computed" /></p>
          <p className="mt-4 text-21 font-semibold tabular-nums text-adm-ink">{usd(effect.perFlip)}</p>
          <p className="text-12 text-adm-ink-2">Today's estimate (Balanced option) {usd(effect.balancedPerFlip)} · {delta(effect.perFlip, effect.balancedPerFlip)}</p>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {MEDIA.map((m) => {
          const list = arms(m, w)
          return (
            <div key={m} data-task={m} className="min-w-0 rounded-12 border border-adm-line bg-adm-surface p-12">
              <h4 className="text-13 font-semibold text-adm-ink">{TASK_LABEL[m]}</h4>
              <ol className="mt-8 flex flex-col gap-6">
                {list.map((a, i) => (
                  <li key={a.id} className="text-12">
                    <div className="flex items-center justify-between gap-8">
                      <span className={`flex min-w-0 items-center gap-4 ${i === 0 ? 'font-semibold text-adm-serious-ink' : 'text-adm-ink-2'}`}>
                        {i === 0 && <Trophy size={13} aria-label="Champion" />}
                        <span className="truncate">{a.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-adm-ink">{Math.round(a.score)}</span>
                    </div>
                    <div className="mt-2 h-6 overflow-hidden rounded-full bg-adm-line" aria-hidden>
                      <div className={`h-full rounded-full ${i === 0 ? 'bg-adm-s2' : 'bg-adm-s2/40'}`} style={{ width: `${Math.max(2, a.score)}%` }} />
                    </div>
                    <p className="mt-2 text-11 text-adm-muted tabular-nums">quality {a.quality} (assumption) · {usd(a.cost)} a chapter (computed)</p>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <p className="mt-8 text-12 text-adm-ink-2">
        Champions at this weight: {MEDIA.map((m) => `${TASK_LABEL[m]}: ${supplier(effect.champions[m]).name}`).join(' · ')}.
      </p>

      <ul className="mt-16 flex list-disc flex-col gap-4 pl-20 text-12 text-adm-ink-2">
        {TOURNAMENT_LIMITS.map((l) => <li key={l}>{l}</li>)}
      </ul>
    </>
  )
}

export function ApiHubPage() {
  const entries = useMemo(() => hubEntries(), [])
  const sum = hubSummary()
  return (
    <div>
      <PageHeader title="API Hub" description="All our AI model suppliers, per task: price, where they sit in the pipeline, status and what each function uses them for. Then the AI-model tournament that would pick between them." />

      <Section num={1} title="Summary" lead="No supplier is connected yet: nothing in the app calls an AI API. The hub lists what the cost model prices and what we would need to integrate.">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <Stat value={sum.suppliers} label={`suppliers across ${sum.tasks} tasks`} />
          <Stat value={sum.vendors} label="vendors" />
          <Stat value={sum.inUse} label="planned defaults (cost model, not connected)" />
          <Stat value={sum.candidates + sum.notIntegrated} label="candidates or not integrated" />
        </div>
        <p className="mt-10 text-12 text-adm-ink-2">{STATUS_NOTE}</p>
        <p className="mt-6 flex flex-wrap items-center gap-6 text-12 text-adm-ink-2">
          Every figure is labelled: <Tag l="list-price" /> the supplier’s own page, <Tag l="assumption" /> ours, <Tag l="computed" /> from the cost model. The catalogue is the <Link className={linkCls} to="/admin/reports/cost">Cost report</Link>’s.
        </p>
      </Section>

      <Section num={2} title="What each function uses" lead="Per task, what Wellness, Brand, Product, Business and Analysis would use a supplier for. Our plan; nothing is live.">
        <UsageTable />
      </Section>

      <Section num={3} title="Suppliers per task" lead="Every supplier with its model, list price and source, the pipeline step it serves, its status and the integration checklist.">
        <div className="flex flex-col gap-24">
          {TASKS.map((t) => (
            <div key={t}>
              <h3 className="text-14 font-semibold text-adm-ink">{TASK_LABEL[t]}</h3>
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
                {entries.filter((e) => e.task === t).map((e) => <SupplierCard key={e.id} e={e} />)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section num={4} title="AI-model tournament (A47)" lead="How the hub would choose a supplier per task by competition rather than by hand: candidates, scoring, weights and the current champion, with the effect on cost.">
        <Tournament />
      </Section>
    </div>
  )
}
