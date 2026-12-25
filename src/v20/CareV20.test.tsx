import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KICK_FLIPS } from '../v15/kickstart'
import { writeHealth19 } from '../v19/store'
import { NowLinkV20, ReminderAskV20, WordsV20 } from './CareV20'
import { readMoments, readReminder, readWords } from './store'

/** Design v20 (J506): the parts on screen. The three-minute help must really run to its end on a real clock. */
const sleep = KICK_FLIPS[0]
describe('design v20: on screen', () => {
  beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ now: new Date(2026, 11, 25, 21, 30) }) })
  afterEach(() => vi.useRealTimers())

  it('right now: opens three helps, plays one line by line, and ends by itself after three minutes', () => {
    writeHealth19(['panic'])
    render(<MemoryRouter><NowLinkV20 flip={sleep} /></MemoryRouter>)
    fireEvent.click(screen.getByText('Something for right now'))
    expect(screen.getAllByRole('button').map((b) => b.textContent).filter((x) => /sleep|racing|Tense/.test(x ?? ''))).toEqual(['Cannot sleep', 'Thoughts racing', 'Tense'])
    fireEvent.click(screen.getByText('Tense'))
    // Panic attacks: the breathing exercise is left out, the next one in line plays.
    expect(screen.getByRole('dialog', { name: 'Tense and let go' })).toBeTruthy()
    const first = document.querySelector('[data-v20-now-player] [aria-live]')!.textContent
    expect(first).toMatch(/Sit or lie/)
    for (let i = 0; i < 100; i++) act(() => { vi.advanceTimersByTime(1000) })
    expect(document.querySelector('[data-v20-now-player]')!.getAttribute('data-v20-now-player')).toBe('play')
    expect(document.querySelector('[data-v20-now-player] [aria-live]')!.textContent).not.toBe(first)
    for (let i = 0; i < 90; i++) act(() => { vi.advanceTimersByTime(1000) })
    expect(document.querySelector('[data-v20-now-player]')!.getAttribute('data-v20-now-player')).toBe('done')
    expect(readMoments().map((m) => m.type)).toEqual(['pmr'])
    fireEvent.click(screen.getByText('Done'))
    expect(document.querySelector('[data-v20-now-player]')).toBeNull()
  })
  it('the reminder is asked once: a time keeps it, No thanks is remembered, and it is not asked again', () => {
    const save = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
    const { unmount } = render(<MemoryRouter><ReminderAskV20 flip={sleep} done={1} /></MemoryRouter>)
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['9 pm', '9:30 pm', '10 pm', '10:30 pm', 'No thanks'])
    fireEvent.click(screen.getByText('9:30 pm'))
    expect(readReminder()).toEqual({ time: '21:30', asked: true })
    expect(save).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status').textContent).toMatch(/9:30 pm/)
    unmount()
    const again = render(<MemoryRouter><ReminderAskV20 flip={sleep} done={2} /></MemoryRouter>)
    expect(again.container.textContent).toBe('')
  })
  it('a word after the scale is one tap and can be changed; nothing is kept without a tap', () => {
    render(<WordsV20 mood={2} at={123} />)
    expect(readWords()).toEqual([])
    fireEvent.click(screen.getByText('Tense'))
    fireEvent.click(screen.getByText('Tired'))
    expect(readWords()).toEqual([{ at: 123, word: 'Tired' }])
  })
})
