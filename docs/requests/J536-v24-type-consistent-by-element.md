# J536 · Design v24: text consistent by element

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J536 in `docs/WORK-JOURNAL.md` |
| **Update** | U410 (`306748c`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Have you looked at the typography? Have you audited it? It can be made a little smaller. Make sure every element, every page is consistent and follows best practice and a good design standard."

## Interpretation and assumptions

- "A little smaller": one step down for titles and for the large lines (title 28 to 24, the sentence under it 24 to 20, sheet titles 24 to 20, the chapter's line 24 to 20). Body stays 16 and secondary 14: under those, reading on a phone gets harder. An assumption; no question was asked.
- "Consistent": one style for each kind of element, on every screen.

## What was done

**Design v24: the text audited by element, made consistent and a step smaller.** The product owner (translated): “have you looked at the typography, have you audited it? It can be made a little smaller. Make sure every element, every page is consistent and follows best practice and a good design standard.” **Audited by kind of element on 16 screens** (a script reads every heading, button, row and text with its size and weight). Found: screen titles in five styles (20 to 32px, regular to semibold), section headings in six (12 to 20px), headings inside cards in two, the main button in regular weight. **One style for each kind, on a phone:** screen title 24 / 32 semibold (was 28 after J535), section heading 18 / 24 semibold, small label over a section 14 / 20 semibold, heading inside a card 16 / 24 semibold, body and rows 16 / 24, secondary 14 / 20, caption and tab label 12 / 16, main button semibold, the sentence under Progress’s title 20 / 28 (was 24), sheet titles 20 semibold (were 24), the chapter’s running line 20 semibold with the others at 18 (were 24 and 20). After: 16 of 16 screen titles are 24 semibold in the rule (15 measured on the last build; Sessions needed one more fix, made after it), section headings 14 of 14 at 18 semibold, card headings 6 of 6. The first pass of J535 had missed Sessions, Welcome and the chapter screen because they sit outside the wrapper it was scoped to; the rules are now scoped to the app’s root.

## Files and pages

See the U410 row.

## Where to see it on staging

Version 24 on a phone: every screen's title, the headings on Create, Discover and Notifications, Progress, the chapter screen, any sheet.

## Goal, baseline, done when

- **Done when:** each kind of element has one style across the screens audited, and the picture shows it.

## Results

| Kind of element | Before (styles found) | Now |
| --- | --- | --- |
| Screen title | 20 medium, 24 semibold, 28 regular, 28 semibold, 32 semibold | 24 / 32 semibold |
| Section heading | 14 regular, 16 regular, 20 medium | 18 / 24 semibold |
| Small label over a section | 12 medium, 12 bold | 14 / 20 semibold |
| Heading inside a card | 14 regular, 18 semibold | 16 / 24 semibold |
| Main button | regular | semibold |
| Sentence under Progress's title | 24 | 20 / 28 |
| Sheet title | 24 | 20 semibold |
| Chapter's running line / other lines | 24 / 20 | 20 semibold / 18 |

Left as they are, said plainly: the two large headings of the signed-out Create page (24 and 32, a marketing block); small buttons and chips (12 on cards, 14 on chips); buttons that are not the gold or the dark main button; row values; session titles in lists (14).

## Verification

Typecheck and lint clean; 59 tests in `src/v24` and `src/styles` pass. Built app at 402 x 874: the heading audit before and after (16 screens), a before and after sheet of Create, Progress, Me and Discover looked at. **Not checked:** the last change (Sessions' title weight) was made after the last build and is covered by a test only; "For you" on the journey story measured 12 bold on the last build although a rule names it; sheets in the built app after their titles changed; desktop; 320 and 375px; a real phone; the full test suite; CI.

## Commits

`306748c` (code), then the records commit.

## Open questions

- Is one step smaller enough, or should body text go down too (16 to 15 is off the type scale; 14 is small for reading)?
- Chips and small buttons: bring all to 14, which makes cards on Create and Discover taller?

## Related documents

`docs/requests/J535-v24-multi-chat-and-type-roles.md`, `J533-v24-rounder-tidied-text-plans-by-need.md`.
