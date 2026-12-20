# J373 · v13: Overview as one computed insight (replaced the same day)

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J373 in `docs/WORK-JOURNAL.md` |
| **Update** | U277 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

“Halaman overview masih terasa generic dan masih belum menggambarkan sistem yang cerdas, tolong di update.”

## Interpretation and what was done

One finding with a twelve-night chart replaced the curve. The product owner did not understand it and preferred the earlier one; its code was removed in U280. Kept here because the reason matters: it asked a tired person to read a chart. The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U277.

## Files and pages touched

none left in the tree.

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
