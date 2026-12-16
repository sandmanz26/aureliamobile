/**
 * Playground build mode (U288, J384).
 *
 * `npm run build:playground` builds the app with `VITE_PLAYGROUND=1` into
 * `dist-playground/`, to run inside the "Aurelia UI Playground" artifact's
 * phone frame. Everything that mode changes is gated on `PLAYGROUND`, so a
 * staging or production build behaves exactly as before: hash routing, no
 * service worker, no site lock, signed in as the demo user, the design
 * version from `?ui=13|14`, no staging bar, no /api calls, no click insights
 * or annotations, and bundled cover photos instead of the Unsplash CDN.
 */
export const PLAYGROUND = import.meta.env.VITE_PLAYGROUND === '1'

/** The design versions the playground shows. */
export const PLAYGROUND_VERSIONS = [13, 14] as const

/** The design version asked for in the page's query (`?ui=13`), v14 by default. */
export function playgroundUi(search: string = typeof location === 'undefined' ? '' : location.search): number {
  const n = Number(new URLSearchParams(search).get('ui'))
  return (PLAYGROUND_VERSIONS as readonly number[]).includes(n) ? n : 14
}
