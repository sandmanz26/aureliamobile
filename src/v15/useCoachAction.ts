import { useNavigate } from 'react-router-dom'
import { buildChatStateUrl } from '../v13/chatParams'
import type { CoachMoment } from './coach'
import { flipName } from './kickstart'
import { logEvent } from './store'
import type { JourneyV15 } from './useJourneyV15'

/** What the coach card's button does, the same on Create, Progress and in chat. */
export function useCoachAction(j: JourneyV15) {
  const navigate = useNavigate()
  return (coach: CoachMoment) => {
    const flip = j.flip
    if (coach.action.to === 'start' || !flip) return navigate('/start')
    if (coach.action.to === 'path') return navigate('/wellness', { state: { tab: 'Path' } })
    if (coach.action.to === 'chat') return navigate(buildChatStateUrl({ state: 'empty', from: 'coach', ask: coach.ask }))
    const n = Math.min((j.progress?.done ?? 0) + 1, flip.shape.chapters)
    logEvent('ch.play', { n, src: `coach.${coach.kind}`, flip: flip.id })
    navigate(`/play/${flip.slug}`, { state: { as: { title: `Chapter ${n} · ${flipName(flip)}`, author: 'Aurelia' } } })
  }
}

