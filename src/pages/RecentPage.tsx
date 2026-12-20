import { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { useV13 } from '../v13/useV13'

const RecentPageV13 = lazy(() => import('../v13/RecentPageV13'))

/** /recent (U276) is v13's; every other design keeps its Library. */
export function RecentPage() {
  if (!useV13()) return <Navigate to="/sessions" replace />
  return (
    <>
      <PageMeta title="Recent" description="Your conversations with Aurelia." />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <RecentPageV13 />
      </Suspense>
    </>
  )
}
