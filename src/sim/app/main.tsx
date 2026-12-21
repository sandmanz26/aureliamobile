// The sandbox first: it must replace storage and fetch before any app module reads them.
import { SANDBOXED } from './sandboxInstall'
import { QueryClientProvider } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import '../../index.css'
import { queryClient } from '../../lib/queryClient'
import { RELEASES } from '../../versions/releases'
import { applyVersion, forceVersion } from '../../versions/versions'
import { ReplayDriver } from './ReplayDriver'

/**
 * The App phone of the admin Simulation Board (U343, J450): the real consumer app, design v15,
 * in a true 402px viewport, driven step by step by the board from an event log. Its own page so it
 * never touches the consumer entry (src/main.tsx); not on production (RELEASES.simulationBoard);
 * outside the service worker's precache (`__sim/**`). Storage is an in-memory sandbox.
 */
forceVersion(15)
applyVersion(15)

const root = document.getElementById('root')
if (root && RELEASES.simulationBoard && RELEASES.uiV15) {
  if (!SANDBOXED) {
    root.textContent = 'Replay stopped: this browser would not give the replay its own storage, so it did not start.'
  } else {
    createRoot(root).render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/home']}>
          <App />
          <ReplayDriver sandboxed={SANDBOXED} />
        </MemoryRouter>
      </QueryClientProvider>,
    )
  }
}
