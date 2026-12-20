# J375 · v13: one section heading, and Recent is never blank

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J375 in `docs/WORK-JOURNAL.md` |
| **Update** | U279 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

“Kenapa recent dan adam dibawahnya font nya tidak konsisten? ... by default recent nya harus sudah ada data nya.”

## Interpretation and what was done

Every Home section heading is `SectionHeaderV13` (20/28 medium), guarded by a test; Recent starts with five labelled examples that the first real conversation replaces. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U279.

## Files and pages touched

`src/v13/SectionHeaderV13.tsx`, `homeHeadings.test.ts`, `recentChats.ts`.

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
