import { Suspense, lazy, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RELEASES } from './releases'
import { BUILD, BUILD_VERSION } from '../lib/build'
import { IS_PRODUCTION } from './versions'
import { PLAYGROUND } from '../playground/mode'
import { VersionSwitcher } from './VersionSwitcher'
import { useApplyLook } from '../v24/look'
import { useV24 } from '../v24/useV24'

// Design 24's review panel (J539): looks to compare, from any page.
const LookPanelV24 = lazy(() => import('../v24/LookPanelV24'))

/**
 * A thin bar fixed to the very top of every page, carrying the design-version
 * picker. Staging only until U054; production has it too now (on request),
 * with a quiet grey chip instead of the brand one, as BuildBadge does.
 *
 * It takes real space rather than covering the app: `data-staging-bar` on
 * <html> turns on `--staging-bar` in versions.css, which pushes the body down
 * and shortens the viewport-height layouts by the same amount.
 */
export function StagingBar() {
  // Playground build (U288): the shell outside the phone has its own picker.
  return PLAYGROUND ? null : <StagingBarInner />
}

function StagingBarInner() {
  // U142 (J203): the consumer design versions mean nothing in the admin, so /admin shows the environment and build only.
  const { pathname } = useLocation()
  const hidePicker = RELEASES.adminNav2 && (pathname === '/admin' || pathname.startsWith('/admin/'))
  const look = useV24() && !pathname.startsWith('/admin')
  const [open, setOpen] = useState(false)
  useApplyLook(look)
  useEffect(() => {
    document.documentElement.setAttribute('data-staging-bar', '')
    return () => document.documentElement.removeAttribute('data-staging-bar')
  }, [])

  return (
    <div className="fixed inset-x-0 top-0 z-[90] flex h-28 items-center justify-between gap-12 bg-[#1B1006] px-12 text-white">
      <p className="text-style-caption flex min-w-0 items-center gap-8">
        <span className={`rounded-full px-6 py-1 leading-none ${IS_PRODUCTION ? 'bg-white/15 text-white' : 'bg-brand-default text-[#1B1006]'}`}>{BUILD.label}</span>
        <span className="truncate font-mono text-white/55">{BUILD_VERSION}</span>
      </p>
      {!hidePicker && <div className="flex shrink-0 items-center gap-6">
        {look && (
          <button type="button" data-v24-look-open="" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="text-style-caption rounded-full bg-brand-default px-8 py-1 leading-none text-[#1B1006]">
            Look<span className="hidden min-[380px]:inline"> · spacing &amp; type</span>
          </button>
        )}
        {look && open && <Suspense fallback={null}><LookPanelV24 onClose={() => setOpen(false)} /></Suspense>}
        <span className="text-style-caption text-white/55">Design</span>
        <VersionSwitcher dark />
      </div>}
    </div>
  )
}
