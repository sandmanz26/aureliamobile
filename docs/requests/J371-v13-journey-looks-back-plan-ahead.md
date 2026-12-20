# J371 · v13: Journey says how it felt, Plan says what comes next

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner) |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J371 in `docs/WORK-JOURNAL.md` |
| **Update** | U275 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

The business owner: “Journey and Plan is having the same content with slight different data and CTAs ... this is really not good UX” and “When I enter Progress.. I feel overwhelmed”.

## Interpretation and what was done

Journey rows without scores, bars or pills; the plan became the next seven days, computed from the same journeys so names and counts cannot differ; path cards, calendar and add/remove path left v13. Later folded into one tab (U283). The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U275.

## Files and pages touched

`src/v13/weekPlan.ts`, `src/v13/ProgressV13.tsx`; `PlanV13.tsx` deleted.

## Staging location

Design picker → v13 or v14. Not on production.

## Goal, baseline and "done when"

Goal: a calmer, clearer consumer app that answers the request above. Baseline: `27f7d37`, the last pushed build before this work. Done when the request above holds on staging. No measurement with real people has been made.

## Verification

`npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

## Commits

`f0bafd3`; the records commit follows it.

## Open questions and follow-ups

None waiting.
