import { describe, expect, it } from 'vitest'
import { MAX_STEP_MS, MIN_STEP_MS, buildSteps, clockAt, screenName, splitTapped, stepDelay, type ReplayLog } from './replay'
import dryRun from './samples/dry-run.json'
import { installSandbox } from './sandbox'

const log = dryRun as ReplayLog

describe('app replay (U343)', () => {
  const steps = buildSteps(log)
  it('turns every view into a screen and every click into a tap, in order', () => {
    expect(steps[0]).toMatchObject({ kind: 'open', page: '/home' })
    expect(steps.filter((s) => s.kind === 'tap')).toHaveLength(log.events.filter((e) => e.type === 'click').length)
    expect(steps.filter((s) => s.kind === 'open' || s.kind === 'screen')).toHaveLength(log.events.filter((e) => e.type === 'view').length)
    steps.forEach((s, i) => expect(s.i).toBe(i))
  })
  it('attaches the persona’s reason to each tap', () => {
    const taps = steps.filter((s) => s.kind === 'tap')
    expect(taps.every((t) => t.why)).toBe(true)
    expect(taps[0]).toMatchObject({ label: 'Sign in', role: 'button', goal: 'sign-in', to: '/login' })
  })
  it('reaches each screen the business owner asked to see', () => {
    const pages = new Set(steps.map((s) => s.page))
    for (const p of ['/welcome', '/play/night-rain-sleep', '/wellness', '/profile', '/chat']) expect(pages.has(p)).toBe(true)
    expect(steps.at(-1)).toMatchObject({ kind: 'screen', page: '/wellness', view: 'Data sources', line: 'Data sources opens' })
  })
  it('shows the ten minutes in the player as one wait, and bounds every step on the board clock', () => {
    const waits = steps.filter((s) => s.kind === 'wait')
    expect(waits).toHaveLength(1)
    expect(waits[0].gap).toBeGreaterThan(9 * 60_000)
    for (let i = 0; i < steps.length - 1; i++) {
      const d = stepDelay(steps, i, 1)
      expect(d).toBeGreaterThanOrEqual(MIN_STEP_MS)
      expect(d).toBeLessThanOrEqual(MAX_STEP_MS)
    }
    expect(stepDelay(steps, 3, 2)).toBe(Math.round(stepDelay(steps, 3, 1) / 2))
  })
  it('is deterministic and names screens and clocks plainly', () => {
    expect(buildSteps(log)).toEqual(steps)
    expect(screenName('/play/x')).toBe('Player')
    expect(splitTapped('link:Data sources None connected yet')).toEqual({ role: 'link', label: 'Data sources None connected yet' })
    expect(clockAt(log, steps[0])).toBe('20:30')
  })
  it('sandboxes storage: the replay never writes the viewer’s real keys', () => {
    const real = window.localStorage
    real.setItem('aurelia.onboarding', 'mine')
    const before = Object.getOwnPropertyDescriptor(window, 'localStorage')
    try {
      expect(installSandbox()).toBe(true)
      expect(window.localStorage.getItem('aurelia.onboarding')).toBeNull()
      window.localStorage.setItem('aurelia.onboarding', 'replay')
      expect(real.getItem('aurelia.onboarding')).toBe('mine')
      expect(JSON.parse(window.localStorage.getItem('aurelia.demo.flags')!)).toMatchObject({ siteLock: false, clickInsights: false })
    } finally {
      if (before) Object.defineProperty(window, 'localStorage', before)
      else delete (window as { localStorage?: Storage }).localStorage
      real.removeItem('aurelia.onboarding')
    }
  })
})
