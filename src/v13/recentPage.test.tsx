import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import RecentPageV13 from './RecentPageV13'
import { recordRecentChat } from './recentChats'

const show = () => render(<MemoryRouter><RecentPageV13 /></MemoryRouter>)
const add = (id: string, extra = {}) => recordRecentChat({ id, title: `Brief ${id}`, at: Date.now(), messages: [], ...extra })

describe('/recent (U275)', () => {
  beforeEach(() => localStorage.clear())

  it('before the first conversation: labelled examples that open, with nothing to edit (U278)', () => {
    const { container } = show()
    expect(container.querySelector('[data-v13-recent-page="example"]')).toBeTruthy()
    expect(screen.getByText('Example')).toBeTruthy()
    expect(container.querySelectorAll('[data-v13-recent-chat]')).toHaveLength(5)
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull()
  })

  it('empty by choice: one line and one way to start', () => {
    localStorage.setItem('aurelia.v13.recentChats', '[]')
    const { container } = show()
    expect(container.querySelector('[data-v13-recent-page="empty"]')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Tell Aurelia how you feel' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull()
  })

  it('reopens the chat or plays what it made, and never hands the words to click insights', () => {
    add('p1', { made: 'a 10-min sleep session', play: 'night-rain-sleep' })
    const { container } = show()
    expect(screen.getByRole('link', { name: 'Play again: Brief p1' }).getAttribute('href')).toBe('/play/night-rain-sleep')
    expect(container.querySelector('[data-v13-recent-chat]')?.getAttribute('href')).toBe('/chat?thread=p1')
    for (const el of container.querySelectorAll('li a, li button')) {
      expect(el.getAttribute('data-insights-label')).toBeTruthy()
      expect(el.getAttribute('aria-label')).toBeNull()
    }
  })

  it('removes with an undo', () => {
    add('r1')
    show()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Edit' })))
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Remove Brief r1' })))
    expect(screen.queryByText('Brief r1')).toBeNull()
    expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Undo' })))
    expect(screen.getByText('Brief r1')).toBeTruthy()
  })

  it('offers search only once the list is long', () => {
    for (let i = 0; i < 6; i++) add(`s${i}`)
    const first = show()
    expect(screen.queryByRole('searchbox')).toBeNull()
    first.unmount()
    add('s6')
    show()
    act(() => fireEvent.change(screen.getByRole('searchbox'), { target: { value: 's3' } }))
    expect(screen.getByText('Brief s3')).toBeTruthy()
    expect(screen.queryByText('Brief s1')).toBeNull()
  })
})
