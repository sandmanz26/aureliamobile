import { useNavigate } from 'react-router-dom'
import { useBeginChapter } from '../v18/useChapter'
import { useV18 } from '../v18/useV18'
import { buildChatStateUrl } from '../v13/chatParams'
import type { CoachMoment } from './coach'
import { flipName } from './kickstart'
import { logEvent } from './store'
import type { JourneyV15 } from './useJourneyV15'

/** What the coach card's button does, the same on Create, Progress and in chat. */
export function useCoachAction(j: JourneyV15) {
  const navigate = useNavigate()
  const v18 = useV18()
  const begin = useBeginChapter()
  return (coach: CoachMoment) => {
    const flip = j.flip
    if (coach.action.to === 'start' || !flip) return navigate('/start')
    if (coach.action.to === 'help') return navigate('/help-now')
    if (coach.action.to === 'path') return navigate('/wellness', { state: { tab: 'Path' } })
    if (coach.action.to === 'chat') return navigate(buildChatStateUrl({ state: 'empty', from: 'coach', ask: coach.ask }))
    const n = Math.min((j.progress?.done ?? 0) + 1, flip.shape.chapters)
    // v18 (J498): one tap plays; the sound starts from this tap.
    if (v18) return begin(flip, n, `coach.${coach.kind}`)
    logEvent('ch.play', { n, src: `coach.${coach.kind}`, flip: flip.id })
    navigate(`/play/${flip.slug}`, { state: { as: { title: `Chapter ${n} · ${flipName(flip)}`, author: 'Aurelia' } } })
  }
}

