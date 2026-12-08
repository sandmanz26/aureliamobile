# v8 "For you" and "Your journey" against the Wrapped reference: roast (U228, J317)

The product owner: the v8 "For you" section "is still far from the reference
I gave, not similar at all, and very ugly". Reference: the business owner's
screenshots in `docs/briefs/2026-12-07-roadmap-app-simplicity/` (354–359;
350–353 for context). Compared at 402×874, staging design v8, before the
first check-in (so every figure is the model's Example).

## Before (U222)

| Area | Reference | U222 |
| --- | --- | --- |
| Card | Collectible card: near-black body with sparkle, vertical iridescent band with brand + rank, circular photo with a rim, huge condensed name, two small-caps stats | A plain full-bleed photo with a gradient scrim, "UP NEXT · Chapter 4 · Keep your wind-down going · 4 min" |
| Stack | 3–4 cards fanned behind, edges visible | One faded card behind |
| Background | Dark, grainy, blurred iridescent glow | The light page |
| Back | Flip: FIRST STREAM, TRACKS, DAYS, POWER 413/1000, TOP SONG + thumb | No back |
| Rank | "#5" above | "1 of 4" in small grey |
| Controls | "Tap to flip / Swipe right for next" | X and Play circles |
| Story | Dark grain, curved rainbow bands, one ink colour per card, huge heavy number, back + sound on top, "Next ↓", white "Share this story" pill | Flat brand gradients, X only, share on the last card |

## What changed (U228)

- `CollectibleCardV8`: the reference card in Aurelia's colours. Band reads
  "AURELIA · FOR YOU · #1" with the power at its foot, gold → mint → sky →
  violet → olive (no Spotify mark, name or green). Front: Unsplash cover in a
  148px circle with a white rim, title in Mulish 900 (asked of the variable
  axis, because `index.css` declares faces only to 600) at -0.045em, two
  small-caps stats. Back (tap): band moves left, why (one line), three facts,
  POWER N/100, top track/technique with the cover as thumbnail.
- Deck: dark grain panel with violet and gold blurred radial glows, "#1" in
  violet above, the next recommendation rendered as a real card behind (as in
  359) plus one iridescent edge, "Tap to flip / Swipe right for next", a white
  Play/Add pill and a quiet Skip. Swipe right plays or adds; left skips.
- Story: six backgrounds (bands, ember, sea, violet, dusk, gold) as CSS radial
  gradients behind an SVG-noise grain; one ink colour per card; huge Mulish
  900 number with a short playful line; back arrow, "Your journey · Example"
  pill and sound toggle on top; "Next ↓" bottom left and "Share this story"
  on every card. "What helped most" is the same collectible card.
- Data: `recommendations()` now carries `stats` and `back`; power is a
  modelled fit (chapter uplift against the plan's biggest, 40–95, rounded to
  5; StateFlips 55/70 by layer). Tested.

## Iterations

1. Round 0: the 900 weight did not render (faces stop at 600) so titles read
   medium; the panel glow was invisible; power read 100/100. Fixed with
   `font-variation-settings`, stronger blobs, the 40–95 fit.
2. Round 1: back face "Chapt…" truncated; ghost cards showed only an olive
   strip; the driver card's back repeated its title as "top technique".
   Fixed: "Ch. 1", ghost edges in a violet → gold gradient lower down, gain
   share as the bottom line, the cover as the back thumbnail.
3. Round 2: mid-swipe showed an empty dark card behind. Fixed: the next
   recommendation is a real card behind the top one.

## Remaining gaps (final)

1. **Condensed type.** The reference uses a true condensed face; Mulish 900
   with tight tracking is heavy but wide, so long titles ("Respiratory
   Awareness") wrap to two lines. A condensed display face would need a
   design decision and a new font file.
2. **Rainbow bands are softer.** The reference's bands are saturated
   red-green-blue rings with sharp inner edges; ours are blurred and
   gold/sky/mint so they sit with the brand. Closer is possible with a
   conic-gradient ring, at some cost on old phones.
3. **Card silhouette.** The reference body has a concave notch where the band
   meets it; ours is a straight join with a 48px top-right radius.
4. **Stack edges.** The reference shows 3–4 edges; we show one real card and
   one edge, to keep the deck readable on 402px.
5. **Sound.** No story music exists; the toggle is visual only.
6. **Back-face density.** The back has an empty middle on short data; the
   reference fills it with bigger numbers.
7. **Ranks.** "#N" is the order in the deck, not a measured rank.

Screenshots: `scratchpad/shots/v8deck-*` (deck front, flipped, mid-swipe,
story 1–6, story 4 flipped; r0–r2 are the earlier rounds).
