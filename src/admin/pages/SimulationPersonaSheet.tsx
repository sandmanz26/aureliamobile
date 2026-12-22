import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { ITERATIONS, type IterationEntry, type SimData } from '../data/simulation/simulation'
import { buildPersonaSheet, compareRows, type Panel, type PersonaSheet, type Stat, type StatusKind } from '../data/simulation/personaSheet'

/**
 * J459 / U352: the persona character sheet, like a character in a game: portrait, traits, grouped stats and the status
 * in the chosen iteration. Admin only, staging only (RELEASES.personaSheet). Light only, Figma tokens, Mulish; the gold
 * gradient is the one accent. Data: personaSheet.ts (reads the files, copies nothing).
 */
const GOLD = 'linear-gradient(90deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)'
const STATUS_TONE: Record<StatusKind, string> = {
  active: 'bg-feedback-info/15 text-text-strong',
  flipped: 'bg-feedback-success/15 text-text-strong',
  paused: 'bg-feedback-warning/20 text-text-strong',
  dropped: 'bg-feedback-error/15 text-text-strong',
}

function Bar({ v }: { v: number }) {
  return (
    <span className="mt-4 block h-6 w-full overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
      <span className="block h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, v * 100))}%`, background: GOLD }} />
    </span>
  )
}

function SourceChip({ s }: { s: string }) {
  const measured = s.startsWith('measured')
  return (
    <span className={`shrink-0 rounded-full px-6 py-1 text-[10px] leading-[14px] font-semibold ${measured ? 'bg-text-strong text-text-inverse' : 'border border-border-default text-text-secondary'}`} title={measured ? s : `Assumption ${s}: chosen, not measured`}>
      {measured ? 'measured' : s}
    </span>
  )
}

function StatRow({ s }: { s: Stat }) {
  return (
    <li className="border-b border-border-subtle py-8 last:border-b-0" data-stat={s.key}>
      <div className="flex items-start justify-between gap-8">
        <span className="min-w-0 text-style-caption text-text-secondary">{s.label}</span>
        <SourceChip s={s.source} />
      </div>
      <p className={`mt-2 text-style-body-small font-semibold break-words ${s.out ? 'text-feedback-error' : 'text-text-strong'}`}>
        {s.value}
        {s.norm && <span className="ml-6 font-normal text-text-secondary">({s.norm})</span>}
      </p>
      {s.bar !== undefined && <Bar v={s.bar} />}
      {s.meaning && <p className="mt-2 text-style-caption-light text-text-secondary">{s.meaning}</p>}
    </li>
  )
}

function PanelCard({ p, wide }: { p: Panel; wide?: boolean }) {
  return (
    <section className={`min-w-0 rounded-16 border border-border-subtle bg-surface-default p-16 ${wide ? 'lg:col-span-2' : ''}`} data-sheet-panel={p.id}>
      <h3 className="text-style-label text-text-strong">{p.title}</h3>
      {p.note && <p className="mt-4 text-style-caption-light text-text-secondary">{p.note}</p>}
      <ul className={`mt-8 ${wide ? 'lg:grid lg:grid-cols-3 lg:gap-x-24' : ''}`}>
        {p.stats.map((s) => <StatRow key={s.key} s={s} />)}
      </ul>
    </section>
  )
}

/** The Big Five as a pentagon: 0 at the centre, 100 at the rim. */
function Radar({ sheet }: { sheet: PersonaSheet }) {
  const R = 80
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)] as const
  }
  const poly = (f: (i: number) => number) => sheet.bigFive.map((_, i) => pt(i, f(i)).join(',')).join(' ')
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-auto w-full max-w-[220px]" role="img" aria-label={`Big Five radar: ${sheet.bigFive.map((t) => `${t.label} ${t.v}`).join(', ')}`}>
      <defs>
        <linearGradient id="sheet-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFE682" /><stop offset="0.55" stopColor="#F2B705" /><stop offset="1" stopColor="#FF881B" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} points={poly(() => R * f)} fill="none" stroke="var(--color-border-default)" strokeWidth="1" />)}
      {sheet.bigFive.map((_, i) => <line key={i} x1="100" y1="100" x2={pt(i, R)[0]} y2={pt(i, R)[1]} stroke="var(--color-border-subtle)" />)}
      <polygon points={poly((i) => (R * sheet.bigFive[i].v) / 100)} fill="url(#sheet-gold)" fillOpacity="0.55" stroke="#F2B705" strokeWidth="2" />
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

function Header({ s }: { s: PersonaSheet }) {
  const initials = s.name.slice(0, 2).toUpperCase()
  return (
    <div className="flex min-w-0 flex-1 items-center gap-16">
      <span className="flex size-64 shrink-0 items-center justify-center rounded-full text-style-title font-bold text-text-strong lg:size-80" style={{ background: GOLD }} aria-hidden="true">{initials}</span>
      <div className="min-w-0">
        <h2 className="text-style-title-large text-text-strong">{s.name}</h2>
        <p className="text-style-body-small text-text-secondary">{s.age} · {s.job}</p>
        <p className="mt-6 flex flex-wrap gap-4">
          {s.mbti && <span className="rounded-4 bg-text-strong px-6 py-1 text-[11px] font-bold tracking-wide text-text-inverse">{s.mbti}</span>}
          <span className="rounded-full border border-border-default px-8 py-1 text-[11px] font-semibold text-text-primary">{s.need}</span>
          <span className={`rounded-full px-8 py-1 text-[11px] font-bold ${STATUS_TONE[s.status.kind]}`} data-sheet-status={s.status.kind}>{s.status.label}</span>
        </p>
      </div>
    </div>
  )
}

export function PersonaSheetDialog({ d, it, personaId, onClose }: { d: SimData; it: IterationEntry; personaId: string; onClose: () => void }) {
  const [itId, setItId] = useState(it.id)
  const [data, setData] = useState<{ id: string; d: SimData }>({ id: it.id, d })
  const [pid, setPid] = useState(personaId)
  const [vs, setVs] = useState('')
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (itId === data.id) return
    let live = true
    ITERATIONS.find((x) => x.id === itId)?.load().then((nd) => { if (live) setData({ id: itId, d: nd }) })
    return () => { live = false }
  }, [itId, data.id])

  useEffect(() => {
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  const entry = ITERATIONS.find((x) => x.id === data.id) ?? it
  const sheetFor = (id: string) => {
    const p = data.d.personas.find((x) => x.id === id)
    return p ? buildPersonaSheet(p, entry) : null
  }
  const s = sheetFor(pid)
  const other = vs ? sheetFor(vs) : null
  const rows = s && other ? compareRows(s, other) : []

  const status = s?.panels.find((p) => p.id === 'status')
  const rest = s?.panels.filter((p) => p.id !== 'status') ?? []
  const select = 'min-w-0 rounded-8 border border-border-default bg-surface-default px-8 py-6 text-style-caption text-text-primary'

  return createPortal(
    <div className="fixed inset-0 z-[80] pt-[var(--staging-bar,0px)] overflow-y-auto overflow-x-hidden bg-[rgba(28,26,23,0.45)] font-[Mulish,sans-serif]" role="dialog" aria-modal="true" aria-label={s ? `${s.name}: character sheet` : 'Character sheet'} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} data-persona-sheet>
      <div className="mx-auto min-h-full w-full max-w-[1120px] bg-background-default lg:my-24 lg:min-h-0 lg:rounded-24 lg:shadow-xl">
        <div className="h-6 w-full lg:rounded-t-24" style={{ background: GOLD }} />
        <div className="p-16 lg:p-32">
          <div className="flex items-start justify-between gap-12">
            {s ? <Header s={s} /> : <p className="text-style-body text-text-secondary">This persona is not in this iteration.</p>}
            <button ref={closeRef} type="button" onClick={onClose} className="u-tap rounded-full p-8 text-icon-strong hover:bg-surface-sunken" aria-label="Close character sheet"><X size={20} /></button>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <label className="flex min-w-0 flex-col gap-2 text-style-caption text-text-secondary">Persona
              <select className={select} value={pid} onChange={(e) => setPid(e.target.value)}>
                {data.d.personas.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-style-caption text-text-secondary">Iteration (status)
              <select className={select} value={itId} onChange={(e) => setItId(e.target.value)} data-sheet-iteration>
                {ITERATIONS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-style-caption text-text-secondary">Compare with
              <select className={select} value={vs} onChange={(e) => setVs(e.target.value)} data-sheet-compare>
                <option value="">No one</option>
                {data.d.personas.filter((p) => p.id !== pid).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </div>
          {itId !== data.id && <p className="mt-8 text-style-caption text-text-secondary">Loading the iteration…</p>}

          {s && (
            <>
              <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <section className="min-w-0 rounded-16 border border-border-subtle bg-surface-default p-16" data-sheet-panel="traits">
                  <h3 className="text-style-label text-text-strong">Traits <span className="font-normal text-text-secondary">· Big Five, 0–100, 50 = average adult</span></h3>
                  {s.why && <p className="mt-4 text-style-caption-light text-text-secondary">{s.why}</p>}
                  <div className="mt-8 grid grid-cols-1 items-center gap-12 sm:grid-cols-[minmax(0,1fr)_200px]">
                    <ul>
                      {s.bigFive.map((t) => (
                        <li key={t.k} className="py-4">
                          <div className="flex justify-between text-style-caption"><span className="font-semibold text-text-strong">{t.label}</span><span className="tabular-nums text-text-primary">{t.v}</span></div>
                          <Bar v={t.v / 100} />
                          <p className="mt-2 text-style-caption-light text-text-secondary">{t.meaning}</p>
                        </li>
                      ))}
                    </ul>
                    {s.bigFive.length > 0 && <Radar sheet={s} />}
                  </div>
                </section>
                {status && (
                  <section className="min-w-0 rounded-16 border border-border-subtle bg-surface-default p-16" data-sheet-panel="status">
                    <h3 className="text-style-label text-text-strong">{status.title}</h3>
                    <Mood path={s.mood} />
                    <ul className="mt-4 sm:grid sm:grid-cols-2 sm:gap-x-16">{status.stats.map((x) => <StatRow key={x.key} s={x} />)}</ul>
                  </section>
                )}
              </div>

              <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2">
                {rest.map((p) => <PanelCard key={p.id} p={p} />)}
              </div>

              {other && (
                <section className="mt-12 min-w-0 rounded-16 border border-border-subtle bg-surface-default p-16" data-sheet-panel="compare">
                  <h3 className="text-style-label text-text-strong">{s.name} and {other.name}</h3>
                  <div className="mt-8 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-8 border-b border-border-default pb-4 text-style-caption font-bold text-text-strong">
                    <span>Stat</span><span>{s.name}</span><span>{other.name}</span>
                  </div>
                  <ul>
                    {rows.map((r, i) => (
                      <li key={i} className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-8 border-b border-border-subtle py-6 text-style-caption">
                        <span className="min-w-0 break-words text-text-secondary">{r.panel} · {r.label}</span>
                        <span className={`min-w-0 break-words ${r.a !== r.b ? 'font-semibold text-text-strong' : 'text-text-primary'}`}>{r.a}{r.aBar !== undefined && <Bar v={r.aBar} />}</span>
                        <span className={`min-w-0 break-words ${r.a !== r.b ? 'font-semibold text-text-strong' : 'text-text-primary'}`}>{r.b}{r.bBar !== undefined && <Bar v={r.bBar} />}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <p className="mt-16 text-style-caption-light text-text-secondary">
                Every persona is fictional. Sources: A-psych persona-psychology.json · A-use natural-use/{s.id}.json · A-voice voices · A-routine timeline.ts · A-persona and measured: the iteration file · texting-norms.json · seriesB-report.json. Assumptions are chosen, not measured.
              </p>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default PersonaSheetDialog
