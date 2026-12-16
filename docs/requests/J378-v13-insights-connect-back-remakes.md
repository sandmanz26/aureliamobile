# J378 · v13: insights that lead somewhere, a way back from Connect, remakes in Recent

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J378 in `docs/WORK-JOURNAL.md` |
| **Update** | U282 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

Untidy lock icon and text in Data sources; no Back or Done when connecting from chat; Recent must show what is a recreate; the four cards mean nothing: think with UX, reasoning and principles.

## Interpretation and what was done

Three insights (when it works, what works, what gets in the way), each with labelled evidence and one action; Connect a source as one task with Back and Done that returns to the same chat; a Recreate mark with the original cover and creator. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U282.

## Files and pages touched

`src/v13/noticed.ts`, `NoticedV13.tsx`, `DataSourcesV13.tsx`, `RecentRowV13.tsx`, `src/pages/WellnessPage.tsx`.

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
