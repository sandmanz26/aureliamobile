# J383 · Merge with U274: our v13 Progress, with its chat Summary

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J383 in `docs/WORK-JOURNAL.md` |
| **Update** | U287 (`3b8d6ac`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U287-3b8d6ac.patch` |

## Original request

“Commit dan push dulu ya.” Two sessions had answered the same Progress feedback; asked which to use for v13, the product owner chose ours plus the Summary.

## Interpretation and what was done

v13 Progress is the one from U275 to U284. U274’s Summary is kept in every v13 and v14 chat header and on `/recent`, with the journey names Your journeys uses; its AiVoice and Journeys files are dropped (in git at `74cfc6e`). Our proposed ids U274 to U285 were renumbered U275 to U286. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U287.

## Files and pages touched

`src/v13/ChatSummaryV13.tsx`, `chatSummary.ts`, `RecentRowV13.tsx`, `RecentPageV13.tsx`, `src/pages/ChatPage.tsx`.

## Staging location

Design picker → v13 or v14. Not on production.

## Goal, baseline and "done when"

Goal: records and one v13 Progress on every branch. Baseline: two competing versions of v13 Progress. Done when the request above holds on staging. No measurement with real people has been made.

## Verification

`npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

## Commits

`3b8d6ac`; the records commit follows it.

## Open questions and follow-ups

None waiting.
