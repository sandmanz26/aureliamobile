import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'

/**
 * Design v18: gentle sound, made in the browser (docs/design/v18-ux-audit.md §5).
 *
 * Nothing is downloaded and nothing is licensed: every sound is a few sine waves drawn by the Web Audio API, so it
 * costs nothing, works offline and sends nothing anywhere. Rules, written for someone who is tired, worried or low:
 * a sound only ever answers the person's own tap (never on load, never a reminder); every note is on one five-note
 * scale, so no two can clash; nothing starts abruptly (the quickest fade-in is 12 ms); every note is quiet
 * (`MAX_PEAK`); and one switch turns all of it off, remembered in this browser. The specs are pure data
 * (`cueNotes`) so the rules above are tested, not promised.
 */
export type Cue = 'tap' | 'choose' | 'step' | 'begin' | 'rest' | 'arrive' | 'in' | 'out' | `light${1 | 2 | 3 | 4 | 5}` | `feel${1 | 2 | 3 | 4 | 5}`

export interface Note {
  /** Hz at the start. */
  f: number
  /** Hz at the end, for a slow glide (the breath). */
  to?: number
  /** Seconds after the cue starts. */
  at: number
  /** Seconds to fade in. */
  attack: number
  /** Seconds from the peak back to silence. */
  decay: number
  /** Loudness at the peak, 0–1 before the master gain. */
  peak: number
}

/** C major pentatonic, C4 to G5: any of these together is a consonance. */
export const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99] as const
export const MAX_PEAK = 0.12
export const MIN_ATTACK = 0.012
/** The breath the whole design keeps: four seconds in, six out. */
export const BREATH = { in: 4, out: 6 } as const

const n = (i: number, at = 0, decay = 0.5, peak = 0.08, attack = 0.014): Note => ({ f: SCALE[i], at, attack, decay, peak })

export function cueNotes(cue: Cue): Note[] {
  switch (cue) {
    case 'tap': return [n(5, 0, 0.16, 0.05)]
    case 'choose': return [n(3, 0, 0.5, 0.07), n(5, 0.09, 0.7, 0.07)]
    case 'step': return [n(4, 0, 0.4, 0.06)]
    case 'begin': return [n(0, 0, 1.6, 0.08, 0.05), n(3, 0.06, 1.6, 0.07, 0.05), n(5, 0.5, 1.8, 0.05, 0.05)]
    case 'rest': return [n(5, 0, 1.2, 0.06, 0.03), n(3, 0.28, 1.4, 0.06, 0.03), n(0, 0.56, 2.2, 0.07, 0.03)]
    case 'arrive': return [n(0, 0, 2.4, 0.08, 0.03), n(3, 0.22, 2.4, 0.07, 0.03), n(5, 0.44, 2.6, 0.07, 0.03), n(7, 0.66, 2.8, 0.06, 0.03), n(8, 0.95, 3.2, 0.05, 0.03)]
    case 'in': return [{ f: 293.66, to: 440, at: 0, attack: BREATH.in * 0.85, decay: 0.9, peak: 0.07 }]
    case 'out': return [{ f: 440, to: 293.66, at: 0, attack: 0.5, decay: BREATH.out - 0.6, peak: 0.07 }]
    default: {
      const i = Number(cue.slice(-1)) - 1
      // The five lights climb the scale by steps of a chord; the five feelings sit on five neighbouring notes.
      return cue.startsWith('light') ? [n([0, 2, 3, 5, 7][i], 0, 1.1, 0.07, 0.02)] : [n(i + 1, 0, 0.6, 0.07)]
    }
  }
}

/* ------------------------------------------------------------------ the switch */

const KEY = 'aurelia.v18.sound'
const pref = z.enum(['on', 'off'])
let on = readJson(KEY, pref, 'on') === 'on'
const listeners = new Set<() => void>()

export const soundOn = () => on
export function setSound(next: boolean) {
  on = next
  writeJson(KEY, next ? 'on' : 'off')
  if (!next) hush()
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
export const useSoundOn = () => useSyncExternalStore(subscribe, soundOn, soundOn)

/* ------------------------------------------------------------------ the engine */

type Ctx = AudioContext
let ctx: Ctx | null = null
let master: GainNode | null = null
const live = new Set<OscillatorNode>()

function context(): Ctx | null {
  if (typeof window === 'undefined') return null
  const Make = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Make) return null
  if (!ctx) {
    try {
      ctx = new Make()
      master = ctx.createGain()
      master.gain.value = 0.6
      master.connect(ctx.destination)
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  return ctx
}

/** Stop everything now, with a short fade so it never clicks. */
export function hush() {
  if (!ctx || !master) return
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setTargetAtTime(0, t, 0.04)
  live.forEach((o) => {
    try {
      o.stop(t + 0.25)
    } catch {
      /* already stopped */
    }
  })
  live.clear()
  master.gain.setTargetAtTime(0.6, t + 0.3, 0.02)
}

/**
 * Play a cue. Call it from the person's own tap: browsers only allow sound after one, and so does this design.
 * A no-op when the switch is off, when the tab is hidden, or where the Web Audio API is missing.
 */
export function play(cue: Cue) {
  if (!on || (typeof document !== 'undefined' && document.hidden)) return
  const c = context()
  if (!c || !master) return
  const t0 = c.currentTime + 0.01
  for (const note of cueNotes(cue)) {
    const start = t0 + note.at
    const end = start + note.attack + note.decay
    const gain = c.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.linearRampToValueAtTime(Math.min(note.peak, MAX_PEAK), start + Math.max(note.attack, MIN_ATTACK))
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    gain.connect(master)
    // A sine and a much quieter octave above it: a soft, round bell rather than a beep.
    for (const [mult, level] of [[1, 1], [2, 0.18]] as const) {
      const osc = c.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(note.f * mult, start)
      if (note.to) osc.frequency.linearRampToValueAtTime(note.to * mult, end)
      const part = c.createGain()
      part.gain.value = level
      osc.connect(part).connect(gain)
      osc.start(start)
      osc.stop(end + 0.05)
      live.add(osc)
      osc.onended = () => live.delete(osc)
    }
  }
}

/** A very small touch on phones that have one (Android; iPhones ignore it). Under the same switch as sound. */
export function touch(ms = 8) {
  if (!on || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(Math.min(ms, 20))
  } catch {
    /* not allowed here */
  }
}

/** Sound and touch together, for a choice. */
export function feel(cue: Cue, ms = 8) {
  play(cue)
  touch(ms)
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => document.hidden && hush())
