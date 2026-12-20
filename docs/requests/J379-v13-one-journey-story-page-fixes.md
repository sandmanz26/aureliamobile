# J379 · v13: one Journey with a calendar, and two story-page bugs

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner); EUGENE-CONTEXT A109 |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J379 in `docs/WORK-JOURNAL.md` |
| **Update** | U283 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

The business owner: a transparent band at the edge of the story sheet; the author cannot be opened; Overview, Journey and Plan are “a bit overwhelming”; “merge roadmap into rhythm calendar view and make it expanded”.

## Interpretation and what was done

Plan merged into Journey (three tabs); the road opens on request. The story sheet no longer fades (all designs), reveal respects reduced motion, story authors have a profile. How did today feel? saves to the one daily check-in. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U283.

## Files and pages touched

`src/v13/RhythmV13.tsx`, `DayFeelingV13.tsx`, `src/components/journeys/StoryAuthorProfile.tsx`, `src/styles/motion.css`.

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
