/**
 * Design v15 player (the business owner's markup of a competitor's player,
 * adapted to Aurelia): the pure parts — the cover's own colour for the fade,
 * the transcript line for a moment in the session, when Finish shows, and the
 * words of the context line and chip. No React, no DOM.
 */

export type Rgb = readonly [number, number, number]

/** Espresso 950 (`--color-espresso-950`), the tone used when the cover cannot be read. */
export const FALLBACK_TONE: Rgb = [0x24, 0x15, 0x03]

const lin = (c: number) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
export const luminance = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
/** WCAG contrast of white text on this colour. */
export const contrastWithWhite = (c: Rgb) => 1.05 / (luminance(c) + 0.05)

/**
 * The cover's dominant colour from RGBA pixels (a small canvas sample).
 * Pixels are bucketed (4 bits a channel); near-white, near-black and
 * transparent ones are skipped, and buckets are weighted by saturation so a
 * grey sky does not beat the colour the eye remembers. Null when nothing
 * usable is in the sample — the caller falls back to FALLBACK_TONE.
 */
export function dominantColor(data: ArrayLike<number>): Rgb | null {
  const buckets = new Map<number, { w: number; r: number; g: number; b: number }>()
  for (let i = 0; i + 3 < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]
    if (a < 128) continue
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    if (max < 20 || min > 235) continue
    const sat = max === 0 ? 0 : (max - min) / max
    const w = 0.25 + sat
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
    const e = buckets.get(key) ?? { w: 0, r: 0, g: 0, b: 0 }
    e.w += w; e.r += r * w; e.g += g * w; e.b += b * w
    buckets.set(key, e)
  }
  let best: { w: number; r: number; g: number; b: number } | null = null
  for (const e of buckets.values()) if (!best || e.w > best.w) best = e
  if (!best) return null
  return [Math.round(best.r / best.w), Math.round(best.g / best.w), Math.round(best.b / best.w)]
}

/**
 * The panel's tone: the dominant colour darkened until white text on it
 * passes WCAG AA for body text (4.5:1), with a little margin.
 */
export function panelTone(c: Rgb | null, minContrast = 5): Rgb {
  let tone: Rgb = c ?? FALLBACK_TONE
  for (let i = 0; i < 40 && contrastWithWhite(tone) < minContrast; i++) {
    tone = [Math.round(tone[0] * 0.9), Math.round(tone[1] * 0.9), Math.round(tone[2] * 0.9)]
  }
  return tone
}

export const rgb = ([r, g, b]: Rgb, alpha = 1) => `rgba(${r}, ${g}, ${b}, ${alpha})`

/**
 * The transcript line for a moment. The app has no synced transcript yet, so
 * the session's script lines are **estimated**: spread evenly over the
 * session. Clamped, so the last line holds at the end rather than wrapping.
 */
export function transcriptIndex(count: number, elapsed: number, duration: number): number {
  if (count <= 0 || !(duration > 0)) return 0
  const p = Math.min(1, Math.max(0, elapsed / duration))
  return Math.min(count - 1, Math.floor(p * count))
}

/** Finish (and × Discard) show while paused once the session has started. */
export const finishVisible = (playing: boolean, elapsed: number) => !playing && elapsed > 0

/** Remaining time as the big clock, `16:04`. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`
}

/** Under the title, in place of an author: "Chapter 3 · Bad sleep → good sleep". */
export const contextLine = (chapter: number, flipTitle: string) => `Chapter ${chapter} · ${flipTitle}`

/** The chip on the ask sheet: "Context: Chapter 3 · 5 min". */
export const contextChip = (chapter: number, durationSec: number) =>
  `Context: Chapter ${chapter} · ${Math.max(1, Math.round(durationSec / 60))} min`

/** What the chat receives: the person's words, then the context they asked from. */
export const askWithContext = (message: string, chip: string, title: string) =>
  `${message.trim()}\n\n(${chip} · ${title})`

/**
 * The session's script, one line at a time over the fade. **Estimated
 * timing:** the app has no synced transcript yet, so these lines are spread
 * evenly over the session (`transcriptIndex`). Mock, like the classic
 * player's cues, which they repeat.
 */
export const SCRIPT_LINES = [
  'Now take a deep breath in',
  'Hold it, and let the shoulders drop',
  'Breathe out, slower than you came in',
  'Let the next one arrive on its own',
]
