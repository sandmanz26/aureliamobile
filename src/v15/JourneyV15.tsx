import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CoachCardV15 } from './CoachCardV15'
import { MilestoneMomentV15 } from './MilestoneMomentV15'
import { MilestonePathV15, NextMilestoneLine } from './MilestonePathV15'
import { logEvent, markSeen } from './store'
import { useCoachAction } from './useCoachAction'
import { useJourneyV15, type JourneyV15 } from './useJourneyV15'

/** The moment for the oldest milestone not yet celebrated; logged when shown and when closed. */
function Moment({ j }: { j: JourneyV15 }) {
  const logged = useRef<string | null>(null)
  const id = j.unseen[0] ?? null
  const milestone = j.milestones.find((m) => m.id === id)
  useEffect(() => {
    if (!id || !j.flip || logged.current === id) return
    logged.current = id
    logEvent('ms.reached', { flip: j.flip.id, m: id.slice(1) })
  }, [id, j.flip])
  if (!milestone || !j.progress) return null
  const upTo = milestone.chapter ? j.checkIns.slice(0, milestone.chapter) : j.checkIns
  return (
    <MilestoneMomentV15
      milestone={milestone}
      total={j.milestones.length}
      progress={j.progress}
      checkIns={upTo}
      example={!!j.record?.example}
      onClose={() => {
        markSeen(milestone.id)
        logEvent('ms.seen', { flip: j.flip?.id ?? '', m: milestone.id.slice(1) })
        j.refresh()
      }}
    />
  )
}

/** Create, v15: the kickstart until a StateFlip has begun; then Aurelia's moment and the next milestone. */
export function JourneyCreateV15() {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const navigate = useNavigate()
  return (
    <div data-v15-create="" className="pt-8 text-left">
      <CoachCardV15 coach={j.coach} where="create" onAction={act} />
      {j.progress && <NextMilestoneLine progress={j.progress} onOpen={() => navigate('/wellness#journey')} />}
      <Moment j={j} />
    </div>
  )
}

/** Progress, v15: Aurelia's moment, then the StateFlip as a path of milestones. */
export function JourneyProgressV15() {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  return (
    <div data-v15-progress="" id="journey" className="flex flex-col gap-14">
      <CoachCardV15 coach={j.coach} where="progress" onAction={act} />
      {j.flip && j.progress && <MilestonePathV15 flip={j.flip} milestones={j.milestones} progress={j.progress} checkIns={j.checkIns} example={!!j.record?.example} />}
      <Moment j={j} />
    </div>
  )
}
