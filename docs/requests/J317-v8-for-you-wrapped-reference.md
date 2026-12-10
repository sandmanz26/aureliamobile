# J317 · v8 For you and Your journey redesigned to the Wrapped reference

| | |
| --- | --- |
| **Date** | 2026-12-08 |
| **Requested by** | Product owner, as head of design |
| **Kind** | Code + review |
| **Journal** | J317 in `docs/WORK-JOURNAL.md` |
| **Update** | U228 (`5888876`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner, as head of design: the v8 "For you" section "is still far from the reference I gave, not similar at all, and very ugly"; match the Wrapped reference (collectible flip cards, stacked deck, grain gradients, huge type, Tap to flip / Swipe right, Next ↓, Share this story) with Aurelia branding, then roast against the references and iterate.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

v8 "For you" and "Your journey" redesigned to the business owner's Wrapped reference (J317), staging only (v8, `RELEASES.uiV8`). New `CollectibleCardV8`: near-black sparkle card, vertical iridescent band "AURELIA · FOR YOU · #1" with the power at its foot (gold → mint → sky → violet → olive, no Spotify mark or colours), Unsplash cover in a 148px circle with a rim, title in Mulish 900 (asked of the variable axis: faces stop at 600) at -0.045em, two small-caps stats; tap flips to why, three facts, POWER N/100 and the top track/technique with the cover as thumbnail; reduced motion swaps faces. **For you** (`RecommendDeckV8`): dark grain panel with blurred violet/gold radial glows, "#1" rank, the next recommendation as a real card behind plus one iridescent edge, "Tap to flip / Swipe right for next", white Play/Add pill and quiet Skip (swipe right plays or adds, left skips; Example chip before the first check-in). **Your journey** (`JourneyStoryV8`): six grain backgrounds (bands, ember, sea, violet, dusk, gold) as CSS radial gradients, one ink colour per card, huge Mulish 900 number with a short playful line, back arrow + "Your journey · Example" pill + sound toggle (visual, no music yet), "Next ↓" and "Share this story" on every card; "What helped most" uses the collectible card. `recommendations()` gains `stats` and `back` (power: modelled fit 40–95 rounded to 5 from chapter uplift; StateFlips 55/70 by layer); test added. CSS only under `:root[data-ui-version='8']`. Roast with three rounds and the final gap list: `docs/research/v8-wrapped-roast.md`. v1–v7 unchanged.

Journal record:

Built U228; three roast rounds (weight not rendering, power 100, truncation, empty card behind) fixed; seven gaps remain (condensed face, softer bands, card notch, stack depth, no music, back density, rank is order) in `docs/research/v8-wrapped-roast.md`. Production unchanged. | Done (U228)

## Files and pages touched

`src/components/wellness/{CollectibleCardV8,RecommendDeckV8,JourneyStoryV8,JourneyV8}.tsx`, `src/lib/journeyStory.ts`(+test), `src/styles/versions.css`, `docs/research/v8-wrapped-roast.md`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV8`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** Plain photo swipe card with X/Play circles, flat-gradient story → collectible flip-card deck on a grain panel, Wrapped-style story with Next and Share

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `5888876` 2026-12-08 code / content commit recorded in the update log (U228)
- `0f149eb` 2026-12-08 Logs U228/J317: v8 For you collectible flip cards, Wrapped story

Revert: `git revert --no-commit 5888876 && git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-08 — v8 For you as collectible flip cards, Wrapped-style story (U228, J317)"
- `docs/research/v8-wrapped-roast.md`
- `docs/update-log/patches/U228-5888876.patch`
