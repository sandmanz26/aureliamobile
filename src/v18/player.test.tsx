import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: () => ({ matches: false, media: '', onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) })
  }
})
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { readJourney } from '../lib/journey'
import { applySample } from '../v15/store'
import { PlayerV18 } from './PlayerV18'

const At = () => <p data-testid="at">{useLocation().pathname}</p>
const show = (at = '/play/night-rain-sleep') => render(<AudioPlayerProvider><MemoryRouter initialEntries={[at]}><Routes><Route path="/play/:slug" element={<PlayerV18 />} /><Route path="*" element={null} /></Routes><At /></MemoryRouter></AudioPlayerProvider>)
afterEach(() => localStorage.clear())

describe('v18 player: dusk, and the chapter lands where it was played (J489)', () => {
  it('the sun is Play, with no photograph; Finish appears only once the chapter has started', () => {
    applySample('tonight')
    show()
    const room = document.querySelector('[data-v18-player]')!
    expect(room.getAttribute('data-v18-player')).toBe('paused')
    expect(room.querySelector('img')).toBeNull()
    expect(screen.getByRole('button', { name: 'Play' }).className).toContain('v18-sun')
    expect(document.querySelector('[data-v18-finish]')).toBeNull()
  })
})

describe('v18 check-in: one scale, nothing chosen for the person', () => {
  it('Save is off until a feeling is chosen; saving adds one check-in and shows what the chapter did', () => {
    applySample('tonight')
    show('/play/night-rain-sleep?land=feel')
    expect(document.querySelector('[data-v18-player]')!.getAttribute('data-v18-player')).toBe('feel')
    const save = document.querySelector('[data-v18-save]') as HTMLButtonElement
    expect(save.disabled).toBe(true)
    expect(screen.getAllByRole('radio').filter((r) => r.getAttribute('aria-checked') === 'true')).toHaveLength(0)
    fireEvent.click(screen.getByRole('radio', { name: 'Uneasy' }))
    expect(document.querySelector('.v18-sun')!.getAttribute('data-feel')).toBe('2')
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: 'Okay' }).getAttribute('aria-checked')).toBe('true')
    expect(save.disabled).toBe(false)
    const before = readJourney()!.checkIns.length
    fireEvent.click(save)
    expect(readJourney()!.checkIns.length).toBe(before + 1)
    expect(readJourney()!.checkIns.at(-1)!.mood).toBe(3)
    const after = document.querySelector('[data-v18-after]')!
    expect(after.textContent).toMatch(/Chapter 3 is done · you felt okay/)
    expect(after.textContent).toMatch(/Noted, as it is/)
    expect(after.querySelector('.v18-fill')).toBeTruthy()
    fireEvent.click(document.querySelector('[data-v18-rest]')!)
    expect(screen.getByTestId('at').textContent).toBe('/home')
  })

  it('a heavy night is thanked and offered help; a session outside the plan has no check-in here', () => {
    applySample('tonight')
    const a = show('/play/night-rain-sleep?land=feel')
    fireEvent.click(screen.getByRole('radio', { name: 'Heavy' }))
    fireEvent.click(document.querySelector('[data-v18-save]')!)
    expect(document.querySelector('[data-v18-after]')!.textContent).toMatch(/Thank you for saying so/)
    expect(screen.getByRole('link', { name: 'Need someone now?' }).getAttribute('href')).toBe('/help-now')
    a.unmount()
    show('/play/ocean-breath?land=feel')
    expect(document.querySelector('[data-v18-player]')!.getAttribute('data-v18-player')).toBe('paused')
  })
})
