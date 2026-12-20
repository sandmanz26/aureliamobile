# J382 · v13 and v14: shorter session details, a hero that takes turns, no one-sided bars

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner); EUGENE-CONTEXT A112 |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J382 in `docs/WORK-JOURNAL.md` |
| **Update** | U286 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

The business owner: “Remove the detailed section for now.. figure out a simple nice UI tag in start to show date.. and add play and heart icons where you see how many listed and recreated”; on v12.4’s chapter card: “maybe Discover sometimes instead of the Flower video banner on top”; “Make update on today’s feedback to v14 too”. The product owner dislikes a solid border on one side of a box.

## Interpretation and what was done

A date tag beside the maker, play and heart icons on the counts, no Details section (v12 and earlier keep it). Discover’s hero alternates by day between the film and tonight’s chapter, the one Progress offers (`/explore?hero=chapter|film` for review). One-sided bars removed from Me, story quotes, chat quotes and the Reasoning note. A separate playground page made the same day was deleted by the product owner and is not part of the repo. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U286.

## Files and pages touched

`src/v13/SessionFactsV13.tsx`, `DiscoverHeroV13.tsx`, `DiscoverChapterV13.tsx`, `discoverHero.ts`, `tonightChapter.ts`, `MeCoverV13.tsx`, `src/pages/{SessionDetailPage,StoryPage,ExplorePage}.tsx`.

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
