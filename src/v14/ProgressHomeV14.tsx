import { ArrowRight, ChevronRight, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CalmOverview } from '../v13/calmOverview'
import { ExampleChip } from '../v13/SectionHeaderV13'
import { progressRows, type ProgressHome, type ProgressRow } from './progressHome'

export type DetailView = 'Analytics' | 'Noticed' | 'Connect'

/**
 * v14's Progress (U285). One answer over its line, one thing to do about it, a
 * place to ask, and three quiet rows for whoever wants more. No tabs, no cards
 * to compare, no figures. Everything v13 had on this page is one tap behind a
 * row. Asking is the bar docked above the tab bar (AskDockV14), not a field
 * in the page. Chosen from five concepts read by the personas (progressConcepts.ts).
 *
 * Its parts (the sentence, the line, the next card, the rows) are exported so
 * v15's Progress (ProgressHomeV15, U336) is built from the same ones.
 */
export function ProgressHomeV14({
  calm,
  home,
  photo,
  journeys,
  sources,
  onNext,
  onOpen,
}: {
  calm: CalmOverview
  home: ProgressHome
  photo: string
  journeys: number
  sources: number
  onNext: () => void
  onOpen: (view: DetailView) => void
}) {
  return (
    <div data-v14-progress={calm.demoState} className="mx-auto w-full max-w-[560px]">
      <StoryV14 sentence={home.sentence}>
        <LineV14 curve={calm.curve} rough={calm.demoState === 'rough'} example={calm.example} />
      </StoryV14>
      <NextCardV14 title={home.title} why={home.why} minutes={home.minutes} photo={photo} onClick={onNext} />
      {/* Asking moved to the bar docked above the tab bar, the same on every menu (AskDockV14). */}
      <RowsV14 rows={progressRows(calm.demoState === 'first_time', home.works, journeys, sources)} onOpen={(view) => onOpen(view as DetailView)} />
    </div>
  )
}

/** The one sentence, with its line under it. */
export function StoryV14({ sentence, children }: { sentence: string; children: ReactNode }) {
  return (
    <section data-pg-section="progress.v14.story" aria-label="How you’ve been">
      <h2 data-pg="progress.v14.sentence" className="text-balance text-[32px] font-medium leading-[38px] tracking-[-0.025em] text-text-primary">{sentence}</h2>
      {children}
    </section>
  )
}

/** The one thing to do: a dark card with the cover, the title, why, and a gold play (or arrow) with its length. */
export function NextCardV14({
  title,
  why,
  minutes,
  photo,
  onClick,
  icon = 'play',
}: {
  title: string
  why: string
  minutes: string | null
  photo: string
  onClick: () => void
  icon?: 'play' | 'arrow'
}) {
  return (
    <button
      type="button"
      data-v14-next=""
      data-pg-section="progress.v14.next"
      aria-label={`${title}${minutes ? `, ${minutes}` : ''}. ${why}`}
      onClick={onClick}
      className="u-press mt-24 flex w-full items-center gap-14 rounded-24 bg-[#331B04] p-12 pr-16 text-left text-white"
    >
      <img src={photo} alt="" className="size-64 shrink-0 rounded-16 object-cover" />
      <span className="min-w-0 flex-1">
        <span data-pg="progress.v14.next.title" className="text-style-body block">{title}</span>
        <span data-pg="progress.v14.next.why" className="text-style-label-regular mt-2 block text-[#F3DDB8]">{why}</span>
      </span>
      <span aria-hidden="true" className="flex shrink-0 flex-col items-center gap-4">
        <span className="flex size-44 items-center justify-center rounded-full text-[#331B04]" style={{ background: 'linear-gradient(135deg, #FFB25E 0%, #FFE682 100%)' }}>
          {icon === 'arrow' ? <ArrowRight size={18} strokeWidth={2.2} /> : <Play size={16} fill="currentColor" strokeWidth={0} />}
        </span>
        {minutes && <span className="text-[12px] leading-[14px] text-[#F3DDB8]">{minutes}</span>}
      </span>
    </button>
  )
}

/** Quiet rows, one tap behind each: label, value, a gold chevron. */
export function RowsV14({ rows, onOpen }: { rows: ProgressRow[]; onOpen: (view: string) => void }) {
  return (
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
  )
}

/**
 * Four weeks as one line that draws itself, ending in today, which glows.
 * v15 (U336) draws the person's own check-ins with it: `caption` names the
 * two ends, `label` reads it out, and `start` is a first check-in alone (a
 * glowing dot where the line begins). v14 passes none of them.
 */
export function LineV14({
  curve,
  rough,
  example,
  caption,
  label,
  start = false,
}: {
  curve: number[]
  rough: boolean
  example: boolean
  caption?: { from: string; to: string }
  label?: string
  start?: boolean
}) {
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
  const [ex, ey] = empty && start ? [pts[0][0] + 8, pts[0][1]] : pts[pts.length - 1]
  const color = rough ? '#D98A5F' : '#F0A020'
  const glow = !empty || start
  return (
    <figure data-v14-line={empty ? (start ? 'start' : 'empty') : rough ? 'dip' : 'up'} className="mt-12">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label ?? (empty ? 'Your line begins after your first chat' : rough ? 'Four weeks: steady, then lower this week' : 'Four weeks: a small dip, then steadier')} className="block h-auto w-full overflow-visible">
        <defs>
          {/* User space: a flat line has no height, and a box-relative gradient would not paint it. */}
          <linearGradient id="v14-line" gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2="0">
            <stop offset="0%" stopColor={rough ? '#F0D3C1' : '#FFE9B0'} />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <path d={d} pathLength={empty ? undefined : 1} className={empty ? undefined : 'u-v14-draw'} fill="none" stroke="url(#v14-line)" strokeWidth="5" strokeLinecap="round" strokeDasharray={empty ? '1 12' : undefined} />
        {glow && (
          <g className="u-v14-now">
            <circle className="u-v14-glow" cx={ex} cy={ey} r="16" fill={color} opacity="0.2" />
            <circle cx={ex} cy={ey} r="7" fill={color} stroke="#fff" strokeWidth="3" />
          </g>
        )}
      </svg>
      <figcaption className="text-style-label-regular mt-4 flex items-center justify-between text-text-secondary">
        {empty && !caption ? (
          <span>Your line begins here</span>
        ) : (
          <>
            <span className="flex items-center gap-8">{caption?.from ?? '4 weeks ago'} {example && <ExampleChip />}</span>
            <span>{caption?.to ?? 'Today'}</span>
          </>
        )}
      </figcaption>
    </figure>
  )
}
