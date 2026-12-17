/**
 * Admin → Simulation Board autoplay (U293): the replay's state machine, kept pure so it can be
 * tested with fake timers. It walks one persona's chapters step by step (the steps are what
 * `thread()` returns), pauses for a short countdown between chapters, and stops at the end of the
 * journey. Nothing here reads or changes the simulation data; it only decides how much is shown.
 */
import { useCallback, useEffect, useReducer } from 'react'
import type { SimStep as Step } from './toThread'

export type Speed = 1 | 2 | 4
export const SPEEDS: Speed[] = [1, 2, 4]
/** Seconds of countdown between two chapters. */
export const COUNTDOWN = 3
/** A breath after the last message before the countdown starts. */
export const END_PAUSE = 700

export interface AutoState {
  /** Index into the persona's chapters (0-based). */
  idx: number
  /** How many of the current chapter's steps are visible. */
  shown: number
  /** The timer is running. */
  playing: boolean
  /** Autoplay: go on to the next chapter by itself when one finishes. */
  auto: boolean
  speed: Speed
  /** Seconds left before the next chapter opens; 0 = no countdown. */
  countdown: number
  /** The last chapter of the journey has been played to the end. */
  done: boolean
}

export type AutoAction =
  | { t: 'tick' }
  | { t: 'play' }
  | { t: 'pause' }
  | { t: 'auto'; on: boolean }
  | { t: 'speed'; s: Speed }
  | { t: 'go'; idx: number }
  | { t: 'all' }
  | { t: 'replay' }
  | { t: 'jump'; shown: number }

export interface AutoConfig {
  /** Steps per chapter, in chapter order. */
  lens: number[]
  reduced: boolean
}

export function initAuto(cfg: AutoConfig, idx: number, play: boolean): AutoState {
  const on = play && !cfg.reduced
  return { idx, shown: on ? 0 : cfg.lens[idx] ?? 0, playing: on, auto: on, speed: 1, countdown: 0, done: false }
}

const clampIdx = (cfg: AutoConfig, i: number) => Math.max(0, Math.min(cfg.lens.length - 1, i))

export function autoReduce(s: AutoState, a: AutoAction, cfg: AutoConfig): AutoState {
  const len = cfg.lens[s.idx] ?? 0
  const last = s.idx >= cfg.lens.length - 1
  switch (a.t) {
    case 'tick': {
      if (!s.playing) return s
      if (s.countdown > 1) return { ...s, countdown: s.countdown - 1 }
      if (s.countdown === 1) return { ...s, countdown: 0, idx: s.idx + 1, shown: 0 }
      if (s.shown < len) return { ...s, shown: s.shown + 1 }
      if (last) return { ...s, playing: false, done: true }
      if (!s.auto) return { ...s, playing: false }
      return { ...s, countdown: COUNTDOWN }
    }
    case 'play': {
      if (cfg.reduced) return { ...s, shown: len, playing: false, countdown: 0 }
      const atEnd = s.shown >= len && s.countdown === 0
      if (atEnd && last) return { ...s, shown: 0, playing: true, done: false }
      return { ...s, playing: true, done: false }
    }
    case 'pause':
      return s.playing ? { ...s, playing: false, countdown: 0, shown: s.countdown ? len : s.shown } : s
    case 'auto':
      if (!a.on) return { ...s, auto: false, countdown: 0 }
      return autoReduce({ ...s, auto: true }, { t: 'play' }, cfg)
    case 'speed':
      return { ...s, speed: a.s }
    case 'go': {
      const idx = clampIdx(cfg, a.idx)
      return { ...s, idx, countdown: 0, done: false, shown: s.playing ? 0 : cfg.lens[idx] ?? 0 }
    }
    case 'all':
      return { ...s, playing: false, countdown: 0, shown: len }
    case 'replay':
      if (cfg.reduced) return { ...s, shown: len, playing: false, countdown: 0, done: false }
      return { ...s, shown: 0, playing: true, countdown: 0, done: false }
    case 'jump':
      return { ...s, playing: false, countdown: 0, shown: Math.max(0, Math.min(len, a.shown)) }
  }
}

/** How long the step about to appear takes at 1× (a typing pause for Aurelia, shorter for the rest). */
export function delayFor(s: Step | undefined): number {
  if (!s) return END_PAUSE
  switch (s.k) {
    case 'ai': return Math.min(1800, 600 + s.e.text.length * 12)
    case 'user': return s.kind === 'typed' ? 1500 : 900
    case 'player': return 1200
    case 'reminder': return 900
    // The build card shows its building state for this long before the next step makes it ready.
    case 'build': return 1600
    default: return 700
  }
}

/** Milliseconds until the next tick, or null when nothing is scheduled. */
export function nextDelay(s: AutoState, steps: Step[]): number | null {
  if (!s.playing) return null
  if (s.countdown > 0) return 1000 / s.speed
  return delayFor(steps[s.shown]) / s.speed
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** The hook the page uses: the reducer plus the one timer that drives it. */
export function useAutoplay(chapters: Step[][], startIdx: number, startPlaying: boolean, reduced = prefersReducedMotion()) {
  const cfg: AutoConfig = { lens: chapters.map((c) => c.length), reduced }
  const [s, dispatch] = useReducer(
    (st: AutoState, a: AutoAction) => autoReduce(st, a, cfg),
    undefined,
    () => initAuto(cfg, startIdx, startPlaying),
  )
  const delay = nextDelay(s, chapters[s.idx] ?? [])
  useEffect(() => {
    if (delay == null) return
    const id = window.setTimeout(() => dispatch({ t: 'tick' }), delay)
    return () => window.clearTimeout(id)
  }, [delay, s.idx, s.shown, s.countdown])
  const act = useCallback((a: AutoAction) => dispatch(a), [])
  return { s, act }
}
