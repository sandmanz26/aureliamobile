import { NotebookPen } from 'lucide-react'
import type { HeldNotes } from '../../sim/app/merged'

/**
 * J458 (READINESS item 9): the app run's held notes on the Simulation Board, admin and staging only (the board is
 * behind RELEASES.simulationBoard). UI findings from the app model, shown as notes, never as changes to the consumer
 * app (standing rule). Read from the run's sample (`src/sim/app/samples/<key>.json`, written by lib/app/run.mjs from
 * the same object as `held-notes.json`).
 */
export function HeldNotesCard({ notes }: { notes: HeldNotes }) {
  const dead = Object.entries(notes.deadTapsByScreen).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const max = Math.max(1, ...dead.map(([, n]) => n))
  const edge = Object.entries(notes.edgeOnly.taps).sort((a, b) => b[1] - a[1])
  return (
    <section className="mt-12 rounded-12 border border-adm-line bg-adm-surface p-12" aria-label="Held notes" data-held-notes="">
      <h2 className="mb-6 flex items-center gap-6 text-12 font-semibold uppercase tracking-[0.04em] text-adm-muted">
        <NotebookPen size={12} aria-hidden="true" /> Held notes · this app run
      </h2>
      <p className="mb-10 text-12 text-adm-ink-2">{notes.about}</p>
      <div className="grid gap-12 lg:grid-cols-3">
        <div className="min-w-0">
          <h3 className="mb-6 text-12 font-semibold text-adm-ink">Dead taps by screen</h3>
          {dead.length ? (
            <ul className="grid gap-4" data-held-dead="">
              {dead.map(([page, n]) => (
                <li key={page} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-8 text-12">
                  <span className="min-w-0">
                    <code className="block truncate text-adm-ink">{page}</code>
                    <span className="mt-2 block h-4 rounded-full bg-[#F2B705]" style={{ width: `${Math.round((n / max) * 100)}%` }} aria-hidden="true" />
                  </span>
                  <span className="tabular-nums text-adm-muted">{n}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-12 text-adm-muted">None.</p>}
        </div>
        <div className="min-w-0">
          <h3 className="mb-6 text-12 font-semibold text-adm-ink">Map coverage · taps on edges the screen read missed</h3>
          {edge.length ? (
            <ul className="grid gap-4" data-held-edge="">
              {edge.map(([k, n]) => <li key={k} className="flex justify-between gap-8 text-12"><code className="min-w-0 break-words text-adm-ink">{k}</code><span className="tabular-nums text-adm-muted">{n}</span></li>)}
            </ul>
          ) : <p className="text-12 text-adm-muted" data-held-edge="0">None: every tap was on an element the map read on its screen.</p>}
        </div>
        <div className="min-w-0">
          <h3 className="mb-6 text-12 font-semibold text-adm-ink">Screens nobody reached</h3>
          {notes.neverReached.length ? (
            <ul className="flex flex-wrap gap-4" data-held-never="">
              {notes.neverReached.map((p) => <li key={p}><code className="rounded-full bg-adm-hover px-8 py-2 text-12 text-adm-ink">{p}</code></li>)}
            </ul>
          ) : <p className="text-12 text-adm-muted">None.</p>}
        </div>
      </div>
    </section>
  )
}
