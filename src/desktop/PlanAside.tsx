import { ArrowRight, Check, Play } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { flipName } from '../v15/kickstart'
import { useCoachAction } from '../v15/useCoachAction'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { riskToday } from '../v18/store'
import { useWide } from './useWide'

/**
 * Desktop, v17 and v18 (J503): the plan beside the conversation. On a phone a chat is the whole screen; on a computer
 * there is room to keep what it is about in sight: where you are, what comes next, and tonight's chapter one click
 * away. Only from 1280px, only once there is a plan, and nothing in it that is not already on Journey.
 */
export function PlanAside() {
  return useWide(1280) ? <Plan /> : null
}

function Plan() {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const navigate = useNavigate()
  if (!j.flip || !j.progress) return null
  const { flip, progress } = j
  const n = Math.min(progress.done + 1, flip.shape.chapters)
  // Through a portal: the page animates with a transform, which would pin a fixed panel to the page box (CLAUDE.md).
  return createPortal(
    <aside data-desk-plan="" aria-label="Your plan">
      <p className="text-[14px] leading-[20px] text-[#6B5A49]">Your plan</p>
      <h2 className="mt-4 text-[22px] font-light leading-[29px] text-[#331B04]">{flipName(flip)}</h2>
      <p className="mt-8 text-[14px] leading-[20px] text-[#6B5A49]">{progress.playedToday ? `Done for today. Next is chapter ${n} of ${flip.shape.chapters}.` : `Tonight is chapter ${n} of ${flip.shape.chapters}.`}</p>
      <ol className="mt-20 flex flex-col gap-10">
        {j.milestones.map((m) => {
          const lit = progress.reached.includes(m.id)
          const next = progress.next?.milestone.id === m.id
          return (
            <li key={m.id} className="flex items-start gap-10">
              <span aria-hidden="true" className={`flex size-22 shrink-0 items-center justify-center rounded-full border-2 text-[#331B04] ${lit ? 'border-transparent bg-[#F2B705]' : next ? 'border-[#F2B705] bg-white' : 'border-[#E4D8C4] bg-white'}`}>{lit && <Check size={12} strokeWidth={3} />}</span>
              <span className="min-w-0">
                <span className={`block text-[15px] leading-[22px] ${lit || next ? 'font-medium text-[#331B04]' : 'text-[#6B5A49]'}`}>{m.name}<span className="sr-only">{lit ? ', reached' : next ? ', next' : ''}</span></span>
                {next && <span className="block text-[14px] leading-[20px] text-[#6B5A49]">{progress.next!.remaining}</span>}
              </span>
            </li>
          )
        })}
      </ol>
      {/* A day that began with something heavy is not a day to push a chapter (J498). */}
      {!progress.playedToday && !riskToday() && (
        <button type="button" data-desk-plan-play="" onClick={() => act({ ...j.coach, action: { ...j.coach.action, to: 'play' } })} className="mt-24 flex h-48 w-full items-center justify-center gap-10 rounded-full border border-[#331B04] bg-transparent text-[16px] font-medium text-[#331B04]">
          <Play size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          Play chapter {n}
        </button>
      )}
      <button type="button" onClick={() => navigate('/wellness')} className="mt-8 flex h-44 w-full items-center justify-center gap-6 rounded-full text-[15px] text-[#8A4B08]">
        See your journey
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </aside>,
    document.body,
  )
}
