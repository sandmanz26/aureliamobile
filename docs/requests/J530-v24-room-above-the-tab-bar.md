# J530 · Design v24: the room above the tab bar

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J530 in `docs/WORK-JOURNAL.md` |
| **Update** | U405 (`6ab63cc`) in `docs/UPDATE-LOG.md` |

## Original request

Two screenshots of design 24 (the end of Create, the end of Progress), translated: "1. Why can there be something like this? 2. The bottom padding seems too big. 3. It feels odd that Progress produces a number, because if I have several chats it feels strange. I ask you to work as head of product; how can things like this be missed?"

## Interpretation and assumptions

- Point 1 is read as the strip of another colour between Create's cream ground and the tab bar; point 2 as the empty space under the last row.
- Point 3 was not understood well enough to build. It was asked back.

## What was done

**Design v24: the empty room above the tab bar.** Two screenshots from the product owner: on Create a strip of another colour between the page and the tab bar; on Progress too much padding at the bottom; and a third point, that Progress “produces a number”, which was not understood and was asked back, not built. **Cause, measured in the built app:** three things stack at the end of every page: the page’s own 48px, a 72px room for the floating ask and a 72px room for the 64px tab bar, so 127 to 137px was empty on Create, Discover, Progress and Me; the two rooms sit outside the page, so on Create the page’s cream ground stopped and the app’s grey showed. **Fix, design 24 and phones only:** the floating ask’s room is 24px (80px in all, still clear of the 56px button), and Create’s ground runs under both rooms. After: 78 to 90px, no strip. Said to the product owner: this was in v23 and v24 since they were built and was not caught, because the walks looked at the top of each screen and never scrolled to the end.

## Files and pages

`src/styles/motion.css`, `src/pages/HomePage.tsx`, `src/v24/j528.test.tsx`.

## Where to see it on staging

Version 24, on a phone: scroll Create, Discover, Progress and Me to their end.

## Goal, baseline, done when

- **Goal:** the last row sits close to the tab bar, and no strip of another colour shows.
- **Baseline and result:** the space between the lowest thing on the page and the tab bar, at 402 x 874.

## Results

| Screen | Before | After |
| --- | --- | --- |
| Create, signed out | 167px, with a grey strip | 119px, no strip (40px of it is inside the last card) |
| Create, signed in | 131px | 78px |
| Discover | 131px | 78px |
| Progress | 127px | 80px |
| Me | 137px | 90px |

## Verification

Measured in the built app before and after with one script; two pictures looked at. Typecheck and lint clean; 41 tests in `src/v24` pass (2 new; one of them was wrong on its first run and was corrected). **Not checked:** the full test suite, CI, a real phone with a home indicator, designs 23 and earlier (not changed), desktop (the rule is for phones only).

## Commits

`6ab63cc` (code), then the records commit.

## Open questions

- Point 3: what "Progress produces a number" refers to.
- Design 23 has the same empty room; it was left alone because the report was on design 24.

## Related documents

`docs/requests/J524-design-v24-finished.md`.
