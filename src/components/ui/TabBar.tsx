import { CircleUserRound, MoonStar, Sparkles, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSignInGate } from '../../auth/useSignInGate'
import { useHasUnreadNotifications } from '../../lib/notificationsSeen'
import { ChartMediumIcon, NoteIcon } from './AureliaIcons'
import { useV17 } from '../../v17/useV17'
import { play } from '../../v18/sound'
import { useV18 } from '../../v18/useV18'

/**
 * The four core features as four tabs (design v4, U051 — simplification D1).
 *
 * J038 found the main navigation hidden behind a hamburger: nine drawer items,
 * every move between the core features two taps, and nothing telling a new
 * user they exist. Eugene named four core features; these are they, one tap
 * apart and always in view below `lg` (the desktop sidebar carries the same
 * four). The cockpit and the player are full screen and have no bar.
 */

type TabId = 'create' | 'discover' | 'progress' | 'me'

const TABS: { id: TabId; to: string; label: string; icon: (active: boolean) => ReactNode; open?: boolean }[] = [
  { id: 'create', to: '/home', label: 'Create', open: true, icon: (a) => <Sparkles size={22} strokeWidth={a ? 2 : 1.5} /> },
  { id: 'discover', to: '/explore', label: 'Discover', icon: () => <NoteIcon size={24} /> },
  { id: 'progress', to: '/wellness', label: 'Progress', icon: () => <ChartMediumIcon size={24} /> },
  { id: 'me', to: '/profile', label: 'Me', icon: (a) => <CircleUserRound size={22} strokeWidth={a ? 1.9 : 1.5} /> },
]

/** v17 (J484): three tabs named for the person. The library is one link from Tonight, so its screens light Tonight. */
const TABS_17: typeof TABS = [
  { id: 'create', to: '/home', label: 'Tonight', open: true, icon: (a) => <MoonStar size={22} strokeWidth={a ? 2 : 1.5} /> },
  { id: 'progress', to: '/wellness', label: 'Journey', icon: () => <ChartMediumIcon size={24} /> },
  { id: 'me', to: '/profile', label: 'Me', icon: (a) => <CircleUserRound size={22} strokeWidth={a ? 1.9 : 1.5} /> },
]

/** v18 (J489): the same four places, named for the person: Today, Library, Journey, Me. */
const TABS_18: typeof TABS = [
  { id: 'create', to: '/home', label: 'Today', open: true, icon: (a) => <Sun size={22} strokeWidth={a ? 2 : 1.5} /> },
  { id: 'discover', to: '/explore', label: 'Library', icon: () => <NoteIcon size={24} /> },
  { id: 'progress', to: '/wellness', label: 'Journey', icon: () => <ChartMediumIcon size={24} /> },
  { id: 'me', to: '/profile', label: 'Me', icon: (a) => <CircleUserRound size={22} strokeWidth={a ? 1.9 : 1.5} /> },
]

/** Which tab a screen belongs to — where it sits in the four, not only its own URL. */
function tabFor(pathname: string): TabId | null {
  if (pathname === '/home' || pathname === '/recent') return 'create'
  if (pathname === '/profile' || /^\/(sessions|settings|credits|upgrade|invite|notifications|help|session-settings)/.test(pathname)) return 'me'
  if (/^\/(wellness|progress)/.test(pathname)) return 'progress'
  if (/^\/(explore|see-all|challenge|session\/|recreate|profile\/|journeys)/.test(pathname)) return 'discover'
  return null
}

export function TabBar() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const gate = useSignInGate()
  const unread = useHasUnreadNotifications()
  const v17 = useV17()
  const v18 = useV18()
  const tabs = v18 ? TABS_18 : v17 ? TABS_17 : TABS
  // v15 (U336): Data sources opened from Me stays under Me.
  const at = (state as { from?: string } | null)?.from === 'me' && pathname === '/wellness' ? 'me' : tabFor(pathname)
  const active = v17 && at === 'discover' ? 'create' : at

  // Page-level bottom bars and the floating player move up above the bar
  // (versions.css, `data-tabbar`), the way they already do for the player.
  useEffect(() => {
    document.documentElement.setAttribute('data-tabbar', '')
    return () => document.documentElement.removeAttribute('data-tabbar')
  }, [])

  return (
    <>
      {/* Room at the end of the page so the bar never hides the last row. */}
      <div aria-hidden="true" data-tabbar-room="" className="h-[calc(72px+env(safe-area-inset-bottom))] lg:hidden" />
      {createPortal(
        <nav
          aria-label="Main"
          data-tabbar-nav={v18 ? '18' : undefined}
          className={`fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden ${v17 ? 'bg-[#F6EFE4]/95' : v18 ? 'v18-tabbar' : 'border-t border-border-subtle bg-surface-default/95'}`}
        >
          <ul className={`relative mx-auto grid h-64 max-w-[480px] ${v17 ? 'grid-cols-3' : 'grid-cols-4'} ${v18 ? 'px-8' : ''}`}>
            {/* v18 (J489): the place you are in is a warm pill that slides to where you tap. */}
            {v18 && active && (
              <li aria-hidden="true" className="v18-tab-slot pointer-events-none" style={{ '--i': tabs.findIndex((t) => t.id === active) } as React.CSSProperties}>
                <span className="v18-tab-pill" />
              </li>
            )}
            {tabs.map((tab) => {
              const on = active === tab.id
              return (
                <li key={tab.id} className="flex">
                  <button
                    type="button"
                    aria-current={on ? 'page' : undefined}
                    onClick={() => {
                      if (v18 && !on) play('tap')
                      if (tab.open) navigate(tab.to)
                      else gate(tab.to)
                    }}
                    className={`u-press ${v18 ? 'v18-tab' : ''} relative flex flex-1 flex-col items-center justify-center gap-4 text-[11px] leading-[14px] ${
                      on ? 'font-medium text-text-primary' : 'text-text-secondary'
                    }`}
                  >
                    <span className={v18 ? `v18-tab-icon flex size-24 items-center justify-center ${on ? 'text-[#331B04]' : 'text-icon-default'}` : on ? (v17 ? 'text-[#2B1A0B]' : 'text-[#FF881B]') : 'text-icon-default'}>{tab.icon(on)}</span>
                    {tab.label}
                    {/* v17 (J485): the place you are in is marked by a small warm dot, not by colour alone. */}
                    {v17 && on && <span aria-hidden="true" className="absolute bottom-6 size-4 rounded-full bg-[#F2B705]" />}
                    {tab.id === 'me' && unread && (
                      <span aria-label="Unread notifications" className="absolute right-[calc(50%-16px)] top-10 size-8 rounded-full bg-[#E5484D]" />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>,
        document.body,
      )}
    </>
  )
}
