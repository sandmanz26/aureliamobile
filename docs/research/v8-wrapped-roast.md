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

---

# U229 (J318): from Wrapped to the Aurelia story style

Product owner: "the cards are OK now, but they replicate Spotify too much.
Use a somewhat different style that fits Aurelia's own theme." The
interaction the business owner liked stays (story cards, one big number
each, collectible flip cards, tap/swipe, Share, the Example chip, every
figure); the visual language is replaced.

## Aurelia story style (the note)

Calm wellness, warm, premium. Built from Aurelia's own sources: the Figma
tokens (gold, amber, espresso, red-300 for rose), the brand orange `#FF881B`
in the app's `#FFE682 → #FF881B` CTA gradient (as in Landing 4), the
gold-to-orange Aurelia mark, and the network artwork's thin lines and nodes.

**Do**

- Skies by time of day, in the palette: dawn sand, amber noon, rose-gold
  afternoon, dusk, espresso night (sleep), and a closing sunrise in gold.
  One soft light leak per sky, never more.
- The constellation motif (thin gold lines and small nodes) as texture,
  strongest at the edges and fading behind the type.
- Cards: rounded 32px, espresso body, a 1px gold hairline, a gold-foil top
  ribbon with the Aurelia mark, the label, the phase chip (Mood rose
  red-300, Habit amber-400, Skill green-300) and the power.
- Mulish with calm contrast: numbers at 850 with -0.01em tracking, sublines
  at 300, labels as gold small caps tracked 0.16em. Ink from the tokens.
- Covers: the photo warmed with a gold soft-light wash so any picture sits
  in the palette (the same idea as covers over a token gradient).
- Controls: the brand-gradient pill for Play/Add (espresso ink), a cream
  pill with a gold hairline for Share.

**Don't**

- No iridescent or rainbow bands, rings or sharp-edged colour sweeps.
- No vertical band text ("AURELIA" running down the side reads as Wrapped).
- No condensed poster type, no -0.045em tracking, no 900 headings stacked on
  900 numbers.
- No neon: no violet, mint or sky blue; no white-on-black Spotify contrast.
- No grain or noise; no "#1" in a purple gradient (use "No. 1" in gold).
- No Spotify mark, green or naming anywhere.

## Before → after

| | Before (U228, `v8deck-*`) | After (U229, `v8aur-*`) |
| --- | --- | --- |
| Card edge | Vertical iridescent band, "AURELIA · FOR YOU · #1" sideways | Gold-foil top ribbon: mark, label, phase chip, power |
| Card body | Near-black with sparkle dots, notched corner | Espresso with a gold glow and a 1px gold hairline, 32px round |
| Title / stats | Iridescent text, Mulish 900 at -0.045em | Cream at 850, -0.01em; gold small-caps labels |
| Stack | Fanned and rotated, violet → gold edges | Straight, scaled behind, foil edge |
| Deck panel | Violet radial blobs, grain, purple "#1" | Espresso night, gold leak, constellation, gold "No. 1" |
| Story backgrounds | Bands, ember, sea, violet, dusk, gold blobs + grain | Dawn, amber, rose-gold, dusk, night, sunrise + constellation |
| Story type | 900 condensed headlines | Gold-caps eyebrow, 850 number, 300 subline |
| Controls | White Play pill, white Share pill | Brand-gradient Play, cream Share with gold hairline |

## Roast

Two questions on every shot: (a) does it still deliver the reference's
excitement and structure? (b) does it look like Aurelia, not Spotify?

**Round 1** (`v8aur-r1-*`)

- (a) Yes: one idea per card, the progress bar, Next ↓, Share, the flip and
  the swipe all survive; the big numbers still land.
- (b) Mostly. The ribbon and foil read as Aurelia immediately; the deck is
  unmistakably gold/espresso. Problems: the constellation tile repeated in an
  obvious grid on the light skies; the rose sky went muddy brown; score and
  share were both amber, so the finale did not feel like an ending; "Chapter
  4" and "25 → 32" wrapped; the stacked cards were almost invisible; the
  cover photo (a violet milky way) fought the palette.

**Round 2** (`v8aur-r2-*`, final `v8aur-*`)

- Motif: larger tile, offset, masked so it fades behind the type; it now
  reads as a quiet network at the edges, not wallpaper.
- Skies re-ordered as a day: dawn → amber → rose → dusk (the top technique)
  → night ("Tonight", the sleep card) → sunrise (the share card).
- Rose sky re-graded through amber-700 to rose; glow behind big numbers on
  the dark skies gives back some of the reference's punch without neon.
- Type sizes: "Chapter 4" 72px, "25 → 32" 80px, both on one line.
- Stack: deeper offset; the foil edge shows below the top card.
- Covers warmed with a gold soft-light wash.
- (a) Still exciting: big numbers, a glow, the flip and the foil feel
  collectible. (b) Reads as Aurelia: nothing on screen uses Spotify's
  colours, side band or poster type.

## Remaining gaps

1. The light skies (dawn, amber) put the espresso-tinted top chrome on a
   pale ground; it reads, but softer than on the dark skies.
2. The stack shows one edge, not three; enough on 402px, quieter than the
   reference.
3. The ribbon's mark sits gold-on-gold; a hairline keeps it legible, a
   one-colour espresso mark would be crisper (needs an asset).
4. Sound is still visual only.

Screenshots: `scratchpad/shots/v8aur-deck-front.png`, `v8aur-deck-flipped.png`,
`v8aur-deck-midswipe.png`, `v8aur-story-1.png` … `v8aur-story-6.png`,
`v8aur-story-4-flipped.png`; rounds in `v8aur-r1-*`, `v8aur-r2-*`; before in
`v8deck-*`.
