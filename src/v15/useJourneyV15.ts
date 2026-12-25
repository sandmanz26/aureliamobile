import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { pickCoachMoment, type CoachMoment } from './coach'
import { journeyProgress, milestonesFor, unseenMilestones, type JourneyProgress, type Milestone } from './milestones'
import type { KickFlip } from './kickstart'
import { applySampleFromSearch, readV15Journey, type V15Flip } from './store'
import type { CheckIn } from '../lib/journey'
import { readPlays, riskToday } from '../v18/store'
import { v18Coach, v18Milestones } from '../v18/today'
import { useV18 } from '../v18/useV18'
import { v20Milestones, v20Progress } from '../v20/care'
import { useV20 } from '../v20/useV20'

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
  const v18 = useV18()
  const v20 = useV20()
  const [tick, setTick] = useState(() => {
    applySampleFromSearch(search)
    return 0
  })
  return useMemo(() => {
    void tick
    const j = readV15Journey()
    const flip = j?.flip ?? null
    const checkIns = j?.checkIns ?? []
    const base = flip ? (v18 ? v18Milestones(milestonesFor(flip)) : milestonesFor(flip)) : []
    // v20: the second light is three nights in a week, so a missed night takes nothing back.
    const milestones = v20 ? v20Milestones(base) : base
    const plays = v18 ? readPlays().map((p) => p.at) : []
    const counted = flip ? journeyProgress(checkIns, milestones, undefined, plays) : null
    const progress = counted && v20 ? v20Progress(counted, milestones, [...checkIns.map((c) => c.at), ...plays]) : counted
    const picked = pickCoachMoment({ flip, checkIns, progress })
    const coach = v18 ? v18Coach(picked, checkIns, progress, riskToday()) : picked
    const unseen = progress && j ? unseenMilestones(progress.reached, j.record.seen) : []
    return { flip, record: j?.record ?? null, checkIns, milestones, progress, coach, unseen, refresh: () => setTick((t) => t + 1) }
  }, [tick, v18, v20])
}
