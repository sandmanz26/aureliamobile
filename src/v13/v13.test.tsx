/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: () => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    })
  }
  if (typeof Element !== 'undefined' && typeof Element.prototype.scrollTo !== 'function') {
    Element.prototype.scrollTo = () => {}
  }
  if (typeof HTMLMediaElement !== 'undefined') {
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      writable: true,
      value: () => Promise.resolve(),
    })
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
      configurable: true,
      writable: true,
      value: () => {},
    })
    Object.defineProperty(HTMLMediaElement.prototype, 'load', {
      configurable: true,
      writable: true,
      value: () => {},
    })
  }
})
import { AudioPlayerProvider, useAudioPlayer } from '../audio/AudioPlayerContext'
import { CHAT_DUMMY_TRACKS, resolveDummyAudioSrc } from '../audio/dummyTracks'
import { AuthProvider, useAuth } from '../auth/AuthContext'
import { ChatSessionProvider } from '../chat/ChatSessionContext'
import { FeatureFlagsProvider } from '../demo/FeatureFlags'
import { AppLayout } from '../layouts/AppLayout'
import { ChatPage } from '../pages/ChatPage'
import { ExplorePage } from '../pages/ExplorePage'
import { HomePage } from '../pages/HomePage'
import { SessionDetailPage } from '../pages/SessionDetailPage'
import { SessionsPage } from '../pages/SessionsPage'
import { WellnessPage } from '../pages/WellnessPage'
import { useV10 } from '../v10/useV10'
import { useV11 } from '../v11/useV11'
import { useV12 } from '../v12/useV12'
import { RELEASES } from '../versions/releases'
import { isV9Branch, useUiVersion, useV9 } from '../versions/useUiVersion'
import { PRODUCTION_VERSIONS, UI_VERSIONS, storeVersion } from '../versions/versions'
import { buildChatStateUrl, feelingLabelFor, parseChatSearch } from './chatParams'
import { DataSourcesV13 } from './DataSourcesV13'
import { resolveIdentityAkpHints } from './identityAkp'
import {
  SYNC_GAP_MS,
  disconnectSource,
  pauseSource,
  resolveSourceHealth,
  summarizeAdaptationNotice,
} from './sourceGuard'
import { useV13 } from './useV13'

const css = readFileSync(resolve(process.cwd(), 'src/styles/versions.css'), 'utf8')

beforeEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-ui-version')
})

function VersionProbe() {
  const ui = useUiVersion()
  const v9 = useV9()
  const v10 = useV10()
  const v11 = useV11()
  const v12 = useV12()
  const v13 = useV13()
  return (
    <output data-testid="probe">
      {JSON.stringify({ ui, gte8: ui >= 8, v9, v10, v11, v12: Boolean(v12), v13 })}
    </output>
  )
}

function SignInTrigger() {
  const { signIn } = useAuth()
  return (
    <button type="button" onClick={signIn}>
      Test Sign In
    </button>
  )
}

function PlayTrigger({ slug }: { slug: string }) {
  const { load, toggle } = useAudioPlayer()
  return (
    <button
      type="button"
      onClick={() => {
        load({ slug, href: `/play/${slug}`, title: 'Test Track', author: 'Adam Nilson', photo: 'sleep', gradient: '' })
        toggle()
      }}
    >
      Test Play
    </button>
  )
}

function renderWithProviders(ui: React.ReactNode, path = '/home') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <FeatureFlagsProvider>
        <AuthProvider>
          <AudioPlayerProvider>
            <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
          </AudioPlayerProvider>
        </AuthProvider>
      </FeatureFlagsProvider>
    </QueryClientProvider>,
  )
}

describe('design version 13: branched cleanly from version 8', () => {
  it('is offered as single v13 on staging behind RELEASES.uiV13 and excluded from production', () => {
    expect(RELEASES.uiV13).toBe(true)
    expect(UI_VERSIONS.some((item) => item.id === 13)).toBe(true)
    expect(PRODUCTION_VERSIONS.some((item) => item.ui === 13)).toBe(false)
  })

  it('inherits v8 (>= 8) while keeping v9, v10, v11, and v12 all OFF', () => {
    storeVersion(13)
    render(<VersionProbe />)
    const state = JSON.parse(screen.getByTestId('probe').textContent ?? '{}')
    expect(state).toEqual({
      ui: 13,
      gte8: true,
      v9: false,
      v10: false,
      v11: false,
      v12: false,
      v13: true,
    })
    expect(isV9Branch(13)).toBe(false)
    expect(isV9Branch(9)).toBe(true)
    expect(isV9Branch(10)).toBe(true)
    expect(isV9Branch(11)).toBe(true)
    expect(isV9Branch(124)).toBe(true)
  })

  it('inherits v4 tab-bar and v8 CSS rules while excluding every v9 and v12 CSS rule', () => {
    const tabRule = css.split('\n').find((l) => l.includes("[aria-label='Open menu']"))!
    expect(tabRule).toContain("[data-ui-version='13']")

    const v8Rules = css.split('}').map((r) => r.split('{')[0]).filter((x) => x.includes("[data-ui-version='8']"))
    expect(v8Rules.length).toBeGreaterThan(20)
    for (const r of v8Rules) expect(r, r).toContain("[data-ui-version='13']")

    const v9Only = css.slice(css.indexOf('Version 9: simplicity'))
    expect(v9Only).not.toContain("[data-ui-version='13']")
  })
})

describe('v13 Identity AKP personalized hints', () => {
  it('generates restrained time-of-day headings like "Adam, your evening suggestions"', () => {
    const evening = resolveIdentityAkpHints({
      userName: 'Adam Nilson',
      now: new Date(2026, 11, 12, 19, 30),
      onboarding: null,
      journey: null,
      daily: [],
    })
    expect(evening.suggestionsTitle).toBe('Adam, your evening suggestions')
    expect(evening.heroHint).toContain('Adam')
    expect(evening.akpCodes).toContain('ID-G07')
    // Never leak raw AKP codes into consumer copy.
    expect(`${evening.heroHint} ${evening.suggestionsTitle} ${evening.suggestionsCue}`).not.toMatch(/ID-G\d+/)

    const morning = resolveIdentityAkpHints({
      userName: 'Adam Nilson',
      now: new Date(2026, 11, 12, 8, 15),
      onboarding: { goal: 'focus', feelings: [], length: 10, voice: 'female', sounds: ['nature'] },
      journey: null,
      daily: [],
    })
    expect(morning.suggestionsTitle).toBe('Adam, your morning suggestions')
    expect(morning.suggestionsCue).toContain('deep focus')
    expect(morning.suggestionsCue).toContain('nature sounds')
    expect(morning.akpCodes).toEqual(expect.arrayContaining(['ID-G07', 'ID-G01', 'ID-G04']))

    const heavy = resolveIdentityAkpHints({
      userName: 'Adam Nilson',
      now: new Date(2026, 11, 12, 20, 0),
      onboarding: null,
      journey: null,
      daily: [{ date: '2026-12-12', mood: 2, helped: null, note: '' }],
    })
    expect(heavy.heroHint).toContain('gentle')
    expect(heavy.suggestionsCue).toContain('gentle')
    expect(heavy.akpCodes).toContain('ID-G02')
  })
})

describe('v13 HomePage: fixed-height hero (U273), no Start from a feeling shelf', () => {
  it('keeps one personal line and a two-line headline signed out and signed in, with no photo shelf', () => {
    storeVersion(13)
    const { container } = renderWithProviders(
      <>
        <SignInTrigger />
        <HomePage />
      </>,
    )

    // The shelf is gone (U273); the feeling chips stay.
    expect(screen.queryByRole('heading', { name: 'Start from a feeling' })).toBeNull()
    expect(screen.queryByText('Let the day go')).toBeNull()
    expect(screen.getByRole('button', { name: 'Hard to sleep' })).toBeTruthy()

    // Signed out: the personal line is there without a name, so the hero keeps its height.
    const hint = () => container.querySelector('[data-v13-identity-hint]')
    expect(hint()).toBeTruthy()
    expect(hint()?.textContent).not.toContain('Adam')
    expect(hint()?.className).toContain('h-18')
    expect(hint()?.querySelector('.truncate')).toBeTruthy()
    const h1 = container.querySelector('[data-v13-hero-headline]')
    expect(h1?.className).toContain('line-clamp-2')
    expect(h1?.className).toContain('min-h-[2lh]')
    expect(h1?.querySelector('br')).toBeTruthy()
    expect(container.querySelector('[data-v13-suggestions-heading]')).toBeNull()

    // Signed in: the same slot carries the name; suggestions get their heading.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Test Sign In' })))
    expect(hint()?.textContent).toContain('Adam')
    expect(container.querySelector('[data-v13-suggestions-heading]')).toBeTruthy()
    expect(screen.getByText(/Adam, your .* suggestions/)).toBeTruthy()
    // v8 rotating headline is preserved (NOT v9's "How do you want to feel?").
    expect(screen.queryByText('How do you want to feel?')).toBeNull()
  })

  it('does not add the v13 hero line or the clamp in v8', () => {
    storeVersion(8)
    const { container } = renderWithProviders(
      <>
        <SignInTrigger />
        <HomePage />
      </>,
    )
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Test Sign In' })))
    expect(container.querySelector('[data-v13-identity-hint]')).toBeNull()
    expect(container.querySelector('[data-v13-hero-headline]')).toBeNull()
  })

  it('shows selected feelings summary + Cancel option in Start Session Chat bar and navigates to /chat?state=empty', () => {
    storeVersion(13)
    function LocationProbe() {
      const loc = useLocation()
      return <output data-testid="loc">{`${loc.pathname}${loc.search}`}</output>
    }
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/home']}>
                <SignInTrigger />
                <LocationProbe />
                <Routes>
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/chat" element={<div>Chat destination</div>} />
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // Sign in so clicking Start Session Chat routes straight to /chat.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Test Sign In' })))
    expect(document.querySelector('[data-v13-feeling-cta]')).toBeNull()

    // Tap "Hard to sleep" + "Stressed" chips -> sticky bar shows selected feelings + Cancel + Start Session Chat.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Hard to sleep' })))
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Stressed' })))
    const ctaBar = document.querySelector('[data-v13-feeling-cta]')
    expect(ctaBar).toBeTruthy()
    expect(ctaBar?.querySelector('[data-v13-feeling-summary]')?.textContent).toContain('Hard to sleep · Stressed')

    // Clicking Cancel clears the selected feelings and removes the sticky CTA bar.
    const cancelButton = ctaBar?.querySelector('button[aria-label="Cancel selected feelings"]')
    expect(cancelButton?.textContent).toBe('Cancel')
    act(() => fireEvent.click(cancelButton!))
    expect(document.querySelector('[data-v13-feeling-cta]')).toBeNull()

    // Re-select both chips and click Start Session Chat -> navigates to /chat?state=empty&from=home&feelings=...
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Hard to sleep' })))
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Stressed' })))
    const activeBar = document.querySelector('[data-v13-feeling-cta]')
    const startButton = Array.from(activeBar?.querySelectorAll('button') ?? []).find((btn) =>
      btn.textContent?.includes('Start Session Chat'),
    )
    expect(startButton).toBeTruthy()
    act(() => fireEvent.click(startButton!))
    expect(screen.getByText('Chat destination')).toBeTruthy()
    const destination = screen.getByTestId('loc').textContent ?? ''
    expect(destination).toMatch(/^\/chat\?/)
    const parsed = parseChatSearch(destination.slice('/chat'.length))
    expect(parsed.state).toBe('empty')
    expect(parsed.from).toBe('home')
    expect(parsed.feelings).toEqual(['sleep', 'stressed'])
    expect(parsed.ask).toContain('sleep')
    expect(parsed.ask).toContain('stressed')
  })
})

describe('v13 SessionDetailPage: sticky Recreate bar without TabBar or excess bottom gap', () => {
  it('renders sticky bottom Recreate bar (no data-above-tabbar-page double gap) in v13 while leaving v8 intact', () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container, unmount } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/session/raise-your-vibration']}>
                <Routes>
                  <Route path="/session/:slug" element={<SessionDetailPage />} />
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )
    expect(container.querySelector('[data-above-tabbar-page]')).toBeNull()
    expect(document.querySelector('[data-v13-recreate-bar]')).toBeTruthy()
    expect(document.querySelector('[data-v13-recreate-bar]')?.textContent).toContain('Recreate')
    // U286: the date is a tag at the top, counts have icons, and Details is gone.
    expect(container.querySelector('[data-v13-session-date]')?.textContent).toMatch(/Published \d{1,2} [A-Z][a-z]{2} \d{4}/)
    expect(container.querySelectorAll('[data-v13-session-counts] svg')).toHaveLength(2)
    expect(container.textContent).not.toContain('Lineage Tree')
    unmount()

    storeVersion(8)
    const v8Client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const v8Render = render(
      <QueryClientProvider client={v8Client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/session/raise-your-vibration']}>
                <Routes>
                  <Route path="/session/:slug" element={<SessionDetailPage />} />
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )
    expect(v8Render.container.querySelector('[data-above-tabbar-page]')).toBeTruthy()
    expect(v8Render.container.textContent).toContain('Lineage Tree')
    expect(document.querySelector('[data-v13-recreate-bar]')).toBeNull()
    v8Render.unmount()
  })
})

describe('v13 SessionsPage: Spotify-style track numbers', () => {
  it('renders sequential track numbers 1, 2, 3... in v13 and leaves v8 and v1 unchanged', () => {
    storeVersion(13)
    const { container, unmount } = renderWithProviders(<SessionsPage />)
    const numbers = [...container.querySelectorAll('[data-track-number]')].map((el) => el.textContent?.trim())
    expect(numbers.length).toBeGreaterThanOrEqual(5)
    expect(numbers.slice(0, 5)).toEqual(['1', '2', '3', '4', '5'])

    // Switching to Played tab also numbers the rows sequentially.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Played' })))
    const playedNumbers = [...container.querySelectorAll('[data-track-number]')].map((el) => el.textContent?.trim())
    expect(playedNumbers.length).toBeGreaterThan(0)
    expect(playedNumbers[0]).toBe('1')
    unmount()

    // v8 has no track numbers.
    storeVersion(8)
    const v8Render = renderWithProviders(<SessionsPage />)
    expect(v8Render.container.querySelectorAll('[data-track-number]').length).toBe(0)
    v8Render.unmount()

    // v1 has no track numbers.
    storeVersion(1)
    const v1Render = renderWithProviders(<SessionsPage />)
    expect(v1Render.container.querySelectorAll('[data-track-number]').length).toBe(0)
    v1Render.unmount()
  })

  it('replaces the track number with an active playing indicator when a track is playing', async () => {
    storeVersion(13)
    // Stub HTMLMediaElement.prototype.play in jsdom so AudioPlayerContext sets playing=true.
    const originalPlay = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = () => Promise.resolve()
    try {
      const { container } = renderWithProviders(
        <>
          <PlayTrigger slug="dolphins-frequency" />
          <SessionsPage />
        </>,
      )
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Test Play' }))
      })
      const activeCell = container.querySelector('[data-track-playing="true"]')
      expect(activeCell).toBeTruthy()
      expect(activeCell?.getAttribute('data-track-number')).toBe('1')
      expect(activeCell?.querySelector('[aria-label="Now playing"]')).toBeTruthy()
    } finally {
      HTMLMediaElement.prototype.play = originalPlay
    }
  })
})

describe('v13 DiscoverPage: Trusted Creators + Real-Time Ongoing Live Sessions', () => {
  it('renders both Trusted Creators and Ongoing Live Sessions with live indicators in v13', () => {
    storeVersion(13)
    const { container } = renderWithProviders(<ExplorePage />)
    expect(screen.getByRole('heading', { name: 'Trusted Creators' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Ongoing Live Sessions' })).toBeTruthy()
    const creators = container.querySelector('[data-v13-trusted-creators]')
    expect(creators).toBeTruthy()
    expect(creators?.textContent).toContain('Amara Osei')
    expect(container.querySelector('[data-v13-live-sessions]')).toBeTruthy()
    expect(screen.getByText('Live now')).toBeTruthy()
  })
})

describe('v13 ProgressPage: v2 Sanctuary with First time / Active / Rough state switcher & brand glow', () => {
  it('switches cleanly between First time, Active, and Rough week across Overview, Journey, Plan, and Data sources without affecting v8', async () => {
    storeVersion(13)
    const { container, unmount } = renderWithProviders(<WellnessPage />, '/wellness?demo=active')
    expect(await screen.findByRole('tab', { name: 'Overview' }, { timeout: 8000 })).toBeTruthy()
    expect(container.querySelector('[data-v13-state-switcher]')).toBeTruthy()
    expect(container.querySelector('[data-v13-brand-glow]')).toBeTruthy()

    // Active state (default): upward interactive spline, 3 journeys, universal toggles with zero "1 of 7" counter.
    expect(container.querySelector('[data-v13-overview="active"]')).toBeTruthy()
    expect(container.querySelector('[data-v13-calm-curve="up"]')).toBeTruthy()
    expect(container.textContent).toContain('You’ve been sleeping a little more steadily this month.')

    // Switch to Rough (negative case): downward spline, Strain Signal banner, empathetic dip labels.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Rough' })))
    expect(container.querySelector('[data-v13-overview="rough"]')).toBeTruthy()
    expect(container.querySelector('[data-v13-calm-curve="dip"]')).toBeTruthy()
    expect(container.querySelector('[data-v13-noticed]')?.textContent).toContain('Short breathing breaks')
    expect(container.textContent).toContain('This week has asked a lot of you.')
    expect(container.textContent).not.toMatch(/pts|0–100|Synthesised/)

    // Journey in Rough state shows dipped sessions with Gentle CTA & interactive graph.
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Journey' })))
    expect(container.querySelector('[data-v13-journey-list="rough"]')).toBeTruthy()
    expect(container.querySelector('[data-journey-session="night-rain-sleep"][data-journey-mood="dip"]')).toBeTruthy()
    // U272: the graph lives in the Journey pop-up now, not an accordion.
    act(() => fireEvent.click(container.querySelector('[data-journey-session="night-rain-sleep"] button')!))
    expect(document.querySelector('[data-v13-dialog="journey-night-rain-sleep"] [data-v13-graph][data-graph-mood="dip"]')).toBeTruthy()
    act(() => fireEvent.click(screen.getAllByRole('button', { name: 'Close' })[0]))

    // U283: the calendar sits on Journey and is gentler on a rough week; there is no Plan tab.
    expect(screen.queryByRole('tab', { name: 'Plan' })).toBeNull()
    expect(container.querySelector('[data-v13-plan-gentle]')?.textContent).toContain('A gentler week')

    // Switch to First time state: warm welcoming empty states on Overview, Journey, and Plan.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'First time' })))
    expect(container.querySelector('[data-v13-journey-empty]')).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Overview' })))
    expect(container.querySelector('[data-v13-first-time-hero]')).toBeTruthy()

    // Data sources tab uses universal toggles and NO "of 7 connected" / "1/7" counters.
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Data sources' })))
    const sourcesEl = container.querySelector('[data-v13-sources="2"]')
    expect(sourcesEl).toBeTruthy()
    expect(sourcesEl?.querySelectorAll('[role="switch"]').length).toBeGreaterThanOrEqual(6)
    expect(sourcesEl?.textContent).not.toMatch(/\d+\s+of\s+\d+\s+connected/i)
    expect(sourcesEl?.textContent).not.toMatch(/\d+\/\d+/)
    unmount()

    // v8 still renders the original v8 Journey & RecommendDeckV8 untouched without the Progress switcher.
    storeVersion(8)
    const v8Render = renderWithProviders(<WellnessPage />)
    expect(await v8Render.findByRole('button', { name: 'Watch your journey' })).toBeTruthy()
    expect(v8Render.container.querySelector('[data-v13-state-switcher]')).toBeNull()
    expect(v8Render.container.querySelector('[data-v13-progress]')).toBeNull()
    expect(v8Render.container.querySelector('[data-recommend-deck]')).toBeTruthy()
    v8Render.unmount()
  })
})

describe('v13 signed-out chrome: no TabBar + frosted sticky top bar on scroll', () => {
  it('hides TabBar in AppLayout while signed out in v13, shows it when signed in, and keeps v8 signed-out unchanged', () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { unmount } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/home']}>
                <SignInTrigger />
                <Routes>
                  <Route element={<AppLayout />}>
                    <Route path="/home" element={<div>Home stub</div>} />
                  </Route>
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // Signed out in v13: no TabBar, no data-tabbar attribute.
    expect(document.querySelector('nav[aria-label="Main"]')).toBeNull()
    expect(document.documentElement.hasAttribute('data-tabbar')).toBe(false)

    // Sign in: TabBar appears normally on /home in v13.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Test Sign In' })))
    expect(document.querySelector('nav[aria-label="Main"]')).toBeTruthy()
    expect(document.documentElement.hasAttribute('data-tabbar')).toBe(true)
    unmount()

    // Signed out in v8: TabBar remains present as before.
    localStorage.clear()
    storeVersion(8)
    const v8Client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const v8Render = render(
      <QueryClientProvider client={v8Client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/home']}>
                <Routes>
                  <Route element={<AppLayout />}>
                    <Route path="/home" element={<div>Home stub</div>} />
                  </Route>
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )
    expect(document.querySelector('nav[aria-label="Main"]')).toBeTruthy()
    expect(document.documentElement.hasAttribute('data-tabbar')).toBe(true)
    v8Render.unmount()
  })

  it('keeps SignedOutStickyBarV13 hidden at scrollY=0, reveals on scroll with logo + copy + CTA to /login, and omits it when signed in', () => {
    storeVersion(13)
    const setScrollY = (y: number) => {
      Object.defineProperty(window, 'scrollY', { value: y, writable: true, configurable: true })
      Object.defineProperty(window, 'pageYOffset', { value: y, writable: true, configurable: true })
    }
    setScrollY(0)

    function LocationProbe() {
      const loc = useLocation()
      return <output data-testid="sticky-loc">{loc.pathname}</output>
    }

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { unmount } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/home']}>
                <SignInTrigger />
                <LocationProbe />
                <Routes>
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/login" element={<div>Login destination</div>} />
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // At scrollY = 0: sticky bar is hidden so it never duplicates the hero.
    const bar = document.querySelector('[data-v13-signedout-sticky]')
    expect(bar).toBeTruthy()
    expect(bar?.getAttribute('data-visible')).toBe('false')
    expect(bar?.getAttribute('aria-hidden')).toBe('true')

    // Scroll down past threshold: sticky bar reveals with Aurelia logo, copy, and Start free CTA.
    act(() => {
      setScrollY(360)
      window.dispatchEvent(new Event('scroll'))
    })
    expect(bar?.getAttribute('data-visible')).toBe('true')
    expect(bar?.getAttribute('aria-hidden')).toBe('false')
    expect(bar?.querySelector('img[alt="Aurelia"]')).toBeTruthy()
    expect(bar?.textContent).toContain('Start your first session')

    // Clicking the CTA triggers gate('/chat') -> navigates signed-out visitor to /login.
    expect(bar?.querySelector('[data-v13-home-audio="sticky"]')).toBeTruthy()
    const cta = Array.from(bar?.querySelectorAll('button') ?? []).find((b) =>
      b.textContent?.includes('Start free'),
    )
    expect(cta?.textContent).toContain('Start free')
    act(() => fireEvent.click(cta!))
    expect(screen.getByText('Login destination')).toBeTruthy()
    expect(screen.getByTestId('sticky-loc').textContent).toBe('/login')
    unmount()

    // Signed in on HomePage in v13: SignedOutStickyBarV13 does not render at all.
    setScrollY(0)
    const signedInClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const signedInRender = render(
      <QueryClientProvider client={signedInClient}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/home']}>
                <SignInTrigger />
                <HomePage />
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Test Sign In' })))
    expect(document.querySelector('[data-v13-signedout-sticky]')).toBeNull()
    signedInRender.unmount()
  })
})

describe('v13 shareable /chat URL state parameters', () => {
  it('builds and parses shareable chat URLs and feeling labels cleanly', () => {
    const url = buildChatStateUrl({
      state: 'empty',
      from: 'home',
      feelings: ['sleep', 'stressed'],
      ask: 'I can’t sleep well and I’m stressed.',
    })
    expect(url).toContain('/chat?')
    const parsed = parseChatSearch(url.slice('/chat'.length))
    expect(parsed).toEqual({
      state: 'empty',
      from: 'home',
      feelings: ['sleep', 'stressed'],
      ask: 'I can’t sleep well and I’m stressed.',
    })
    expect(feelingLabelFor('sleep')).toBe('Hard to sleep')
    expect(feelingLabelFor('stressed')).toBe('Stressed')
    expect(feelingLabelFor('sleep_card')).toBe('Sleep')
    expect(feelingLabelFor('breathe')).toBe('Breathe')
    expect(parseChatSearch('?state=invalid').state).toBeNull()
  })

  it('opens a clean empty chat on /chat?state=empty with pre-filled composer and dismissible feeling context', () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const url = buildChatStateUrl({
      state: 'empty',
      from: 'home',
      feelings: ['sleep', 'stressed'],
      ask: 'I can’t sleep well and I’m stressed.',
    })
    const { container } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <ChatSessionProvider>
                <MemoryRouter initialEntries={[url]}>
                  <Routes>
                    <Route path="/chat" element={<ChatPage />} />
                  </Routes>
                </MemoryRouter>
              </ChatSessionProvider>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // Empty chat thread (no "Today" divider / no auto-sent bubbles / no proactive card).
    expect(screen.queryByText('Today')).toBeNull()
    expect(screen.getByText('Hello Adam, What are you creating today?')).toBeTruthy()
    // Feeling context strip shows carried feelings and composer is pre-filled without auto-sending.
    const chip = container.querySelector('[data-v13-chat-feelings]')
    expect(chip?.textContent).toContain('Hard to sleep · Stressed')
    const input = screen.getByPlaceholderText('Type here') as HTMLInputElement
    expect(input.value).toBe('I can’t sleep well and I’m stressed.')

    // Clicking Clear dismisses the feeling context strip and empties the pre-filled composer draft.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Clear selected feelings' })))
    expect(container.querySelector('[data-v13-chat-feelings]')).toBeNull()
    expect((screen.getByPlaceholderText('Type here') as HTMLInputElement).value).toBe('')
  })

  it('opens populated session messages directly on /chat?state=session', () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <ChatSessionProvider>
                <MemoryRouter initialEntries={['/chat?state=session']}>
                  <Routes>
                    <Route path="/chat" element={<ChatPage />} />
                  </Routes>
                </MemoryRouter>
              </ChatSessionProvider>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    expect(screen.getByText('Today')).toBeTruthy()
    expect(screen.queryByText('Hello Adam, What are you creating today?')).toBeNull()
  })

  it('opens with the proactive wearable opener visible on /chat?state=proactive', () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <ChatSessionProvider>
                <MemoryRouter initialEntries={['/chat?state=proactive']}>
                  <Routes>
                    <Route path="/chat" element={<ChatPage />} />
                  </Routes>
                </MemoryRouter>
              </ChatSessionProvider>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    expect(screen.queryByText('Hello Adam, What are you creating today?')).toBeNull()
    expect(screen.getByText(/Here’s your week from/i)).toBeTruthy()
  })
})

describe('v13 Data Sources protection: universal toggles, complete state matrix, and Overview/Journey fallback', () => {
  it('resolves all 6 persisted states: active, stale, permission_needed, paused, disconnected_kept, and off', () => {
    const now = 1_750_000_000_000
    expect(resolveSourceHealth(now - 60_000, undefined, now)).toMatchObject({ kind: 'active', toggleOn: true })

    const stale = resolveSourceHealth(now - SYNC_GAP_MS - 12 * 3_600_000, undefined, now)
    expect(stale).toMatchObject({ kind: 'stale', toggleOn: true })
    expect(stale.statusLine).toContain('No new readings')

    const perm = resolveSourceHealth(now - 60_000, { permissionRevoked: true }, now)
    expect(perm).toMatchObject({ kind: 'permission_needed', toggleOn: true })
    expect(perm.statusLine).toContain('Permission needed')

    const paused = pauseSource({ 'apple-watch': now }, {}, 'apple-watch', now)
    const pausedHealth = resolveSourceHealth(paused.state['apple-watch'], paused.guard['apple-watch'], now)
    expect(pausedHealth).toMatchObject({ kind: 'paused', toggleOn: false })
    expect(pausedHealth.statusLine).toBe('Paused · baseline saved')

    const notice = summarizeAdaptationNotice('apple-watch', now)
    expect(notice?.tone).toBe('paused')
    expect(notice?.detail).toContain('Apple Watch paused')

    const kept = disconnectSource(paused.state, paused.guard, 'apple-watch', 'kept', now)
    const keptHealth = resolveSourceHealth(kept.state['apple-watch'], kept.guard['apple-watch'], now)
    expect(keptHealth).toMatchObject({ kind: 'disconnected_kept', toggleOn: false, retention: 'kept' })
    expect(keptHealth.statusLine).toBe('Off · past insights kept')

    const removed = disconnectSource(paused.state, paused.guard, 'apple-watch', 'removed', now)
    expect(resolveSourceHealth(removed.state['apple-watch'], removed.guard['apple-watch'], now)).toMatchObject({
      kind: 'off',
      toggleOn: false,
      retention: 'removed',
    })
  })

  it('uses toggles everywhere, protects turn-off with ManageConnectionSheet, supports Pause + Overview/Journey Resume, and Disconnect retention', async () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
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

    // Switch to Data sources tab inside Progress v13.
    const dataSourcesTab = await screen.findByRole('tab', { name: 'Data sources' }, { timeout: 4000 })
    act(() => fireEvent.click(dataSourcesTab))

    // Enable Apple Watch via 1-tap toggle (no modal friction on opt-in, no "Connect" button).
    const enableToggle = screen.getByRole('switch', { name: 'Enable Apple Watch' })
    act(() => fireEvent.click(enableToggle))
    expect(document.querySelector('[data-v13-manage-sheet]')).toBeNull()

    // Tapping the active toggle opens the calm Manage Connection sheet (never instant disconnect).
    const activeToggle = screen.getByRole('switch', { name: 'Manage Apple Watch' })
    expect(activeToggle.getAttribute('aria-checked')).toBe('true')
    act(() => fireEvent.click(activeToggle))
    const sheet = document.querySelector('[data-v13-manage-sheet="apple-watch"]')
    expect(sheet).toBeTruthy()
    expect(sheet?.querySelector('[data-v13-impact-preview]')?.textContent).toContain('14-day sleep')

    // Click primary recommended action: Pause syncing.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Pause syncing' })))
    expect(document.querySelector('[data-v13-manage-sheet]')).toBeNull()
    expect(container.querySelector('[data-source-state="paused"]')).toBeTruthy()
    const resumeToggle = screen.getByRole('switch', { name: 'Resume Apple Watch' })
    expect(resumeToggle.getAttribute('aria-checked')).toBe('false')

    // Switch to Overview tab -> graceful fallback cue appears with 1-tap Resume.
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Overview' })))
    const cue = container.querySelector('[data-v13-adaptation-cue="paused"]')
    expect(cue).toBeTruthy()
    expect(cue?.textContent).toContain('Apple Watch is paused, so this is based on your check-ins for now.')

    // Resume directly from Overview -> cue clears immediately.
    const resumeFromOverview = cue?.querySelector('button')
    expect(resumeFromOverview?.textContent).toBe('Resume')
    act(() => fireEvent.click(resumeFromOverview!))
    expect(container.querySelector('[data-v13-adaptation-cue="paused"]')).toBeNull()

    // Back to Data sources -> open Manage via toggle -> expand Disconnect -> default Keep past insights -> confirm.
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Data sources' })))
    act(() => fireEvent.click(screen.getByRole('switch', { name: 'Manage Apple Watch' })))
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Disconnect Apple Watch' })))
    const keepRadio = screen.getByRole('radio', { name: /Keep past insights/i })
    expect(keepRadio.getAttribute('aria-checked')).toBe('true')
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Disconnect & keep insights' })))
    expect(screen.getByText('Off · past insights kept')).toBeTruthy()
  })

  it('handles permission_needed recovery and renders dark ManageConnectionSheet in v4 Nocturne', () => {
    storeVersion(13)
    const now = Date.now()
    localStorage.setItem('aurelia.sources.v6', JSON.stringify({ 'oura-ring': now }))
    localStorage.setItem('aurelia.v13.sources.guard', JSON.stringify({ 'oura-ring': { permissionRevoked: true } }))

    const { container, rerender } = render(<DataSourcesV13 variant={2} onRequest={() => {}} />)
    expect(container.querySelector('[data-source-state="permission_needed"]')).toBeTruthy()
    expect(screen.getByText('Permission needed · tap to reconnect')).toBeTruthy()

    // Tapping the toggle opens ManageConnectionSheet with Reconnect permissions CTA.
    act(() => fireEvent.click(screen.getByRole('switch', { name: 'Manage Oura Ring' })))
    expect(document.querySelector('[data-v13-permission-banner]')).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Reconnect permissions' })))
    expect(container.querySelector('[data-source-state="active"]')).toBeTruthy()

    // v4 Nocturne uses switches (no 1/7 counter) and opens dark obsidian ManageConnectionSheet.
    rerender(<DataSourcesV13 variant={4} onRequest={() => {}} />)
    expect(container.textContent).not.toMatch(/\d+\/\d+/)
    act(() => fireEvent.click(screen.getByRole('switch', { name: 'Manage Oura Ring' })))
    const dialog = screen.getByRole('dialog')
    expect(dialog.className).toContain('bg-[#1B1611]')
  })
})

describe('v13 Overview as one calm story (U269): greeting, soft curve, facts, one next step', () => {
  it('drops the horizon toggle and scales, keeps Story and About this as small links, moves patterns to Journey, and continues the journey', async () => {
    storeVersion(13)
    function LocationProbe() {
      const loc = useLocation()
      return <output data-testid="ov-loc">{`${loc.pathname}${loc.search}`}</output>
    }
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/wellness']}>
                <LocationProbe />
                <Routes>
                  <Route path="/wellness" element={<WellnessPage />} />
                  <Route path="/chat" element={<div>Chat from toolkit</div>} />
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // U269: the Overview is one calm story: no horizon toggle, no points, no 0–100 scale.
    expect(await screen.findByText('You’ve been sleeping a little more steadily this month.', {}, { timeout: 4000 })).toBeTruthy()
    expect(container.querySelector('[data-v13-horizon]')).toBeNull()
    expect(container.querySelector('[data-v13-overview-guide-toggle]')).toBeNull()
    expect(container.textContent).toContain('4 weeks ago')
    expect(container.textContent).toContain('Where you’re heading')
    expect(screen.getAllByText('Example').length).toBeGreaterThan(0)

    // U281: graph, then what Aurelia noticed, your numbers, tonight, and Ask at the end; demo states hidden.
    expect(container.querySelector('[data-v13-state-switcher]')).toBeNull()
    const order = ['[data-v13-calm-curve]', '[data-v13-noticed]', '[data-v13-numbers]', '[data-v13-calm-next]', '[data-v13-ask-bar]'].map((q) => container.querySelector(q)!)
    for (let i = 1; i < order.length; i++) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(container.querySelectorAll('[data-v13-insight]')).toHaveLength(3)
    expect(container.querySelector('[data-v13-insight="hard"]')?.textContent).toContain('Tuesday to Thursday is harder')
    expect(container.querySelector('[data-v13-ask-bar]')?.className).not.toMatch(/sticky|fixed/)

    // Open cinematic StoryV13 modal from the small secondary link, and close cleanly.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Watch your journey' })))
    expect(document.querySelector('[data-v13-story]')).toBeTruthy()
    expect(screen.getByText('30 days of showing up for yourself.')).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Close your wellness story' })))
    expect(document.querySelector('[data-v13-story]')).toBeNull()

    // Patterns & word shift moved to the Journey tab.
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Journey' })))
    expect(container.querySelector('[data-v13-journey-list]')?.textContent).not.toContain('When you tend to dip')
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Overview' })))

    // The one next step continues the primary journey.
    act(() => fireEvent.click(container.querySelector('[data-v13-calm-next]') as HTMLButtonElement))
    expect(screen.getByTestId('ov-loc').textContent).toContain('/chat/')
  })
})
describe('v13 connecting a source from a chat (U282)', () => {
  it('is one task with a way back and a finish, and returns to the chat', async () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={[{ pathname: '/wellness', state: { tab: 'Connect', returnToChat: '/chat' } }]}>
                <Routes>
                  <Route path="/wellness" element={<WellnessPage />} />
                  <Route path="/chat" element={<p>The chat</p>} />
                </Routes>
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )
    expect(await screen.findByRole('switch', { name: 'Enable Apple Watch' }, { timeout: 4000 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Connect a source' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Back to chat' })).toBeTruthy()
    expect(container.querySelector('[role="tablist"]')).toBeNull()
    act(() => fireEvent.click(screen.getByRole('switch', { name: 'Enable Apple Watch' })))
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Done' })))
    expect(screen.getByText('The chat')).toBeTruthy()
  })
})

describe('v13 polish: signed-out 20s ambient audio, clear Progress metrics & dips, Plan roadmap, and Chat dummy music', () => {
  it('renders 20s calm ambient audio + top Sound on/off control on signed-out /home and removes it on sign-in', () => {
    storeVersion(13)
    sessionStorage.clear()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/home']}>
                <SignInTrigger />
                <HomePage />
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    const audioEl = container.querySelector('[data-v13-home-audio-el]') as HTMLAudioElement | null
    expect(audioEl).toBeTruthy()
    expect(audioEl?.getAttribute('src')).toBe('/audio/home-sanctuary-20s.mp3')
    expect(audioEl?.hasAttribute('loop')).toBe(true)

    const toggle = container.querySelector('[data-v13-home-audio="header"]') as HTMLButtonElement | null
    expect(toggle).toBeTruthy()
    expect(toggle?.textContent).toContain('Sound on')
    expect(toggle?.getAttribute('aria-pressed')).toBe('true')

    // Toggling mutes the ambient track and switches label to Sound off.
    act(() => fireEvent.click(toggle!))
    expect(toggle?.textContent).toContain('Sound off')
    expect(toggle?.getAttribute('aria-pressed')).toBe('false')

    // Signing in removes the signed-out ambient soundtrack & control completely.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Test Sign In' })))
    expect(container.querySelector('[data-v13-home-audio-el]')).toBeNull()
    expect(container.querySelector('[data-v13-home-audio="header"]')).toBeNull()
  })

  it('replaces cryptic +N labels with clear /100 comfort scales, includes a dipped Journey in Active mode, and renders the 6-week Plan roadmap', async () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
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

    // U269: the Overview speaks in plain words; scores and scales are gone from it.
    expect(await screen.findByText(/^Tonight/, {}, { timeout: 8000 })).toBeTruthy()
    expect(container.querySelector('[data-v13-graph-delta]')).toBeNull()
    expect(container.querySelector('[data-v13-overview="active"]')?.textContent).not.toMatch(/pts|\/100|comfort|Synthesised|multi-chapter/)

    // Journey tab in default Active mode includes a realistic dipped journey with recovery note.
    act(() => fireEvent.click(screen.getByRole('tab', { name: 'Journey' })))
    const dippedCard = container.querySelector('[data-journey-session="unwind-after-work"]')
    expect(dippedCard?.getAttribute('data-journey-mood')).toBe('dip')
    expect(dippedCard?.textContent).toContain('Harder lately')
    act(() => fireEvent.click(dippedCard!.querySelector('button')!))
    const sheet = screen.getByRole('dialog')
    expect(sheet.querySelector('[data-journey-dip-note]')?.textContent).toBeTruthy()
    expect(sheet.textContent).toContain('Gentle Ch 4 · 8 min')
    act(() => fireEvent.keyDown(document, { key: 'Escape' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    // U283: this week as a calendar; the six-week road opens in the same grid.
    const rhythm = () => container.querySelector('[data-v13-rhythm]')!
    expect(rhythm().getAttribute('data-v13-rhythm')).toBe('week')
    expect(container.querySelector('[data-v13-road]')).toBeNull()
    const detail = () => container.querySelector('[data-v13-day-detail]')!.textContent
    expect(detail()).toContain('Today')
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Where is this going?' })))
    expect(container.querySelectorAll('[data-v13-road] > li')).toHaveLength(3)
    expect(container.querySelector('[data-v13-road] [aria-current="step"]')?.textContent).toContain('You are here')
    const days = [...container.querySelectorAll('[data-v13-day]')]
    expect(days).toHaveLength(7)
    act(() => fireEvent.click(days[2]))
    expect(detail()).toContain('Nothing to do')
    expect(container.querySelector('[data-v13-plan-begin]')).toBeNull()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Close' })))
    expect(rhythm().getAttribute('data-v13-rhythm')).toBe('week')
  })

  it('resolves mood-matched calm dummy audio files and lets users preview soothing music directly inside Chat', async () => {
    storeVersion(13)
    expect(CHAT_DUMMY_TRACKS).toHaveLength(3)
    expect(resolveDummyAudioSrc('night-rain-sleep', 'Night Rain Sleep')).toBe('/audio/chat-night-rain.mp3')
    expect(resolveDummyAudioSrc('dolphins-frequency', 'Unwind & Breathe')).toBe('/audio/chat-calm-breath.mp3')
    expect(resolveDummyAudioSrc('morning-spark', 'Morning Clarity')).toBe('/audio/chat-morning-clarity.mp3')

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <ChatSessionProvider>
                <MemoryRouter initialEntries={['/chat?state=empty']}>
                  <Routes>
                    <Route path="/chat" element={<ChatPage />} />
                  </Routes>
                </MemoryRouter>
              </ChatSessionProvider>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // Empty v13 chat exposes the 3 calming dummy soundscape preview tracks.
    const strip = container.querySelector('[data-v13-chat-audio-strip]')
    expect(strip).toBeTruthy()
    const rainBtn = strip?.querySelector('[data-v13-chat-track="night-rain"]') as HTMLButtonElement | null
    expect(rainBtn).toBeTruthy()
    await act(async () => {
      fireEvent.click(rainBtn!)
    })
    expect(rainBtn?.getAttribute('aria-pressed')).toBe('true')
  })

  it('adds 1-tap inline audio preview, top search/intent filtering, brand glow, Identity AKP hint, and creator specialties to Discover v13 while keeping the Hero video intact', async () => {
    storeVersion(13)
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={client}>
        <FeatureFlagsProvider>
          <AuthProvider>
            <AudioPlayerProvider>
              <MemoryRouter initialEntries={['/explore']}>
                <ExplorePage />
              </MemoryRouter>
            </AudioPlayerProvider>
          </AuthProvider>
        </FeatureFlagsProvider>
      </QueryClientProvider>,
    )

    // Hero video remains untouched, brand sunrise glow & Identity AKP hint & creator specialties appear.
    expect(container.querySelector('[data-tablet="explore-hero"]')).toBeTruthy()
    expect(container.querySelector('[data-v13-discover-glow]')).toBeTruthy()
    expect(container.querySelector('[data-v13-discover-identity]')?.textContent).toContain('Adam,')
    expect(container.querySelectorAll('[data-v13-creator-specialty]').length).toBeGreaterThan(0)

    // Top search + quick duration/intent filter works cleanly.
    const searchRoot = container.querySelector('[data-v13-discover-search]')
    expect(searchRoot).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Under 15m' })))
    expect(container.querySelector('[data-v13-discover-results]')).toBeTruthy()

    // 1-tap inline audio preview on Discover session card toggles aria-pressed="true" cleanly.
    const previewBtn = container.querySelector('[data-discover-audio-preview]') as HTMLButtonElement | null
    expect(previewBtn).toBeTruthy()
    await act(async () => {
      fireEvent.click(previewBtn!)
    })
    expect(previewBtn?.getAttribute('aria-pressed')).toBe('true')
  })
})
