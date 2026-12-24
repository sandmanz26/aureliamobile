import { Check } from 'lucide-react'
import { ExampleChip } from '../v13/SectionHeaderV13'
import type { CheckIn } from '../lib/journey'
import { flipName, type KickFlip } from './kickstart'
import { inTheirWords } from '../v18/today'
import { useV18 } from '../v18/useV18'
import { milestoneInsight, type JourneyProgress, type Milestone } from './milestones'

/**
 * Design v15: the StateFlip as a calm path of five milestones. Reached ones
 * carry a check and one sentence from the check-ins up to them; the next one
 * says what it takes; the rest wait, quietly. No points, nothing to lose.
 */
export function MilestonePathV15({ flip, milestones, progress, checkIns, example }: { flip: KickFlip; milestones: Milestone[]; progress: JourneyProgress; checkIns: CheckIn[]; example: boolean }) {
  const nextId = progress.next?.milestone.id
  const v18 = useV18()
  const insight = (id: Milestone['id'], upTo: CheckIn[]) => (v18 ? inTheirWords(milestoneInsight(id, upTo, example)) : milestoneInsight(id, upTo, example))
  return (
    <section data-v15-path="" aria-label="Your plan">
      <div className="flex items-start justify-between gap-12">
        <div className="min-w-0">
          <h2 className="text-[18px] font-medium leading-[24px] text-text-primary">{flipName(flip)}</h2>
          <p className="mt-2 text-[13px] leading-[18px] text-text-secondary">
            Chapter {Math.min(progress.done, flip.shape.chapters)} of {flip.shape.chapters}
          </p>
        </div>
        {example && <ExampleChip />}
      </div>
      <ol className="mt-14">
        {milestones.map((m, i) => {
          const reached = progress.reached.includes(m.id)
          const next = m.id === nextId
          // The insight is read from the check-ins up to the milestone, not from today's.
          const upTo = m.chapter ? checkIns.slice(0, Math.max(m.chapter, 1)) : checkIns
          return (
            <li key={m.id} data-v15-milestone={m.id} data-state={reached ? 'reached' : next ? 'next' : 'later'} className="relative flex gap-12 pb-14 last:pb-0">
              {i < milestones.length - 1 && (
                <span aria-hidden="true" className={`absolute left-[11px] top-26 bottom-0 w-2 rounded-full ${reached ? 'bg-[#F2C76B]' : 'bg-[#F1E8DA]'}`} />
              )}
              <span
                aria-hidden="true"
                className={`relative z-[1] mt-1 flex size-24 shrink-0 items-center justify-center rounded-full ${
                  reached ? 'text-[#331B04]' : next ? 'border-2 border-[#F2B705] bg-white' : 'border-2 border-[#EADFCF] bg-white'
                }`}
                style={reached ? { background: 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)' } : undefined}
              >
                {reached ? <Check size={13} strokeWidth={3} /> : next ? <span className="size-8 rounded-full bg-[#F2B705]" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-[15px] leading-[21px] ${reached || next ? 'font-medium text-text-primary' : 'text-[#9A8B7A]'}`}>
                  {m.name}
                  <span className="sr-only">{reached ? ', reached' : next ? ', next' : ''}</span>
                </p>
                <p className={`mt-2 text-[13px] leading-[18px] ${reached ? 'text-[#6B5A49]' : 'text-text-secondary'}`}>
                  {reached ? insight(m.id, upTo) : next && progress.next ? `${progress.next.remaining} · ${m.line}` : m.line}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** One line for Create: the next milestone and what it takes. */
export function NextMilestoneLine({ progress, onOpen }: { progress: JourneyProgress; onOpen: () => void }) {
  if (!progress.next) return null
  const n = progress.next.milestone.n
  return (
    <button type="button" data-v15-next-milestone="" onClick={onOpen} className="u-press mt-10 flex w-full items-center gap-10 rounded-16 px-4 py-6 text-left">
      <span aria-hidden="true" className="flex gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`size-8 rounded-full ${i < n ? 'bg-[#F2B705]' : i === n ? 'border-2 border-[#F2B705]' : 'bg-[#EADFCF]'}`} />
        ))}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] text-[#6B5A49]">
        Next: <span className="font-medium text-text-primary">{progress.next.milestone.name}</span> · {progress.next.remaining}
      </span>
    </button>
  )
}
