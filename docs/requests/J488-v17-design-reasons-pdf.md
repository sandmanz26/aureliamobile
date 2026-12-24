# J488 · Design v17: screens side by side with reasons (PDF)

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The business owner, through the product owner |
| **Kind** | Documentation |
| **Journal** | J488 in `docs/WORK-JOURNAL.md` |
| **Update** | none (documents only) |

## Original request

Translated from Indonesian: "Give me a document with the UX reasons, or the reasons why you changed things: side by
side, screen and reason, as a PDF, for v17. I will send it to the business owner."

## Interpretation and assumptions

- One page per screen: the old screen, the new screen and the reasons, readable without opening the app.
- Simple English, few words, so it can be forwarded as it is.
- "Before" is Version 16, the version v17 was audited against.

## What was done

A nine-page A4 landscape PDF: the person it was designed for and five rules; seven screens, each as Before (Version 16),
Version 17, what we saw, and four changes with the reason for each; the seven new screens together.

## Files and pages

- `docs/reports/v17-design/aurelia-v17-design-reasons.pdf`
- `docs/reports/v17-design/build-pdf.mjs` and `screens/` (fourteen captures of the built app at 402px)

## Where to see it on staging

Not a page; the PDF is in the repository. The design itself: Design picker → v17.

## Goal, baseline, done when

- **Goal:** the reasons for v17 can be read in a few minutes by someone who has not seen it.
- **Baseline:** the audit document, which is long and has no pictures.
- **Done when:** every screen changed in v17 has its page, and every reason is in the audit.

## Results

Done. No figure is new: the counts are the audit's.

## Verification

The build fails if a page overflows. All nine pages were rendered and read; three captures were retaken because the
picture did not show what its caption said.

## Commits

See the commit that adds this file.

## Open questions

None for the document. For v17: the Library, the desktop sidebar, and a test with real users.
