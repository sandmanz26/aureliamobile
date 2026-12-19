import { ChevronRight, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CalmOverview } from '../v13/calmOverview'
import { ExampleChip } from '../v13/SectionHeaderV13'
import type { ProgressHome } from './progressHome'

export type DetailView = 'Analytics' | 'Noticed' | 'Connect'

/**
 * v14's Progress (U285). One answer over its line, one thing to do about it, a
 * place to ask, and three quiet rows for whoever wants more. No tabs, no cards
 * to compare, no figures. Everything v13 had on this page is one tap behind a
 * row. Asking is the bar docked above the tab bar (AskDockV14), not a field
 * in the page. Chosen from five concepts read by the personas (progressConcepts.ts).
 */
export function ProgressHomeV14({
  calm,
  home,
  photo,
  journeys,
  sources,
  onNext,
  onOpen,
  lead,
  others,
}: {
  calm: CalmOverview
  home: ProgressHome
  photo: string
  journeys: number
  sources: number
  onNext: () => void
  onOpen: (view: DetailView) => void
  /** v15: the StateFlip's coach card and milestone path. Once a StateFlip has begun it replaces the sentence, line and tonight (one tonight, not two). */
  lead?: { node: ReactNode; replacesStory: boolean }
  /** v15: Progress in two parts. Given, the page is headed You, and Others (how your sessions helped other people) follows. */
  others?: ReactNode
}) {
  const first = calm.demoState === 'first_time'
  const rows: { view: DetailView; label: string; value: string }[] = [
    ...(first
      ? []
      : [
          { view: 'Noticed' as const, label: 'What works for you', value: home.works ?? '' },
          { view: 'Analytics' as const, label: 'Your journeys', value: String(journeys) },
        ]),
    { view: 'Connect', label: 'Data sources', value: sources ? `${sources} on` : 'None yet' },
  ]
  return (
    <div data-v14-progress={calm.demoState} className="mx-auto w-full max-w-[560px]">
      {others && <PartHeading id="you" title="You" line="How you’ve helped yourself" />}
      {lead && <div className={lead.replacesStory ? '' : 'mb-24'}>{lead.node}</div>}
      {!lead?.replacesStory && (
        <>
      <section data-pg-section="progress.v14.story" aria-label="How you’ve been">
        <h2 data-pg="progress.v14.sentence" className="text-balance text-[32px] font-medium leading-[38px] tracking-[-0.025em] text-text-primary">{home.sentence}</h2>
        <Line curve={calm.curve} rough={calm.demoState === 'rough'} example={calm.example} />
      </section>

      <button
        type="button"
        data-v14-next=""
        data-pg-section="progress.v14.next"
        aria-label={`${home.title}${home.minutes ? `, ${home.minutes}` : ''}. ${home.why}`}
        onClick={onNext}
        className="u-press mt-24 flex w-full items-center gap-14 rounded-24 bg-[#331B04] p-12 pr-16 text-left text-white"
      >
        <img src={photo} alt="" className="size-64 shrink-0 rounded-16 object-cover" />
        <span className="min-w-0 flex-1">
          <span data-pg="progress.v14.next.title" className="text-style-body block">{home.title}</span>
          <span data-pg="progress.v14.next.why" className="text-style-label-regular mt-2 block text-[#F3DDB8]">{home.why}</span>
        </span>
        <span aria-hidden="true" className="flex shrink-0 flex-col items-center gap-4">
          <span className="flex size-44 items-center justify-center rounded-full text-[#331B04]" style={{ background: 'linear-gradient(135deg, #FFB25E 0%, #FFE682 100%)' }}>
            <Play size={16} fill="currentColor" strokeWidth={0} />
          </span>
          {home.minutes && <span className="text-[12px] leading-[14px] text-[#F3DDB8]">{home.minutes}</span>}
        </span>
      </button>

        </>
      )}

      {/* Asking moved to the bar docked above the tab bar, the same on every menu (AskDockV14). */}
      <ul data-v14-rows="" data-pg-section="progress.v14.rows" className="mt-16">
        {rows.map((r, i) => (
          <li key={r.view} className={i ? 'border-t border-[#EFE6D8]' : ''}>
            <button type="button" data-v14-row={r.view} onClick={() => onOpen(r.view)} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left">
              <span data-pg={`progress.v14.row.${r.view.toLowerCase()}`} className="text-style-body min-w-0 flex-1 text-text-primary">{r.label}</span>
              <span className="text-style-body-small text-text-secondary">{r.value}</span>
              <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
            </button>
          </li>
        ))}
      </ul>
      {others && (
        <section data-v15-part="others" aria-labelledby="progress-part-others" className="mt-40">
          <PartHeading id="others" title="Others" line="How your sessions helped other people" />
          {others}
        </section>
      )}
    </div>
  )
}

/** v15: the heading of each half of Progress, You and Others. */
function PartHeading({ id, title, line }: { id: string; title: string; line: string }) {
  return (
    <header data-v15-part-heading={id} className="mb-14">
      <h2 id={`progress-part-${id}`} className="text-[22px] font-medium leading-[28px] tracking-[-0.01em] text-text-primary">{title}</h2>
      <p className="text-style-body-small mt-2 text-text-secondary">{line}</p>
    </header>
  )
}

/** Four weeks as one line that draws itself, ending in today, which glows. */
function Line({ curve, rough, example }: { curve: number[]; rough: boolean; example: boolean }) {
  const W = 362
  const H = 120
  const empty = curve.length < 2
  const values = empty ? [50, 50.5, 50, 50.5, 50] : curve
  const lo = Math.min(...values)
  const span = Math.max(...values) - lo || 1
  const pts = values.map((v, i) => [4 + (i * (W - 20)) / (values.length - 1), empty ? H / 2 : H - 18 - ((v - lo) / span) * (H - 36)] as const)
  const d = pts.slice(1).reduce((acc, [x, y], i) => {
    const [px, py] = pts[i]
    const mx = (px + x) / 2
    return `${acc} C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`
  }, `M ${pts[0][0]} ${pts[0][1]}`)
  const [ex, ey] = pts[pts.length - 1]
  const color = rough ? '#D98A5F' : '#F0A020'
  return (
    <figure data-v14-line={empty ? 'empty' : rough ? 'dip' : 'up'} className="mt-12">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={empty ? 'Your line begins after your first chat' : rough ? 'Four weeks: steady, then lower this week' : 'Four weeks: a small dip, then steadier'} className="block h-auto w-full overflow-visible">
        <defs>
          {/* User space: a flat line has no height, and a box-relative gradient would not paint it. */}
          <linearGradient id="v14-line" gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2="0">
            <stop offset="0%" stopColor={rough ? '#F0D3C1' : '#FFE9B0'} />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <path d={d} pathLength={empty ? undefined : 1} className={empty ? undefined : 'u-v14-draw'} fill="none" stroke="url(#v14-line)" strokeWidth="5" strokeLinecap="round" strokeDasharray={empty ? '1 12' : undefined} />
        {!empty && (
          <g className="u-v14-now">
            <circle className="u-v14-glow" cx={ex} cy={ey} r="16" fill={color} opacity="0.2" />
            <circle cx={ex} cy={ey} r="7" fill={color} stroke="#fff" strokeWidth="3" />
          </g>
        )}
      </svg>
      <figcaption className="text-style-label-regular mt-4 flex items-center justify-between text-text-secondary">
        {empty ? (
          <span>Your line begins here</span>
        ) : (
          <>
            <span className="flex items-center gap-8">4 weeks ago {example && <ExampleChip />}</span>
            <span>Today</span>
          </>
        )}
      </figcaption>
    </figure>
  )
}
