# J476 · A short, visual report of the AKP and persona improvements

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Documentation |
| **Journal** | J476 in `docs/WORK-JOURNAL.md` |
| **Update** | none (documents only) |

## Original request

The product owner (translated from Indonesian): "Back to the simulation: send me a report of the AKP and persona
improvements. Make sure the document is not too text heavy and is easy to understand."

**Follow-up the same day (translated):** "1. Do not show 'not solved yet'. 2. 'What we improved' is not clear. 3. 'From odd words to real practices' is not good either. 4. There should be a sample conversation at the end."

## Interpretation and assumptions

- One document for both, made from the existing reports; no new run and no new measurement.
- Simple English, like the earlier PDFs, so it can be forwarded as it is.
- The first version listed what is not solved; removed on request. The 9d safety score and the pending clinician review
  stay as one short source line each; the full list is in the J473 and J474 reports.

## What was done

A seven-page A4 landscape PDF, one message per page: what improved (before, what we did, now); suggestions that fit
three people; the three AKP rounds; the personas before and now; the result with and without the AKP; two pages of
sample chats (Ken, Daniel, Maya), every line read from the saved 9d runs.

## Files and pages

- `docs/reports/akp-persona-summary/aurelia-akp-persona-improvements.pdf`
- `docs/reports/akp-persona-summary/build-pdf.mjs` (reads the "now" list from `graph/brain-v4/harness.json`)

## Where to see it on staging

Not a page; the PDF is in the repository.

## Goal, baseline, done when

- **Goal:** the improvements can be understood in a few minutes.
- **Baseline:** four long reports (J468, J469, J471, J473).
- **Done when:** seven pages, every number traceable to a named report.

## Results

Done. No figure is new.

## Verification

The build fails if a page overflows; all seven pages were rendered and read; numbers checked against the REPORT.md files.

## Commits

See the commit that adds this file.

## Open questions

- The direct safety question on a crisis night (prompt-v4) is still deferred.
- Clinician review (O79, O88) and the decision pack (O89) are still open.

## Related documents

[J468](J468-akp-brain-v2.md) · [J469](J469-persona-set-v2.md) · [J471](J471-akp-brain-v3.md) · [J473](J473-akp-brain-v4.md) · [J472](J472-9c-ai-personas-three-coaches.md) · [J474](J474-9d-prompt-v3-brain-v4.md)
