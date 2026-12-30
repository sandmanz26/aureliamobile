# J538 · Design v24: four Discover layouts, hover fix

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J538 in `docs/WORK-JOURNAL.md` |
| **Update** | U412 (`70cd7ac`) in `docs/UPDATE-LOG.md` |

## Original request

Two desktop screenshots, and (translated): "1. I also see a bug: on hover the radius breaks. 2. And I do not know what font change you made. 3. Make a switcher; I want four variations of a revamped Discover page. 4. In screenshot 2 you can see the top breaks when I hover. 5. Study what the backend does."

## Interpretation and assumptions

- Not asked back. The four directions were chosen by the lead; they are proposals to compare, not a decision.
- "The backend" was read as the older codebase the product owner had just uploaded, already studied in `docs/backend-old/`. If the local backend of this repository was meant, that is a different answer.
- The layouts are on design 24 only and use the catalogue as it is.

## What was done

**Design v24: four Discover layouts behind a review switcher; hover no longer clips cards and chips.** The product owner sent two desktop screenshots (a card with its top corners cut on hover, a chip with its top cut) and asked five things: the hover bug (twice), what the text change was, a switcher with four variations of a revamped Discover, and to study what the backend does. **Hover:** a row that scrolls sideways also clips up and down, and cards moved up 3px and chips 1px on hover, so their top edge was cut; inside such a row nothing moves on hover now (shadow and the photo’s zoom stay), on every design, pointer devices only. **Discover (design 24):** a dashed “Review · Discover layouts” box with Now and four layouts, the choice kept on the device: 1 By need (one question, five needs, then only that), 2 Feed (one big card at a time, Play and Recreate as buttons with words), 3 Search (a field over title, maker, category and tags, and a tight list), 4 For this hour (one pick by a fixed rule for the time of day, then ten minutes or less, then longer). No invented figure is shown in them; the invented counts beside Discover’s category chips, missed on design 24 until now, are gone too. **Text change, answered in chat:** the type roles of J536 apply under 1024px only; the screenshots are desktop, where nothing changed. **Backend, answered in chat** from `docs/backend-old/BACKEND-OLD.md` and the route list of the older codebase; nothing new written.

## Files and pages

See the U412 row. Page: `/explore` on design 24.

## Where to see it on staging

Version 24, Discover: the dashed box at the top. Hover: any row of cards or chips, on a computer, any design.

## Goal, baseline, done when

- **Goal:** the product owner can compare four ways to lay out Discover on the real page, and hover no longer damages a card or a chip.
- **Done when:** each layout is driven in the built app on a phone and a desktop width, and hover is measured.

## Results

| Layout | The idea | Its weak point |
| --- | --- | --- |
| 1 · By need | Ask first, show only what fits | Five needs are the catalogue's categories, not the plans' needs |
| 2 · Feed | One thing at a time, read before tapping | 24 sessions make a page about twelve screens long |
| 3 · Search | The whole catalogue on about three screens | Plain; no pictures to browse by |
| 4 · For this hour | One pick for now, then by time available | The hour rule is fixed, an assumption |

Hover, measured in the built app at 1280px: the chip and the card inside a row no longer move (transform none) and their top is inside the row. Before, by the rule in the code: 1px and 3px up, cut by the row.

## Verification

Typecheck and lint clean; 68 tests in `src/v24`, `src/styles` and `src/pages` pass (the layouts list, a session behind every need, the hour rule, the search rule, no invented figure, the hover rule). Built app at 402 x 874 and 1280 x 800: each layout opens, no sideways scroll, search "rain" finds 2, the choice survives a reload; three phone pictures and one desktop picture looked at. **Not checked:** 320 and 375px, a real phone, a real mouse on Safari or Firefox, the full test suite, CI, the layouts with a keyboard or a screen reader. Controls measured 43px while the page's entry animation was still scaling them; their classes give 44.

## Commits

`70cd7ac` (code), then the records commit.

## Open questions

- Which layout, or which parts of which, does the product owner want?
- Should the type roles of J536 also apply on desktop?
- An earlier request the same day (a static check of an uploaded archive) was answered in chat and has no record here; the product owner was asked whether it should have one.

## Related documents

`docs/backend-old/BACKEND-OLD.md`, `docs/requests/J536-v24-type-consistent-by-element.md`.
