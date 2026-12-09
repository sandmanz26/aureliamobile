import { ArrowLeft, ChartLine, ChevronRight, Clapperboard, ExternalLink, Image as ImageIcon, Info, Mic, Music, ScrollText, Swords, Trophy, Waypoints, X, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RouteVersionTag } from '../components/VersionTag'
import { Chip, DetailDrawer, DetailList, Disclosure } from '../components/read'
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
  mediaCostWith,
  tournamentEffect,
  type FigureLabel,
  type Fn,
  type HubEntry,
  type Status,
  type Task,
} from '../data/apiHub'

/**
 * Admin → AI brain → API Hub (U196, J269; A48, with the A47 AI-model
 * tournament). Data and formulas in data/apiHub.ts (reads the Cost report's
 * catalogue). Staging only (RELEASES.apiHub). Tournament colours follow
 * /admin/big-picture (Tournament s2).
 *
 * U225 (J314), API Hub v5, "make it breathe": the first screen is a title,
 * one line and seven task tiles (icon, colour, name, supplier count, planned
 * default). Everything else is one tap away in a single drawer whose views
 * nest: task → supplier rows → full supplier card; the function matrix;
 * the tournament simulation. Status and label notes sit behind the "i".
 * Nothing was removed: `readPass.test.tsx` proves every supplier field,
 * matrix cell and tournament value is reachable through those doors.
 *
 * U227 (J316), API Hub v6, "the middle ground": compact tiles (32px icon,
 * 16px title, 24px count, what the task does, the default with its price per
 * chapter, status counts), an "All suppliers" table grouped by task whose rows
 * open the supplier card, and the two cards with a sentence and key values.
 *
 * U231 (J320), v7: the admin type scale; tiles exactly 4 a row on desktop
 * (2 on a tablet, 1 on a phone) with titles that wrap instead of "Embeddi…";
 * a vendor initial in a coloured circle leads every supplier row, in the
 * table and the drawer, and every drawer opens with its icon beside the
 * title so headers and rows sit on one grid.
 */

const usd = (x: number) => (x < 0.01 && x > 0 ? `$${x.toFixed(4)}` : `$${x.toFixed(x < 1 ? 3 : 2)}`)
const linkCls = 'inline-flex min-w-0 items-center gap-4 break-words font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink'
const focusCls = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent'
const label12 = 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em]'

/** One accent per task, used everywhere the task appears (tile, drawer, matrix, tournament). */
const TASK_STYLE: Record<Task, { color: string; Icon: LucideIcon }> = {
  script: { color: 'var(--color-adm-s1)', Icon: ScrollText },
  voice: { color: 'var(--color-adm-s5)', Icon: Mic },
  music: { color: 'var(--color-adm-s6)', Icon: Music },
  image: { color: 'var(--color-adm-s4)', Icon: ImageIcon },
  video: { color: 'var(--color-adm-s2)', Icon: Clapperboard },
  analysis: { color: 'var(--color-adm-s3)', Icon: ChartLine },
  embeddings: { color: 'var(--color-adm-ink-2)', Icon: Waypoints },
}
/** Short task names for the tiles ("Script", not "Script (LLM)"). */
const TASK_SHORT: Record<Task, string> = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video', analysis: 'Analysis', embeddings: 'Embeddings' }
const FN_COLOR: Record<Fn, string> = {
  wellness: 'var(--color-adm-s3)',
  brand: 'var(--color-adm-s6)',
  product: 'var(--color-adm-s1)',
  business: 'var(--color-adm-s4)',
  analysis: 'var(--color-adm-s5)',
}
const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`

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

/** Planned default = filled green, candidate = grey, not integrated = hollow. */
function StatusDot({ s }: { s: Status }) {
  const cls = s === 'in-use' ? 'bg-adm-s3' : s === 'candidate' ? 'bg-adm-axis' : 'border-2 border-dashed border-adm-axis'
  return <span role="img" aria-label={STATUS_TEXT[s]} title={STATUS_TEXT[s]} className={`inline-block size-10 shrink-0 rounded-full ${cls}`} />
}

/** "$0.10 in / $0.50 out per million tokens" → big "$0.10", small the rest. */
function splitPrice(price: string): { big: string; unit: string } {
  const m = /\$[\d.,]+(?:–[\d.,]+)?/.exec(price)
  if (!m) return { big: price, unit: '' }
  const before = price.slice(0, m.index).replace(/\($/, '').trim()
  const after = price.slice(m.index + m[0].length).replace(/^\)/, '').trim()
  const about = /^about$/i.test(before)
  return { big: `${about ? '~' : ''}${m[0]}`, unit: [about ? '' : before, after].filter(Boolean).join(' ') }
}

/** The task's planned default (the cost model's Balanced pick), if any. */
const defaultOf = (entries: HubEntry[], t: Task) => entries.find((e) => e.task === t && e.status === 'in-use')

function TaskIcon({ t, size = 'lg' }: { t: Task; size?: 'xl' | 'lg' | 'md' | 'sm' }) {
  const { color, Icon } = TASK_STYLE[t]
  const box = size === 'xl' ? 'size-40 rounded-12' : size === 'lg' ? 'size-48 rounded-16' : size === 'md' ? 'size-32 rounded-8' : 'size-24 rounded-8'
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center text-white ${box}`} style={{ background: color }}>
      <Icon size={size === 'lg' ? 24 : size === 'xl' ? 20 : size === 'md' ? 17 : 13} strokeWidth={2} />
    </span>
  )
}

/** A vendor's initial in a tinted circle: the leading mark of every supplier row and card. */
const VENDOR_COLORS = ['var(--color-adm-s1)', 'var(--color-adm-s2)', 'var(--color-adm-s3)', 'var(--color-adm-s4)', 'var(--color-adm-s5)', 'var(--color-adm-s6)']
function vendorColor(v: string): string {
  let h = 0
  for (const ch of v) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return VENDOR_COLORS[h % VENDOR_COLORS.length]
}
function VendorAvatar({ e, size = 32 }: { e: HubEntry; size?: 32 | 40 }) {
  const v = e.vendor === '—' ? e.name : e.vendor
  const c = vendorColor(v)
  const initial = (v.match(/[A-Za-z0-9]/)?.[0] ?? '?').toUpperCase()
  return (
    <span
      aria-hidden="true"
      data-vendor-avatar=""
      className={`flex shrink-0 items-center justify-center rounded-full border font-semibold text-adm-ink ${size === 40 ? 'size-40 text-[17px]' : 'size-32 text-[14px]'}`}
      style={{ background: tint(c, 16), borderColor: tint(c, 40) }}
    >
      {initial}
    </span>
  )
}

/* ------------------------------------------------------------- First screen */

/** What each task does in our pipeline, one short line for the tile. */
const TASK_DOES: Record<Task, string> = {
  script: 'Writes each chapter script',
  voice: 'Reads the script aloud',
  music: 'Scores each chapter’s music bed',
  image: 'Draws the cover and scene art',
  video: 'Animates video chapters',
  analysis: 'Learns from check-ins',
  embeddings: 'Finds the AKPs for a brief',
}

/** "1 planned · 2 candidates · 1 listed", zero counts left out. */
function statusLine(list: HubEntry[]): string {
  const n = (s: Status) => list.filter((e) => e.status === s).length
  const parts = [
    n('in-use') ? `${n('in-use')} planned` : '',
    n('candidate') ? `${n('candidate')} candidate${n('candidate') > 1 ? 's' : ''}` : '',
    n('not-integrated') ? `${n('not-integrated')} listed` : '',
  ]
  return parts.filter(Boolean).join(' · ')
}

const isMedia = (t: Task): t is (typeof MEDIA)[number] => (MEDIA as readonly string[]).includes(t)

/** "Default: Claude Sonnet 5 · ~$0.012 a chapter" (computed with the cost model). */
function defaultLine(t: Task, def?: HubEntry): string {
  if (!def) return 'No default yet'
  return isMedia(t) ? `Default: ${def.name} · ~${usd(mediaCostWith(t, def.id))}/chapter` : `Default: ${def.name}`
}

function TaskTile({ t, list, def, onOpen }: { t: Task; list: HubEntry[]; def?: HubEntry; onOpen: () => void }) {
  const c = TASK_STYLE[t].color
  const dl = defaultLine(t, def)
  return (
    <button
      type="button"
      data-task-tile={t}
      onClick={onOpen}
      aria-label={`${TASK_SHORT[t]}: ${list.length} suppliers, ${statusLine(list)}. ${dl}. Open`}
      className={`group flex min-w-0 flex-col gap-8 rounded-12 border p-12 text-left transition-colors lg:p-16 ${focusCls}`}
      style={{ background: tint(c, 7), borderColor: tint(c, 28) } as CSSProperties}
    >
      <span className="flex items-start gap-12">
        <TaskIcon t={t} size="xl" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="break-words text-[18px] font-semibold leading-[24px] text-adm-ink">{TASK_SHORT[t]}</span>
          <span className="text-[14px] leading-[20px] text-adm-muted">
            <span className="font-semibold tabular-nums text-adm-ink">{list.length}</span> suppliers
          </span>
        </span>
      </span>
      <span className="text-[15px] leading-[1.45] text-adm-ink-2">{TASK_DOES[t]}</span>
      <span className="mt-auto flex flex-col gap-2 border-t pt-10" style={{ borderColor: tint(c, 22) }}>
        <span className="text-[14px] font-medium leading-[1.45] text-adm-ink" title={dl}>{dl}</span>
        <span className="text-[14px] leading-[1.45] text-adm-muted">{statusLine(list)}</span>
      </span>
    </button>
  )
}

/** Every supplier, grouped by task: a table on desktop, rows on a phone. Each row opens its card. */
function SupplierTable({ entries, onOpen }: { entries: HubEntry[]; onOpen: (e: HubEntry) => void }) {
  return (
    <section aria-labelledby="hub-all" className="flex flex-col gap-12">
      <div className="flex flex-col gap-4">
        <h2 id="hub-all" className={READ.h2}>All suppliers</h2>
        <p className={READ.body}>Every supplier we price, by task. Tap a row for its source, pipeline step and integration checklist.</p>
      </div>
      <div className="overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
        <table className="w-full text-left text-[15px] lg:table-fixed">
          <caption className="sr-only">All suppliers, grouped by task, with vendor, price and status</caption>
          <thead className="hidden lg:table-header-group">
            <tr className="border-b border-adm-line">
              <th scope="col" className={`w-[15%] px-20 py-12 ${label12} text-adm-muted`}>Task</th>
              <th scope="col" className={`w-[28%] px-12 py-12 ${label12} text-adm-muted`}>Supplier</th>
              <th scope="col" className={`w-[14%] px-12 py-12 ${label12} text-adm-muted`}>Vendor</th>
              <th scope="col" className={`px-12 py-12 ${label12} text-adm-muted`}>Price</th>
              <th scope="col" className={`w-[22%] px-12 py-12 ${label12} text-adm-muted`}>Status</th>
            </tr>
          </thead>
          {TASKS.map((t) => {
            const list = entries.filter((e) => e.task === t)
            return (
              <tbody key={t} data-table-task={t} className="border-b border-adm-line last:border-0">
                {list.map((e, i) => (
                  <tr
                    key={e.id}
                    data-supplier-row={e.id}
                    tabIndex={0}
                    aria-label={`${e.name}, ${STATUS_TEXT[e.status]}, details`}
                    onClick={() => onOpen(e)}
                    onKeyDown={(k) => {
                      if (k.key === 'Enter' || k.key === ' ') {
                        k.preventDefault()
                        onOpen(e)
                      }
                    }}
                    className={`cursor-pointer align-middle hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-accent ${i % 2 ? 'bg-adm-hover/50' : ''}`}
                  >
                    <td className="hidden px-20 py-12 lg:table-cell">
                      {i === 0 && (
                        <span className="flex min-h-32 items-center gap-10 font-semibold text-adm-ink">
                          <TaskIcon t={t} size="md" /> {TASK_SHORT[t]}
                        </span>
                      )}
                    </td>
                    <td className="px-16 py-12 lg:px-12">
                      {i === 0 && (
                        <span className="mb-12 flex items-center gap-10 text-[16px] font-semibold text-adm-ink lg:hidden">
                          <TaskIcon t={t} size="md" /> {TASK_SHORT[t]}
                        </span>
                      )}
                      <span className="flex items-center gap-12">
                        <VendorAvatar e={e} />
                        <span className="flex min-w-0 flex-col gap-2">
                          <span className="font-semibold leading-[1.35] text-adm-ink">{e.name}</span>
                          <span className="flex items-center gap-6 text-[14px] leading-[1.45] text-adm-muted lg:hidden"><StatusDot s={e.status} /><span className="min-w-0">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor} · {e.price}</span></span>
                        </span>
                      </span>
                    </td>
                    <td className="hidden px-12 py-12 text-adm-ink-2 lg:table-cell">{e.vendor}</td>
                    <td className="hidden px-12 py-12 text-[14px] leading-[1.45] text-adm-ink-2 lg:table-cell">{e.price}</td>
                    <td className="hidden px-12 py-12 lg:table-cell">
                      <span className="flex items-center gap-8 text-[14px] leading-[1.45] text-adm-ink-2"><StatusDot s={e.status} /> {STATUS_TEXT[e.status]}</span>
                    </td>
                    <td className="w-32 py-12 pr-12 text-adm-muted lg:hidden"><ChevronRight size={18} aria-hidden="true" /></td>
                  </tr>
                ))}
              </tbody>
            )
          })}
        </table>
      </div>
    </section>
  )
}

/** Who uses what, collapsed: one column of function dots per task. */
function UsageGlance({ onOpen }: { onOpen: () => void }) {
  const used = (t: Task) => Object.keys(TASK_USAGE[t]).length
  const busiest = [...TASKS].sort((a, b) => used(b) - used(a))[0]
  return (
    <div className="flex flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16">
      <div className="flex items-start justify-between gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <h2 className="text-18 font-semibold leading-[1.25] text-adm-ink">Who uses what</h2>
          <p className="text-13 leading-[1.45] text-adm-ink-2">Which of our five functions would call each task. {TASK_SHORT[busiest]} is used by {used(busiest)} of 5.</p>
        </div>
        <button type="button" data-open-matrix="" onClick={onOpen} className={`inline-flex shrink-0 items-center gap-4 rounded-full border border-adm-line px-12 py-6 text-13 font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>
          Matrix <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
      <div role="img" aria-label="Functions that use each task; open the matrix for the words" className="grid grid-cols-7 gap-4">
        {TASKS.map((t) => (
          <div key={t} className="flex min-w-0 flex-col items-center gap-6">
            <TaskIcon t={t} size="sm" />
            <span className="w-full truncate text-center text-11 text-adm-muted">{TASK_SHORT[t]}</span>
            <div className="flex flex-col items-center gap-6">
              {FUNCTIONS.map((f) => (
                <span
                  key={f}
                  className="size-10 rounded-full"
                  style={TASK_USAGE[t][f] ? { background: FN_COLOR[f] } : { boxShadow: 'inset 0 0 0 1.5px var(--color-adm-line)' }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <FnLegend />
    </div>
  )
}

function FnLegend() {
  return (
    <ul className="flex flex-wrap gap-x-14 gap-y-6" aria-label="Functions">
      {FUNCTIONS.map((f) => (
        <li key={f} className={`flex items-center gap-6 ${label12} text-adm-muted`}>
          <span aria-hidden="true" className="size-8 rounded-full" style={{ background: FN_COLOR[f] }} />
          {FUNCTION_LABEL[f]}
        </li>
      ))}
    </ul>
  )
}

function TournamentCard({ onOpen }: { onOpen: () => void }) {
  const eff = useMemo(() => tournamentEffect(DEFAULT_QUALITY_WEIGHT), [])
  return (
    <div className="flex flex-col gap-12 rounded-12 border p-12 lg:p-16" style={{ background: tint('var(--color-adm-s2)', 6), borderColor: tint('var(--color-adm-s2)', 28) }}>
      <div className="flex items-start justify-between gap-12">
        <div className="flex min-w-0 items-start gap-10">
          <span aria-hidden="true" className="flex size-32 shrink-0 items-center justify-center rounded-8 bg-adm-s2 text-white"><Swords size={17} /></span>
          <div className="flex min-w-0 flex-col gap-4">
            <span className={`${label12} text-adm-serious-ink`}>Simulation</span>
            <h2 className="text-18 font-semibold leading-[1.25] text-adm-ink">AI model tournament</h2>
          </div>
        </div>
        <button type="button" data-open-sim="" onClick={onOpen} className={`inline-flex shrink-0 items-center gap-4 rounded-full bg-adm-s2 px-12 py-6 text-13 font-semibold text-white hover:opacity-90 ${focusCls}`}>
          Open <span className="hidden sm:inline">simulation</span> <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
      <p className="-mt-6 text-13 leading-[1.45] text-adm-ink-2">Suppliers compete per task on quality and cost; the champion gets most of the traffic. At {Math.round(DEFAULT_QUALITY_WEIGHT * 100)}% quality a chapter would cost {usd(eff.perChapter)}.</p>
      <ul className="flex flex-col" aria-label="Champions at the default weight">
        {MEDIA.map((m) => (
          <li key={m} className="flex min-w-0 items-center gap-8 border-t border-adm-line py-6 text-13 text-adm-ink first:border-0">
            <TaskIcon t={m} size="sm" />
            <span className="w-56 shrink-0 text-adm-muted">{TASK_SHORT[m]}</span>
            <Trophy size={13} aria-label="Champion" className="shrink-0 text-adm-serious-ink" />
            <span className="min-w-0 flex-1 truncate font-semibold">{supplier(eff.champions[m]).name}</span>
            <span className="shrink-0 tabular-nums text-adm-ink-2">{usd(mediaCostWith(m, eff.champions[m]))}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The "i": status meanings, figure labels, sources and caveats. */
function InfoPop({ sum }: { sum: ReturnType<typeof hubSummary> }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])
  return (
    <div ref={box} className="relative ml-auto">
      <button
        type="button"
        data-hub-info=""
        aria-expanded={open}
        aria-label="About these figures"
        onClick={() => setOpen((v) => !v)}
        className={`flex size-36 items-center justify-center rounded-full border border-adm-line text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}
      >
        <Info size={18} aria-hidden="true" />
      </button>
      {open && (
        <div role="dialog" aria-label="About these figures" className="absolute right-0 top-44 z-30 flex w-[340px] max-w-[calc(100vw-32px)] flex-col gap-14 rounded-16 border border-adm-line bg-adm-surface p-20 text-14 leading-[1.55] text-adm-ink-2 shadow-xl">
          <div className="flex items-center justify-between">
            <span className={`${label12} text-adm-muted`}>About these figures</span>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className={`-m-6 rounded-8 p-6 text-adm-muted hover:bg-adm-hover ${focusCls}`}><X size={16} aria-hidden="true" /></button>
          </div>
          <p className="text-15 font-semibold text-adm-ink">
            {sum.suppliers} suppliers · {sum.vendors} vendors · {sum.inUse} planned defaults · {sum.candidates + sum.notIntegrated} candidates or not integrated
          </p>
          <p>{STATUS_NOTE}</p>
          <p className="[&>span]:mx-2">
            Every figure is labelled: <Tag l="list-price" /> the supplier’s own page, <Tag l="assumption" /> ours, <Tag l="computed" /> from the cost model. The catalogue is the <Link className={linkCls} to="/admin/reports/cost">Cost report</Link>’s.
          </p>
          <p className="flex flex-wrap items-center gap-x-12 gap-y-4 text-13">
            <span className="flex items-center gap-6"><StatusDot s="in-use" /> {STATUS_TEXT['in-use']}</span>
            <span className="flex items-center gap-6"><StatusDot s="candidate" /> {STATUS_TEXT.candidate}</span>
            <span className="flex items-center gap-6"><StatusDot s="not-integrated" /> {STATUS_TEXT['not-integrated']}</span>
          </p>
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------- Drawer contents */

function SupplierRows({ list, onOpen }: { list: HubEntry[]; onOpen: (id: string) => void }) {
  return (
    <ul className="-mx-16 flex flex-col lg:-mx-20">
      {list.map((e) => {
        const p = splitPrice(e.price)
        return (
          <li key={e.id} data-scan-row={e.id} className="border-b border-adm-line last:border-0">
            <button type="button" onClick={() => onOpen(e.id)} aria-label={`${e.name}, ${STATUS_TEXT[e.status]}, details`} className="flex w-full min-w-0 items-center gap-12 px-16 py-16 text-left hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-accent lg:px-20">
              <VendorAvatar e={e} size={40} />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{e.name}</span>
                <span className="flex items-center gap-6 text-[14px] leading-[1.45] text-adm-muted"><StatusDot s={e.status} /><span className="min-w-0">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor}</span></span>
              </span>
              <span className="flex max-w-[45%] shrink-0 flex-col items-end gap-2 text-right">
                <span className="text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{p.big}</span>
                {p.unit && <span className="line-clamp-2 text-[13px] leading-[1.4] text-adm-muted">{p.unit}</span>}
              </span>
              <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-adm-muted" />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** The full supplier card, content unchanged since U224. */
function SupplierDetail({ e }: { e: HubEntry }) {
  const p = splitPrice(e.price)
  return (
    <div data-supplier={e.id} className="flex flex-col gap-24">
      <div className="flex flex-col gap-6">
        <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{p.big}</span>
        {p.unit && <span className="text-13 text-adm-muted">{p.unit}</span>}
      </div>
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
            ...(e.pros.length ? [{ label: 'For', value: <ul className="flex flex-col gap-6">{e.pros.map((x) => <li key={x}>{x}</li>)}</ul> }] : []),
            ...(e.cons.length ? [{ label: 'Against', value: <ul className="flex flex-col gap-6">{e.cons.map((x) => <li key={x}>{x}</li>)}</ul> }] : []),
          ]}
        />
      </div>
    </div>
  )
}

/** Tasks × functions, full: a row opens every use in words. */
function UsageMatrix({ onOpen }: { onOpen: (t: Task) => void }) {
  return (
    <>
    <FnLegend />
    <table className="-mx-16 w-[calc(100%+32px)] text-left lg:-mx-20 lg:w-[calc(100%+40px)]">
      <caption className="sr-only">Which function uses a supplier for each task. Open a task for what each one uses it for.</caption>
      <thead>
        <tr className="border-b border-adm-line">
          <th scope="col" className={`py-10 pl-16 lg:pl-20 ${label12} text-adm-muted`}>Task</th>
          {FUNCTIONS.map((f) => (
            <th key={f} scope="col" className="px-2 py-10 text-center">
              <span className="sr-only">{FUNCTION_LABEL[f]}</span>
              <span aria-hidden="true" className="inline-block size-8 rounded-full" style={{ background: FN_COLOR[f] }} />
            </th>
          ))}
          <th aria-hidden="true" className="w-28" />
        </tr>
      </thead>
      <tbody>
        {TASKS.map((t) => (
          <tr key={t} data-usage-row={t} className="border-b border-adm-line last:border-0">
            <th scope="row" className="p-0 font-normal">
              <button type="button" onClick={() => onOpen(t)} className="flex w-full items-center gap-10 py-12 pl-16 text-left text-15 font-semibold text-adm-ink hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-accent lg:pl-20">
                <TaskIcon t={t} size="sm" />
                <span className="min-w-0 flex-1 truncate">{TASK_SHORT[t]}</span>
              </button>
            </th>
            {FUNCTIONS.map((f) => (
              <td key={f} className="px-2 py-12 text-center">
                {TASK_USAGE[t][f] ? (
                  <span role="img" className="inline-block size-12 rounded-full" style={{ background: FN_COLOR[f] }} aria-label={`${FUNCTION_LABEL[f]} uses it`} />
                ) : (
                  <span className="inline-block size-12 rounded-full" style={{ boxShadow: 'inset 0 0 0 1.5px var(--color-adm-line)' }} aria-label="not used" role="img" />
                )}
              </td>
            ))}
            <td className="pr-12 text-adm-muted"><ChevronRight size={16} aria-hidden="true" /></td>
          </tr>
        ))}
      </tbody>
    </table>
    </>
  )
}

function UsageDetail({ t }: { t: Task }) {
  return (
    <DetailList
      rows={FUNCTIONS.map((f) => ({
        label: FUNCTION_LABEL[f],
        value: TASK_USAGE[t][f] ?? <span className="text-adm-muted">—</span>,
      }))}
    />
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
    <div data-tournament="" className="flex flex-col gap-24">
      <div className="rounded-16 border border-adm-s2/45 bg-adm-s2/10 p-16">
        <p className="flex items-center gap-6 text-15 font-semibold text-adm-serious-ink"><Swords size={16} aria-hidden /> What it is</p>
        <p className="mt-8 text-15 leading-[1.6] text-adm-ink">
          For each task, the candidate suppliers compete on real chapters. Each one is scored on quality (what people do and say after a chapter) and on cost; the best score is the <b>champion</b> and gets most of the traffic, the others keep a small share so they can still win. This is separate from the AKP tournaments, which compete content, not suppliers.
        </p>
        <p className="mt-10 text-15 font-semibold leading-[1.6] text-adm-ink">This page is a simulation. A real tournament needs the backend and real users.</p>
      </div>

      <div>
        <label htmlFor="hub-weight" className="flex flex-wrap items-center justify-between gap-8 text-15 font-semibold text-adm-ink">
          <span>Quality vs cost weight</span>
          <span className="tabular-nums text-adm-ink-2">quality {pct}% · cost {100 - pct}%</span>
        </label>
        <input id="hub-weight" type="range" min={0} max={100} step={5} value={pct} onChange={(e) => setW(Number(e.target.value) / 100)} className="mt-12 w-full accent-adm-s2" />
        <div className="mt-4 flex justify-between text-13 text-adm-muted"><span>Cheapest wins</span><span>Best quality wins</span></div>
      </div>

      <div className="grid grid-cols-2 gap-12">
        <div className="min-w-0 rounded-16 border border-adm-s3/45 bg-adm-s3/10 p-16">
          <p className="text-12 font-semibold uppercase tracking-[0.06em] text-adm-good-ink">Per chapter <Tag l="computed" /></p>
          <p className="mt-8 text-32 font-semibold leading-none tabular-nums text-adm-ink">{usd(effect.perChapter)}</p>
          <p className="mt-8 text-13 leading-[1.45] text-adm-ink-2">Cost per chapter (10 min). Today's estimate (Balanced option) {usd(effect.balancedPerChapter)} · {delta(effect.perChapter, effect.balancedPerChapter)}</p>
        </div>
        <div className="min-w-0 rounded-16 border border-adm-s5/40 bg-adm-s5/10 p-16">
          <p className="text-12 font-semibold uppercase tracking-[0.06em] text-adm-s5">Per StateFlip <Tag l="computed" /></p>
          <p className="mt-8 text-32 font-semibold leading-none tabular-nums text-adm-ink">{usd(effect.perFlip)}</p>
          <p className="mt-8 text-13 leading-[1.45] text-adm-ink-2">Cost per StateFlip (sleep model). Today's estimate (Balanced option) {usd(effect.balancedPerFlip)} · {delta(effect.perFlip, effect.balancedPerFlip)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-20">
        {MEDIA.map((m) => {
          const list = arms(m, w)
          return (
            <div key={m} data-task={m} className="flex min-w-0 flex-col gap-12">
              <h3 className="flex items-center gap-8 text-16 font-semibold text-adm-ink"><TaskIcon t={m} size="sm" /> {TASK_LABEL[m]}</h3>
              <ol className="flex flex-col gap-12">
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
                      <div className="h-full rounded-full" style={{ width: `${Math.max(2, a.score)}%`, background: i === 0 ? TASK_STYLE[m].color : tint(TASK_STYLE[m].color, 40) }} />
                    </div>
                    <p className="mt-6 text-12 tabular-nums text-adm-muted">quality {a.quality} (assumption) · {usd(a.cost)} a chapter (computed)</p>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <p className="text-15 leading-[1.6] text-adm-ink-2">
        Champions at this weight: {MEDIA.map((m) => `${TASK_LABEL[m]}: ${supplier(effect.champions[m]).name}`).join(' · ')}.
      </p>

      <Disclosure label="Scoring criteria and limits">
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
          <p className="text-15 leading-[1.6] text-adm-ink-2">Cost of the task in one 10-minute chapter, from the list price × the cost model’s usage <Tag l="computed" />. The cheapest candidate scores 100, the others (cheapest + 1¢) ÷ (their cost + 1¢); the 1¢ keeps a free option from zeroing every paid one <Tag l="assumption" />.</p>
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

/* -------------------------------------------------------------------- Page */

type View =
  | { k: 'task'; t: Task }
  | { k: 'supplier'; id: string; t: Task }
  | { k: 'matrix' }
  | { k: 'usage'; t: Task }
  | { k: 'sim' }

function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" data-drawer-back="" onClick={onClick} className={`-ml-6 inline-flex items-center gap-4 self-start rounded-8 px-6 py-4 text-14 font-semibold text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
      <ArrowLeft size={16} aria-hidden="true" /> {children}
    </button>
  )
}

/** A neutral 40px icon square for drawers that are not about one task or vendor. */
function DrawerGlyph({ Icon }: { Icon: LucideIcon }) {
  return (
    <span aria-hidden="true" className="flex size-40 items-center justify-center rounded-12 border border-adm-line bg-adm-hover text-adm-ink">
      <Icon size={20} strokeWidth={2} />
    </span>
  )
}

export function ApiHubPage() {
  const entries = useMemo(() => hubEntries(), [])
  const sum = hubSummary()
  const [view, setView] = useState<View | null>(null)
  const close = () => setView(null)

  let kicker = ''
  let title = ''
  let icon: ReactNode = null
  let body: ReactNode = null
  if (view?.k === 'task') {
    const list = entries.filter((e) => e.task === view.t)
    kicker = `${list.length} suppliers`
    title = TASK_LABEL[view.t]
    icon = <TaskIcon t={view.t} size="xl" />
    body = <SupplierRows list={list} onOpen={(id) => setView({ k: 'supplier', id, t: view.t })} />
  } else if (view?.k === 'supplier') {
    const e = entries.find((x) => x.id === view.id)!
    kicker = TASK_LABEL[e.task]
    title = e.name
    icon = <VendorAvatar e={e} size={40} />
    body = (
      <div className="flex flex-col gap-16">
        <BackButton onClick={() => setView({ k: 'task', t: view.t })}>{TASK_SHORT[view.t]}</BackButton>
        <SupplierDetail e={e} />
      </div>
    )
  } else if (view?.k === 'matrix') {
    kicker = 'Our plan · nothing is live'
    title = 'Who uses what'
    icon = <DrawerGlyph Icon={Waypoints} />
    body = <UsageMatrix onOpen={(t) => setView({ k: 'usage', t })} />
  } else if (view?.k === 'usage') {
    kicker = 'What each function uses'
    title = TASK_LABEL[view.t]
    icon = <TaskIcon t={view.t} size="xl" />
    body = (
      <div className="flex flex-col gap-16">
        <BackButton onClick={() => setView({ k: 'matrix' })}>Matrix</BackButton>
        <UsageDetail t={view.t} />
      </div>
    )
  } else if (view?.k === 'sim') {
    kicker = 'Simulation · A47'
    title = 'AI model tournament'
    icon = <DrawerGlyph Icon={Trophy} />
    body = <Tournament />
  }

  return (
    <div className={`${READ.page} flex flex-col gap-24 lg:gap-28`}>
      <header className="flex flex-col gap-8">
        <div className="flex items-center gap-10">
          <h1 className={READ.h1}>API Hub</h1>
          <RouteVersionTag />
          <InfoPop sum={sum} />
        </div>
        <p className={READ.body}>Who can do each AI job in our pipeline, and at what price. Nothing is connected yet: defaults are the cost model’s plan.</p>
      </header>

      <section aria-label="Tasks" className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-16">
        {TASKS.map((t) => (
          <TaskTile key={t} t={t} list={entries.filter((e) => e.task === t)} def={defaultOf(entries, t)} onOpen={() => setView({ k: 'task', t })} />
        ))}
      </section>

      <SupplierTable entries={entries} onOpen={(e) => setView({ k: 'supplier', id: e.id, t: e.task })} />

      <section aria-label="Who uses what and the tournament" className="grid grid-cols-1 items-start gap-16 lg:grid-cols-2">
        <UsageGlance onOpen={() => setView({ k: 'matrix' })} />
        <TournamentCard onOpen={() => setView({ k: 'sim' })} />
      </section>

      <DetailDrawer open={!!view} kicker={kicker} title={title} icon={icon} onClose={close}>
        {body}
      </DetailDrawer>
    </div>
  )
}
