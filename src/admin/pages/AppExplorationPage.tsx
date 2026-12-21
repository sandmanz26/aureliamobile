import { CheckSquare, Info, ListChecks, Map as MapIcon, PlayCircle } from 'lucide-react'
import { Suspense, lazy } from 'react'
import { PageHeader } from '../components/ui'
import { Link } from 'react-router-dom'
import { APP_MAP_SUMMARY, BOARD_APP_RUN, READINESS, prepDocs } from './appExploration'

/**
 * App exploration · preparation (U344, J451): its own staging-only page, apart from the Simulation
 * Board. Hosts the real-app replay of the J449 dry run, the app map summary and the readiness list.
 * Not an iteration; nothing here feeds the board.
 */
const AppReplay = lazy(() => import('./SimulationAppReplay').then((m) => ({ default: m.AppReplay })))

const CARD = 'rounded-12 border border-adm-line bg-adm-surface p-12'
const HEAD = 'mb-8 flex items-center gap-6 text-12 font-semibold uppercase tracking-[0.04em] text-adm-muted'

export function AppExplorationPage() {
  return (
    <div className="min-w-0" data-app-exploration="">
      <PageHeader title="App exploration · preparation" description="People using the real app, not only the chat. A dry run to get ready; not an iteration." />
      <div className="mb-12 flex flex-wrap items-center gap-6">
        <span className="rounded-full border border-dashed border-[#B86E00]/50 bg-[#FFF6E5] px-8 py-2 text-12 font-semibold text-[#8A5200]">Preparation · dry run, not an iteration</span>
        {prepDocs.map((d) => (
          <a key={d.file} href={d.href} target="_blank" rel="noreferrer" title={d.tip} className="inline-flex items-center gap-4 rounded-full border border-adm-line px-8 py-2 text-12 text-adm-ink-2 hover:bg-adm-hover" data-prep-doc={d.file}>
            <Info size={12} aria-hidden="true" /> {d.label}
          </a>
        ))}
        <Link to={BOARD_APP_RUN} className="inline-flex items-center gap-4 rounded-full border border-adm-line px-8 py-2 text-12 font-medium text-adm-ink hover:bg-adm-hover" data-board-app-run="">
          <PlayCircle size={12} aria-hidden="true" /> Dry run on the Simulation Board (app and chat)
        </Link>
      </div>
      <div className="mb-12 grid gap-12 lg:grid-cols-2">
        <section className={CARD} aria-label="App map" data-app-map="">
          <h2 className={HEAD}><MapIcon size={12} aria-hidden="true" /> App map · v{APP_MAP_SUMMARY.uiVersion}</h2>
          <dl className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {APP_MAP_SUMMARY.stats.map((s) => (
              <div key={s.label} className="rounded-8 bg-adm-hover px-8 py-6">
                <dt className="text-12 text-adm-muted">{s.label}</dt>
                <dd className="text-[20px] font-semibold tabular-nums text-adm-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-12 text-adm-muted">Generated from the real app by <code>map.mjs</code> at {APP_MAP_SUMMARY.viewport}.</p>
        </section>
        <section className={CARD} aria-label="Readiness" data-readiness="">
          <h2 className={HEAD}><ListChecks size={12} aria-hidden="true" /> Before the first run · {READINESS.filter((r) => r.done).length}/{READINESS.length}</h2>
          <ol className="grid gap-4">
            {READINESS.map((r, i) => (
              <li key={r.item} className="flex items-start gap-6 text-12 text-adm-ink">
                <CheckSquare size={13} aria-hidden="true" className={`mt-1 shrink-0 ${r.done ? 'text-[#2E7D32]' : 'text-adm-line'}`} />
                <span className="w-16 shrink-0 tabular-nums text-adm-muted">{i + 1}</span>
                <span className="min-w-0 flex-1">{r.item}</span>
                <span className="shrink-0 tabular-nums text-adm-muted">{r.size}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <section className={CARD} aria-label="Replay">
        <h2 className={HEAD}><PlayCircle size={12} aria-hidden="true" /> Replay · the real app</h2>
        <Suspense fallback={<p className="text-12 text-adm-muted">Loading the app replay…</p>}><AppReplay /></Suspense>
      </section>
    </div>
  )
}
