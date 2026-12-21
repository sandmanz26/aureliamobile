import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import '../index.css'
import { RELEASES } from '../versions/releases'
import { applyVersion, forceVersion } from '../versions/versions'
import { SimFrame } from './SimFrame'

/**
 * The phone frame of the admin Simulation Board (U294): a page of its own so the real chat lays
 * out in a true 402px viewport (the consumer layout switches on viewport `lg:` media queries, which
 * a 402px box inside a 1440px admin page would not trip). Always design v15 (J453; was v14), light, read-only.
 * Not on production (RELEASES.simulationBoard) and outside the service worker's precache.
 */
forceVersion(15)
applyVersion(15)

const root = document.getElementById('root')
if (root && RELEASES.simulationBoard) {
  createRoot(root).render(
    <StrictMode>
      <MemoryRouter>
        <SimFrame />
      </MemoryRouter>
    </StrictMode>,
  )
}
