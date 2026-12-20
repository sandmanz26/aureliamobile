import { Link } from 'react-router-dom'
import { ArrowRight, Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { inputClass, Panel, StatCard } from '../../components/ui'
import { downloadText } from '../../data/akpExport'
import { NAME_MAX_WORDS, UNIVERSAL_FUNCTIONS, type UniversalFunction } from '../../data/akpUniversal'
import { NAME_RULES } from '../naming/nameRules'
import { namingCsvRows, namingSummary, namingV2, type NamingRow } from '../naming/namingV2'
import { PreparedHeader } from '../PreparedHeader'
import { RELEASES } from '../../../versions/releases'
import { AKP3_PATH } from '../../data/akp3/akp3'

const fmt = (n: number) => n.toLocaleString('en-GB')
const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

type Filter = 'changed' | 'name' | 'id' | 'all'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'changed', label: 'Any change' },
  { id: 'name', label: 'Name fixed' },
  { id: 'id', label: 'Id changed' },
  { id: 'all', label: 'All AKPs' },
]
const PAGE = 50

const ID_WHAT: { fn: UniversalFunction; label: string; what: string }[] = [
  { fn: 'Business', label: 'Business', what: 'Function, layer, then one of the 18 Business dimensions, then the number.' },
  { fn: 'Wellness', label: 'Wellness', what: 'Function, layer, then the sub-branch (the level 2.1 adds), then the number.' },
  { fn: 'Product', label: 'Product, Brand, Analysis', what: 'Unchanged: 2.1 does not change their structure.' },
]

function Arrow() {
  return <ArrowRight size={12} className="shrink-0 text-adm-muted" aria-label="becomes" />
}

function RowCard({ r }: { r: NamingRow }) {
  return (
    <li className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12" data-naming-card>
      <div className="flex flex-wrap items-center gap-6 text-11 text-adm-muted">
        <span>{r.uFunction}</span>
        <span aria-hidden>·</span>
        <span>{r.v2Dimension}</span>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-6 text-13">
        <span className={r.nameFixed ? 'text-adm-ink-2 line-through decoration-adm-muted/60' : 'text-adm-ink'}>{r.name}</span>
        {r.nameFixed && (
          <>
            <Arrow />
            <span className="font-semibold text-adm-ink">{r.v2Name}</span>
          </>
        )}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-6 font-mono text-12">
        <span className="text-adm-ink-2">{r.uId}</span>
        {r.idChanged && (
          <>
            <Arrow />
            <span className="font-semibold text-adm-ink">{r.v2Id}</span>
          </>
        )}
      </div>
      {(r.nameFixed || r.idChanged) && (
        <p className="text-12 text-adm-muted">
          {[r.nameFixed ? r.nameReason : '', r.idChanged ? r.idReason : ''].filter(Boolean).join(' · ')}
        </p>
      )}
    </li>
  )
}

function BeforeAfter() {
  const rows = useMemo(() => namingV2(), [])
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('changed')
  const [fn, setFn] = useState<UniversalFunction | 'all'>('all')
  const [shown, setShown] = useState(PAGE)
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    return rows.filter((r) => {
      if (fn !== 'all' && r.uFunction !== fn) return false
      if (filter === 'changed' && !r.nameFixed && !r.idChanged) return false
      if (filter === 'name' && !r.nameFixed) return false
      if (filter === 'id' && !r.idChanged) return false
      if (!s) return true
      return `${r.name} ${r.v2Name} ${r.uId} ${r.v2Id} ${r.v2Dimension} ${r.id}`.toLowerCase().includes(s)
    })
  }, [rows, q, filter, fn])
  const page = hits.slice(0, shown)
  const exportCsv = () => downloadText('akp-naming-v2.csv', namingCsvRows(hits).map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n')
  return (
    <Panel
      id="before-after"
      title="Before → after"
      description="Every AKP: old name → new name, old id → new id, and why. Search by name, id or dimension."
      actions={
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 py-6 text-13 font-medium text-adm-ink hover:bg-adm-hover">
          <Download size={14} aria-hidden /> Export {fmt(hits.length)} as CSV
        </button>
      }
    >
      <div className="flex min-w-0 flex-col gap-8 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search names and ids</span>
          <Search size={14} className="pointer-events-none absolute top-1/2 left-10 -translate-y-1/2 text-adm-muted" aria-hidden />
          <input className={`${inputClass} pl-32`} value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE) }} placeholder="Search: sleep, BZ-TEC, PathAtlas…" />
        </label>
        <label className="min-w-0">
          <span className="sr-only">Function</span>
          <select className={inputClass} value={fn} onChange={(e) => { setFn(e.target.value as UniversalFunction | 'all'); setShown(PAGE) }}>
            <option value="all">All functions</option>
            {UNIVERSAL_FUNCTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-6" role="group" aria-label="Show">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => { setFilter(f.id); setShown(PAGE) }}
            className={`rounded-full border px-12 py-4 text-12 font-medium ${filter === f.id ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="text-12 text-adm-muted" aria-live="polite">
        {fmt(hits.length)} AKPs · showing {fmt(page.length)}
      </p>

      <ul className="flex min-w-0 flex-col gap-8 lg:hidden">
        {page.map((r) => (
          <RowCard key={r.uId} r={r} />
        ))}
      </ul>

      <div className="hidden min-w-0 overflow-x-auto lg:block">
        <table className="w-full text-left text-13">
          <thead className="text-11 uppercase tracking-wider text-adm-muted">
            <tr className="border-b border-adm-line">
              <th className="py-8 pr-12 font-medium">Old name</th>
              <th className="py-8 pr-12 font-medium">New name</th>
              <th className="py-8 pr-12 font-medium">Old id</th>
              <th className="py-8 pr-12 font-medium">New id</th>
              <th className="py-8 pr-12 font-medium">Dimension (2.1)</th>
              <th className="py-8 font-medium">Why</th>
            </tr>
          </thead>
          <tbody>
            {page.map((r) => (
              <tr key={r.uId} className="border-b border-adm-line align-top last:border-0">
                <td className="max-w-[280px] py-8 pr-12 text-adm-ink-2">{r.name}</td>
                <td className="py-8 pr-12 font-semibold text-adm-ink">{r.nameFixed ? r.v2Name : <span className="font-normal text-adm-muted">unchanged</span>}</td>
                <td className="py-8 pr-12 font-mono text-12 whitespace-nowrap text-adm-ink-2">{r.uId}</td>
                <td className="py-8 pr-12 font-mono text-12 whitespace-nowrap font-semibold text-adm-ink">{r.idChanged ? r.v2Id : <span className="font-normal text-adm-muted">unchanged</span>}</td>
                <td className="py-8 pr-12 text-adm-ink-2">{r.uFunction} · {r.v2Dimension}</td>
                <td className="max-w-[320px] py-8 text-12 text-adm-muted">{[r.nameFixed ? r.nameReason : '', r.idChanged ? r.idReason : ''].filter(Boolean).join(' · ') || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shown < hits.length && (
        <button type="button" onClick={() => setShown((s) => s + PAGE)} className="self-start rounded-8 border border-adm-line bg-adm-surface px-12 py-6 text-13 font-medium text-adm-ink hover:bg-adm-hover">
          Show {Math.min(PAGE, hits.length - shown)} more
        </button>
      )}
    </Panel>
  )
}

export function NamingV2Page() {
  const rows = useMemo(() => namingV2(), [])
  const s = useMemo(() => namingSummary(rows), [rows])
  const wl = s.byFunction.find((f) => f.fn === 'Wellness')!
  const bz = s.byFunction.find((f) => f.fn === 'Business')!
  return (
    <div className="flex flex-col gap-24">
      <PreparedHeader
        title="Universal naming v2"
        description="Every AKP under AKP proposal 2.1: the new universal ids, and a fixed name for every name that breaks the business owner’s naming rules. Computed from the live catalogue, which stays as it is."
      />
      {RELEASES.akp3 && (
        <p className="rounded-8 border border-adm-line bg-adm-surface px-12 py-8 text-13 text-adm-ink" data-naming-adopted>
          <span className="font-semibold">Adopted in AKP 3.0.</span> These ids and names are the ones <Link to={AKP3_PATH} className="underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">AKP 3.0</Link> and the AKPs page show; the live data keeps the old ones as fields.
        </p>
      )}

      <div className="grid min-w-0 grid-cols-2 gap-12 lg:grid-cols-4">
        <StatCard label="AKPs" value={fmt(s.total)} hint="same count as live" />
        <StatCard label="Ids that change" value={fmt(s.idsChanged)} hint={`Wellness ${fmt(wl.idsChanged)} + Business ${fmt(bz.idsChanged)}`} />
        <StatCard label="Names fixed" value={fmt(s.namesFixed)} hint="break at least one rule" />
        <StatCard label={`Names over ${NAME_MAX_WORDS} words`} value={fmt(s.overFourWords)} hint="today; all fixed" />
      </div>

      <Panel id="by-function" title="What changes, by function and dimension" description="AKPs, ids that change and names fixed. Open a function to see its dimensions; Business shows the dimensions of its 18 that hold AKPs today (two are still empty).">
        <div className="flex min-w-0 flex-col divide-y divide-adm-line">
          <div className="grid grid-cols-[1fr_repeat(3,56px)] gap-8 pb-8 text-11 font-medium uppercase tracking-wider text-adm-muted lg:grid-cols-[1fr_repeat(3,112px)]">
            <span>Function</span>
            <span className="text-right">AKPs</span>
            <span className="text-right">Ids</span>
            <span className="text-right">Names</span>
          </div>
          {s.byFunction.map((f) => (
            <details key={f.fn} className="group py-8">
              <summary className="grid cursor-pointer list-none grid-cols-[1fr_repeat(3,56px)] gap-8 text-13 lg:grid-cols-[1fr_repeat(3,112px)]">
                <span className="font-semibold text-adm-ink">
                  <span className="mr-4 inline-block text-adm-muted transition-transform group-open:rotate-90" aria-hidden>›</span>
                  {f.fn} <span className="font-normal text-adm-muted">· {f.dims.length} dimensions</span>
                </span>
                <span className="text-right tabular-nums">{fmt(f.total)}</span>
                <span className="text-right tabular-nums">{fmt(f.idsChanged)}</span>
                <span className="text-right tabular-nums">{fmt(f.namesFixed)}</span>
              </summary>
              <ul className="mt-6 flex flex-col gap-4 pl-16">
                {f.dims.map((d) => (
                  <li key={d.name} className="grid grid-cols-[1fr_repeat(3,56px)] gap-8 text-12 text-adm-ink-2 lg:grid-cols-[1fr_repeat(3,112px)]">
                    <span className="min-w-0 truncate">{d.name}</span>
                    <span className="text-right tabular-nums">{fmt(d.total)}</span>
                    <span className="text-right tabular-nums">{fmt(d.idsChanged)}</span>
                    <span className="text-right tabular-nums">{fmt(d.namesFixed)}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <div className="grid grid-cols-[1fr_repeat(3,56px)] gap-8 pt-8 text-13 font-semibold lg:grid-cols-[1fr_repeat(3,112px)]">
            <span>All</span>
            <span className="text-right tabular-nums">{fmt(s.total)}</span>
            <span className="text-right tabular-nums">{fmt(s.idsChanged)}</span>
            <span className="text-right tabular-nums">{fmt(s.namesFixed)}</span>
          </div>
        </div>
      </Panel>

      <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
        <Panel id="rules" title="The naming rules" description="From the business owner’s answers (1 Dec): plain English, no abbreviations, max 4 words; and one convention in every function (3 Dec).">
          <ul className="flex flex-col gap-12">
            {NAME_RULES.map((r) => (
              <li key={r.id} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline justify-between gap-8">
                  <h3 className="text-13 font-semibold text-adm-ink">{r.title}</h3>
                  <span className="text-12 tabular-nums text-adm-muted">{fmt(s.byRule[r.id])} names break it</span>
                </div>
                <p className="text-12 text-adm-ink-2"><span className="font-medium">Breaks it:</span> {r.check}</p>
                <p className="text-12 text-adm-ink-2"><span className="font-medium">Fix:</span> {r.fix}</p>
              </li>
            ))}
          </ul>
          <p className="text-12 text-adm-muted">A name can break more than one rule, so these counts add up to more than the {fmt(s.namesFixed)} names fixed. Singular nouns (“Trust”, not “Trusts”) are not checked by a rule; they need a person’s eye.</p>
        </Panel>
        <Panel id="ids" title="The universal id under 2.1" description="FUNCTION-LAYER-NUMBER stays; the level 2.1 adds sits before the number. The old id is kept beside it.">
          <ul className="flex flex-col gap-12">
            {ID_WHAT.map((f) => ({ ...f, row: rows.find((r) => r.uFunction === f.fn)! })).map((f) => (
              <li key={f.fn} className="flex flex-col gap-4">
                <h3 className="text-13 font-semibold text-adm-ink">{f.label}</h3>
                <div className="flex flex-wrap items-center gap-6 font-mono text-12">
                  <span className="rounded-4 bg-adm-hover px-6 py-2 text-adm-ink-2">{f.row.uId}</span>
                  <Arrow />
                  <span className="rounded-4 bg-adm-hover px-6 py-2 font-semibold text-adm-ink">{f.row.v2Id}</span>
                </div>
                <p className="text-12 text-adm-ink-2">{f.what}</p>
              </li>
            ))}
          </ul>
          <p className="text-12 text-adm-muted">Numbered in catalogue order inside each prefix, so the same catalogue always gets the same ids. Checked: no two AKPs share a new id, every AKP is mapped once, Business still holds {fmt(bz.total)}.</p>
        </Panel>
      </div>

      <BeforeAfter />
    </div>
  )
}
