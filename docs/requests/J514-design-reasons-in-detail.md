# J514 · The design-reasons PDF, in detail

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J514 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code) |

## Original request

Translated: "For the design reason document give more detail, because I see there are many changes there."

## Interpretation and assumptions

- More detail = every change listed with its reason, and more screens shown, not longer paragraphs.
- Still simple English, still side by side.

## What was done

**The design-reasons PDF, in detail.** The product owner found the first version too thin for the number of changes. Now 18 pages: four pages listing every change of versions 19, 20 and 21 as what, before, now and why (37 rows, including the real-phone tab bar fixes and the computer layout); eleven screens side by side in all three versions with a what, a why and details (Start’s health question, the plan, Today after a chapter, Today the next morning, After a chapter, the reminder, Right now asking, the three minutes, Journey, Me, the health notes sheet); Today on a computer; and what each version rests on. All pictures retaken from the current build with motion on.

## Files and pages

`docs/reports/design-reasons-v19-v21/build-pdf.mjs`, `img/` (41 pictures), `aurelia-design-reasons-v19-v21.pdf`.

## Where to see it on staging

The versions themselves: Design picker → 19, 20 or 21.

## Goal, baseline, done when

- **Goal:** nothing that changed in the three versions is missing from the document.
- **Baseline:** eight pages, six screens, one reason each.
- **Done when:** each change in the three design notes has a row, each screen has three columns, and all pages were looked at.

## Results

18 pages: 1 summary, 4 change lists (37 rows), 11 screens, 1 computer page, 1 on what each rests on.

## Verification

Built from one walk of the current build per version (no step failed, no page error). All pages rendered; nothing overflows; six pages read closely.

## Commits

One, documents only.

## Open questions

- Movement cannot be shown on paper; the document says what moves.
- No real person has tried any of the three; the last page says so.

## Related documents

`docs/requests/J513-design-reasons-v19-v20-v21.md`, `docs/design/v19-ux-audit.md`, `docs/design/v20-research-and-roast.md`, `docs/design/v21-micro-interactions.md`.
