# J513 · Design reasons for versions 19, 20 and 21, side by side

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J513 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code) |

## Original request

Translated: "Make a PDF in English about the design reasons of v19, 20 and 21, clearly, side by side."

## Interpretation and assumptions

- Side by side = the same screen in the three versions on one page, each with what is on it and why.
- Simple English, so it can be forwarded.

## What was done

**The design reasons for versions 19, 20 and 21 as one PDF, side by side.** `docs/reports/design-reasons-v19-v21/aurelia-design-reasons-v19-v21.pdf`, eight pages in English: the question each version answers; then the same screen in all three (Today, After a chapter, Right now asking, the three minutes, Journey, Me) with what is on it and why; then what each rests on and how far it was checked. Pictures are from the built app at 402 px.

## Files and pages

`docs/reports/design-reasons-v19-v21/build-pdf.mjs`, `img/`, `aurelia-design-reasons-v19-v21.pdf`.

## Where to see it on staging

The versions themselves: Design picker → 19, 20 or 21.

## Goal, baseline, done when

- **Goal:** somebody who has not followed the work can see what each version is for and why.
- **Baseline:** three separate notes in `docs/design/`.
- **Done when:** every screen has all three columns and the pages were looked at.

## Results

Eight pages. In one line: 19 decides what to offer, 20 looks after the hours in between, 21 makes it feel answered.

## Verification

All eight pages rendered and read; nothing overflows.

## Commits

One, documents only.

## Open questions

- The pictures show one state (after the first chapter, a sleep plan). Movement cannot be shown on paper.
- No real person has tried any of the three; the last page says so.

## Related documents

`docs/design/v19-ux-audit.md`, `docs/design/v20-research-and-roast.md`, `docs/design/v21-micro-interactions.md`.
