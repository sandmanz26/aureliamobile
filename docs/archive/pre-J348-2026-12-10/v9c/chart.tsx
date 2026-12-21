/** Diagonal hatching in the StateFlip's colour, for forecast blocks. */
const hatch = (c: string) => `repeating-linear-gradient(135deg, ${c}40 0 3px, transparent 3px 7px)`

const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

/** One shift: a ring with the % inside, the label on two lines, the weekly delta as a pill. */
function ShiftTile({ f, selected, onSelect }: { f: FlipProgressV9; selected: boolean; onSelect: () => void }) {
  const r = 20
  const c = 2 * Math.PI * r
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${f.bad} to ${f.good}: ${f.progress}% of the way, ${f.delta > 0 ? '+' : ''}${f.delta}% this week`}
      onClick={onSelect}
      className={`u-press flex h-full w-full flex-col gap-10 rounded-24 border p-12 text-left transition-colors ${
        selected ? 'border-transparent' : 'border-border-subtle bg-surface-default'
      }`}
      style={selected ? { background: `${f.colour}14`, boxShadow: `inset 0 0 0 2px ${f.colour}` } : undefined}
    >
      <span className="flex items-center justify-between gap-6">
        <span className="relative grid size-48 shrink-0 place-items-center" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
            <circle cx="24" cy="24" r={r} fill="none" stroke="#EFEFEF" strokeWidth="5" />
            <circle
              cx="24"
              cy="24"
              r={r}
              fill="none"
              stroke={f.colour}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${(c * Math.max(2, f.progress)) / 100} ${c}`}
            />
          </svg>
          <span className="relative text-[13px] font-semibold leading-none tabular-nums text-text-primary">{f.progress}%</span>
        </span>
        <Delta value={f.delta} suffix="" small />
      </span>
      <span className="flex flex-col text-[14px] leading-[19px]">
        <span className="font-medium text-text-primary">{f.bad}</span>
        <span className="text-text-secondary">→ {f.good}</span>
      </span>
      <span className="text-[12px] leading-[16px] text-text-secondary">{f.delta === 0 ? 'No change this week' : 'This week'}</span>
    </button>
  )
}

/**
 * The chapter chart (U250): one rounded block per chapter, its height the
 * score; done blocks solid in the StateFlip colour, now ringed, the forecast
 * hatched up to the goal chapter, and the goal as a dashed line. Every block
 * is a button: a bottom sheet on a phone, a popover from `lg:`.
 */
function ChapterBars({ f, example }: { f: FlipProgressV9; example: boolean }) {
  const [open, setOpen] = useState<number | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const H = 168
  const yMin = Math.max(0, Math.floor((f.start - 5) / 25) * 25)
  const h = (v: number) => Math.max(10, (H * (Math.min(100, v) - yMin)) / (100 - yMin))
  const goalY = h(f.target)
  const detail = f.chapters.find((c) => c.chapter === open) ?? null
  const n = f.chapters.length
  const many = n > 16

  function show(c: number, el: HTMLButtonElement) {
    opener.current = el
    setAnchor(el.getBoundingClientRect())
    setOpen(c)
  }
  function close() {
    setOpen(null)
    opener.current?.focus()
  }

  return (
    <div>
      <div className={many ? '-mx-4 overflow-x-auto px-4 pt-24' : 'pt-24'}>
        <div className="relative" style={{ height: H + 24, minWidth: many ? n * 18 : undefined }}>
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-text-secondary"
            style={{ top: H - goalY }}
            aria-hidden="true"
          >
            <span className="absolute -top-16 right-0 bg-surface-default pl-4 text-[11px] leading-[14px] text-text-secondary">Goal</span>
          </div>
          <ol className="absolute inset-x-0 top-0 flex items-end gap-[3px]" style={{ height: H }} aria-label="Chapters">
            {f.chapters.map((c) => {
              const past = c.kind !== 'forecast'
              const now = c.kind === 'now'
              const label = `Chapter ${c.chapter}${now ? ', now' : c.kind === 'forecast' ? ', forecast' : ''}: score ${c.score}${example ? ' (example)' : ''}`
              return (
                <li key={c.chapter} className="flex h-full min-w-[10px] flex-1 items-end">
                  <button
                    type="button"
                    aria-label={label}
                    aria-haspopup="dialog"
                    aria-expanded={open === c.chapter}
                    onClick={(e) => show(c.chapter, e.currentTarget)}
                    className={`u-press relative w-full rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-brand-default focus-visible:ring-offset-2 ${
                      now ? 'ring-2 ring-text-primary ring-offset-2' : ''
                    } ${past ? '' : 'border border-dashed'}`}
                    style={{
                      height: h(c.score),
                      background: past ? f.colour : hatch(f.colour),
                      borderColor: past ? undefined : f.colour,
                      opacity: past && !now ? 0.85 : 1,
                    }}
                  >
                    {now && (
                      <span className="absolute -top-24 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold leading-[14px] text-text-primary">
                        Now
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="absolute inset-x-0 bottom-0 flex h-20 gap-[3px] text-[11px] leading-[14px] text-text-secondary" aria-hidden="true">
            {f.chapters.map((c) => (
              <span key={c.chapter} className="relative min-w-[10px] flex-1">
                {(c.chapter === 1 || c.kind === 'now' || c.chapter === n) && (
                  <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap">
                    {c.chapter === 1 ? 'Ch. 1' : c.chapter === n && c.kind === 'forecast' ? `~${c.chapter}` : c.chapter}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
      {detail && <ChapterDetail f={f} c={detail} example={example} anchor={anchor} onClose={close} />}
    </div>
  )
}

const LG = '(min-width: 1024px)'

/** One chapter's detail: a bottom sheet below `lg:`, a popover by the block from `lg:`. Portalled, focus trapped, Escape closes. */
function ChapterDetail({
  f,
  c,
  example,
  anchor,
  onClose,
}: {
  f: FlipProgressV9
  c: ChapterV9
  example: boolean
  anchor: DOMRect | null
  onClose: () => void
}) {
  const panel = useRef<HTMLDivElement>(null)
  const [wide] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(LG).matches)
  const session = findSession(f.session)

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [c.chapter])

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !panel.current) return
    const items = [...panel.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')]
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const body = (
    <div className="flex flex-col gap-14">
      <div className="flex items-start justify-between gap-12">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-[12px] font-medium leading-[16px] text-text-secondary">
            {c.kind === 'forecast' ? 'Forecast · about ' : c.kind === 'now' ? 'Now · ' : 'Done · '}
            {dayLabel(c.date)}
          </p>
          <h4 id="v9-chapter-title" className="text-[20px] font-semibold leading-[26px] text-text-primary">
            Chapter {c.chapter}
          </h4>
          <p className="text-[13px] leading-[18px] text-text-secondary">
            {f.bad} → {f.good}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-8">
          {example && <ExampleChip />}
          <button
            type="button"
            data-autofocus
            aria-label="Close"
            onClick={onClose}
            className="u-press grid size-32 place-items-center rounded-full bg-background-default text-icon-secondary"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-8">
        <Stat label={c.kind === 'forecast' ? 'Expected' : 'Score'} value={String(c.score)} />
        <Stat label="Change" value={`${c.change > 0 ? '+' : ''}${c.change}`} />
        <Stat label="Minutes" value={String(c.minutes)} />
      </dl>

      {c.kind === 'forecast' && c.range && (
        <p className="text-[14px] leading-[20px] text-text-primary">
          Likely between <span className="font-semibold tabular-nums">{c.range[0]}</span> and{' '}
          <span className="font-semibold tabular-nums">{c.range[1]}</span>.
        </p>
      )}

      {c.kind !== 'forecast' && (
        <div className="flex items-center gap-10">
          {c.mood ? (
            <>
              <img src={MOOD_FACES[c.mood - 1]} alt="" width={28} height={28} className="size-28" />
              <span className="text-[14px] leading-[20px] text-text-primary">Check-in: {MOOD_LABELS[c.mood - 1]}</span>
            </>
          ) : (
            <span className="text-[14px] leading-[20px] text-text-secondary">No check-in for this chapter.</span>
          )}
        </div>
      )}

      <div className="flex flex-col gap-6">
        <p className="text-[12px] font-medium uppercase leading-[16px] tracking-wide text-text-secondary">
          {c.kind === 'forecast' ? 'Planned' : 'Played'}
        </p>
        <ul className="flex flex-col gap-4 text-[14px] leading-[20px] text-text-primary">
          {session && (
            <li className="flex gap-6">
              <span className="w-64 shrink-0 text-text-secondary">Session</span>
              <span className="min-w-0">{session.title}</span>
            </li>
          )}
          {c.practices.map((d) => (
            <li key={`${d.role}-${d.id}`} className="flex gap-6">
              <span className="w-64 shrink-0 text-text-secondary">{d.role === 'Leads' ? 'Practice' : d.role === 'Supports' ? 'Support' : d.role}</span>
              <span className="min-w-0">{d.name}</span>
            </li>
          ))}
          {!c.practices.length && <li className="text-text-secondary">No practice plan per chapter for this shift yet.</li>}
        </ul>
      </div>

      {c.todo.length > 0 && (
        <div className="flex flex-col gap-6">
          <p className="text-[12px] font-medium uppercase leading-[16px] tracking-wide text-text-secondary">What to do</p>
          <ul className="flex flex-col gap-4 text-[14px] leading-[20px] text-text-primary">
            {c.todo.map((t) => (
              <li key={t} className="flex gap-8">
                <span aria-hidden="true" className="mt-7 size-6 shrink-0 rounded-full" style={{ background: f.colour }} />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-[12px] leading-[16px] text-text-secondary">
        {example ? 'Example until your first check-ins. ' : ''}
        {c.kind === 'forecast' ? 'Forecast by Aurelia’s model, one chapter a day.' : 'Score by Aurelia’s model from your check-ins.'}
      </p>
    </div>
  )

  if (wide && anchor) {
    const width = 340
    const left = Math.min(window.innerWidth - width - 16, Math.max(16, anchor.left + anchor.width / 2 - width / 2))
    const above = anchor.top > 440
    return createPortal(
      <>
        <div className="fixed inset-0 z-[60]" onClick={onClose} aria-hidden="true" />
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="v9-chapter-title"
          onKeyDown={onKey}
          className="fixed z-[61] max-h-[80vh] overflow-y-auto rounded-24 border border-border-subtle bg-surface-default p-20 shadow-[0_24px_64px_-16px_rgba(27,16,6,0.35)]"
          style={{ width, left, top: above ? anchor.top - 10 : anchor.bottom + 10, transform: above ? 'translateY(-100%)' : undefined }}
        >
          {body}
        </div>
      </>,
      document.body,
    )
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end bg-black/40" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="v9-chapter-title"
        onKeyDown={onKey}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full overflow-y-auto rounded-t-[28px] bg-surface-default px-20 pb-[calc(24px+env(safe-area-inset-bottom))] pt-12"
      >
        <span className="mx-auto mb-12 block h-4 w-40 rounded-full bg-border-default" aria-hidden="true" />
        {body}
      </div>
    </div>,
    document.body,
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-16 bg-background-default px-12 py-10">
      <dt className="text-[12px] leading-[16px] text-text-secondary">{label}</dt>
      <dd className="text-[20px] font-semibold leading-[24px] tabular-nums text-text-primary">{value}</dd>
    </div>
  )
}
