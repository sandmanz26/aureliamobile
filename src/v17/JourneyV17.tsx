import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { LineV14, RowsV14 } from '../v14/ProgressHomeV14'
import { progressRows } from '../v14/progressHome'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { KICK_FLIPS, flipName } from '../v15/kickstart'
import { milestonesFor } from '../v15/milestones'
import { lastLabel, progressHomeV15 } from '../v15/progressHome'
import type { ProgressViewV15 } from '../v15/ProgressHomeV15'
import { logEvent } from '../v15/store'
import { useJourneyV15 } from '../v15/useJourneyV15'

/**
 * Design v17 (J486): Journey. Where you have been, in the same calm room as Tonight: one sentence, your own line, and
 * the path as five lights (lit, next, still to come). Tonight's chapter is not repeated here (audit A2: the plan lived
 * in two tabs), and the block about other people is gone (A4, A6). docs/design/v17-ux-audit.md §7.
 */
const INK = 'text-[#2B1A0B]'
const SOFT = 'text-[#6B5A49]'

export function JourneyHomeV17({ works, first, journeys, sources, onOpen }: { works: string | null; first: boolean; journeys: number; sources: number; onOpen: (view: ProgressViewV15) => void }) {
  const j = useJourneyV15()
  const navigate = useNavigate()
  const home = useMemo(
    () => progressHomeV15({ flip: j.flip, minutes: j.record?.minutes ?? null, checkIns: j.checkIns, milestones: j.milestones, progress: j.progress, coach: j.coach }),
    [j],
  )
  useEffect(() => {
    logEvent('coach.shown', { c: j.coach.kind, at: 'progress' })
  }, [j.coach.kind])
  const path = j.flip ? j.milestones : milestonesFor(KICK_FLIPS[0])
  const reached = j.progress?.reached ?? []
  const next = j.progress?.next ?? null
  const own = home.curve.length >= 2
  const one = j.checkIns.length === 1
  const caption = own ? { from: 'Chapter 1', to: lastLabel(j.progress?.daysSinceLast ?? 0) } : one && j.flip ? { from: 'Chapter 1', to: `Chapter ${j.flip.shape.chapters}` } : undefined

  return (
    <div data-v17-journey={j.flip ? 'plan' : 'new'} className="mx-auto w-full max-w-[560px]">
      <section aria-labelledby="v17-journey-title">
        {j.flip && <p className={`text-[14px] leading-[20px] ${SOFT}`}>{flipName(j.flip)}</p>}
        <h2 id="v17-journey-title" className={`mt-8 text-balance text-[34px] font-light leading-[41px] tracking-[-0.02em] ${INK}`}>{j.flip ? home.sentence : 'Your journey starts with one question.'}</h2>
        {j.flip && (
          <div className="mt-16">
            <LineV14 curve={home.curve} rough={false} example={!!j.record?.example && (own || one)} caption={caption} start={one} label={own ? `Your check-ins, chapter 1 to chapter ${j.progress?.done ?? 0}` : one ? 'Chapter 1 done, the rest of the plan ahead' : 'Your line begins after your first chapter'} />
          </div>
        )}
      </section>

      <section aria-labelledby="v17-path" className="mt-32">
        <h3 id="v17-path" className={`text-[20px] font-medium leading-[26px] ${INK}`}>Your path</h3>
        <p className={`mt-4 text-[14px] leading-[20px] ${SOFT}`}>{j.flip ? 'Five lights. Each one comes on when you get there.' : 'Five lights, lit as you go. Nothing to keep up with.'}</p>
        <ol className="mt-16 flex flex-col">
          {path.map((m, i) => {
            const lit = reached.includes(m.id)
            const isNext = next?.milestone.id === m.id
            return (
              <li key={m.id} data-v17-light={lit ? 'lit' : isNext ? 'next' : 'ahead'} className="relative flex gap-16 pb-20 last:pb-0">
                {i < path.length - 1 && <span aria-hidden="true" className={`absolute left-[15px] top-32 h-[calc(100%-32px)] w-2 rounded-full ${lit ? 'bg-[#F2B705]/60' : 'bg-[#E9DECC]'}`} />}
                <span aria-hidden="true" className={`v17-step ${lit ? 'v17-step-lit' : isNext ? 'v17-step-next' : ''}`}>{lit ? <Check size={14} strokeWidth={2.5} /> : null}</span>
                <span className="min-w-0 flex-1 pt-4">
                  <span className={`block text-[17px] leading-[24px] ${lit || isNext ? `font-medium ${INK}` : SOFT}`}>{m.name}</span>
                  <span className={`block text-[14px] leading-[20px] ${SOFT}`}>{lit ? 'Reached' : isNext ? next!.remaining : m.line}</span>
                </span>
              </li>
            )
          })}
        </ol>
        <button type="button" data-v17-journey-action="" onClick={() => (j.flip ? onOpen('Path') : navigate('/home'))} className={`u-press mt-20 inline-flex min-h-[48px] items-center gap-8 rounded-full border border-[#E9DECC] bg-white/80 px-20 text-[16px] font-medium ${INK}`}>
          {j.flip ? 'See what each one showed' : 'Start on Tonight'}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </section>

      <RowsV14 rows={progressRows(first, works, journeys, sources)} onOpen={(view) => onOpen(view as ProgressViewV15)} />
      <JourneyMomentV15 j={j} />
    </div>
  )
}
