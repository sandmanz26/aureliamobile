import { ChevronDown, Play } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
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
 */
export default function JourneyV8() {
  const d = useMemo(() => storyData(readJourney()?.checkIns ?? []), [])
  const recs = useMemo(() => recommendations(d), [d])
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(false)

  return (
    <div className="mt-24 flex flex-col gap-32 lg:grid lg:grid-cols-2 lg:items-start lg:gap-24">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Watch your journey"
        className="u-press v8-grain relative flex h-[300px] w-full flex-col overflow-hidden rounded-32 p-24 text-left text-[#FFF8EE] shadow-[0_20px_50px_rgba(51,27,4,0.25)]"
        style={{ background: 'radial-gradient(120% 80% at 85% 110%, #FF881B 0%, rgba(255,136,27,0) 60%), linear-gradient(165deg, #1E0F02 0%, #331B04 50%, #6B3A10 100%)' }}
      >
        <span className="relative z-10 flex items-center gap-8 text-[14px] font-medium leading-[20px]">
          Your journey
          {d.example && <span className="rounded-full bg-white/20 px-8 py-2 text-[11px] font-semibold leading-[14px]">Example</span>}
        </span>
        <span className="relative z-10 mt-auto text-[96px] font-semibold leading-[88px] tabular-nums tracking-[-0.04em]">{d.chaptersDone}</span>
        <span className="relative z-10 mt-8 text-[24px] font-semibold leading-[30px]">chapters in</span>
        <span className="relative z-10 mt-4 text-[15px] leading-[20px] text-white/70">
          Sleep score {d.start} → {d.now}
        </span>
        <span className="absolute bottom-24 right-24 z-10 flex size-56 items-center justify-center rounded-full bg-[#FFF8EE] text-[#331B04]" aria-hidden="true">
          <Play size={24} fill="currentColor" className="ml-3" />
        </span>
      </button>

      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <RecommendDeckV8 items={recs} example={d.example} />
      </div>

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
            <Suspense fallback={<div className="mt-24 h-[420px] rounded-24 bg-surface-default" />}>
              <ProgressAnalyticsV6 />
            </Suspense>
            <h2 className="mt-32 text-[20px] font-medium leading-[26px] text-text-primary">In your words</h2>
            <FeelingProgress />
          </div>
        )}
      </div>

      {open && <JourneyStoryV8 d={d} onClose={() => setOpen(false)} />}
    </div>
  )
}
