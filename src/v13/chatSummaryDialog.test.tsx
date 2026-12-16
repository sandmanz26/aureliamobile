import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import RecentChatsV13 from './RecentChatsV13'
import { RECENT_CHATS_KEY, type RecentChat } from './recentChats'

function Where() {
  const l = useLocation()
  return <p data-testid="where">{l.pathname + l.search}</p>
}

const CHAT: RecentChat = { id: 't42', title: 'Help me wind down after work', at: Date.now() - 60_000, messages: [{ from: 'user', text: 'Help me wind down after work', at: 1 }] }

describe('v13 chat Summary pop-up (U274)', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(RECENT_CHATS_KEY, JSON.stringify([CHAT]))
  })

  it('opens from a Recent row as an accessible modal and Continue reopens the thread', () => {
    render(
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route path="/home" element={<RecentChatsV13 />} />
          <Route path="/chat" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )
    const opener = screen.getByRole('button', { name: 'Summary of “Help me wind down after work”' })
    expect(opener.getAttribute('aria-haspopup')).toBe('dialog')
    opener.focus()
    act(() => fireEvent.click(opener))
    const dialog = screen.getByRole('dialog', { name: 'This chat so far' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.textContent).toContain('What you asked for')
    expect(dialog.textContent).toContain('No check-in for this chat yet')
    expect(screen.queryByRole('button', { name: /^Play/ })).toBeNull()
    const primary = screen.getByRole('button', { name: 'Continue this chat' })
    expect(document.activeElement).toBe(primary)
    act(() => fireEvent.keyDown(document, { key: 'Escape' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
    act(() => fireEvent.click(opener))
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Continue this chat' })))
    expect(screen.getByTestId('where').textContent).toBe('/chat?thread=t42')
  })
})
