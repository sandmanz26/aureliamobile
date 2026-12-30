# J539 · Design v24: review panel, Progress looks, spacing

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J539 in `docs/WORK-JOURNAL.md` |
| **Update** | U413 (`80d478a`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "About the Progress UI: it is very rough, it looks flat and unattractive. Scan the spacing, give me a switcher that I can reach on any page to control what I want to see, give several variations. Then give a copy button so later I can easily send it to you." And, while this ran: "Do in the background, for that backend: is there anything we can learn? Or does it only use APIs, or is there orchestration?"

## Interpretation and assumptions

- Not asked back. "A switcher on any page" was built as one panel for every look under review, opened from the top bar, with the page behind it still live.
- What the controls are was the lead's choice: looks for Progress (the page named), spacing and depth for every page, and the Discover layouts of J538.
- "Copy" copies the choices as text to paste into the chat.
- The three Progress looks are proposals; nothing was made the default.

## What was done

**Design v24: a review panel on every page, three looks for Progress, a spacing scan, and Copy.** The product owner (translated): “the Progress UI is very rough, it looks flat and unattractive. Scan the spacing, give me a switcher I can reach on any page to control what I want to see, with several variations. Then give a copy button so I can send it to you easily.” **Scan:** on Progress the space between blocks was 24, 24, 16, 32 and 24, and nothing sat on a surface: text and a line on the page ground, one dark card. **Built:** a “Look” button in the bar at the top of every page on design 24 (not in the admin) opens a panel with no backdrop, so the page changes as a choice is tapped: Progress page (Now, A Cards, B Warm, C Dark top), Spacing (Tight, Now, Roomy), Depth of cards (Flat, Soft, Lifted), Discover page (the five layouts of J538, the same choice as the box on that page). Copy puts the page, the screen size and every choice on the clipboard as plain text; Reset returns to the app as it is; the choices are kept on the device. In A, B and C every part of Progress is on a surface with one gap between all of them. Also, on request and in the background: a static reading of the older backend’s code on whether it orchestrates AI work or only calls providers, answered in chat (not written into the repository).

## Files and pages

See the U413 row. The panel is on every consumer page of design 24.

## Where to see it on staging

Version 24, any page: "Look" in the dark bar at the top. Progress looks are seen on Progress with a plan that has check-ins.

## Goal, baseline, done when

- **Goal:** the product owner can compare looks on the real pages and send a choice in one tap.
- **Baseline:** Progress with gaps of 24, 24, 16, 32, 24 and no surfaces.
- **Done when:** the panel opens on every tab, each look applies, Copy gives the text, a reload keeps the choice, design 23 is untouched.

## Results

| | Before | Now |
| --- | --- | --- |
| Gaps between Progress's blocks | 24, 24, 16, 32, 24 | 16 between all in A, B and C (12 tight, 24 roomy) |
| Surfaces on Progress | one dark card | every part on a card (A); a gold wash and a filled line (B); the top on espresso (C) |
| Comparing looks | not possible | a panel on every page |
| Sending a choice | a screenshot and words | Copy: seven lines of text |

Copied text, as read back from the clipboard in the built app: "Aurelia look · design 24 / page: /wellness / screen: 402 x 874 / progress: dark (C · Dark top) / space: roomy (Roomy) / depth: soft (Soft) / discover: now".

## Verification

Typecheck and lint clean; 108 tests in `src/v24`, `src/styles`, `src/versions` and `src/v23` pass. Built app at 402 x 874: the button is on Create, Discover, Progress, Me, Sessions, Settings and Chats; each Progress look sets its attribute with no sideways scroll; Copy filled the clipboard and the button said "Copied"; a reload kept the three choices; on design 23 there is no button and no attribute. Four pictures looked at (the panel, A, B, C). **Not checked:** desktop width; 320 and 375px; a real phone, where Copy depends on the browser (a fallback and a "press and hold" line exist, not tried on a device); Spacing and Depth on screens other than Progress (applied by class, not looked at page by page); Progress with several plans or with no check-ins in the three looks; the full test suite; CI. The gap of 32 before "Others" was read from the code's margin: the measured value was distorted by that block's entry animation.

## Commits

`80d478a` (code), then the records commit.

## Open questions

- Which Progress look, spacing and depth does the product owner choose?
- Depth puts a shadow on everything with a radius of 16 or more; it may be too much on photo cards.

## Related documents

`docs/requests/J538-v24-discover-four-layouts-hover-fix.md`.
