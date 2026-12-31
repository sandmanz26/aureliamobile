# J548 · Design v24: Progress at scale; no check-in sheet by itself

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J548 in `docs/WORK-JOURNAL.md` |
| **Update** | U422 (`0db35c7`) in `docs/UPDATE-LOG.md` |

## Original request

Two screenshots from staging. Translated: "1. Screenshot 1 is a bit odd, because after typing just one it has already appeared. 2. Screenshot 2: if there are 100 chats, do you want to make tabs? Please work properly as head of design; how can you do design without thinking far ahead."

## Interpretation and assumptions

- Screenshot 1 is the Daily check-in sheet opening over the chat after the first message. Decided: on design 24 it never opens by itself.
- Screenshot 2 is Progress's plan tabs with a long plan name cut at the screen edge. The complaint is about scale: the design must be thought through for many chats, many plans and long names, on Progress and on the Chats page.
- The design was written first as a table of counts, shown to the product owner in the reply, then built.

## What was done

**Design v24: Progress and the Chats page built for many chats and plans; the Daily check-in no longer opens by itself.** The product owner, with two screenshots (translated): “1. It is odd: after typing just one message it already appears [the Daily check-in sheet over the chat]. 2. If there are 100 chats, will you make tabs? Please work properly as head of design; how can you design without thinking it through.” The plan tabs of J547 cut a long plan name at the screen edge and would not hold more plans; the chat list opened every chat in place. **Now, designed for the counts (0, 1, 10, 100 chats; 1, 2, 6 plans; a 40-character name):** the tabs are gone; one pill under the title (“All plans” or the plan’s name) opens a sheet, “Show progress for”, with every plan’s full name, where it stands, its number of chats and a mark on the plan the person is on. Progress lists the latest five chats with the total in the header (“Your chats · 100”) and one “See all”. The Chats page has a search over the chats’ first words, the same plan sheet as a filter, groups by time (Today, This week, Earlier this month, then the month), 20 rows at a time with the count said (“20 of 100”), and a question before a chat is deleted. A plan that is not the person’s reads “Not your plan now · play its chapter to switch” on one left-aligned line; the chapter’s second line is no longer cut; focus is shown with the app’s own ring. **Daily check-in:** on design 24 the sheet never opens by itself (before, on every design, it opened after the first message of the day and always asked whether yesterday’s session helped); the check-in after a chapter is the check-in; opened by hand from a session’s journal it asks about yesterday only if a chapter ended yesterday. Older designs keep their behaviour.

## Files and pages

See the U422 row. Pages: Progress, Chats, the chat on design 24.

## Where to see it on staging

Version 24: Progress (the pill under the title; "See all"); the Chats page; send one message in a chat.

## Goal, baseline, done when

- **Goal:** nothing on Progress or Chats breaks, is cut or needs sideways scrolling with 100 chats, six plans and long names; nothing opens over the chat by itself.
- **Done when:** the 100-chat case is driven in the built app with every element's right edge inside the screen.

## Results

| Part | Before | Now |
| --- | --- | --- |
| Choosing a plan | tabs; a long name cut at the edge | one pill; a sheet with every plan's full name, state and chats |
| Chats on Progress | every chat opened in place | the latest five, the total, See all |
| Chats page | a plain list | search, plan filter, groups by time, 20 at a time, a question before delete |
| A plan that is not yours | a line hanging right under the card | "Not your plan now · play its chapter to switch", left, one line |
| Daily check-in in the chat | opened after the first message of the day | never by itself on design 24 |

The counts the design was written for: with 0 chats the section is one plain line (or hidden for a new person); with 1, one card and no link; with 10 or 100, five cards, the total and See all; the Chats page shows 20 of 100 and "Show 20 more"; with one plan there is no control; with 2 or 6 the same one pill; a name of about 40 characters wraps to two lines inside the pill and the sheet.

## Verification

Builder, in the built app at 402 x 874 with six plans (two long names) and 100 chats over six weeks: no sideways scroll; no element past either screen edge on Progress, the sheet, the Chats page or the dialog; no control under 44px; the sheet keeps focus inside and returns it; picking a plan did not change the stored plan; Keep left 100 chats and Delete left 99; one message and a second opened no sheet on design 24, and the same message still opened it on design 23. Lead: typecheck, lint and the tests of the touched folders on the final tree; five pictures looked at (Progress with 100 chats, the sheet with the focus ring, the long-named plan picked, the Chats page, the chat after one message). **Not checked:** ten chats and two plans in a browser (tests only); more than six plans; a risk day; 320 and 375px; a real phone; a screen reader; keyboard beyond the pill and the sheet; desktop below the first screen; a chat built through the real flow (chats were seeded); the full test suite; CI.

Weak points, said plainly: on the Chats page the address keeps the plan after the filter is changed, so a reload returns to it; a chat can read "6 d ago" under "Earlier this month"; the search field shows the browser's own clear cross; with a long plan name two whole cards fit on Progress's first screen, not three; "See all" shows only when there are more than five chats in scope, so with fewer the Chats page is reached from Me or the chat's header.

## Commits

`0db35c7` (code), then the records commit.

## Open questions

- Should "See all" (or a "Manage" link) show on Progress even with five or fewer chats?
- Should the Daily check-in get a place of its own (for example on Progress), now that it no longer appears in the chat?

## Related documents

`docs/requests/J547-v24-progress-and-presets-after-critique.md`, `J546-v24-progress-chats-list-spacing-type-presets.md`.
