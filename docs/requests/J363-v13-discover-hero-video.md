# J363 · Design v13 Discover: the business owner's film in the hero card

| | |
| --- | --- |
| **Date** | 2026-12-15 |
| **Requested by** | Business owner (relayed by the product owner; the product owner explicitly asked for this mobile change) |
| **Kind** | Code |
| **Journal** | J363 in `docs/WORK-JOURNAL.md` |
| **Update** | U269 (`3208a42`) in `docs/UPDATE-LOG.md` |

## Original request

On the design v13 Discover page, the large hero media card under the filter chips (All / Under 15m / Sleep / Calm / Meditation) shows a photo of yellow poppies with a play button, followed by Personal Journeys. Replace that card's media with the business owner's video and use their image as its thumbnail (poster).

## Interpretation and assumptions

- v13 only (`useV13()`); v1–v12 keep the photo hero that links to `/chat`, and the other v13 cards are untouched.
- The card had no player of its own, so the film plays inline in the card: poster and the same white play disc until the tap, then native controls.
- Muted and unloaded until the tap (`preload="none"`, no autoplay, so reduced motion is respected); the tap is the user gesture, so it plays with sound. If a browser refuses sound it falls back to muted, and the controls unmute.
- One MP4 only: it meets the size target and plays on every target browser, so a WebM was not added.

## What was done

1. Re-encoded the source (h264/aac, 848×478, 63.5 s, 13.8 MB) with ffmpeg: 720 px wide, h264 high, CRF 26, `+faststart`, AAC 128k → 5.9 MB. Poster re-saved as webp at its own 1344 px width, quality 80 → 103 KB.
2. Put both in `public/media/v13/` and added `media/**` to the service worker `globIgnores` (mp4 was never in `globPatterns`).
3. Built `src/v13/DiscoverHeroVideoV13.tsx` (same 362:244 box, 20px radius, gradient floor, play disc) and swapped it in on v13 in `src/pages/ExplorePage.tsx`.
4. CSP: `vercel.json` already has `media-src 'self'`; `index.html` sets no CSP. No change.
5. Added a Discover before/after to the v13 Changelog (`public/versions/v13/before-discover-hero.webp` 32 KB, `discover-hero.webp` 30 KB).

## Files and pages touched

`src/v13/DiscoverHeroVideoV13.tsx`, `src/v13/discoverHeroVideo.test.tsx`, `src/pages/ExplorePage.tsx`, `vite.config.ts` (`globIgnores` + `media/**`), `src/versions/versions.ts`, `public/media/v13/discover-hero.mp4`, `discover-hero-poster.webp`, `public/versions/v13/discover-hero.webp`, `before-discover-hero.webp`. Page: `/explore` on design v13.

## Staging location

Staging only: StagingBar → Design v13 → sign in → Discover. Not on production (`RELEASES.uiV13` is off there).

## Goal, baseline and "done when"

Done when v13 Discover shows the business owner's poster in the hero card and the film plays in place with sound after one tap, without making the page heavier before the tap. Met.

## Results and numbers

Measured: MP4 13.8 MB → 5.9 MB (720×406); poster 103 KB; nothing of the film loads before the tap.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (full suite), `npm run build`; the built `dist/sw.js` has no `media/` entry. Driven in Chrome at 402×874 on v13: before (poppies), poster, and mid-playback 6 s in, unmuted, playing.

## Commits

`3208a42` (the change); the logging commit follows it.

## Open questions and follow-ups

None. Offline, the card shows its gradient floor and the film needs the network, by design.
