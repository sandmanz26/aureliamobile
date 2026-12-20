import { Play } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import JourneyV8 from '../components/wellness/JourneyV8'
import { exampleRecap, monthlyRecap } from '../brain'
import RecapStoryV10 from './RecapStoryV10'
import { useV11 } from '../v11/useV11'
import { DEFAULT_FLIP, currentMonth, playedFromCheckIns, readFlip } from './store'

/**
 * Progress, design v10 (U261): v9's one view, with the journey story driven
 * by the monthly recap. The person's own v10 check-ins make the month once
 * there are three (a thinner month is skipped, as `monthlyRecap` says);
 * until then an example month from the simulator, labelled Example.
 */
export default function ProgressRecapV10({ links, insights }: { links?: ReactNode; insights?: ReactNode }) {
  const flip = readFlip() ?? DEFAULT_FLIP
  // v11: always the person's own month. A thin one (under three chapters) is labelled "So far", never replaced by an example.
  const v11 = useV11()
  const { recap, example, soFar } = useMemo(() => {
    const mine = monthlyRecap(playedFromCheckIns(flip.id), currentMonth())
    if (v11) return { recap: mine, example: false, soFar: mine.thin }
    return mine.thin ? { recap: exampleRecap(flip.id), example: true, soFar: false } : { recap: mine, example: false, soFar: false }
  }, [flip.id, v11])

  return (
    <JourneyV8
      links={links}
      insights={insights}
      recap={{
        cover: (
          <>
            <span className="relative z-10 flex items-center gap-8 text-[14px] font-medium leading-[20px]">
              Your month
              {example && <span className="rounded-full bg-white/20 px-8 py-2 text-[11px] font-semibold leading-[14px]">Example</span>}
              {soFar && <span className="rounded-full bg-white/20 px-8 py-2 text-[11px] font-semibold leading-[14px]">So far</span>}
            </span>
            <span className="relative z-10 mt-auto v8-num text-[88px] leading-[84px]">{recap.minutes}</span>
            <span className="relative z-10 v8-soft mt-8 text-[24px] leading-[30px]">minutes</span>
            <span className="relative z-10 mt-4 text-[15px] leading-[20px] text-white/70">{recap.chapters} chapters · 5 cards</span>
            <span className="absolute bottom-24 right-24 z-10 flex size-56 items-center justify-center v8-cta rounded-full" aria-hidden="true">
              <Play size={24} fill="currentColor" className="ml-3" />
            </span>
          </>
        ),
        story: (close) => <RecapStoryV10 recap={recap} example={example} onClose={close} />,
      }}
    />
  )
}
