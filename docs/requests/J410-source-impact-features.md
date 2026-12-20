# J410 · Data sources · impact: features per source

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J410 in `docs/WORK-JOURNAL.md` |
| **Update** | U304 in `docs/UPDATE-LOG.md` |

## Original request

(In Indonesian, paraphrased.) The page should show, for example for Apple, what Apple can do, which features it has, and how each one connects.

## Interpretation and assumptions

- A detail page per source, opened from its card. Each feature: name, one short line, then a chip chain Signal → Brain rule → Chapter (AKP) change → Wellness area. Not read → "Not used yet"; privacy exclusions → "Never read".
- Feature lists from the platforms' public developer data types; anything unsure says "to verify". Wellness area = StateFlip of the rule's trigger; chapter-wide rules = "Any area".

## What was built

See U304.

## Verified

Typecheck, lint, vitest, build; Playwright at 1440×900.
