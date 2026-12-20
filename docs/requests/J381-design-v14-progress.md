# J381 · Design v14: a new Progress

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner); EUGENE-CONTEXT A111 |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J381 in `docs/WORK-JOURNAL.md` |
| **Update** | U285 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

The business owner: “Explore various tests on this matter using our personas, and explore many different solutions, with the goal to keep it simple as Claude itself, Apple simplicity, ChatGPT Health. Progress is the only section we have not yet nailed.”

## Interpretation and what was done

v14 = v13 with a new Progress: one sentence over a four-week line, tonight with its reason, ask, three quiet rows that open their own screens. Five concepts read by 1,000 simulated personas (our weights; not evidence from people). Staging only, `RELEASES.uiV14`. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U285.

## Files and pages touched

`src/v14/`, `src/admin/data/progressConcepts.ts`, `src/admin/pages/V14BeforeAfterPage.tsx`, `src/versions/`.

## Staging location

Design picker → v14 → Progress. Not on production.

## Goal, baseline and "done when"

Goal: a calmer, clearer consumer app that answers the request above. Baseline: `27f7d37`, the last pushed build before this work. Done when the request above holds on staging. No measurement with real people has been made.

## Verification

`npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

## Commits

`f0bafd3`; the records commit follows it.

## Open questions and follow-ups

Scoring v13 or v14 on the Dashboard is still undecided (O66).
