# J540 · Design v24: five Progress looks, same structure

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J540 in `docs/WORK-JOURNAL.md` |
| **Update** | U414 (`5867a1c`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "As variants, none of them is good; make them again. I want the content to have the same structure. Make 5 variants." Then, withdrawn a moment later: a dropdown of colours taken from the design system instead. Then: "Where is this one?", quoting the first message.

## Interpretation and assumptions

- Built for Progress, the page the product owner had just judged. A question about which page was asked and not answered; it was not asked again.
- "Same structure" was read as: the same parts in the same order with the same words; only the drawing changes.
- The five directions are the lead's proposals.

## What was done

**Design v24: five new looks for Progress, the content and its order unchanged.** The product owner (translated): “none of the variants is good, make them again. The content must have the same structure. Make 5 variants.” The lead first asked which page, then went on to try a different idea the product owner had sent and withdrawn (colour dropdowns; undone before any commit); the product owner had to ask where this request was. Built for Progress: the three looks of J539 (cards, warm, dark top) are removed and five replace them in the Look panel, all CSS on the same markup: 1 Sunrise (the top in a gold sky from edge to edge, the rest on white cards), 2 Night (the top on espresso edge to edge, the next chapter half over it on a light card), 3 Tiles (every part a tile, the three rows as tiles with their value large), 4 Editorial (a large sentence, small capitals, strong rules, no cards), 5 Glow (a warm light behind the line, gold outlines, a deeper dark card). No rule hides or reorders a part (tested). New looks for Discover on the same rule are being built separately.

## Files and pages

See the U414 row. Page: Progress on design 24, through the Look panel.

## Where to see it on staging

Version 24, "Look" in the top bar, "Progress page": 1 to 5. Seen best on a plan with check-ins.

## Goal, baseline, done when

- **Goal:** five looks the product owner can compare, none of which changes what Progress holds.
- **Done when:** each look is driven in the built app and looked at.

## Results

| Look | The idea | Its weak point |
| --- | --- | --- |
| 1 · Sunrise | Gold sky at the top, white cards under it | The gold block meets the header in a hard line |
| 2 · Night | Espresso top, the next chapter overlapping on a light card | Two heavy blocks at the top; "This week" is bare text under them |
| 3 · Tiles | Everything a tile; rows as tiles with a large value | "None yet" is large for an empty value |
| 4 · Editorial | Type and rules, no cards | The plainest; depends on the sentence being short |
| 5 · Glow | Warm light behind the line, gold outlines | Closest to the look that was rejected (cards) |

## Verification

Typecheck and lint clean; the tests of `src/v24/look.test.ts`, `j528.test.tsx` and `src/styles` pass (five looks, a rule for each, no rule hides a part, scoped to design 24 outside the admin). Built app at 402 x 874: each look sets its attribute, no sideways scroll, Copy and reload still work, design 23 untouched; five pictures looked at, one look (Sunrise) redrawn after the first picture. **Not checked:** desktop width (two looks run edge to edge by a fixed 20px, right only on a phone); 320 and 375px; a real phone; Progress with several plans or with no check-ins; the lower half of the page in each look (only the first screen was looked at); the full test suite; CI.

## Commits

`5867a1c` (code), then the records commit.

## Open questions

- Which look, if any, does the product owner choose?

## Related documents

`docs/requests/J539-v24-look-panel-progress-looks-spacing.md`.
