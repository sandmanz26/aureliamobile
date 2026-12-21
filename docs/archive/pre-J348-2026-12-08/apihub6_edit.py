p='src/admin/pages/ApiHubPage.tsx'
s=open(p).read()
a=s.index('function TaskTile(')
b=s.index('function FnLegend()')
new=r'''/** What each task does in our pipeline, one short line for the tile. */
const TASK_DOES: Record<Task, string> = {
  script: 'Writes each chapter script from the brief',
  voice: 'Reads the script aloud as the guide’s voice',
  music: 'Scores the bed under each chapter',
  image: 'Draws the cover and scene art',
  video: 'Animates scenes for video chapters',
  analysis: 'Reads check-ins and learns what worked',
  embeddings: 'Finds the right AKPs for a brief',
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
  return isMedia(t) ? `Default: ${def.name} · ~${usd(mediaCostWith(t, def.id))} a chapter` : `Default: ${def.name}`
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
      className={`group flex min-w-0 flex-col gap-10 rounded-16 border p-14 text-left transition-colors lg:p-16 ${focusCls}`}
      style={{ background: tint(c, 7), borderColor: tint(c, 28) } as CSSProperties}
    >
      <span className="flex items-start gap-10">
        <TaskIcon t={t} size="md" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-16 font-semibold leading-[1.25] text-adm-ink">{TASK_SHORT[t]}</span>
          <span className="truncate text-12 leading-[1.35] text-adm-muted">{statusLine(list)}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end">
          <span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{list.length}</span>
          <span className="mt-2 text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">suppliers</span>
        </span>
      </span>
      <span className="line-clamp-2 text-13 leading-[1.4] text-adm-ink-2">{TASK_DOES[t]}</span>
      <span className="truncate text-12 font-medium leading-[1.35] text-adm-ink" title={dl}>{dl}</span>
    </button>
  )
}

/** Every supplier, grouped by task: a table on desktop, rows on a phone. Each row opens its card. */
function SupplierTable({ entries, onOpen }: { entries: HubEntry[]; onOpen: (e: HubEntry) => void }) {
  return (
    <section aria-labelledby="hub-all" className="flex flex-col gap-12">
      <div className="flex flex-col gap-4">
        <h2 id="hub-all" className="text-20 font-semibold leading-[1.2] text-adm-ink">All suppliers</h2>
        <p className="text-14 leading-[1.5] text-adm-ink-2">Every supplier we price, by task. Tap a row for its source, pipeline step and integration checklist.</p>
      </div>
      <div className="overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
        <table className="w-full table-fixed text-left text-14">
          <caption className="sr-only">All suppliers, grouped by task, with vendor, price and status</caption>
          <thead className="hidden lg:table-header-group">
            <tr className="border-b border-adm-line">
              <th scope="col" className={`w-[15%] px-16 py-10 ${label12} text-adm-muted`}>Task</th>
              <th scope="col" className={`w-[26%] px-12 py-10 ${label12} text-adm-muted`}>Supplier</th>
              <th scope="col" className={`w-[15%] px-12 py-10 ${label12} text-adm-muted`}>Vendor</th>
              <th scope="col" className={`px-12 py-10 ${label12} text-adm-muted`}>Price</th>
              <th scope="col" className={`w-[19%] px-12 py-10 ${label12} text-adm-muted`}>Status</th>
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
                    className={`cursor-pointer align-top hover:bg-adm-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-adm-accent ${i % 2 ? 'bg-adm-hover/50' : ''}`}
                  >
                    <td className="hidden px-16 py-10 lg:table-cell">
                      {i === 0 && (
                        <span className="flex items-center gap-8 font-semibold text-adm-ink">
                          <TaskIcon t={t} size="sm" /> {TASK_SHORT[t]}
                        </span>
                      )}
                    </td>
                    <td className="px-16 py-10 lg:px-12">
                      {i === 0 && (
                        <span className="mb-8 flex items-center gap-8 text-13 font-semibold text-adm-ink lg:hidden">
                          <TaskIcon t={t} size="sm" /> {TASK_SHORT[t]}
                        </span>
                      )}
                      <span className="flex items-start gap-8">
                        <span className="mt-4 lg:hidden"><StatusDot s={e.status} /></span>
                        <span className="flex min-w-0 flex-col">
                          <span className="font-semibold leading-[1.35] text-adm-ink">{e.name}</span>
                          <span className="text-12 leading-[1.4] text-adm-muted lg:hidden">{e.vendor === '—' ? STATUS_TEXT[e.status] : e.vendor} · {e.price}</span>
                        </span>
                      </span>
                    </td>
                    <td className="hidden px-12 py-10 text-adm-ink-2 lg:table-cell">{e.vendor}</td>
                    <td className="hidden px-12 py-10 text-13 leading-[1.45] text-adm-ink-2 lg:table-cell">{e.price}</td>
                    <td className="hidden px-12 py-10 lg:table-cell">
                      <span className="flex items-center gap-6 text-13 text-adm-ink-2"><StatusDot s={e.status} /> {STATUS_TEXT[e.status]}</span>
                    </td>
                    <td className="w-32 py-10 pr-12 text-adm-muted lg:hidden"><ChevronRight size={16} aria-hidden="true" className="mt-2" /></td>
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
    <div className="flex flex-col gap-16 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-20">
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

'''
s=s[:a]+new+s[b:]
a=s.index('function TournamentCard(')
b=s.index('/** The "i": status')
s=s[:a]+r'''function TournamentCard({ onOpen }: { onOpen: () => void }) {
  const eff = useMemo(() => tournamentEffect(DEFAULT_QUALITY_WEIGHT), [])
  return (
    <div className="flex flex-col gap-16 rounded-16 border p-16 lg:p-20" style={{ background: tint('var(--color-adm-s2)', 6), borderColor: tint('var(--color-adm-s2)', 28) }}>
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

'''+s[b:]
def rep(o,n):
    global s
    assert o in s, o[:60]
    s=s.replace(o,n)
rep("""function TaskIcon({ t, size = 'lg' }: { t: Task; size?: 'lg' | 'sm' }) {
  const { color, Icon } = TASK_STYLE[t]
  const box = size === 'lg' ? 'size-48 rounded-16' : 'size-28 rounded-8'""","""function TaskIcon({ t, size = 'lg' }: { t: Task; size?: 'lg' | 'md' | 'sm' }) {
  const { color, Icon } = TASK_STYLE[t]
  const box = size === 'lg' ? 'size-48 rounded-16' : size === 'md' ? 'size-32 rounded-8' : 'size-24 rounded-8'""")
rep("<Icon size={size === 'lg' ? 24 : 15} strokeWidth={2} />","<Icon size={size === 'lg' ? 24 : size === 'md' ? 17 : 13} strokeWidth={2} />")
rep("  tournamentEffect,\n","  mediaCostWith,\n  tournamentEffect,\n")
rep("className={`${READ.page} flex flex-col gap-40 lg:gap-48`}","className={`${READ.page} flex flex-col gap-32`}")
rep("""      <section aria-label="Tasks" className="grid grid-cols-2 gap-12 lg:grid-cols-4 lg:gap-16">
        {TASKS.map((t) => (
          <TaskTile key={t} t={t} count={entries.filter((e) => e.task === t).length} def={defaultOf(entries, t)} onOpen={() => setView({ k: 'task', t })} />
        ))}
      </section>
""","""      <section aria-label="Tasks" className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
        {TASKS.map((t) => (
          <TaskTile key={t} t={t} list={entries.filter((e) => e.task === t)} def={defaultOf(entries, t)} onOpen={() => setView({ k: 'task', t })} />
        ))}
      </section>

      <SupplierTable entries={entries} onOpen={(e) => setView({ k: 'supplier', id: e.id, t: e.task })} />
""")
rep("Who can do each AI job, and at what price. None connected yet.","Who can do each AI job in our pipeline, and at what price. Nothing is connected yet: defaults are the cost model’s plan.")
rep(""" * matrix cell and tournament value is reachable through those doors.
 */""",""" * matrix cell and tournament value is reachable through those doors.
 *
 * U227 (J316), API Hub v6, "the middle ground": compact tiles (32px icon,
 * 16px title, 24px count, what the task does, the default with its price per
 * chapter, status counts), an "All suppliers" table grouped by task whose rows
 * open the supplier card, and the two cards with a sentence and key values.
 */""")
open(p,'w').write(s)
