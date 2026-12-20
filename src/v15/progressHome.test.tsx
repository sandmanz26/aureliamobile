import { act, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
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
import { ProfilePage } from '../pages/ProfilePage'
import { WellnessPage } from '../pages/WellnessPage'
import { storeVersion } from '../versions/versions'
import { pickCoachMoment } from './coach'
import { KICK_FLIPS } from './kickstart'
import { journeyProgress, milestonesFor } from './milestones'
import { PLAIN_PRACTICE, plainPractice } from './plainNames'
import { lastLabel, progressHomeV15, reachedToday, smoothCurve } from './progressHome'
import { SAMPLES, sampleCheckIns, type Sample } from './store'
import { SOURCES_KEY, connectedSourcesV15, sourcesHint } from './sources'

const sleep = KICK_FLIPS[0]
const NOW = new Date(2026, 11, 20, 23, 0).getTime()

function homeFor(s: Sample) {
  if (s === 'new') return progressHomeV15({ flip: null, minutes: null, checkIns: [], milestones: [], progress: null, coach: pickCoachMoment({ flip: null, checkIns: [], progress: null }), now: NOW })
  const checkIns = sampleCheckIns(s, NOW)
  const milestones = milestonesFor(sleep)
  const progress = journeyProgress(checkIns, milestones, NOW)
  return progressHomeV15({ flip: sleep, minutes: 10, checkIns, milestones, progress, coach: pickCoachMoment({ flip: sleep, checkIns, progress }), now: NOW })
}

const CATALOGUE = KICK_FLIPS.flatMap((k) => Object.values(k.leads).flatMap((l) => [l.lead, l.alternate]))

describe('v15 plain practice names (J436, U336)', () => {
  it('every practice that can lead or stand in for a v15 chapter has a plain label, different from its catalogue name', () => {
    for (const name of CATALOGUE) {
      expect(PLAIN_PRACTICE[name], name).toBeTruthy()
      expect(plainPractice(name).toLowerCase()).not.toBe(name.toLowerCase())
    }
    expect(plainPractice('Respiratory Awareness')).toBe('Noticing your breath')
  })

  it('no coach moment and no Progress words carry a catalogue name, in any review sample', () => {
    const catalogue = new RegExp(`\\b(${CATALOGUE.map((n) => n.replace(/[-]/g, '\\-')).join('|')})\\b`, 'i')
    for (const s of SAMPLES) {
      const h = homeFor(s)
      const checkIns = s === 'new' ? [] : sampleCheckIns(s, NOW)
      const coach = pickCoachMoment({ flip: s === 'new' ? null : sleep, checkIns, progress: s === 'new' ? null : journeyProgress(checkIns, milestonesFor(sleep), NOW) })
      const words = [h.sentence, h.card.title, h.card.why, h.note?.text ?? '', h.note?.action.ask ?? '', coach.title, coach.line, coach.ask ?? ''].join(' ')
      expect(words, s).not.toMatch(catalogue)
    }
  })
})

describe('v15 Progress in v14’s look: the words (U336)', () => {
  it('reads each review sample as its own moment, one sentence and one next chapter', () => {
    const got = Object.fromEntries(SAMPLES.map((s) => [s, homeFor(s)]))
    expect(got.new).toMatchObject({ state: 'new', sentence: 'Your path starts here.', card: { title: 'Start your first plan', action: 'start', minutes: null } })
    expect(got.first).toMatchObject({ state: 'milestone', reached: 'm1', sentence: 'Chapter 1 done. It’s a start.', card: { title: 'Chapter 2 · Noticing your breath', why: 'Tomorrow, when you’re ready', minutes: '10 min' } })
    expect(got.tonight).toMatchObject({ state: 'tonight', sentence: 'Last night felt good.', card: { title: 'Chapter 3 · Noticing your breath', why: 'Builds on last night' } })
    expect(got.streak).toMatchObject({ state: 'milestone', reached: 'm2', sentence: 'Three nights in a row.' })
    expect(got.missed).toMatchObject({ state: 'missed', sentence: 'Welcome back. No catching up needed.', card: { why: 'Picks up where you left off' } })
    expect(got.stall.state).toBe('stall')
    expect(got.stall.note?.text).toBe('Try breathing in rhythm instead of noticing your breath for three nights, then we look again.')
    expect(got.stall.note?.action.label).toBe('Talk it through')
    expect(got.easier).toMatchObject({ state: 'milestone', reached: 'm3', sentence: 'It feels easier now.' })
    expect(got.halfway).toMatchObject({ state: 'milestone', reached: 'm4', sentence: 'Halfway there.', card: { title: 'Chapter 23 · Sleeping more deeply' } })
    // At most one coach moment on the page: only the stall says a line under the card.
    expect(SAMPLES.filter((s) => got[s].note)).toEqual(['stall'])
  })

  it('a first chapter not yet played, a night already played, and a low last night', () => {
    const milestones = milestonesFor(sleep)
    const base = { flip: sleep, minutes: 5, milestones, now: NOW }
    const none = journeyProgress([], milestones, NOW)
    expect(progressHomeV15({ ...base, checkIns: [], progress: none, coach: pickCoachMoment({ flip: sleep, checkIns: [], progress: none }) })).toMatchObject({ state: 'first-tonight', sentence: 'Your first chapter is tonight.', card: { title: 'Chapter 1 · Noticing your breath', minutes: '5 min' } })
    const day = (d: number, mood = 3) => ({ at: NOW - d * 86_400_000, mood })
    const low = [day(2, 3), day(1, 2)]
    const p = journeyProgress(low, milestones, NOW)
    expect(progressHomeV15({ ...base, checkIns: low, progress: p, coach: pickCoachMoment({ flip: sleep, checkIns: low, progress: p }) }).sentence).toBe('Last night was hard. You’re still here.')
    const played = [day(4), day(2), day(0)]
    const q = journeyProgress(played, milestones, NOW)
    expect(progressHomeV15({ ...base, checkIns: played, progress: q, coach: pickCoachMoment({ flip: sleep, checkIns: played, progress: q }) })).toMatchObject({ state: 'done', sentence: 'Chapter 3 done. Rest well.', reached: null })
  })

  it('a milestone counts as reached today only when today’s chapter reached it', () => {
    const m = milestonesFor(sleep)
    expect(reachedToday(sampleCheckIns('first', NOW), m, NOW)).toBe('m1')
    expect(reachedToday(sampleCheckIns('tonight', NOW), m, NOW)).toBeNull()
  })

  it('the line: own check-ins smoothed when long; its right end says when', () => {
    expect(smoothCurve([3, 4])).toEqual([3, 4])
    const long = smoothCurve(sampleCheckIns('halfway', NOW).map((c) => c.mood))
    expect(long).toHaveLength(22)
    expect(Math.max(...long) - Math.min(...long)).toBeLessThan(2)
    expect([0, 1, 3].map(lastLabel)).toEqual(['Today', 'Last night', '3 days ago'])
  })

  it('counts connected sources the way the Data sources page stores them', () => {
    localStorage.setItem(SOURCES_KEY, JSON.stringify({ garmin: 'connected', strava: 'connected', fitbit: 'paused' }))
    expect(connectedSourcesV15()).toBe(2)
    expect(sourcesHint(2)).toBe('2 connected')
    expect(sourcesHint(0)).toBe('None connected yet')
    localStorage.clear()
  })
})

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

function app(entry: string, routes: ReactNode) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <FeatureFlagsProvider>
        <AuthProvider>
          <AudioPlayerProvider>
            <MemoryRouter initialEntries={[entry]}>
              <Routes>{routes}</Routes>
              <Where />
            </MemoryRouter>
          </AudioPlayerProvider>
        </AuthProvider>
      </FeatureFlagsProvider>
    </QueryClientProvider>,
  )
}

describe('v15 screens (U336)', () => {
  afterEach(() => localStorage.clear())

  it('Progress is v14’s view filled from the plan; the path is one tap behind the line under the card', async () => {
    storeVersion(15)
    const { container } = app('/wellness?journey=tonight', <Route path="/wellness" element={<WellnessPage />} />)
    expect(await screen.findByRole('heading', { name: 'Last night felt good.' }, { timeout: 8000 })).toBeTruthy()
    expect(container.querySelector('[data-v14-line="up"]')).toBeTruthy()
    expect(container.querySelector('[data-v14-next]')!.textContent).toContain('Chapter 3 · Noticing your breath')
    expect(container.querySelector('[data-v14-rows]')).toBeTruthy()
    // No boxed coach card or path card on the page itself, and no "You" heading.
    expect(container.querySelector('[data-v15-path]')).toBeNull()
    expect(container.querySelector('[data-v15-part-heading="you"]')).toBeNull()
    act(() => fireEvent.click(container.querySelector('[data-v15-next-milestone]')!))
    expect(await screen.findByRole('heading', { level: 1, name: 'Your path' })).toBeTruthy()
    expect(await screen.findByLabelText('Your plan')).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Back to Progress' })))
    expect(container.querySelector('[data-v14-next]')).toBeTruthy()
  })

  it('Me lists Data sources right under Sessions; it opens the Data sources page, and Back returns to Me', async () => {
    storeVersion(15)
    localStorage.setItem(SOURCES_KEY, JSON.stringify({ garmin: 'connected' }))
    const { container } = app(
      '/profile',
      <>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/wellness" element={<WellnessPage />} />
      </>,
    )
    const nav = screen.getByRole('navigation', { name: 'Your account' })
    const rows = [...nav.querySelectorAll('a')].map((a) => a.querySelector('[data-pg]')?.textContent)
    expect(rows.slice(0, 2)).toEqual(['Sessions', 'Data sources'])
    expect(nav.textContent).toContain('1 connected')
    act(() => fireEvent.click(container.querySelector('[data-v15-me-sources]')!))
    expect(await screen.findByRole('heading', { level: 1, name: 'Data sources' }, { timeout: 8000 })).toBeTruthy()
    expect(await screen.findByRole('switch', { name: 'Pause Garmin Connect' })).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Back to Me' })))
    expect(screen.getByTestId('where').textContent).toBe('/profile')
  })

  it('Me on v14 has no Data sources row', () => {
    storeVersion(14)
    app('/profile', <Route path="/profile" element={<ProfilePage />} />)
    expect(screen.getByRole('navigation', { name: 'Your account' }).textContent).not.toContain('Data sources')
  })
})
