import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ExampleChip } from '../v13/SectionHeaderV13'
import type { CheckIn } from '../lib/journey'
import { milestoneInsight, type JourneyProgress, type Milestone } from './milestones'

/**
 * Design v15: the short, warm moment when a milestone is reached. What
 * changed, one sentence from the check-ins, what is next, and Keep going.
 * Shown once per milestone (store.ts `seen`). Through a portal: a
 * transformed page would pin a fixed sheet to the page box (CLAUDE.md).
 */
export function MilestoneMomentV15({ milestone, total, progress, checkIns, example, onClose }: { milestone: Milestone; total: number; progress: JourneyProgress; checkIns: CheckIn[]; example: boolean; onClose: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const next = progress.next
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center lg:items-center" data-v15-moment={milestone.id}>
      <div className="u-fade absolute inset-0 bg-[#1F1406]/35" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="v15-moment-title"
        className="u-sheet relative w-full max-w-[460px] rounded-t-[32px] bg-white px-24 pb-[max(24px,env(safe-area-inset-bottom))] pt-28 text-center shadow-[0_-12px_40px_-12px_rgba(51,27,4,0.3)] lg:rounded-32 lg:pb-28"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-160 rounded-t-[32px]" style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgba(255,230,130,0.55) 0%, rgba(255,230,130,0) 100%)' }} />
        <span aria-hidden="true" className="relative mx-auto flex size-64 items-center justify-center rounded-full text-[#331B04]" style={{ background: 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)', boxShadow: '0 0 0 10px rgba(255,230,130,0.35)' }}>
          <Check size={28} strokeWidth={2.6} />
        </span>
        <p className="relative mt-18 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#A0611A]">
          Milestone {milestone.n} of {total}
        </p>
        <h2 id="v15-moment-title" className="relative mt-4 text-[26px] font-medium leading-[32px] tracking-[-0.02em] text-text-primary">
          {milestone.name}
        </h2>
        <p className="relative mt-8 text-[15px] leading-[22px] text-[#6B5A49]">{milestone.changed}</p>

        <div className="relative mt-18 rounded-16 bg-[#FFF7EA] px-16 py-12 text-left">
          <p className="flex items-center gap-8 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#A0611A]">
            What we noticed {example && <ExampleChip />}
          </p>
          <p data-v15-moment-insight="" className="mt-4 text-[15px] leading-[22px] text-text-primary">
            {milestoneInsight(milestone.id, checkIns, false)}
          </p>
        </div>

        {next && (
          <p className="relative mt-14 text-[14px] leading-[20px] text-text-secondary">
            Next: <span className="font-medium text-text-primary">{next.milestone.name}</span>, {next.remaining}.
          </p>
        )}
        <button ref={button} type="button" onClick={onClose} className="u-press relative mt-20 flex h-52 w-full items-center justify-center rounded-full bg-[#331B04] text-[16px] font-semibold text-white">
          Keep going
        </button>
      </div>
    </div>,
    document.body,
  )
}
