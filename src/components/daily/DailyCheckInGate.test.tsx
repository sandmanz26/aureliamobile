import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from '../../auth/AuthContext'
import { checkInDue, markMessageSent, markPrompted } from '../../lib/chatActivity'
import { dayKey } from '../../lib/dailyCheckIn'
import { asksYesterday, dayBefore, playedDayBefore } from '../../v24/daily'
import { DailyCheckInGate } from './DailyCheckInGate'
import { DailyCheckInSheet } from './DailyCheckInSheet'

function SignIn() {
  const { signIn } = useAuth()
  return (
    <button type="button" onClick={signIn}>
      sign in
    </button>
  )
}

function app() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/home']}>
        <SignIn />
        <DailyCheckInGate />
      </MemoryRouter>
    </AuthProvider>,
  )
}

const sheet = () => screen.queryByText(/Did the session help/i)

describe('DailyCheckInGate (U245)', () => {
  beforeEach(() => localStorage.clear())

  it('does not open on sign-in, only after the first message of the day', () => {
    app()
    fireEvent.click(screen.getByText('sign in'))
    expect(sheet()).toBeNull()
    act(() => markMessageSent())
    expect(sheet()).not.toBeNull()
  })

  it('opens at most once a day', () => {
    const today = dayKey(new Date())
    markMessageSent()
    expect(checkInDue(today)).toBe(true)
    markPrompted(today)
    expect(checkInDue(today)).toBe(false)
    app()
    fireEvent.click(screen.getByText('sign in'))
    act(() => markMessageSent())
    expect(sheet()).toBeNull()
  })

  it('a message sent on another day does not count', () => {
    markMessageSent(new Date(2020, 0, 1))
    expect(checkInDue(dayKey(new Date()))).toBe(false)
  })
})

describe('design 24: the daily check-in and the chat (J548)', () => {
  beforeEach(() => localStorage.clear())
  const NOON = (y: number, m: number, d: number) => new Date(y, m, d, 12).getTime()

  it('does not open by itself after the first message, or after any', () => {
    localStorage.setItem('aurelia.ui.version', '24')
    app()
    fireEvent.click(screen.getByText('sign in'))
    act(() => markMessageSent())
    expect(sheet()).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => markMessageSent())
    expect(screen.queryByRole('dialog')).toBeNull()
    // It was not counted as shown either.
    expect(checkInDue(dayKey(new Date()))).toBe(true)
  })

  it.each([8, 15, 23])('design %i keeps its rule: it opens after the first message of the day', (version) => {
    localStorage.setItem('aurelia.ui.version', String(version))
    app()
    fireEvent.click(screen.getByText('sign in'))
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => markMessageSent())
    expect(screen.queryByRole('dialog')).not.toBeNull()
  })

  it('knows whether a chapter was played the day before', () => {
    expect(dayBefore('2026-12-31')).toBe('2026-12-30')
    expect(dayBefore('2027-01-01')).toBe('2026-12-31')
    expect(playedDayBefore('2026-12-31', [NOON(2026, 11, 30)])).toBe(true)
    expect(playedDayBefore('2026-12-31', [NOON(2026, 11, 29), NOON(2026, 11, 31)])).toBe(false)
    expect(playedDayBefore('2026-12-31', [])).toBe(false)
  })

  it('opened by hand, asks about yesterday only of someone who played a chapter yesterday', () => {
    localStorage.setItem('aurelia.ui.version', '24')
    const today = dayKey(new Date())
    const open = () => render(<DailyCheckInSheet date={today} onDone={() => {}} onClose={() => {}} />)
    const first = open()
    expect(screen.getByText('How are you feeling today?')).toBeTruthy()
    expect(sheet()).toBeNull()
    first.unmount()
    // A check-in after a chapter yesterday, on a plan that is not the current one.
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    yesterday.setHours(12)
    localStorage.setItem('aurelia.v24.plans', JSON.stringify([{ goal: 'calm', name: 'Feel calmer', slug: 'deep-sleep', href: '/play/deep-sleep', checkIns: [{ at: yesterday.getTime(), mood: 3 }] }]))
    expect(asksYesterday(today)).toBe(true)
    const second = open()
    expect(sheet()).not.toBeNull()
    second.unmount()
    // A chapter that ended yesterday with no check-in answered counts too.
    localStorage.removeItem('aurelia.v24.plans')
    localStorage.setItem('aurelia.v18.plays', JSON.stringify([{ at: yesterday.getTime(), asked: false }]))
    expect(asksYesterday(today)).toBe(true)
  })

  it('on an older design the sheet opened by hand asks as before', () => {
    localStorage.setItem('aurelia.ui.version', '8')
    render(<DailyCheckInSheet date={dayKey(new Date())} onDone={() => {}} onClose={() => {}} />)
    expect(sheet()).not.toBeNull()
  })
})
