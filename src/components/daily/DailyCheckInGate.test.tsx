import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from '../../auth/AuthContext'
import { checkInDue, markMessageSent, markPrompted } from '../../lib/chatActivity'
import { dayKey } from '../../lib/dailyCheckIn'
import { DailyCheckInGate } from './DailyCheckInGate'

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
