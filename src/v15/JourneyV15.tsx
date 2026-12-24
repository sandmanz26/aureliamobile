import { Suspense, lazy, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { CoachCardV15, CoachOrb } from './CoachCardV15'
import { KICK_FLIPS } from './kickstart'
import { milestonesFor } from './milestones'
import { MilestoneMomentV15 } from './MilestoneMomentV15'
import { MilestonePathV15, NextMilestoneLine } from './MilestonePathV15'
import { logEvent, markSeen } from './store'
import { useCoachAction } from './useCoachAction'
import { useJourneyV15, type JourneyV15 } from './useJourneyV15'
import { useV18 } from '../v18/useV18'

// v18 (J489): the milestone as a light coming on.
const MomentV18 = lazy(() => import('../v18/MomentV18').then((m) => ({ default: m.MomentV18 })))

/** The moment for the oldest milestone not yet celebrated; logged when shown and when closed. */
export function JourneyMomentV15({ j }: { j: JourneyV15 }) {
  const logged = useRef<string | null>(null)
  const v18 = useV18()
  const id = j.unseen[0] ?? null
  const milestone = j.milestones.find((m) => m.id === id)
  useEffect(() => {
    if (!id || !j.flip || logged.current === id) return
    logged.current = id
    logEvent('ms.reached', { flip: j.flip.id, m: id.slice(1) })
  }, [id, j.flip])
  if (!milestone || !j.progress) return null
  const upTo = milestone.chapter ? j.checkIns.slice(0, milestone.chapter) : j.checkIns
  const props = {
    milestone,
    total: j.milestones.length,
    progress: j.progress,
    checkIns: upTo,
    example: !!j.record?.example,
    onClose: () => {
      markSeen(milestone.id)
      logEvent('ms.seen', { flip: j.flip?.id ?? '', m: milestone.id.slice(1) })
      j.refresh()
    },
  }
  return v18 ? <Suspense fallback={null}><MomentV18 {...props} /></Suspense> : <MilestoneMomentV15 {...props} />
}

/**
 * Create, v15: once a plan has begun, Aurelia's moment and the next milestone
 * above the hero. Before that, nothing above it: the hero (the mark, the
 * headline, the composer) is the one first thing, and the way into a plan is
 * the quieter line under the composer (JourneyStartLinkV15). Two primary
 * actions at the top had left the page without one focus (J426).
 */
export function JourneyCreateV15() {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const navigate = useNavigate()
  if (!j.flip) return null
  return (
    <div data-v15-create="" className="pt-8 text-left">
      <CoachCardV15 coach={j.coach} where="create" onAction={act} />
      {j.progress && <NextMilestoneLine progress={j.progress} onOpen={() => navigate('/wellness', { state: { tab: 'Path' } })} />}
      <JourneyMomentV15 j={j} />
    </div>
  )
}

/** Create, v15, before a plan has begun: one line under the composer for whoever has no words yet. */
export function JourneyStartLinkV15() {
  const j = useJourneyV15()
  const navigate = useNavigate()
  const first = !j.flip
  useEffect(() => {
    if (first) logEvent('coach.shown', { c: 'kickstart', at: 'create' })
  }, [first])
  if (!first) return null
  return (
    <button
      type="button"
      data-v15-start-link=""
      onClick={() => {
        logEvent('coach.tap', { c: 'kickstart', at: 'create' })
        navigate('/start')
      }}
      className="u-press relative mx-auto mt-14 flex min-h-[44px] items-center gap-8 rounded-full border border-[#F1DDB4] bg-[#FFFBF3] pl-6 pr-14 text-[14px] leading-[20px] text-text-primary"
    >
      <CoachOrb size={28} />
      <span>
        New here? <span className="font-semibold">Start with two questions</span>
      </span>
      <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-[#8A4B08]" />
    </button>
  )
}

/**
 * Progress → Your path, v15 (U336): the plan as its path of milestones, one
 * tap behind the line under the next-chapter card; before a plan, a preview
 * of that path. Progress itself is v14's view (ProgressHomeV15).
 */
export function JourneyPathDetailV15() {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  return (
    <div data-v15-path-detail="" id="journey" className="mt-20 flex flex-col gap-14">
      {j.flip && j.progress ? (
        <MilestonePathV15 flip={j.flip} milestones={j.milestones} progress={j.progress} checkIns={j.checkIns} example={!!j.record?.example} />
      ) : (
        <PathPreviewV15 onStart={() => act(j.coach)} />
      )}
      <JourneyMomentV15 j={j} />
    </div>
  )
}

/**
 * Progress, v15, before a plan has begun. Not a second copy of Create's way
 * in: it shows what will be here (the five milestones, still to come) and
 * starts the same two questions.
 */
function PathPreviewV15({ onStart }: { onStart: () => void }) {
  useEffect(() => logEvent('coach.shown', { c: 'kickstart', at: 'progress' }), [])
  const steps = milestonesFor(KICK_FLIPS[0])
  return (
    <section data-v15-coach="kickstart" data-v15-path-preview="" aria-labelledby="v15-path-preview">
      <h2 id="v15-path-preview" className="text-[18px] font-medium leading-[24px] text-text-primary">Your path shows here</h2>
      <p className="mt-4 text-[14px] leading-[20px] text-text-secondary">Once you start a plan, each milestone lights up as you reach it.</p>
      <ol aria-label="The five milestones of a plan" className="mt-14 flex flex-col gap-8">
        {steps.map((m) => (
          <li key={m.id} className="flex items-center gap-10 text-[14px] leading-[20px] text-[#9A8B7A]">
            <span aria-hidden="true" className="size-14 shrink-0 rounded-full border-2 border-[#EADFCF] bg-white" />
            {m.name}
          </li>
        ))}
      </ol>
      <button
        type="button"
        data-v15-coach-action="start"
        onClick={() => {
          logEvent('coach.tap', { c: 'kickstart', at: 'progress' })
          onStart()
        }}
        className="u-press mt-16 inline-flex h-44 items-center gap-8 rounded-full bg-[#331B04] px-18 text-[15px] font-semibold text-white"
      >
        Start your first plan
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </section>
  )
}
