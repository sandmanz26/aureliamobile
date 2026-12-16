import { lazy, Suspense } from 'react'
import { useLocation } from 'react-router-dom'
import { DiscoverHeroVideoV13 } from './DiscoverHeroVideoV13'
import { discoverHeroKind } from './discoverHero'

const DiscoverChapterV13 = lazy(() => import('./DiscoverChapterV13'))

/** Discover's hero on v13 and v14: tonight's chapter one day, the film the next (U285). */
export function DiscoverHeroV13() {
  const { search } = useLocation()
  if (discoverHeroKind(search) === 'film') return <DiscoverHeroVideoV13 />
  return (
    <Suspense fallback={<div className="aspect-[362/244] w-full rounded-[20px] bg-[#14182B]" />}>
      <DiscoverChapterV13 />
    </Suspense>
  )
}
