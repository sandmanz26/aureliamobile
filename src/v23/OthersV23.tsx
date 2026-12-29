import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { readJourney } from '../lib/journey'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, findSession, isPublished } from '../lib/sessions'
import { impactFor } from '../v15/impact'
import { ImpactDetailV23 } from './ImpactV23'
import { useV24 } from '../v24/useV24'

/** Design v23: Progress → Others, the full view behind the card on the Progress home. */
export default function OthersV23() {
  const navigate = useNavigate()
  // v24 (J524): the figures are the catalogue's examples; v24 shows the empty state until sessions are shared for real.
  const v24 = useV24()
  const impact = useMemo(
    () => impactFor(SESSIONS, { author: CURRENT_USER, isPublished: (slug) => { const s = findSession(slug); return !!s && isPublished(s) }, firstTime: v24 || !readJourney()?.checkIns.length }),
    [v24],
  )
  return <ImpactDetailV23 impact={impact} onPublish={() => navigate('/sessions')} />
}
