# J541 · Design v24: four Discover looks, same structure

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J541 in `docs/WORK-JOURNAL.md` |
| **Update** | U415 (`6e9aaa8`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Do it in the background too: the Discover variations are all ugly as well, give 4 others. In content, the structure must be the same."

## Interpretation and assumptions

- "Same structure": the sections of Discover as it is, in the same order, with the same content and parts. Only the drawing changes.
- The four directions are proposals by the agent that built them, accepted by the lead after looking.

## What was done

**Design v24: four new looks for Discover, the content and its order unchanged.** The product owner (translated): “do it in the background too: the Discover variations are all ugly as well, give 4 others. The content structure must be the same.” Built by a second agent in the background while the Progress looks were finished, then checked by the lead. The four layouts of J538 (by need, feed, search, for this hour), which changed what the page holds, are removed with their screen (`DiscoverLabV24`). Four looks replace them, CSS only, on the page as it is (`data-v24-discover` on the page, rules in the new `src/styles/discover24.css`): 1 Gallery (large cards with deep corners and shadow, bigger headings, more air), 2 Panels (every section on its own white panel, smaller cards, soft filled chips), 3 Bands (sections on bands of colour from edge to edge: espresso, gold, grey), 4 Editorial (a rule over each section, small capitals, tabs for chips, squarer cards). Chosen from the box on Discover or from the Look panel.

## Files and pages

See the U415 row. Page: `/explore` on design 24.

## Where to see it on staging

Version 24, Discover: the dashed box at the top, or "Look" in the top bar, "Discover page".

## Goal, baseline, done when

- **Goal:** four looks of Discover to compare, none of which changes what the page holds.
- **Done when:** each look shows the same headings in the same order as the page as it is, in the built app.

## Results

| Look | The idea | Its weak point |
| --- | --- | --- |
| 1 · Gallery | Large cards, deep corners, shadow, bigger headings, more air | A long heading wraps to two lines on a phone; one card fills most of the screen |
| 2 · Panels | Every section on its own white panel, smaller cards, soft chips | The shelf is cut straight at the panel's right edge |
| 3 · Bands | Sections on bands of colour from edge to edge | The most colour; two sections stay plain between bands |
| 4 · Editorial | A rule over each section, small capitals, tabs for chips, squarer cards | Wide cards crop the photo hard; the least soft |

## Verification

By the agent, in the built app at 402 x 874 and 1280 x 800, for each look: the attribute set (absent on the page as it is), no sideways scroll, the same five headings in the same order, the same number of cards, chips and creators; seven phone pictures and one desktop picture looked at. By the lead: typecheck and lint clean, 73 tests in `src/v24`, `src/styles` and `src/pages` pass, and the first screen of all four looks on a phone looked at. **Not checked:** the box's new label in a browser (changed after the build); desktop pictures of three looks (taken, not looked at); 320 and 375px; a real phone; the Look panel's Discover control with the new names; the full test suite; CI. Chips measured under 44px in the browser on every look and on the page as it is; whether that is the entry animation's scaling was not confirmed.

## Commits

`6e9aaa8` (code), then the records commit.

## Open questions

- Which look, if any, does the product owner choose?

## Related documents

`docs/requests/J538-v24-discover-four-layouts-hover-fix.md`, `J540-v24-progress-five-looks-same-structure.md`.
