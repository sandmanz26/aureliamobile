import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { parseChatSearch } from './chatParams'
import { journeyChatAsk, journeyChatUrl, moodInWords } from './journeyDetail'
import type { JourneyChatSession } from './progressSessions'
import ProgressV13 from './ProgressV13'
import { V13Dialog } from './V13Dialog'

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Open details</button>
      {open && (
        <V13Dialog title="Night Rain Sleep" onClose={() => setOpen(false)} footer={<button type="button" data-autofocus="">Go to chat</button>}>
          <p>Body</p>
        </V13Dialog>
      )}
    </>
  )
}

const SESSION = {
  id: 'x',
  slug: 'night-rain-sleep',
  title: 'Night Rain Sleep',
  flipLabel: 'Restless → Rested',
  phase: 'Habit',
  mood: 'dip',
  chaptersDone: 3,
  totalChapters: 6,
  startScore: 40,
  nowScore: 38,
  targetScore: 70,
  points: [],
  topDriver: 'Rain textures',
  lastActive: 'Yesterday',
  nextChapter: { number: 4, title: 'Softer', minutes: 8 },
  chapterLog: [],
} as JourneyChatSession

describe('v13 Journey pop-up (U272)', () => {
  it('is a modal dialog in a portal: focus moves in, Tab is trapped, Escape closes, focus returns', () => {
    const { container } = render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Open details' })
    opener.focus()
    act(() => fireEvent.click(opener))
    const dialog = screen.getByRole('dialog', { name: 'Night Rain Sleep' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(container.contains(dialog)).toBe(false)
    const primary = screen.getByRole('button', { name: 'Go to chat' })
    expect(document.activeElement).toBe(primary)
    act(() => fireEvent.keyDown(document, { key: 'Tab' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }))
    act(() => fireEvent.keyDown(document, { key: 'Escape' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('closes on the backdrop but not on a tap inside', () => {
    render(<Harness />)
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Open details' })))
    act(() => fireEvent.click(screen.getByText('Body')))
    expect(screen.getByRole('dialog')).toBeTruthy()
    act(() => fireEvent.click(document.querySelector('[data-v13-dialog-backdrop]')!))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('hands the journey to chat as an empty thread with the composer pre-filled', () => {
    const parsed = parseChatSearch(journeyChatUrl(SESSION).slice('/chat'.length))
    expect(parsed.state).toBe('empty')
    expect(parsed.from).toBe('journey')
    expect(parsed.ask).toBe(journeyChatAsk(SESSION))
    expect(parsed.ask).toContain('chapter 3 of 6 of Night Rain Sleep')
    expect(moodInWords(SESSION)).toMatch(/harder stretch/)
  })

  it('opens from a Journey row and Talk about this in chat lands on /chat with the context', () => {
    function Where() {
      const l = useLocation()
      return <p data-testid="where">{l.pathname + l.search}</p>
    }
    render(
      <MemoryRouter initialEntries={['/wellness']}>
        <Routes>
          <Route path="/wellness" element={<ProgressV13 tab="Analytics" onTabChange={() => {}} onRequestSource={() => {}} />} />
          <Route path="/chat" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )
    const row = document.querySelector('[data-v13-journey-card] button[aria-haspopup]') as HTMLElement
    expect(row.getAttribute('aria-haspopup')).toBe('dialog')
    expect(row.getAttribute('aria-expanded')).toBeNull()
    act(() => fireEvent.click(row))
    act(() => fireEvent.click(screen.getByRole('button', { name: /Talk about this in chat/ })))
    const parsed = parseChatSearch(new URL(screen.getByTestId('where').textContent!, 'http://x').search)
    expect(parsed.state).toBe('empty')
    expect(parsed.from).toBe('journey')
    expect(parsed.ask).toMatch(/^I'm on chapter \d+ of \d+ of /)
  })
})
