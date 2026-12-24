import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: () => ({ matches: false, media: '', onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) })
  }
})
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { readJourney } from '../lib/journey'
import { applySample } from '../v15/store'
import { storeVersion } from '../versions/versions'
import { readPlays, writeHealth } from './store'
import { PlayerV18 } from './PlayerV18'

const At = () => <p data-testid="at">{useLocation().pathname}</p>
const show = (at = '/play/night-rain-sleep') => {
  storeVersion(18)
  return render(<AudioPlayerProvider><MemoryRouter initialEntries={[at]}><Routes><Route path="/play/:slug" element={<PlayerV18 />} /><Route path="*" element={null} /></Routes><At /></MemoryRouter></AudioPlayerProvider>)
}
const state = () => document.querySelector('[data-v18-player]')?.getAttribute('data-v18-player')
let paused = true
beforeEach(() => {
  paused = true
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(() => paused)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async () => void (paused = false))
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => void (paused = true))
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))

describe('v18 player: a chapter that ends (J498)', () => {
  it('plays for the minutes chosen, ends by itself, once, and asks how they feel', async () => {
    vi.useFakeTimers()
    applySample('tonight')
    writeHealth([])
    show()
    expect(state()).toBe('paused')
    expect(document.querySelector('[data-v18-player] img')).toBeNull()
    expect(document.querySelector('[data-v18-finish]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    await wait(1000)
    expect(state()).toBe('playing')
    await wait(20_000)
    expect(state()).toBe('playing')
    await wait(9.5 * 60_000)
    expect(state()).toBe('playing')
    await wait(12_000)
    expect(state()).toBe('feel')
    expect(readPlays()).toHaveLength(1)
    await wait(5000)
    expect(paused).toBe(true)
    expect(readPlays()).toHaveLength(1)
  })

  it('no answer means asleep: dark, still counted, and one tap brings the question back', async () => {
    vi.useFakeTimers()
    applySample('tonight')
    show('/play/night-rain-sleep?speed=120')
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    await wait(100) // the clock starts once React has seen the sound start
    await wait(6000)
    expect(state()).toBe('feel')
    await wait(91_000)
    expect(state()).toBe('asleep')
    fireEvent.click(document.querySelector('[data-v18-asleep]')!)
    expect(state()).toBe('feel')
    expect(readPlays()).toHaveLength(1)
  })

  it('pause, close, come back: it carries on from there', async () => {
    vi.useFakeTimers()
    applySample('tonight')
    const a = show()
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    await wait(100)
    await wait(125_000)
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    await wait(500)
    expect(document.querySelector('[data-v18-carry-on]')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.getByTestId('at').textContent).toBe('/home')
    a.unmount()
    show()
    expect(document.querySelector('[data-v18-left]')!.textContent).toBe('8 min left')
  })
})

describe('v18 check-in: one scale, nothing chosen for the person', () => {
  it('Save is off until a feeling is chosen; saving adds one check-in and shows what the chapter did', () => {
    applySample('tonight')
    show('/play/night-rain-sleep?land=feel')
    const save = document.querySelector('[data-v18-save]') as HTMLButtonElement
    expect(save.disabled).toBe(true)
    expect(screen.getAllByRole('radio').filter((r) => r.getAttribute('aria-checked') === 'true')).toHaveLength(0)
    fireEvent.click(screen.getByRole('radio', { name: 'Uneasy' }))
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: 'Okay' }).getAttribute('aria-checked')).toBe('true')
    const before = readJourney()!.checkIns.length
    fireEvent.click(save)
    expect(readJourney()!.checkIns).toHaveLength(before + 1)
    expect(readJourney()!.checkIns.at(-1)!.mood).toBe(3)
    expect(readPlays()).toEqual([])
    const after = document.querySelector('[data-v18-after]')!
    expect(after.textContent).toMatch(/Chapter 3 is done · you felt okay/)
    fireEvent.click(document.querySelector('[data-v18-rest]')!)
    expect(screen.getByTestId('at').textContent).toBe('/home')
  })

  it('declining still counts the chapter; a heavy answer is offered help', () => {
    applySample('tonight')
    const a = show('/play/night-rain-sleep?land=feel')
    fireEvent.click(screen.getByRole('button', { name: 'Rather not say' }))
    expect(document.querySelector('[data-v18-after]')!.textContent).toMatch(/The chapter counts all the same/)
    expect(readPlays()).toMatchObject([{ asked: true }])
    a.unmount()
    applySample('tonight')
    show('/play/night-rain-sleep?land=feel')
    fireEvent.click(screen.getByRole('radio', { name: 'Heavy' }))
    fireEvent.click(document.querySelector('[data-v18-save]')!)
    expect(screen.getByRole('link', { name: 'Need someone now?' }).getAttribute('href')).toBe('/help-now')
  })

  it('a session outside the plan is a recording, with no check-in', () => {
    applySample('tonight')
    show('/play/ocean-breath?land=feel')
    expect(state()).toBe('paused')
    expect(document.querySelector('[data-v18-practice]')).toBeNull()
  })
})
