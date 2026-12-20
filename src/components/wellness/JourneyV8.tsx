import { ChevronDown, Play } from 'lucide-react'
import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { readJourney } from '../../lib/journey'
import { recommendations, storyData } from '../../lib/journeyStory'
import { FeelingProgress } from './FeelingProgress'
import { JourneyStoryV8 } from './JourneyStoryV8'
import { RecommendDeckV8 } from './RecommendDeckV8'

const ProgressAnalyticsV6 = lazy(() => import('./ProgressAnalyticsV6'))

/**
 * Progress → Journey, design v8 (U222, J311). The business owner: v7 "feels
 * like admin, this is the consumer side". So the tab opens on two things:
 * the "Your journey" story (tap the cover to watch it) and the deck of what
 * to do next. The v6/v7 detail (trajectory chart, steps, layers, check-ins in
 * words) is still here, behind More.
 *
 * v9 (A93) passes `links`: Plan and Data sources, shown at the top of More, so
 * Progress is one view instead of three tabs.
 */
export default function JourneyV8({
  links,
  insights,
  recap,
}: {
  links?: ReactNode
  insights?: ReactNode
  /** v10 (U261): the monthly recap drives the story; its cover replaces the journey's. */
  recap?: { cover: ReactNode; story: (close: () => void) => ReactNode }
} = {}) {
  const d = useMemo(() => storyData(readJourney()?.checkIns ?? []), [])
  const recs = useMemo(() => recommendations(d), [d])
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(false)

  return (
    <div className="mt-24 flex flex-col gap-32 lg:grid lg:grid-cols-2 lg:items-start lg:gap-24">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={recap ? 'Watch your month' : 'Watch your journey'}
        className="u-press v8-aur v8-sky-dusk relative flex h-[300px] w-full flex-col overflow-hidden rounded-32 p-24 text-left text-gold-50 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.3),0_20px_50px_rgba(51,27,4,0.25)]"
      >
        {recap ? (
          recap.cover
        ) : (
          <>
            <span className="relative z-10 flex items-center gap-8 text-[14px] font-medium leading-[20px]">
              Your journey
              {d.example && <span className="rounded-full bg-white/20 px-8 py-2 text-[11px] font-semibold leading-[14px]">Example</span>}
            </span>
            <span className="relative z-10 mt-auto v8-num text-[96px] leading-[88px]">{d.chaptersDone}</span>
            <span className="relative z-10 v8-soft mt-8 text-[24px] leading-[30px]">chapters in</span>
            <span className="relative z-10 mt-4 text-[15px] leading-[20px] text-white/70">
              Sleep score {d.start} → {d.now}
            </span>
            <span className="absolute bottom-24 right-24 z-10 flex size-56 items-center justify-center v8-cta rounded-full" aria-hidden="true">
              <Play size={24} fill="currentColor" className="ml-3" />
            </span>
          </>
        )}
      </button>

      {/* v9 (A93) hides the deck: Progress is one card and one action. */}
      <div data-v9-hide className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <RecommendDeckV8 items={recs} example={d.example} />
      </div>

      {/* v9 (U245): the analytics, where the deck was (beside the cover on desktop). */}
      {insights && <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">{insights}</div>}

      <div className="flex flex-col gap-32">
        <button
          type="button"
          onClick={() => setMore((m) => !m)}
          aria-expanded={more}
          className="u-press flex h-48 items-center justify-center gap-6 self-center rounded-full border border-border-subtle bg-surface-default px-20 text-[15px] text-text-primary"
        >
          {more ? 'Less' : 'More'} <ChevronDown size={16} className={more ? 'rotate-180' : ''} aria-hidden="true" />
        </button>
        {more && (
          <div className="-mt-24 flex flex-col">
            {links}
            <Suspense fallback={<div className="mt-24 h-[420px] rounded-24 bg-surface-default" />}>
              <ProgressAnalyticsV6 />
            </Suspense>
            <h2 className="mt-32 text-[20px] font-medium leading-[26px] text-text-primary">In your words</h2>
            <FeelingProgress />
          </div>
        )}
      </div>

      {open && (recap ? recap.story(() => setOpen(false)) : <JourneyStoryV8 d={d} onClose={() => setOpen(false)} />)}
    </div>
  )
}
