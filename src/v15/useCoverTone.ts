import { useEffect, useState } from 'react'
import { dominantColor, panelTone, type Rgb } from './player'

/** One read per cover per page load. */
const cache = new Map<string, Rgb | null>()

/**
 * Design v15 player: the cover's own colour, darkened for AA, for the fade and
 * the panel. Reads a tiny copy of the cover (`url` is a 24px Unsplash crop)
 * through a canvas. The image is requested with `crossOrigin="anonymous"`;
 * Unsplash answers with `Access-Control-Allow-Origin: *` and the CSP allows
 * images.unsplash.com in img-src, so the canvas is not tainted. Any failure —
 * offline, blocked, tainted, no canvas (tests) — gives null, and the caller
 * paints the espresso fallback.
 */
export function useCoverTone(url: string): Rgb | null {
  const [read, setRead] = useState<{ url: string; tone: Rgb | null } | null>(null)
  useEffect(() => {
    if (cache.has(url)) return
    let live = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    const done = (value: Rgb | null) => {
      cache.set(url, value)
      if (live) setRead({ url, tone: value })
    }
    img.onload = () => {
      try {
        const size = 24
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return done(null)
        ctx.drawImage(img, 0, 0, size, size)
        const c = dominantColor(ctx.getImageData(0, 0, size, size).data)
        done(c ? panelTone(c) : null)
      } catch {
        done(null)
      }
    }
    img.onerror = () => done(null)
    img.src = url
    return () => {
      live = false
    }
  }, [url])
  if (cache.has(url)) return cache.get(url) ?? null
  return read?.url === url ? read.tone : null
}
