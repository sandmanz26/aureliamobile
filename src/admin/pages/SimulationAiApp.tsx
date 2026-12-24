import { DoorOpen, MonitorSmartphone, NotebookPen, Undo2 } from 'lucide-react'
import type { AppCount, AppData } from '../data/simulation/appDay'
import { InfoTip } from './SimulationInfoTip'
import { SIM_CARD, SIM_H3, SIM_LABEL, SIM_TILE } from './simulationUi'

/** J492 / U378: the app side of an AI-coach iteration, in two blocks: where people went (Results) and the held notes (Next). */
function List({ rows, max }: { rows: { label: string; n: number; text: string }[]; max: number }) {
  return (
    <ul className="mt-10 flex flex-col gap-8">
      {rows.map((r) => (
        <li key={r.label} className="text-12">
          <span className="flex items-baseline justify-between gap-8"><span className="min-w-0 break-words text-adm-ink">{r.label}</span><span className="shrink-0 tabular-nums text-adm-ink-2">{r.text}</span></span>
          <span className="mt-4 block h-4 overflow-hidden rounded-full bg-adm-line"><span className="block h-full rounded-full bg-adm-gold" style={{ width: `${(100 * r.n) / max}%` }} /></span>
        </li>
      ))}
    </ul>
  )
}
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const times = (rows: AppCount[], n: number) => rows.slice(0, n).map((r) => ({ label: cap(r.what), n: r.n, text: `${r.n}×` }))
const top = (rows: AppCount[]) => Math.max(1, ...rows.map((r) => r.n))

export function AppWhere({ app, people, onNotes }: { app: AppData; people: number; onNotes: () => void }) {
  const t = app.totals
  return (
    <div className={`${SIM_CARD} min-w-0`} data-sim-app-where>
      <h3 className={SIM_H3}><MonitorSmartphone size={15} aria-hidden="true" /> Where they went in the app <InfoTip label="the app side">A model moves each person over a map of the real app (design v{app.version}), by rules from their traits. It never changes what the chat decided.</InfoTip></h3>
      <p className="mt-6 text-13 leading-[1.5] text-adm-ink-2">{t.sessions} visits and {t.taps} taps by {people} people. They saw {t.screensVisited} of {t.screensOnMap} screens. {t.early} visits ended before they got what they came for. If that was the chat or a practice, they came back and tried again.</p>
      <div className="mt-14 grid min-w-0 gap-x-24 gap-y-20 lg:grid-cols-3">
        <div className="min-w-0"><p className={SIM_LABEL}>Screens, by people who saw them</p><List rows={app.visited.slice(0, 9).map((v) => ({ label: cap(v.screen), n: v.people, text: `${v.people} of ${people}` }))} max={people} /></div>
        <div className="min-w-0"><p className={SIM_LABEL}><Undo2 size={12} aria-hidden="true" /> Detours, outside the chat</p><List rows={times(app.detours, 8)} max={top(app.detours)} /></div>
        <div className="min-w-0"><p className={SIM_LABEL}><DoorOpen size={12} aria-hidden="true" /> Where they gave up</p><List rows={times(app.leftOn, 4)} max={top(app.leftOn)} /><p className={`mt-16 ${SIM_LABEL}`}>Why</p><List rows={times(app.leftWhy, 5)} max={top(app.leftWhy)} /></div>
      </div>
      <button type="button" onClick={onNotes} className="mt-14 text-12 font-semibold text-adm-info-ink hover:underline">{app.notes.length} notes about the app’s screens on the Next iteration tab</button>
    </div>
  )
}

export function AppNotes({ app }: { app: AppData }) {
  return (
    <div className={`${SIM_CARD} min-w-0`} data-sim-app-notes>
      <h3 className={SIM_H3}><NotebookPen size={15} aria-hidden="true" /> Notes about the app’s screens <span className="rounded-full bg-adm-hover px-8 py-1 text-11 font-semibold text-adm-ink-2">held, nothing was changed</span></h3>
      <p className="mt-6 max-w-[760px] text-13 leading-[1.5] text-adm-ink-2">Where the made-up people stumbled in design v{app.version}. Clues for the product owner, not proof: the taps come from a model.</p>
      <ul className="mt-12 grid min-w-0 gap-12 md:grid-cols-2">
        {app.notes.map((n) => <li key={n.title} className={`${SIM_TILE} min-w-0`}><p className="text-13 font-semibold leading-[1.4] text-adm-ink">{n.title}</p><p className="mt-4 text-12 leading-[1.5] text-adm-ink-2">{n.text}</p></li>)}
      </ul>
      {app.neverOpened.length > 0 && <p className="mt-12 text-12 leading-[1.5] text-adm-ink-2"><b className="font-semibold text-adm-ink">Nobody opened:</b> {app.neverOpened.join(', ')}.</p>}
      {app.gate.notes.length > 0 && <p className="mt-8 text-12 leading-[1.5] text-adm-muted">{app.gate.notes.join(' ')}</p>}
    </div>
  )
}
