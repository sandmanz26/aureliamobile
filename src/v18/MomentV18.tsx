import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Check } from 'lucide-react'
import type { CheckIn } from '../lib/journey'
import { ExampleChip } from '../v13/SectionHeaderV13'
import { milestoneInsight, type JourneyProgress, type Milestone } from '../v15/milestones'
import { feel } from './sound'
import { inTheirWords } from './today'
import { MotesV18, SunV18, Words } from './SunV18'

/**
 * Design v18: a milestone is a light coming on. v15 showed a bottom sheet with a tick, the same shape as any other
 * dialog. Here the whole screen warms, the sun blooms once with three slow rings, and five soft notes climb. Warm, not
 * loud: no confetti, no score, nothing that would need defending tomorrow. Through a portal (CLAUDE.md: a transformed
 * page would pin a fixed layer to the page box). Shown once per milestone.
 */
export function MomentV18({ milestone, total, progress, checkIns, example, onClose }: { milestone: Milestone; total: number; progress: JourneyProgress; checkIns: CheckIn[]; example: boolean; onClose: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  // The notes need a tap first (browsers, and this design): they play when the moment follows one, silently otherwise.
  useEffect(() => feel('arrive', 16), [milestone.id])
  const next = progress.next
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="v18-moment-title" data-v18-moment={milestone.id} className="v18-moment fixed inset-0 z-[60] flex flex-col items-center overflow-y-auto px-24 pb-[max(24px,env(safe-area-inset-bottom))] pt-[12vh] text-center">
      <MotesV18 count={40} />
      <div className="relative flex w-full max-w-[420px] flex-1 flex-col items-center">
        <span className="relative flex items-center justify-center">
          <span className="v18-ripple" aria-hidden="true" />
          <span className="v18-ripple" aria-hidden="true" />
          <span className="v18-ripple" aria-hidden="true" />
          <SunV18 size={168}><Check size={34} strokeWidth={2.4} /></SunV18>
        </span>
        <ol aria-label={`Milestone ${milestone.n} of ${total}`} className="v18-in mt-20 flex gap-8" style={{ '--d': 700 } as React.CSSProperties}>
          {Array.from({ length: total }, (_, i) => (
            <li key={i} className={`h-6 rounded-full ${i < milestone.n ? 'v18-gold w-24' : 'w-10 bg-[#EADFCF]'}`} />
          ))}
        </ol>
        <Words as="h2" id="v18-moment-title" text={milestone.name} className="mt-14 block text-[34px] font-light leading-[41px] tracking-[-0.02em] text-[#331B04]" />
        <p className="v18-in mt-10 max-w-[30ch] text-[17px] leading-[26px] text-[#6B5A49]" style={{ '--d': 900 } as React.CSSProperties}>{milestone.changed}</p>

        <div className="v18-in v18-card mt-20 w-full rounded-24 px-18 py-14 text-left" style={{ '--d': 1100 } as React.CSSProperties}>
          <p className="flex items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#A0611A]">What we noticed {example && <ExampleChip />}</p>
          <p data-v18-moment-insight="" className="mt-4 text-[16px] leading-[24px] text-[#331B04]">{inTheirWords(milestoneInsight(milestone.id, checkIns, false))}</p>
        </div>
        {next && (
          <p className="v18-in mt-14 text-[15px] leading-[22px] text-[#6B5A49]" style={{ '--d': 1250 } as React.CSSProperties}>
            Next light: <span className="font-medium text-[#331B04]">{next.milestone.streak ? next.remaining : next.milestone.name}</span>{next.milestone.streak ? '.' : `, ${next.remaining}.`}
          </p>
        )}
        <button ref={button} type="button" onClick={onClose} className="v18-primary v18-in mt-auto flex h-56 w-full shrink-0 items-center justify-center rounded-full text-[17px] font-semibold" style={{ '--d': 1400 } as React.CSSProperties}>
          Keep going
        </button>
      </div>
    </div>,
    document.body,
  )
}
