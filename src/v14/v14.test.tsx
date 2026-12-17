import { act, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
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
import { AuthProvider } from '../auth/AuthContext'
import { FeatureFlagsProvider } from '../demo/FeatureFlags'
import { WellnessPage } from '../pages/WellnessPage'

describe('design version 14 (U285)', () => {
  afterEach(() => localStorage.clear())

  it('opens on one answer with no tabs; each row is a screen with a way back', async () => {
    const { container } = render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/wellness']}>
                <WellnessPage />
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )
    expect(await screen.findByRole('heading', { name: 'You’re sleeping more steadily.' }, { timeout: 8000 })).toBeTruthy()
    expect(container.querySelector('[role="tablist"]')).toBeNull()
    for (const [row, title, inside] of [
      ['Noticed', 'What works for you', '[data-v13-noticed]'],
      ['Analytics', 'Your journeys', '[data-v13-rhythm]'],
      ['Connect', 'Data sources', '[data-v13-sources]'],
    ]) {
      act(() => fireEvent.click(container.querySelector(`[data-v14-row="${row}"]`)!))
      expect(screen.getByRole('heading', { level: 1, name: title })).toBeTruthy()
      expect(container.querySelector(inside)).toBeTruthy()
      act(() => fireEvent.click(screen.getByRole('button', { name: 'Back to Progress' })))
      expect(container.querySelector('[data-v14-progress]')).toBeTruthy()
    }
  })
})
