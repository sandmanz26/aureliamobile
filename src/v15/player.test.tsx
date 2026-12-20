import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: () => ({ matches: false, media: '', onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }),
    })
  }
})
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { storeVersion } from '../versions/versions'
import { PlayerPage } from '../pages/PlayerPage'
import {
  FALLBACK_TONE,
  SCRIPT_LINES,
  contextChip,
  contrastWithWhite,
  dominantColor,
  finishVisible,
  panelTone,
  transcriptIndex,
} from './player'

const px = (...rgba: number[][]) => rgba.flat()

describe('v15 player: cover colour (U295)', () => {
  it('finds the colour the eye remembers, not the grey or the white', () => {
    const blue = [30, 80, 200, 255]
    const grey = [128, 128, 128, 255]
    const white = [250, 250, 250, 255]
    const data = px(blue, blue, blue, grey, grey, grey, grey, white, white, white, white, white)
    const c = dominantColor(data)!
    expect(c[2]).toBeGreaterThan(c[0])
  })

  it('gives null for nothing usable, and the panel falls back to espresso', () => {
    expect(dominantColor(px([0, 0, 0, 255], [255, 255, 255, 255], [10, 200, 10, 0]))).toBeNull()
    expect(panelTone(null)).toEqual(panelTone(FALLBACK_TONE))
  })

  it('darkens a light colour until white text passes AA', () => {
    const t = panelTone([255, 220, 120])
    expect(contrastWithWhite(t)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('v15 player: transcript and Finish', () => {
  it('selects the line by time, clamped at the end', () => {
    expect(transcriptIndex(4, 0, 100)).toBe(0)
    expect(transcriptIndex(4, 26, 100)).toBe(1)
    expect(transcriptIndex(4, 99, 100)).toBe(3)
    expect(transcriptIndex(4, 100, 100)).toBe(3)
    expect(transcriptIndex(4, 5, 0)).toBe(0)
  })

  it('shows Finish only paused after starting', () => {
    expect(finishVisible(true, 30)).toBe(false)
    expect(finishVisible(false, 0)).toBe(false)
    expect(finishVisible(false, 30)).toBe(true)
  })

  it('names the context on the chip', () => {
    expect(contextChip(3, 300)).toBe('Context: Chapter 3 · 5 min')
  })
})

describe('v15 player screen', () => {
  afterEach(() => localStorage.clear())

  function renderPlayer() {
    storeVersion(15)
    render(
      <AudioPlayerProvider>
        <MemoryRouter initialEntries={['/play/dolphins-frequency']}>
          <Routes>
            <Route path="/play/:slug" element={<PlayerPage />} />
            <Route path="/chat/:slug" element={<p>chat</p>} />
          </Routes>
        </MemoryRouter>
      </AudioPlayerProvider>,
    )
  }

  it('has one play button, no skip buttons, and a script line', () => {
    renderPlayer()
    expect(document.querySelector('[data-v15-player]')).not.toBeNull()
    expect(screen.queryByLabelText(/Back 15 seconds/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
    expect(SCRIPT_LINES).toContain(document.querySelector('[data-v15-transcript]')!.textContent)
    expect(screen.getByText(/^Chapter 1 · /)).toBeTruthy()
  })

  it('paused after starting: Finish and Discard appear', () => {
    renderPlayer()
    expect(document.querySelector('[data-v15-finish]')).toBeNull()
    fireEvent.change(screen.getByLabelText('Seek'), { target: { value: '3' } })
    expect(document.querySelector('[data-v15-finish]')).not.toBeNull()
    expect(screen.getByRole('button', { name: /Discard/ })).toBeTruthy()
  })

  it('seeks with the v3/v5 scrubber: a slider with its value, the arrow keys move five seconds (U336)', () => {
    renderPlayer()
    const seek = screen.getByRole('slider', { name: 'Seek' })
    expect(seek.className).toContain('u-scrubber')
    expect(seek.closest('[data-v15-scrubber]')).not.toBeNull()
    expect(seek.getAttribute('aria-valuetext')).toMatch(/^0:00 of \d+:\d\d$/)
    fireEvent.keyDown(seek, { key: 'ArrowRight' })
    expect(seek.getAttribute('aria-valuetext')).toMatch(/^0:05 of /)
    expect((seek.style.getPropertyValue('--fill'))).not.toBe('0%')
  })

  it('the sparkle opens the peek sheet with the context chip, in a portal', () => {
    renderPlayer()
    fireEvent.click(screen.getByLabelText('Ask Aurelia about this chapter'))
    const dialog = screen.getByRole('dialog', { name: 'Ask Aurelia' })
    expect(dialog.closest('[data-v15-player]')).toBeNull()
    expect(dialog.querySelector('[data-v15-context-chip]')!.textContent).toMatch(/^Context: Chapter 1 · \d+ min$/)
    fireEvent.change(screen.getByLabelText('Ask about this chapter'), { target: { value: 'Why the hum?' } })
    fireEvent.click(screen.getByLabelText('Send'))
    expect(screen.getByText('chat')).toBeTruthy()
  })
})
