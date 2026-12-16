import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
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
import { useV10 } from '../v10/useV10'
import { useV11 } from '../v11/useV11'
import { useV12 } from '../v12/useV12'
import { useV13 } from '../v13/useV13'
import { useV9 } from '../versions/useUiVersion'
import { PRODUCTION_VERSIONS, storeVersion } from '../versions/versions'
import { useV14 } from './useV14'

describe('design version 14 (U284)', () => {
  afterEach(() => localStorage.clear())

  it('is v13 with a new Progress: v13 on, v9 to v12 off, never on production', () => {
    storeVersion(14)
    const on = renderHook(() => [useV14(), useV13(), useV9(), useV10(), useV11(), Boolean(useV12())]).result.current
    expect(on).toEqual([true, true, false, false, false, false])
    storeVersion(13)
    expect(renderHook(() => [useV14(), useV13()]).result.current).toEqual([false, true])
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 14)).toBe(false)
  })

  it('opens on one answer with no tabs; each row is a screen with a way back', async () => {
    storeVersion(14)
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
