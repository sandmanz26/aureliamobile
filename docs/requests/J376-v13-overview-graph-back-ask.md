# J376 · v13: the graph is back, with a place to ask

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner); EUGENE-CONTEXT A108 |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J376 in `docs/WORK-JOURNAL.md` |
| **Update** | U280 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

The product owner did not understand U277; the business owner wants it closer to ChatGPT Health.

## Interpretation and what was done

The four-week curve returned; suggested questions, trend rows, tonight and Ask about your progress under it. Most of it was replaced by U281; the ask field stayed. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U280.

## Files and pages touched

`src/v13/AskBarV13.tsx`.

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
