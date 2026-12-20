import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RELEASES } from '../../versions/releases'
import { useV14 } from '../useV14'
import { useV15 } from '../../v15/useV15'
import { onProtoRequest, useProtoSnapshot } from './protoStore'

// The runner carries the scenario graph and the AI brain: its own chunk, loaded only when a journey runs.
const ProtoRunnerV14 = lazy(() => import('./ProtoRunnerV14'))

/**
 * Mounts the v14 journey prototype (U290) above the routes, so its tag and
 * pop-ups follow the person onto the player too. Nothing loads until someone
 * taps "Try the journey" or a journey is already running. Never on the admin,
 * the wiki or the console.
 */
export function ProtoMountV14() {
  const v14 = useV14()
  // v15 has its own guided start (/start); the prototype's top tag sat over page titles there.
  const v15 = useV15()
  const snap = useProtoSnapshot()
  const { pathname } = useLocation()
  const [asked, setAsked] = useState(false)
  useEffect(() => onProtoRequest(() => setAsked(true)), [])
  const outside = /^\/(admin|wiki|__demo|guide|designsystem|simulator|landing)/.test(pathname)
  if (!RELEASES.uiV14 || !v14 || v15 || outside || !(asked || snap?.active)) return null
  return (
    <Suspense fallback={null}>
      <ProtoRunnerV14 />
    </Suspense>
  )
}
