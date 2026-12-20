# J372 · v13: Recent is the way back, with its own page

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J372 in `docs/WORK-JOURNAL.md` |
| **Update** | U276 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

“Remember always work as head of design, head of product, head of UX, head of creative ... lanjutkan update untuk bagian recent page”.

## Interpretation and what was done

New `/recent`: conversations by day, search from seven, Edit to remove with Undo, play again; See all on Create and one sidebar link. Personal words no longer reach click insights (`data-insights-label`); reopening a chat keeps what it made; chats over 40 messages are not duplicated. v1 to v12 redirect `/recent` to Library. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U276.

## Files and pages touched

`src/v13/RecentPageV13.tsx`, `RecentRowV13.tsx`, `recentChats.ts`, `src/pages/RecentPage.tsx`, `src/demo/insights/tracker.ts`.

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
