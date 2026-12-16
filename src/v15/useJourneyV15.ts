import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { pickCoachMoment, type CoachMoment } from './coach'
import { journeyProgress, milestonesFor, unseenMilestones, type JourneyProgress, type Milestone } from './milestones'
import type { KickFlip } from './kickstart'
import { applySampleFromSearch, readV15Journey, type V15Flip } from './store'
import type { CheckIn } from '../lib/journey'

export interface JourneyV15 {
  flip: KickFlip | null
  record: V15Flip | null
  checkIns: CheckIn[]
  milestones: Milestone[]
  progress: JourneyProgress | null
  coach: CoachMoment
  /** Milestones reached whose moment has not been shown, oldest first. */
  unseen: string[]
  refresh: () => void
}

/**
 * Design v15: the person's StateFlip, where they are on it, and what Aurelia
 * says now. `?journey=<sample>` loads a labelled review sample first.
 */
export function useJourneyV15(): JourneyV15 {
  const { search } = useLocation()
  const [tick, setTick] = useState(() => {
    applySampleFromSearch(search)
    return 0
  })
  return useMemo(() => {
    void tick
    const j = readV15Journey()
    const flip = j?.flip ?? null
    const checkIns = j?.checkIns ?? []
    const milestones = flip ? milestonesFor(flip) : []
    const progress = flip ? journeyProgress(checkIns, milestones) : null
    const coach = pickCoachMoment({ flip, checkIns, progress })
    const unseen = progress && j ? unseenMilestones(progress.reached, j.record.seen) : []
    return { flip, record: j?.record ?? null, checkIns, milestones, progress, coach, unseen, refresh: () => setTick((t) => t + 1) }
  }, [tick])
}
