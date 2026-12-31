# J546 · Design v24: Progress as chats list; spacing and type presets

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J546 in `docs/WORK-JOURNAL.md` |
| **Update** | U420 (`fd47fa0`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "1. The Discover you made is OK look-wise, but you must scan v24 again for spacing. I want a switcher for spacing and typography. I see too much empty space now and it is not tidy. Everything looks the same; no design fundamentals or principles are used. 2. The Progress page now has a very unclear flow, I no longer understand it, and on top of that its UI is a mess. Progress should be a list of cards, or whatever, a list of chats and their chapter information, because this is multi-chat, so Progress cannot be just one. It is OK if you want to show one, but below it there must be the list of chat sessions. Then play with the header area: for example near the title you can put tools."

## Interpretation and assumptions

- Not asked back. Discover's look is taken as accepted.
- "A switcher for spacing and typography": presets in the Look panel, each with a stated rule, in place of the first crude control. Which preset becomes the app's own is the product owner's choice.
- Progress: one finished design, not variants. The five looks of J540 and the box of J542 are removed, since they added to the mess.
- A chapter cannot be tied to one chat in the data, so chapter information is given for the plan.

## What was done

**Design v24: Progress as the plan and the list of chats; spacing and type presets with stated rules.** The product owner (translated): “1. The Discover you made is OK look-wise, but scan v24 again for spacing. I want a switcher for spacing and typography; I see too much empty space and it is not tidy. Everything looks the same, no design fundamentals or principles. 2. The Progress page now has a very unclear flow, I no longer understand it, and the UI is a mess. Progress should be a list of cards, a list of chats and their chapter information, because this is multi-chat. It is OK to show one, but below it there must be the list of chat sessions; and play with the header area, put tools near the title.” Two agents built in parallel, a third judged the pictures. **Scan** (`docs/design/v24-spacing-scan.md`, 14 screens at 402px): 30px of nothing over every page; the space under a title differs on every screen (14 to 57); the gap above a section heading takes seven values (24 to 70); up to 16 different gaps on one screen; 112 to 148px under the last content; six to eight text styles on the busiest screens. **Presets, in the Look panel** (the bar button now reads “Look · spacing & type”; phones only): Spacing Now / Compact / Balanced / Airy, each a small scale on a 4px grid with the gap above a section at least twice the gap under its heading (Balanced: 12 over the title, 16 to content, 32 above a section, 12 under a heading, 16 between blocks, 24 at the bottom); Typography Now / Compact / Clear / Editorial, each from the scale and weight tokens, never under 12. The first Tight / Roomy control and the five Progress looks are removed. **Progress, one design:** tools beside the title (Chats, New chat); a plan picker when there is more than one plan; one summary (the plan, its sentence, the line, the next chapter with the page’s only gold action); then Your chats grouped by plan, each group with one line of chapter information (“3 chapters done · chapter 4 is next”) and up to three chat cards, a card opening its chat and Back returning to Progress; then This week; then More (Your journey, Data sources, Others) and the help row. Chapters are stated on the plan, never as a number on a chat: check-ins are kept by plan, so a figure for one chat would be invented.

## Files and pages

See the U420 row. Pages: Progress, and every consumer screen on a phone for the presets. The scan: `docs/design/v24-spacing-scan.md`.

## Where to see it on staging

Version 24. Progress: the page itself. Presets: "Look · spacing & type" in the top bar, then Spacing and Typography.

## Goal, baseline, done when

- **Goal:** a Progress a person understands in five seconds and that lists every chat; spacing and type that follow a rule the product owner can switch and judge.
- **Baseline:** the scan's numbers above; Progress as one plan's page.
- **Done when:** Progress is driven in three cases (new person, one plan one chat, three plans ten chats), and the scan is re-run under the recommended presets.

## Results

Balanced + Clear against Now, at 402 x 874 (the builder's measurements):

| Screen | Title: above / below | Under the last content | Page height |
| --- | --- | --- | --- |
| Create | 26 / 39 → 26 / 31 | 148 → 124 | 1295 → 1317 |
| Discover | 46 / 57 → 28 / 29 | 148 → 124 | 2467 → 2361 |
| Me | 52 / 30 → 32 / 14 | 112 → 112 | 1109 → 1077 |
| Sessions | 48 / 38 → 28 / 16 | 225 → 210 | 1129 → 1075 |
| Settings | 52 / 38 → 32 / 14 | 232 → 276 | 874 → 874 |

Progress in three cases: no sideways scroll, no control under 44px, one gold action on the page, left edge 20, 40 above and 12 below a main header; a card opened its chat and Back returned; the picker filtered (calm 3 chats, sleep 5, all 8 shown with three a plan, 10 on the Chats page).

## Verification

Builders: typecheck and lint clean; the built app driven and looked at as their reports say. Lead: typecheck, lint and 173 tests on the combined tree; four pictures of Progress (three plans top to bottom, the new person), Discover before and after under Balanced + Clear, Me under Balanced + Clear, and the panel looked at. An independent critique of the pictures was started; its findings are not in this entry. **Not checked:** the combined tree in a browser (each agent built with the other's work in progress); Progress under the presets after its rebuild; a risk day, the night question and a plan with no chats in a browser; Compact and Airy on four of six screens; "Your journey" and Data sources under the presets; desktop (the presets do nothing there); 320 and 375px; a real phone; large text; the full test suite; CI.

Weak points, said plainly: the presets re-point existing margin classes, so one-off gaps (Session details, signed-out Create) stay off the grid, and the count of different gaps per screen barely fell; "Clear" raises titles to 28 although the product owner once asked for a little smaller (Compact goes that way); on Progress with three plans the chat list starts at the foot of the first screen; picking a plan makes it the plan the person is on; "Session built here" does not say which session; Sessions' card titles are cut at the bottom of the letters on every setting (found, not fixed).

## Commits

`fd47fa0` (code), then the records commit.

## Open questions

- Which spacing and which type preset should become design 24's own values?
- Should picking a plan on Progress only show it, without making it the current plan?
- Should the chat list come before the summary when there are several plans?

## Related documents

`docs/design/v24-spacing-scan.md`, `docs/design/discover-fundamentals.md`, `docs/requests/J537-v24-chats-plans-progress-one-story.md`.
