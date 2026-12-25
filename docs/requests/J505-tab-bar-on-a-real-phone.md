# J505 · The tab bar on a real phone

| | |
| --- | --- |
| **Date** | 2026-12-25 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J505 in `docs/WORK-JOURNAL.md` |
| **Update** | U390 (`7e40e39`) in `docs/UPDATE-LOG.md` |

## Original request

Translated, with a capture from an iPhone of staging, design v19: "This is the mobile UI on my phone, the navbar is a mess. From v18 to the last version, check the mobile version again; the bottom navbar is a mess. Do it in the background."

## Interpretation and assumptions

An explicit ask for a mobile change, so the mobile freeze is lifted for the tab bar of v18 and v19. Older versions keep their look. `viewport-fit=cover` is global by nature.

## What was done

**The bottom tab bar of v18 and v19, as seen on a real phone.** The product owner sent a capture from an iPhone: the bar looked a mess. Causes: the page never asked for `viewport-fit=cover`, so the safe-area inset was zero and the bar sat on the home indicator and the rounded corners; the pill was as wide as its tab minus 16px, so the first one hugged the screen edge 8px away; icons of 22 and 24px put the labels on two baselines (1px apart); the bar was a white slab with a grey line on a cream page. Now: the inset is real and the bar and the room under the page include it; the tabs sit inside an 8px gutter; the pill is centred and at most 76px wide; every icon has a 24px box; the bar is the page’s cream. Also: on a phone under 720px tall the light after a chapter is smaller, so “Rest well” is not cut off. Measured at 320 to 430px; v17, v15 and v5 at 402px: 0 pixels changed. Chromium only: not seen in Safari.

## Files and pages

Named in U390. The bar on every signed-in page of v18 and v19; the after-chapter screen of the player.

## Where to see it on staging

On a phone: design v18 or v19, any tab.

## Goal, baseline, done when

- **Goal:** a bar that looks placed, on a real phone.
- **Baseline:** pill 8px from the screen edge and 82px wide at 393px; labels at 748/749/749/748; no inset.
- **Done when:** equal gutters, centred pill, one baseline, at 320 to 430px, and the inset respected.

## Results

Gutters 8px left and right; pill 64px (320) to 76px, centred within 0.1px; labels 749 on all four; with a 34px inset the bar is 99px tall and its content stays above the indicator.

## Verification

Measured in the built app at 320, 360, 375, 390, 393, 402, 414 and 430px, v18 and v19, five screens each, with a phone user agent and touch; a copy of the build with a 34px inset; the whole v19 journey at 375 × 667 and 393 × 760; v17, v15 and v5 at 402px against the build before: 0 pixels. 100 related tests, types, lint. Not checked: real Safari, a real iPhone.

## Commits

`7e40e39` and the records commit.

## Open questions

- Does it look right on the product owner's phone now?
- v17 and older do not subtract the inset from their full-height screens; on an iPhone their bars now get a real inset too.

## Related documents

`docs/design/v19-ux-audit.md` §7.
