/**
 * Pure helpers behind the retreat landing wireframes (/landing1–3, U167).
 * No DOM here, so they can be tested and so Fast Refresh keeps working.
 */

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v))

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

/** Where `v` sits between `start` and `end`, clamped to 0..1. */
export function progressBetween(v: number, start: number, end: number): number {
  if (end === start) return v >= end ? 1 : 0
  return clamp((v - start) / (end - start))
}

/**
 * How far a section of height `height` whose top is `top` px from the
 * viewport top has been scrolled through: 0 when its top reaches the top of
 * the viewport, 1 when its bottom reaches the bottom.
 */
export function sectionProgress(top: number, height: number, viewport: number): number {
  const travel = height - viewport
  if (travel <= 0) return top <= 0 ? 1 : 0
  return clamp(-top / travel)
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = Number.parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const toHex = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0')

/** Mix two hex colours, t = 0 gives `a`, t = 1 gives `b`. */
export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHex(a)
  const [br, bg, bb] = parseHex(b)
  const k = clamp(t)
  return `#${toHex(lerp(ar, br, k))}${toHex(lerp(ag, bg, k))}${toHex(lerp(ab, bb, k))}`
}

/** Colour at `t` along evenly spaced stops (night → dawn → morning). */
export function colourAt(stops: readonly string[], t: number): string {
  if (stops.length === 0) return '#000000'
  if (stops.length === 1) return stops[0]
  const k = clamp(t) * (stops.length - 1)
  const i = Math.min(Math.floor(k), stops.length - 2)
  return mixHex(stops[i], stops[i + 1], k - i)
}

/** Relative luminance (0..1), to pick dark or light text over a mixed colour. */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Illustrative sleep score for week `week` (1..8): 25 → 85, early weeks move fastest. */
export function illustrativeScore(week: number, weeks = 8, from = 25, to = 85): number {
  const t = clamp((week - 1) / (weeks - 1))
  return Math.round(from + (to - from) * (1 - (1 - t) ** 2))
}

/** How many of `total` items are filled at progress `t` (0..1). */
export const filledCount = (t: number, total: number): number => Math.round(clamp(t) * total)

/** "23:14" in the given IANA time zone. */
export function clockIn(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }).format(date)
}

/** What this hour is good for, in a retreat day. */
export function hourLine(hour: number): string {
  if (hour >= 5 && hour < 9) return 'a good hour to rise slowly'
  if (hour >= 9 && hour < 12) return 'a good hour to move'
  if (hour >= 12 && hour < 17) return 'a good hour to pause'
  if (hour >= 17 && hour < 21) return 'a good hour to soften the day'
  return 'a good hour to wind down'
}
