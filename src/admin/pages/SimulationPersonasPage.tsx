import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, Search, X } from 'lucide-react'
import { PageHeader } from '../components/ui'
import { DEFAULT_ITERATION, ITERATIONS, resolveIterationId, type SimData } from '../data/simulation/simulation'
import { buildPersonaSheet, type PersonaSheet, type Stat, type StatusKind } from '../data/simulation/personaSheet'
import {
  SOURCE_HELP, SOURCE_WORD, compareByGroup, directoryRow, filterRows, groupsOf, sourceKind, summaryOf,
  type DirectoryRow, type Group, type SortKey, type Tile,
} from '../data/simulation/personaDirectory'
import { SET_V2, V2_FILES, buildPersonaSheetV2, directoryRowV2, startOf, v2Tiles } from '../data/simulation/personasV2'

/**
 * J462 / U355: Personas (Admin → Wellness model → Personas, staging only, RELEASES.personaSheet). Replaces the J460
 * character-sheet dialog with a directory and a layered detail: a five-line summary, groups collapsed with a one-line
 * summary and a count, and every attribute with its meaning, key and source code in Expert view. Nothing is removed:
 * the layers only reorganise what personaSheet.ts builds. Light only, Figma tokens, Mulish; the gold is the one accent.
 */
const GOLD = 'linear-gradient(90deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)'
const STATUS_TONE: Record<StatusKind, string> = {
  active: 'bg-feedback-info/15 text-text-strong',
  flipped: 'bg-feedback-success/15 text-text-strong',
  paused: 'bg-feedback-warning/20 text-text-strong',
  dropped: 'bg-feedback-error/15 text-text-strong',
}
const STATUS_WORD: Record<StatusKind, string> = { active: 'Active', flipped: 'Flipped', paused: 'Paused for safety', dropped: 'Dropped' }
const field = 'h-36 min-w-0 rounded-8 border border-border-default bg-surface-default px-8 text-style-caption text-text-primary'

function Bar({ v }: { v: number }) {
  return (
    <span className="mt-4 block h-6 w-full overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
      <span className="block h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, v * 100))}%`, background: GOLD }} />
    </span>
  )
}

function StatusChip({ kind, label }: { kind: StatusKind; label: string }) {
  return <span className={`rounded-full px-8 py-1 text-[11px] font-bold ${STATUS_TONE[kind]}`} data-sheet-status={kind}>{label}</span>
}

/** Plain word first; the code it came from is in the tooltip (and written out in Expert view). */
function SourceChip({ code }: { code: string }) {
  const k = sourceKind(code)
  return (
    <span data-source={k} title={`${SOURCE_HELP[k]} · ${code}`} className={`shrink-0 rounded-full px-6 py-1 text-[10px] leading-[14px] font-semibold ${k === 'measured' ? 'bg-text-strong text-text-inverse' : k === 'research' ? 'bg-surface-sunken text-text-strong' : 'border border-border-default text-text-secondary'}`}>
      {SOURCE_WORD[k]}
    </span>
  )
}

function StatRow({ s, expert }: { s: Stat; expert: boolean }) {
  return (
    <li className="border-b border-border-subtle py-8 last:border-b-0" data-stat={s.key}>
      <div className="flex items-start justify-between gap-8">
        <span className="min-w-0 text-style-caption text-text-secondary">{s.label}</span>
        <SourceChip code={s.source} />
      </div>
      <p className={`mt-2 text-style-body-small font-semibold break-words ${s.out ? 'text-feedback-error' : 'text-text-strong'}`}>
        {s.value}
        {s.norm && <span className="ml-6 font-normal text-text-secondary">({s.norm})</span>}
      </p>
      {s.bar !== undefined && <Bar v={s.bar} />}
      {expert && (
        <div className="mt-2 text-style-caption-light text-text-secondary" data-expert>
          {s.meaning && <p>{s.meaning}</p>}
          <p className="break-words"><code className="text-[11px] text-text-primary">{s.key}</code> · source: {s.source}</p>
        </div>
      )}
    </li>
  )
}

function Radar({ sheet }: { sheet: PersonaSheet }) {
  const R = 80
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)] as const
  }
  const poly = (f: (i: number) => number) => sheet.bigFive.map((_, i) => pt(i, f(i)).join(',')).join(' ')
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-auto w-full max-w-[200px]" role="img" aria-label={`Big Five radar: ${sheet.bigFive.map((t) => `${t.label} ${t.v}`).join(', ')}`}>
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} points={poly(() => R * f)} fill="none" stroke="var(--color-border-default)" strokeWidth="1" />)}
      {sheet.bigFive.map((_, i) => <line key={i} x1="100" y1="100" x2={pt(i, R)[0]} y2={pt(i, R)[1]} stroke="var(--color-border-subtle)" />)}
      <polygon points={poly((i) => (R * sheet.bigFive[i].v) / 100)} fill="#F2B705" fillOpacity="0.4" stroke="#F2B705" strokeWidth="2" />
      {sheet.bigFive.map((t, i) => {
        const [x, y] = pt(i, R + 12)
        return <text key={t.k} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="700" fill="var(--color-text-strong)">{t.k}</text>
      })}
    </svg>
  )
}

function Mood({ path }: { path: number[] }) {
  if (path.length < 2) return null
  const w = 240
  const h = 48
  const pts = path.map((v, i) => `${(i / (path.length - 1)) * w},${h - (v / 10) * h}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="mt-8 h-48 w-full" role="img" aria-label={`Mood after each chapter: ${path.join(', ')}`}>
      <polyline points={pts} fill="none" stroke="#F2B705" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** One group: collapsed by default with a one-line summary and the number of attributes inside. */
function GroupSection({ g, s, open, onToggle, expert }: { g: Group; s: PersonaSheet; open: boolean; onToggle: () => void; expert: boolean }) {
  return (
    <section className="min-w-0 rounded-16 border border-border-subtle bg-surface-default" data-group={g.id}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-12 rounded-16 p-16 text-left hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-border-strong">
        <span className="min-w-0 flex-1">
          <span className="block text-style-label text-text-strong">{g.title} <span className="font-normal text-text-secondary">· {g.count}</span></span>
          <span className="mt-2 block text-style-caption text-text-secondary break-words">{g.summary}</span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`mt-2 shrink-0 text-icon-strong transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-16 pb-16">
          {g.id === 'now' && <Mood path={s.mood} />}
          {g.id === 'personality' && s.bigFive.length > 0 && <Radar sheet={s} />}
          {g.parts.map((p) => (
            <div key={p.id} className="mt-8" data-sheet-panel={p.id}>
              {g.parts.length > 1 && <h4 className="text-style-caption font-bold text-text-strong">{p.title}</h4>}
              {p.note && (expert || p.stats.length === 0) && <p className="mt-2 text-style-caption-light text-text-secondary">{p.note}</p>}
              <ul className="lg:grid lg:grid-cols-2 lg:gap-x-24">{p.stats.map((x) => <StatRow key={x.key} s={x} expert={expert} />)}</ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

/** The layered detail: summary, then groups, then (Expert view) every attribute's meaning, key and source. */
export function PersonaDetail({ sheet, start, expert, setExpert, compare, extra }: { sheet: PersonaSheet; start: string; expert: boolean; setExpert: (v: boolean) => void; compare?: ReactNode; extra?: { tiles?: Tile[]; now?: string; talk?: string } }) {
  const groups = useMemo(() => groupsOf(sheet), [sheet])
  const sm = useMemo(() => summaryOf(sheet, start, extra), [sheet, start, extra])
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const isOpen = (id: string) => expert || !!open[id]
  return (
    <div data-persona-detail={sheet.id}>
      <div className="flex min-w-0 items-center gap-12">
        <span className="flex size-56 shrink-0 items-center justify-center rounded-full text-style-title font-bold text-text-strong" style={{ background: GOLD }} aria-hidden="true">{sheet.name.slice(0, 2).toUpperCase()}</span>
        <div className="min-w-0">
          <h2 className="text-style-title-large text-text-strong">{sheet.name}</h2>
          <p className="mt-2 flex flex-wrap gap-4">
            <span className="rounded-full border border-border-default px-8 py-1 text-[11px] font-semibold text-text-primary">{sheet.need}</span>
            <StatusChip kind={sheet.status.kind} label={sheet.status.label} />
          </p>
        </div>
      </div>

      <dl className="mt-16 grid grid-cols-2 gap-8 lg:grid-cols-4" data-summary-tiles>
        {sm.tiles.map((t) => (
          <div key={t.label} className="min-w-0 rounded-12 bg-surface-sunken p-12" title={t.help}>
            <dt className="text-style-caption text-text-secondary">{t.label}</dt>
            <dd className="mt-2 text-[24px] leading-[30px] font-bold tabular-nums text-text-strong break-words">{t.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-16 space-y-6 text-style-body-small text-text-primary" data-summary>
        <li><b className="font-semibold text-text-strong">Who</b> · {sm.who}</li>
        <li><b className="font-semibold text-text-strong">Using the app</b> · {sm.app}</li>
        {sm.talk && <li><b className="font-semibold text-text-strong">How they talk</b> · {sm.talk}</li>}
        <li><b className="font-semibold text-text-strong">Now</b> · {sm.now}</li>
      </ul>

      <div className="mt-24 flex flex-wrap items-center justify-between gap-8">
        <h3 className="text-style-label text-text-strong">All attributes <span className="font-normal text-text-secondary">· {groups.reduce((n, g) => n + g.count, 0)} in {groups.length} groups</span></h3>
        <label className="inline-flex items-center gap-6 text-style-caption text-text-primary">
          <input type="checkbox" checked={expert} onChange={(e) => setExpert(e.target.checked)} data-expert-toggle /> Expert view
        </label>
      </div>
      {expert && <p className="mt-4 text-style-caption-light text-text-secondary">Expert view opens every group and shows each attribute's meaning, key and the exact source. Sources: measured = counted in the run; research = a published study or standard; assumption = chosen by the team.</p>}
      <div className="mt-8 flex flex-col gap-8">
        {groups.map((g) => <GroupSection key={g.id} g={g} s={sheet} expert={expert} open={isOpen(g.id)} onToggle={() => setOpen((o) => ({ ...o, [g.id]: !isOpen(g.id) }))} />)}
      </div>
      {compare}
    </div>
  )
}

function Compare({ a, b }: { a: PersonaSheet; b: PersonaSheet }) {
  const [all, setAll] = useState(false)
  const rows = useMemo(() => compareByGroup(a, b), [a, b])
  const shown = all ? rows : rows.filter((r) => !r.same)
  return (
    <section className="mt-16 min-w-0 rounded-16 border border-border-subtle bg-surface-default p-16" data-sheet-panel="compare">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h3 className="text-style-label text-text-strong">{a.name} and {b.name} <span className="font-normal text-text-secondary">· {rows.length - rows.filter((r) => r.same).length} differ of {rows.length}</span></h3>
        <label className="inline-flex items-center gap-6 text-style-caption text-text-primary"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show the same too</label>
      </div>
      <div className="mt-8 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-8 border-b border-border-default pb-4 text-style-caption font-bold text-text-strong"><span>Attribute</span><span>{a.name}</span><span>{b.name}</span></div>
      <ul>
        {shown.map((r, i) => (
          <li key={i} className="border-b border-border-subtle py-6 text-style-caption">
            {(i === 0 || shown[i - 1].group !== r.group) && <b className="mb-4 mt-8 block font-bold text-text-strong">{r.group}</b>}
            <span className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-8">
              <span className="min-w-0 break-words text-text-secondary">{r.label}</span>
              <span className={`min-w-0 break-words ${r.same ? 'text-text-primary' : 'font-semibold text-text-strong'}`}>{r.a}</span>
              <span className={`min-w-0 break-words ${r.same ? 'text-text-primary' : 'font-semibold text-text-strong'}`}>{r.b}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Card({ r, onOpen }: { r: DirectoryRow; onOpen: () => void }) {
  return (
    <li>
      <button type="button" onClick={onOpen} className="flex h-full w-full min-w-0 flex-col rounded-16 border border-border-subtle bg-surface-default p-16 text-left hover:border-border-strong focus-visible:outline-2 focus-visible:outline-border-strong" data-persona-card={r.id}>
        <span className="flex items-start justify-between gap-8">
          <span className="min-w-0">
            <span className="block text-style-title text-text-strong">{r.name} <span className="text-style-body-small font-normal text-text-secondary">{r.age}</span></span>
            <span className="mt-2 block text-style-caption text-text-secondary">{r.who}</span>
          </span>
          <StatusChip kind={r.status} label={r.statusLabel} />
        </span>
        <span className="mt-8 block text-style-caption font-semibold text-text-primary">{r.need}</span>
        <span className="mt-12 grid grid-cols-2 gap-8">
          {r.stats.map((x) => (
            <span key={x.label} className="min-w-0 rounded-8 bg-surface-sunken px-8 py-6">
              <span className="block text-[11px] leading-[14px] text-text-secondary">{x.label}</span>
              <span className="block text-style-body-small font-bold tabular-nums text-text-strong break-words">{x.value}</span>
            </span>
          ))}
        </span>
      </button>
    </li>
  )
}

/** The detail as a sheet over the directory: portalled (a transformed page would otherwise pin it to the page box). */
function DetailSheet({ children, label, onClose, note }: { children: ReactNode; label: string; onClose: () => void; note?: string }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end overflow-hidden bg-[rgba(28,26,23,0.45)] pt-[var(--staging-bar,0px)] font-[Mulish,sans-serif]" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} data-persona-sheet>
      <div className="h-full w-full max-w-[760px] overflow-y-auto overflow-x-hidden bg-background-default lg:rounded-l-24 lg:shadow-xl">
        <div className="h-6 w-full" style={{ background: GOLD }} />
        <div className="p-16 lg:p-32">
          <div className="flex justify-end">
            <button ref={closeRef} type="button" onClick={onClose} className="u-tap inline-flex items-center gap-4 rounded-full px-8 py-6 text-style-caption text-icon-strong hover:bg-surface-sunken" aria-label="Back to all personas"><X size={18} aria-hidden="true" /> Close</button>
          </div>
          {children}
          <p className="mt-16 text-style-caption-light text-text-secondary">{note ?? 'Every persona is fictional. Nothing here is copied: the numbers are read from persona-psychology.json, natural-use/*.json, the voices, timeline.ts, the iteration file, texting-norms.json and seriesB-report.json.'}</p>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function SimulationPersonasPage() {
  const [params, setParams] = useSearchParams()
  const set = (k: string, v: string) => setParams((q) => { const n = new URLSearchParams(q); if (v) n.set(k, v); else n.delete(k); return n }, { replace: true })
  const itId = resolveIterationId(params.get('it') ?? DEFAULT_ITERATION.id)
  const it = ITERATIONS.find((x) => x.id === itId) ?? DEFAULT_ITERATION
  const personaSet = params.get('set') === 'v2' ? 'v2' : 'v1'
  const v2 = personaSet === 'v2'
  const pid = params.get('p') ?? ''
  const vs = params.get('vs') ?? ''
  const expert = params.get('expert') === '1'
  const [data, setData] = useState<{ id: string; d: SimData } | null>(null)
  const [q, setQ] = useState('')
  const [need, setNeed] = useState('')
  const [status, setStatus] = useState('')
  const [band, setBand] = useState('')
  const [sort, setSort] = useState<SortKey>('name')

  useEffect(() => {
    let live = true
    it.load().then((d) => { if (live) setData({ id: it.id, d }) })
    return () => { live = false }
  }, [it])

  const d = data && data.id === it.id ? data.d : null
  // J469: set v1 is the people the iterations ran (status from the chosen iteration); set v2 is prepared for 9c on.
  const sheetsV1 = useMemo(() => (d ? d.personas.map((p) => ({ id: p.id, name: p.name, start: p.start, s: buildPersonaSheet(p, it), row: null as DirectoryRow | null, extra: undefined as undefined | { tiles: Tile[]; now: string; talk: string } })) : []), [d, it])
  const sheetsV2 = useMemo(() => V2_FILES.map((f) => {
    const s = buildPersonaSheetV2(f)
    const talk = s.panels.find((x) => x.id === 'texting')?.stats.find((x) => x.key === 'texting.voice')?.value ?? ''
    return { id: f.id, name: f.persona.name, start: startOf(f), s, row: directoryRowV2(f, s), extra: { tiles: v2Tiles(f), now: `Not run yet: set v2 is prepared for the 9th iteration on. ${f.persona.v1 ? 'Upgraded from set v1.' : 'New in set v2.'}`, talk } }
  }), [])
  const sheets = v2 ? sheetsV2 : sheetsV1
  const rows = useMemo(() => (v2 ? sheetsV2.map((x) => x.row!) : sheetsV1.map((x) => directoryRow(d!.personas.find((p) => p.id === x.id)!, x.s))), [v2, sheetsV1, sheetsV2, d])
  const shown = filterRows(rows, { q, need, status: v2 ? '' : status, band }, sort)
  const needs = [...new Set(rows.map((r) => r.need))].sort()
  const cur = sheets.find((x) => x.id === pid)
  const other = sheets.find((x) => x.id === vs)
  const cov = SET_V2.coverage

  return (
    <div className="font-[Mulish,sans-serif]">
      <PageHeader
        title="Personas"
        eyebrow="Simulation"
        description="The made-up people the Simulation Board runs. Find one, read the summary, open a group for the detail."
        actions={
          <Link to={`/admin/simulation?it=${it.id}`} className="inline-flex h-30 items-center gap-4 rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover">
            <ArrowLeft size={13} aria-hidden="true" /> Simulation Board
          </Link>
        }
      />
      <div className="mt-16 flex flex-wrap items-center gap-8" role="group" aria-label="Persona set" data-persona-set={personaSet}>
        {(['v1', 'v2'] as const).map((k) => (
          <button key={k} type="button" aria-pressed={personaSet === k} onClick={() => setParams((q2) => { const n = new URLSearchParams(q2); if (k === 'v2') n.set('set', 'v2'); else n.delete('set'); n.delete('p'); n.delete('vs'); return n }, { replace: true })}
            className={`h-32 rounded-full border px-12 text-style-caption font-semibold ${personaSet === k ? 'border-text-strong bg-text-strong text-text-inverse' : 'border-border-default bg-surface-default text-text-primary hover:bg-surface-sunken'}`} data-set-button={k}>
            {k === 'v1' ? `Set v1 · ${sheetsV1.length || 10} people, runs 1st–9b` : `Set v2 · ${SET_V2.personas.length} people, from 9c`}
          </button>
        ))}
      </div>
      {v2 && (
        <div className="mt-12 rounded-12 bg-surface-sunken p-12 text-style-caption text-text-primary" data-v2-summary>
          <p><b className="font-semibold text-text-strong">Set v2, prepared, not run.</b> {SET_V2.personas.filter((x) => x.v1).length} people upgraded from v1 and {SET_V2.personas.filter((x) => !x.v1).length} new. Main needs cover {cov.after.primaryFamilies} of 19 need families ({cov.before.primaryFamilies} before), {cov.after.allFamilies} of 19 with second needs. Edge cases: {Object.keys(cov.after.roles).filter((r) => cov.after.roles[r].length).length} of {Object.keys(cov.after.roles).length}. Set v1 is unchanged; the 1st to 8th and 9b keep it.</p>
        </div>
      )}
      <div className={`mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 ${v2 ? 'lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]' : 'lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_minmax(0,1fr)]'}`}>
        <label className="relative flex min-w-0 items-center">
          <span className="sr-only">Search personas</span>
          <Search size={14} aria-hidden="true" className="absolute left-8 text-icon-secondary" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, work, need" className={`${field} w-full pl-28`} data-persona-search />
        </label>
        {!v2 && (
          <label className="flex min-w-0 flex-col"><span className="sr-only">Iteration</span>
            <select className={field} value={it.id} onChange={(e) => set('it', e.target.value)} aria-label="Iteration (status)">{ITERATIONS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
          </label>
        )}
        <select className={field} value={need} onChange={(e) => setNeed(e.target.value)} aria-label="Need"><option value="">Any need</option>{needs.map((n) => <option key={n}>{n}</option>)}</select>
        {!v2 && <select className={field} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="">Any status</option>{(Object.keys(STATUS_WORD) as StatusKind[]).map((k) => <option key={k} value={k}>{STATUS_WORD[k]}</option>)}</select>}
        <select className={field} value={band} onChange={(e) => setBand(e.target.value)} aria-label="Age"><option value="">Any age</option>{['under 30', '30–44', '45+'].map((b) => <option key={b}>{b}</option>)}</select>
        <select className={field} value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort"><option value="name">Sort: name</option><option value="age">Sort: age</option><option value="progress">Sort: furthest</option><option value="mood">Sort: mood gained</option></select>
      </div>

      {!v2 && !d ? (
        <p className="mt-16 text-13 text-adm-muted">Loading {it.label}…</p>
      ) : (
        <>
          <p className="mt-12 text-style-caption text-text-secondary">{shown.length} of {rows.length} personas · {v2 ? 'set v2, not run yet' : `status in ${it.label}`}</p>
          <ul className="mt-8 grid grid-cols-1 gap-12 sm:grid-cols-2 xl:grid-cols-3" data-persona-directory>
            {shown.map((r) => <Card key={r.id} r={r} onOpen={() => set('p', r.id)} />)}
          </ul>
        </>
      )}

      {cur && (
        <DetailSheet label={`${cur.s.name}: persona`} note={v2 ? 'Every persona is fictional and lives only in the simulation. Set v2 is read from docs/simulation/personas/v2/generated (built from personas.mjs by build.mjs; derived numbers by the A-psych and natural-use formulas). Not run by any iteration yet.' : undefined} onClose={() => setParams((q2) => { const n = new URLSearchParams(q2); n.delete('p'); n.delete('vs'); return n }, { replace: true })}>
          <PersonaDetail
            key={`${personaSet}-${cur.id}`}
            sheet={cur.s}
            start={cur.start}
            extra={cur.extra}
            expert={expert}
            setExpert={(v) => set('expert', v ? '1' : '')}
            compare={
              <div className="mt-24">
                <label className="flex min-w-0 flex-col gap-2 text-style-caption text-text-secondary sm:max-w-[280px]">Compare with
                  <select className={field} value={vs} onChange={(e) => set('vs', e.target.value)} data-sheet-compare>
                    <option value="">No one</option>
                    {sheets.filter((x) => x.id !== cur.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                </label>
                {other && <Compare a={cur.s} b={other.s} />}
              </div>
            }
          />
        </DetailSheet>
      )}
    </div>
  )
}

export default SimulationPersonasPage
