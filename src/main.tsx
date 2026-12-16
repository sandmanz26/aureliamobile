import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import './index.css'
import { installErrorReporting } from './lib/monitoring'
import { queryClient } from './lib/queryClient'
import { applyVersion, readVersion } from './versions/versions'
import { PLAYGROUND } from './playground/mode'
import { seedPlayground } from './playground/seed'

// Dev-only: the React Query devtools never reach a production bundle.
// The TanStack devtools button (the palm tree, bottom left) covered the app in reviews; it is off
// unless a developer asks for it with VITE_QUERY_DEVTOOLS=1. It never shipped to staging or production.
const QueryDevtools = import.meta.env.DEV && import.meta.env.VITE_QUERY_DEVTOOLS === '1'
  ? lazy(() => import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })))
  : null

installErrorReporting()
// Playground build (U288): the demo user's first-run state, before anything reads it.
if (PLAYGROUND) seedPlayground()
applyVersion(readVersion())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {/* Playground build (U288): the artifact serves files, not SPA paths. */}
        {PLAYGROUND ? (
          <HashRouter>
            <App />
          </HashRouter>
        ) : (
          <BrowserRouter>
            <App />
          </BrowserRouter>
        )}
        {QueryDevtools && (
          <Suspense fallback={null}>
            <QueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
          </Suspense>
        )}
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
)
