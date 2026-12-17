import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COUNTDOWN, autoReduce, initAuto, useAutoplay, type AutoConfig } from './autoplay'
import type { Step } from './simulation'

const say = (text: string): Step => ({ k: 'ai', n: 1, e: { id: '001', slot: 1, window: 'Before', agent: 'Front coach', ui: 'say', text, akps: [], sys: '' } })
const ch = (n: number): Step[] => Array.from({ length: n }, (_, i) => (i % 2 ? { k: 'user', text: 'ok', kind: 'tap' } : say('hi')))

describe('autoReduce', () => {
  const cfg: AutoConfig = { lens: [2, 1], reduced: false }
  it('advances steps, counts down, then opens the next chapter and stops at the end', () => {
    let s = initAuto(cfg, 0, true)
    expect(s).toMatchObject({ idx: 0, shown: 0, playing: true, auto: true })
    s = autoReduce(s, { t: 'tick' }, cfg)
    s = autoReduce(s, { t: 'tick' }, cfg)
    expect(s.shown).toBe(2)
    s = autoReduce(s, { t: 'tick' }, cfg)
    expect(s.countdown).toBe(COUNTDOWN)
    for (let i = 0; i < COUNTDOWN; i++) s = autoReduce(s, { t: 'tick' }, cfg)
    expect(s).toMatchObject({ idx: 1, shown: 0, countdown: 0 })
    s = autoReduce(s, { t: 'tick' }, cfg)
    s = autoReduce(s, { t: 'tick' }, cfg)
    expect(s).toMatchObject({ idx: 1, shown: 1, playing: false, done: true })
  })
  it('stops after the chapter when autoplay is off', () => {
    let s = autoReduce(initAuto(cfg, 0, true), { t: 'auto', on: false }, cfg)
    s = autoReduce(autoReduce(autoReduce(s, { t: 'tick' }, cfg), { t: 'tick' }, cfg), { t: 'tick' }, cfg)
    expect(s).toMatchObject({ idx: 0, playing: false, countdown: 0 })
  })
  it('reveals instantly under reduced motion', () => {
    const r = { ...cfg, reduced: true }
    const s = initAuto(r, 0, true)
    expect(s).toMatchObject({ playing: false, shown: 2 })
    expect(autoReduce({ ...s, shown: 0 }, { t: 'play' }, r)).toMatchObject({ playing: false, shown: 2 })
  })
  it('jump pauses at a step; go keeps playing from the chapter start', () => {
    const s = initAuto(cfg, 0, true)
    expect(autoReduce(s, { t: 'jump', shown: 1 }, cfg)).toMatchObject({ playing: false, shown: 1 })
    expect(autoReduce(s, { t: 'go', idx: 1 }, cfg)).toMatchObject({ idx: 1, shown: 0, playing: true })
    expect(autoReduce({ ...s, playing: false }, { t: 'go', idx: 5 }, cfg)).toMatchObject({ idx: 1, shown: 1 })
  })
})

describe('useAutoplay with timers', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())
  const chapters = [ch(2), ch(2)]
  /** Advance in small slices so each re-render can schedule the next timer. */
  const run = (ms: number) => { for (let t = 0; t < ms; t += 100) act(() => { vi.advanceTimersByTime(100) }) }

  it('plays through to the next chapter and to the end of the journey', () => {
    const { result } = renderHook(() => useAutoplay(chapters, 0, true, false))
    run(900)
    expect(result.current.s.shown).toBe(1)
    run(20_000)
    expect(result.current.s).toMatchObject({ idx: 1, shown: 2, done: true, playing: false })
  })
  it('runs faster at 4x', () => {
    const { result } = renderHook(() => useAutoplay(chapters, 0, true, false))
    act(() => result.current.act({ t: 'speed', s: 4 }))
    run(3_000)
    expect(result.current.s.idx).toBe(1)
  })
  it('stops when paused (an interaction)', () => {
    const { result } = renderHook(() => useAutoplay(chapters, 0, true, false))
    run(700)
    act(() => result.current.act({ t: 'pause' }))
    const shown = result.current.s.shown
    run(20_000)
    expect(result.current.s).toMatchObject({ shown, idx: 0, playing: false })
  })
})
