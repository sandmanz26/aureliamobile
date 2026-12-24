import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { PlanShape } from '../v15/kickstart'
import type { JourneyProgress, Milestone } from '../v15/milestones'
import { roadStops } from './today'

/**
 * Design v18: the plan as a road you can run a finger along: a dot for each chapter, a light where each milestone
 * sits, tonight in the middle. v15 said "5 milestones" and "42 chapters" as numbers; here the person sees how far it
 * is and where they are. It opens Your path.
 */
export function RoadV18({ shape, milestones, progress, onOpen, quiet = false }: { shape: PlanShape; milestones: Milestone[]; progress: Pick<JourneyProgress, 'done' | 'reached' | 'next' | 'playedToday'>; onOpen?: () => void; quiet?: boolean }) {
  const list = useRef<HTMLOListElement>(null)
  const stops = roadStops(shape, milestones, progress)
  // Tonight's chapter starts in view, a little left of centre, so what is ahead shows.
  useEffect(() => {
    const el = list.current
    const now = el?.querySelector<HTMLElement>('[data-now]')
    if (el && now) el.scrollLeft = Math.max(0, now.offsetLeft - el.clientWidth * 0.3)
  }, [progress.done])
  const next = progress.next
  return (
    <section data-v18-road="" aria-label="Your plan" className="-mx-20 mb-8 lg:-mx-40">
      {!quiet && (
        <button type="button" onClick={onOpen} className="u-press flex min-h-[44px] w-full items-center justify-between gap-12 px-20 text-left lg:px-40">
          <span className="text-[14px] leading-[20px] text-[#6B5A49]">
            {next ? <>Next light: <span className="font-medium text-[#331B04]">{next.remaining}</span></> : 'You reached the end of the plan.'}
          </span>
          <span className="shrink-0 text-[14px] font-medium text-[#8A4B08]">Your path</span>
        </button>
      )}
      <ol ref={list} className="v18-road" aria-label={`${shape.chapters} chapters, ${progress.done} done`}>
        {stops.map((s) =>
          s.kind === 'chapter' ? (
            <li key={`c${s.n}`} data-now={s.state === 'now' ? '' : undefined} aria-label={`Chapter ${s.n}${s.state === 'done' ? ', done' : s.state === 'now' ? `, ${(s.label ?? 'next').toLowerCase()}` : ''}`}>
              <span className="v18-dot" data-s={s.state} />
              {s.label && <span className="v18-road-label font-medium !text-[#331B04]">{s.label}</span>}
            </li>
          ) : (
            <li key={`m${s.n}`} className="mx-4" aria-label={`Milestone ${s.n}: ${s.label}${s.state === 'done' ? ', reached' : ''}`}>
              <span className="v18-gem" data-s={s.state}>{s.state === 'done' ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : s.n}</span>
            </li>
          ),
        )}
      </ol>
    </section>
  )
}
