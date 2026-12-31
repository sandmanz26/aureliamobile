# J545 · Design v24: Discover from studied fundamentals

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code and research |
| **Journal** | J545 in `docs/WORK-JOURNAL.md` |
| **Update** | U419 (`edb46ad`) in `docs/UPDATE-LOG.md` |

## Original request

Point 3 of the message recorded in J544. Translated: "I am still not satisfied with the Discover result. You must study the design taste of large products, study how they design, and that must be applied to ours. Do not rely only on changing a radius or a background; that is rubbish, very bad. You must study the taste of products that are already famous, for example Apple or whatever. Study their style and taste very well. Not to copy, but to learn their fundamentals. Do it with several agents."

## Interpretation and assumptions

- Study before design: sources actually read, turned into rules that can be checked in a screenshot.
- Fewer designs, each finished: the count was the lead's choice (three asked of the builder, two kept).
- Earlier constraint kept: Trusted Creators stays on the page.
- The designer and the critic are different agents.

## What was done

**Design v24: Discover rebuilt from studied fundamentals, two designs.** The product owner (J544, point 3, translated): “I am still not satisfied with Discover. Study the design taste of large products, how they design, and apply it to ours. Do not rely on changing a radius or a background. Not to copy but to learn their fundamentals.” Done with four agents. **A study first** (`docs/design/discover-fundamentals.md`): 15 fundamentals with their sources (Apple’s interface guidelines read in full, official posts by Apple, Netflix, Spotify and Airbnb, usability research on carousels, cards, text over images and hierarchy), 15 failure patterns, twelve rules for Aurelia’s Discover, ten yes/no review questions, and what could not be verified. **Then a design** from the twelve rules, replacing the six variants of J543. **Then an independent critique** of every picture with the ten questions, which found must-fix flaws (a sticky title that content showed through, a ragged creators row, uneven text in rows, a third design that was not a design), and a second pass that fixed them. **What is on staging:** two designs, 1 One pick (one session leads on a large card with a line on why from its own summary, one gold Play, Recreate as a text link on that card only; then a row, the creators, a short list, two stories, a last row) and 2 One filter (five words in one line; one lead picture and a list of full rows follow the choice, and so does the order of the creators). In both: four text styles, one left edge at 20px, 40px above and 12px below each header, a card is one link with nothing else to press, creators are the only circles (eight, one line each), row headers in a person’s words (“For a slow evening”, “When sleep won’t come”), nothing gold but the one action, nothing moving at rest. A third design led by the film was dropped: no true title or caption could be written for the film. The stuck “Discover” title is solid on design 24.

## Files and pages

See the U419 row. Page: `/explore` on design 24. The study: `docs/design/discover-fundamentals.md`.

## Where to see it on staging

Version 24, Discover: the dashed box at the top, "1 · One pick" and "2 · One filter".

## Goal, baseline, done when

- **Goal:** a Discover whose every decision rests on a stated fundamental, and that a critic who did not build it cannot call broken.
- **Baseline:** six concept variants with gold and two buttons on every card and text on every photo.
- **Done when:** each rule is measured in the built app and the critic's must-fix flaws are fixed or named as remaining.

## Results

Measured in the built app at 402 x 874 (by the builder):

| | One pick | One filter |
| --- | --- | --- |
| Text styles | 4 | 4 |
| Left edge of headers and first cards | 20 | 20 |
| Gap above / below each header | 40 / 12 | 40 / 12 |
| Gold on the first screen | 1 | 1 |
| Creators in the section | 8 | 8 |
| Controls under 44px | 0 | 0 |
| Sideways page scroll | 0 | 0 |
| Animations running at rest | 0 | 0 |

The critic's findings and what became of them:

| Finding | Now |
| --- | --- |
| Sticky title lets content show through | Solid on design 24 (also on the page as it is) |
| Creators row ragged | Fixed columns, one line each, given names |
| Uneven text in rows | One-line titles, short meta |
| The lead gives no reason | One line from the session's own summary |
| Three identical rows | A row, a list, a row |
| "Film first" is not a design | Dropped |
| The filter's list is thin | Full rows; still three under the lead, since each kind has four sessions |

Remaining, said plainly: the lead card's words take 45% and 40% of the card (the rule says a third); on desktop the app's floating ask is a second gold thing on the first screen; contrast on the lightest cover is calculated (about 4.7:1), not measured; the sample catalogue's covers are generic and two pairs of creators share a portrait; the critic's verdict was "disciplined … none reaches the level of the products studied", and the second pass has not been through the critic again.

## Verification

Builder: typecheck and lint clean; 118 tests pass; the built app driven at 402 x 874 and 1280 x 800; pictures of whole pages looked at, most of them one small edit before the final build. Critic: all 14 pictures of the first pass opened and judged with the ten questions. Lead: typecheck, lint and 118 tests re-run; five pictures of the final build looked at (One pick screens 1 to 3, One filter screens 1 and 2), including scrolled states under the title. **Not checked:** One pick's fourth screen, One filter's third and its Calm state, both desktop pictures, by the lead; the lower part of each page on desktop; 320 and 375px; a real phone; large text; keyboard and screen reader; the full test suite; CI. The study's limits are in its own last section: several design blogs could not be opened and are not cited; the creators pattern is derived, not sourced.

## Commits

`edb46ad` (code), then the records commit.

## Open questions

- Does the product owner accept either design, and what is still missing in their eyes?
- The floating ask breaks "gold once" on desktop; keep, move or restyle it?
- Real covers and portraits would lift this more than any layout change; is there a source for them?

## Related documents

`docs/design/discover-fundamentals.md`, `docs/requests/J544-v24-data-sources-confirm-disconnect.md`, `J543-v24-discover-six-variants-free-structure.md`.
