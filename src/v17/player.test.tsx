/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: () => ({ matches: false, media: '', onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) })
  }
})
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { PlayerPage } from '../pages/PlayerPage'
import { storeVersion } from '../versions/versions'

const css = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8')
const show = () => render(<AudioPlayerProvider><MemoryRouter initialEntries={['/play/night-rain-sleep']}><Routes><Route path="/play/:slug" element={<PlayerPage />} /></Routes></MemoryRouter></AudioPlayerProvider>)
afterEach(() => localStorage.clear())

describe('v17 player: the room at night (J487)', () => {
  it('one light is Play, with no photograph and a small clock; v15 keeps its own player', () => {
    storeVersion(17)
    const a = show()
    const room = document.querySelector('[data-v17-player]')!
    expect(room.getAttribute('data-v17-player')).toBe('paused')
    expect(screen.getByRole('button', { name: 'Play' }).className).toContain('v17-light')
    expect(screen.getByRole('button', { name: 'Play' }).className).toContain('v17-light-still')
    expect(room.querySelector('img')).toBeNull()
    expect(room.querySelector('[data-v17-clock]')!.className).toContain('text-[14px]')
    expect(room.querySelector('[data-v15-remaining]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getAllByRole('menuitem').map((x) => x.textContent)).toEqual(['Session details', 'Open the chat', 'Share'])
    a.unmount()
    storeVersion(15)
    show()
    expect(document.querySelector('[data-v17-player]')).toBeNull()
    expect(document.querySelector('[data-v15-player]')).toBeTruthy()
  })

  it('the light breathes only while playing, and the chat’s own bubble is soft only on v17', () => {
    expect(css).toMatch(/\.v17-light-still \.v17-light-core,\s*\.v17-light-still \.v17-light-ring \{\s*animation: none;/)
    expect(css).toMatch(/@keyframes v17-breathe \{[\s\S]*?40% \{\s*transform: scale\(1\.06\)/)
    for (const sel of css.match(/[^{}]*data-chat-[^{}]*\{/g) ?? []) expect(sel).toContain("[data-ui-version='17']")
  })
})
