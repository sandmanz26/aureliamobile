import { useState, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { checkInDue, markPrompted, subscribeSent } from '../../lib/chatActivity'
import { dayKey, entryFor, readDaily } from '../../lib/dailyCheckIn'
import { readJourney } from '../../lib/journey'
import { findSession } from '../../lib/sessions'
import { RELEASES } from '../../versions/releases'
import { useV24 } from '../../v24/useV24'
import { DailyCheckInSheet } from './DailyCheckInSheet'

/** Screens where the sheet would interrupt something: signing in, onboarding, the admin, the documents, the console. */
const HOLD = /^\/(login|signup|forgot-password|reset-password|welcome|admin|wiki|guide|designsystem|__demo)/

/**
 * Opens the daily check-in after a sign-in (U068), but only once the person
 * has sent a message in the chat that day, and at most once a day (U245;
 * before, it opened the moment sign-in finished, in every design version).
 * When it opens, today's answers are filled in (J079). It waits out
 * onboarding and the sign-in screens.
 *
 * On design 24 it never opens by itself (J548): one message into a first chat it asked about a session nobody had
 * played. There the check-in after a chapter is the check-in, and the Journal still opens this sheet by hand.
 */
export function DailyCheckInGate() {
  const { signedIn } = useAuth()
  const v24 = useV24()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [today] = useState(() => dayKey(new Date()))
  // A sign-in is the moment signedIn turns true: remember it until it can be
  // shown (React's "adjust state when a prop changes" pattern, no effect).
  const [seen, setSeen] = useState(signedIn)
  const [pending, setPending] = useState(false)
  if (signedIn !== seen) {
    setSeen(signedIn)
    setPending(signedIn)
  }
  // The "has sent a message today" signal, live: the chat fires an event.
  const due = useSyncExternalStore(subscribeSent, () => checkInDue(today), () => false)
  const [open, setOpen] = useState(false)
  if (RELEASES.dailyCheckIn && !v24 && pending && due && !open && !HOLD.test(pathname)) {
    markPrompted(today)
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    setPending(false)
  }

  if (!open || v24 || HOLD.test(pathname)) return null
  return <DailyCheckInSheet date={today} initial={entryFor(readDaily(), today)} onDone={close} onClose={close} onOpenJournal={() => {
    close()
    // The Journal is a tab of the session's About page (Figma 16906:5450): the
    // person's own journey session if there is one, else the session they
    // are most likely to have played, the catalogue's first.
    const slug = findSession(readJourney()?.slug ?? '')?.slug ?? 'inner-frequency'
    navigate(`/progress/${slug}?tab=journal`)
  }} />
}
