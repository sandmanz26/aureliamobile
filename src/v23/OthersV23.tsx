import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { readJourney } from '../lib/journey'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, findSession, isPublished } from '../lib/sessions'
import { impactFor } from '../v15/impact'
import { ImpactDetailV23 } from './ImpactV23'

/** Design v23: Progress → Others, the full view behind the card on the Progress home. */
export default function OthersV23() {
  const navigate = useNavigate()
  const impact = useMemo(
    () => impactFor(SESSIONS, { author: CURRENT_USER, isPublished: (slug) => { const s = findSession(slug); return !!s && isPublished(s) }, firstTime: !readJourney()?.checkIns.length }),
    [],
  )
  return <ImpactDetailV23 impact={impact} onPublish={() => navigate('/sessions')} />
}
