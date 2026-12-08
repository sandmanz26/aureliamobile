import { ChevronRight, ExternalLink, Swords, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RouteVersionTag } from '../components/VersionTag'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, Lead, ReadHeader, ReadPage, ScanList, Section } from '../components/read'
import { READ, type ChipTone } from '../components/read/type'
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
  type Task,
} from '../data/apiHub'

/**
 * Admin → AI brain → API Hub (U196, J269; A48, with the A47 AI-model
 * tournament). Data and formulas in data/apiHub.ts (reads the Cost report's
 * catalogue). Staging only (RELEASES.apiHub). Tournament colours follow
 * /admin/big-picture (Tournament s2, Chapter s3, StateFlip s5).
 *
 * U224 (J313) reading pass: key facts and one sentence first, then suppliers
 * as rows per task with the full card (source, date, pipeline step,
 * integration checklist) in a drawer; the function-use table is a matrix of
 * marks whose rows open the words. Nothing was removed; `apiHub.read.test.tsx`
 * checks every field is still reachable.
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

const STATUS_TONE: Record<Status, ChipTone> = { 'in-use': 'good', candidate: 'neutral', 'not-integrated': 'neutral' }

function StatusChip({ s }: { s: Status }) {
  return <Chip tone={STATUS_TONE[s]} dashed={s === 'not-integrated'}>{STATUS_TEXT[s]}</Chip>
}

/** The full supplier card, content unchanged, inside the drawer (U224). */
function SupplierDetail({ e }: { e: HubEntry }) {
  return (
    <div data-supplier={e.id} className="flex flex-col gap-24">
      <div className="flex flex-wrap gap-6">
        <StatusChip s={e.status} />
        <Chip>{TASK_LABEL[e.task]}</Chip>
      </div>
      <DetailList
        rows={[
          { label: 'Vendor', value: e.vendor },
          { label: 'Price', value: <>{e.price} <Tag l={e.priceLabel === 'list price' ? 'list-price' : 'assumption'}>{e.priceLabel}</Tag></> },
          {
            label: 'Source',
            value: (
              <>
                Read {e.date} ·{' '}
                {e.sourceUrl.startsWith('http') ? (
                  <a className={linkCls} href={e.sourceUrl} target="_blank" rel="noreferrer">source <ExternalLink size={12} aria-hidden /></a>
                ) : (
                  <Link className={linkCls} to={e.sourceUrl}>source</Link>
                )}
              </>
            ),
          },
          { label: 'Pipeline step', value: <Link className={linkCls} to={e.step.to}>{e.step.label}</Link> },
        ]}
      />
      <div className="flex flex-col gap-14 border-t border-adm-line pt-20">
        <h3 className={`${READ.h3} flex flex-wrap items-center gap-6`}>Integration checklist <Tag l="assumption">to confirm</Tag></h3>
        <DetailList
          rows={[
            { label: 'API key', value: e.checklist.apiKey },
            { label: 'Rate limits', value: e.checklist.rateLimits },
            { label: 'Licence', value: e.checklist.licence },
            ...(e.pros.length ? [{ label: 'For', value: <ul className="flex flex-col gap-6">{e.pros.map((p) => <li key={p}>{p}</li>)}</ul> }] : []),
            ...(e.cons.length ? [{ label: 'Against', value: <ul className="flex flex-col gap-6">{e.cons.map((p) => <li key={p}>{p}</li>)}</ul> }] : []),
          ]}
        />
      </div>
    </div>
  )
}

/** Tasks × functions as a matrix of marks; a row opens every use in words. */
function UsageMatrix({ onOpen }: { onOpen: (t: Task) => void }) {
  return (
    <div className="overflow-x-auto rounded-16 border border-adm-line bg-adm-surface">
      <table className="w-full min-w-[560px] text-left">
        <caption className="sr-only">Which function uses a supplier for each task. Open a task for what each one uses it for.</caption>
        <thead>
          <tr className="border-b border-adm-line">
            <th scope="col" className={`px-16 py-12 ${READ.eyebrow}`}>Task</th>
            {FUNCTIONS.map((f) => <th key={f} scope="col" className={`px-6 py-12 text-center ${READ.eyebrow} tracking-[0.04em]`}>{FUNCTION_LABEL[f]}</th>)}
          </tr>
        </thead>
        <tbody>
          {TASKS.map((t) => (
            <tr key={t} data-usage-row={t} className="border-b border-adm-line last:border-0">
              <th scope="row" className="p-0 font-normal">
                <button type="button" onClick={() => onOpen(t)} className="flex w-full items-center gap-6 px-16 py-12 text-left text-14 font-semibold text-adm-ink hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-accent">
                  <span className="min-w-0 flex-1">{TASK_LABEL[t]}</span>
                  <ChevronRight size={16} aria-hidden className="shrink-0 text-adm-muted" />
                </button>
              </th>
              {FUNCTIONS.map((f) => (
                <td key={f} className="px-6 py-12 text-center">
                  {TASK_USAGE[t][f] ? <span role="img" className="inline-block size-10 rounded-full bg-adm-s1" aria-label={`${FUNCTION_LABEL[f]} uses it`} /> : <span className="text-adm-muted" aria-label="not used">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function UsageDetail({ t }: { t: Task }) {
  return <DetailList rows={FUNCTIONS.map((f) => ({ label: FUNCTION_LABEL[f], value: TASK_USAGE[t][f] ?? <span className="text-adm-muted">—</span> }))} />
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
    <div className="flex flex-col gap-24">
      <div className="rounded-16 border border-adm-s2/45 bg-adm-s2/10 p-20">
        <p className="flex items-center gap-6 text-15 font-semibold text-adm-serious-ink"><Swords size={16} aria-hidden /> What it is</p>
        <p className={`mt-8 ${READ.body} text-adm-ink`}>
          For each task, the candidate suppliers compete on real chapters. Each one is scored on quality (what people do and say after a chapter) and on cost; the best score is the <b>champion</b> and gets most of the traffic, the others keep a small share so they can still win. This is separate from the AKP tournaments, which compete content, not suppliers.
        </p>
        <p className="mt-10 text-15 font-semibold leading-[1.6] text-adm-ink">This page is a simulation. A real tournament needs the backend and real users.</p>
      </div>

      <div className={READ.card}>
        <label htmlFor="hub-weight" className="flex flex-wrap items-center justify-between gap-8 text-15 font-semibold text-adm-ink">
          <span>Quality vs cost weight</span>
          <span className="tabular-nums text-adm-ink-2">quality {pct}% · cost {100 - pct}%</span>
        </label>
        <input id="hub-weight" type="range" min={0} max={100} step={5} value={pct} onChange={(e) => setW(Number(e.target.value) / 100)} className="mt-12 w-full accent-adm-s2" />
        <div className="mt-4 flex justify-between text-13 text-adm-muted"><span>Cheapest wins</span><span>Best quality wins</span></div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div className="rounded-16 border border-adm-s3/45 bg-adm-s3/10 p-20">
          <p className="text-13 text-adm-good-ink">Cost per chapter (10 min) <Tag l="computed" /></p>
          <p className="mt-6 text-28 font-semibold tabular-nums text-adm-ink">{usd(effect.perChapter)}</p>
          <p className="mt-4 text-13 leading-[1.5] text-adm-ink-2">Today's estimate (Balanced option) {usd(effect.balancedPerChapter)} · {delta(effect.perChapter, effect.balancedPerChapter)}</p>
        </div>
        <div className="rounded-16 border border-adm-s5/40 bg-adm-s5/10 p-20">
          <p className="text-13 text-adm-s5">Cost per StateFlip (sleep model) <Tag l="computed" /></p>
          <p className="mt-6 text-28 font-semibold tabular-nums text-adm-ink">{usd(effect.perFlip)}</p>
          <p className="mt-4 text-13 leading-[1.5] text-adm-ink-2">Today's estimate (Balanced option) {usd(effect.balancedPerFlip)} · {delta(effect.perFlip, effect.balancedPerFlip)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {MEDIA.map((m) => {
          const list = arms(m, w)
          return (
            <div key={m} data-task={m} className={`min-w-0 ${READ.card}`}>
              <h3 className={READ.h3}>{TASK_LABEL[m]}</h3>
              <ol className="mt-14 flex flex-col gap-14">
                {list.map((a, i) => (
                  <li key={a.id} className="text-14">
                    <div className="flex items-center justify-between gap-8">
                      <span className={`flex min-w-0 items-center gap-6 ${i === 0 ? 'font-semibold text-adm-serious-ink' : 'text-adm-ink-2'}`}>
                        {i === 0 && <Trophy size={14} aria-label="Champion" />}
                        <span className="truncate">{a.name}</span>
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-adm-ink">{Math.round(a.score)}</span>
                    </div>
                    <div className="mt-6 h-6 overflow-hidden rounded-full bg-adm-line" aria-hidden>
                      <div className={`h-full rounded-full ${i === 0 ? 'bg-adm-s2' : 'bg-adm-s2/40'}`} style={{ width: `${Math.max(2, a.score)}%` }} />
                    </div>
                    <p className="mt-6 text-12 text-adm-muted tabular-nums">quality {a.quality} (assumption) · {usd(a.cost)} a chapter (computed)</p>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <p className={READ.body}>
        Champions at this weight: {MEDIA.map((m) => `${TASK_LABEL[m]}: ${supplier(effect.champions[m]).name}`).join(' · ')}.
      </p>

      <Disclosure label="Scoring criteria and limits" hint="How the score is made">
        <div className="flex flex-col gap-10">
          <h3 className={READ.h3}>Quality score (0–100), from four signals</h3>
          <ul className="flex flex-col gap-12">
            {QUALITY_SIGNALS.map((s) => (
              <li key={s.id} className="flex items-start justify-between gap-12 text-14 leading-[1.55] text-adm-ink-2">
                <span><b className="text-adm-ink">{s.name}</b>: {s.how}</span>
                <span className="flex shrink-0 items-center gap-4 tabular-nums">{Math.round(s.weight * 100)}% <Tag l="assumption" /></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-10 border-t border-adm-line pt-16">
          <h3 className={READ.h3}>Cost score (0–100)</h3>
          <p className={READ.body}>Cost of the task in one 10-minute chapter, from the list price × the cost model’s usage <Tag l="computed" />. The cheapest candidate scores 100, the others (cheapest + 1¢) ÷ (their cost + 1¢); the 1¢ keeps a free option from zeroing every paid one <Tag l="assumption" />.</p>
          <p className="text-15 font-semibold text-adm-ink">Score = w × quality + (1 − w) × cost score</p>
          <p className={READ.caption}>{SPEC_RULE}</p>
        </div>
        <div className="flex flex-col gap-10 border-t border-adm-line pt-16">
          <h3 className={READ.h3}>Limits</h3>
          <ul className="flex list-disc flex-col gap-8 pl-20 text-14 leading-[1.55] text-adm-ink-2">
            {TOURNAMENT_LIMITS.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </Disclosure>
    </div>
  )
}

export function ApiHubPage() {
  const entries = useMemo(() => hubEntries(), [])
  const sum = hubSummary()
  const [openId, setOpenId] = useState<string | null>(null)
  const [openTask, setOpenTask] = useState<Task | null>(null)
  const open = entries.find((e) => e.id === openId) ?? null
  return (
    <ReadPage>
      <ReadHeader
        title="API Hub"
        meta={<RouteVersionTag />}
        purpose="Every AI model supplier we could use, per task, and the tournament that would pick between them. No supplier is connected yet."
      />

      <Section id="hub-summary" eyebrow="Summary" title="Nothing calls an AI API yet" summary="The hub lists what the cost model prices and what we would need to integrate.">
        <KeyFacts>
          <KeyFact value={sum.suppliers} label={`suppliers across ${sum.tasks} tasks`} />
          <KeyFact value={sum.vendors} label="vendors" />
          <KeyFact value={sum.inUse} label="planned defaults (cost model, not connected)" />
          <KeyFact value={sum.candidates + sum.notIntegrated} label="candidates or not integrated" />
        </KeyFacts>
        <Disclosure label="What the statuses and labels mean">
          <p className={READ.body}>{STATUS_NOTE}</p>
          <p className={`${READ.body} flex flex-wrap items-center gap-6`}>
            Every figure is labelled: <Tag l="list-price" /> the supplier’s own page, <Tag l="assumption" /> ours, <Tag l="computed" /> from the cost model. The catalogue is the <Link className={linkCls} to="/admin/reports/cost">Cost report</Link>’s.
          </p>
        </Disclosure>
      </Section>

      <Section id="hub-suppliers" eyebrow="Suppliers" title="Suppliers per task" summary="Tap a supplier for its source, date, pipeline step and integration checklist.">
        <div className="grid grid-cols-1 items-start gap-28 lg:grid-cols-2 lg:gap-x-24">
          {TASKS.map((t) => (
            <div key={t} className="flex min-w-0 flex-col gap-12">
              <h3 className={READ.h3}>{TASK_LABEL[t]}</h3>
              <ScanList
                label={TASK_LABEL[t]}
                onOpen={setOpenId}
                items={entries.filter((e) => e.task === t).map((e) => ({
                  id: e.id,
                  title: e.name,
                  line: e.vendor,
                  lead: <Lead>{e.vendor === '—' ? e.name.charAt(0) : e.vendor.charAt(0)}</Lead>,
                  chips: (
                    <>
                      <Chip tone={e.priceLabel === 'list price' ? 'info' : 'warning'}>{e.price}</Chip>
                      <StatusChip s={e.status} />
                    </>
                  ),
                }))}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section id="hub-usage" eyebrow="Plan" title="What each function uses" summary="Per task, which function would use a supplier. Our plan; nothing is live. Tap a task for the words.">
        <UsageMatrix onOpen={setOpenTask} />
      </Section>

      <Section id="hub-tournament" eyebrow="Simulation · A47" title="AI-model tournament" summary="How the hub would choose a supplier per task by competition rather than by hand, and what that does to cost.">
        <Tournament />
      </Section>

      <DetailDrawer open={!!open} kicker={open ? TASK_LABEL[open.task] : undefined} title={open?.name ?? ''} onClose={() => setOpenId(null)}>
        {open && <SupplierDetail e={open} />}
      </DetailDrawer>
      <DetailDrawer open={!!openTask} kicker="What each function uses" title={openTask ? TASK_LABEL[openTask] : ''} onClose={() => setOpenTask(null)}>
        {openTask && <UsageDetail t={openTask} />}
      </DetailDrawer>
    </ReadPage>
  )
}
