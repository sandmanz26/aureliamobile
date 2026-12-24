# J501 · Personas v3 and brain v5

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Research + simulation code |
| **Journal** | J501 in `docs/WORK-JOURNAL.md` |
| **Update** | U382 (`4c8dcc2`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Then improve the personas and the AKP again, do deep research and make it better. In the background."

## Interpretation and assumptions

New versions beside the old ones, so before and after can be compared; no new full simulation.

## What was done

**Brain v5 (overlay on v4) and persona set v3 (v2’s twenty plus six).** Health replies read correctly 51 → 84 of 100 (scored once on messages written by a separate AI); 15 → 20 conditions; 29 practice types with timed lines; another kind of practice after a no (0 → 58 of 60); 29 practice sources and 13 on behaviour read, mostly as abstracts. In set v3 written formulas decide who comes, answers and plays: the app is opened on 63% of days, not 99%. Not better: need fit (0.62 → 0.63), average evidence, realism (4.1 and 4.1), telling people apart from one week (43% → 39%). All simulated; nothing live reads it. Frozen: brain v2–v4, sets v1 and v2, prompts v1–v6, runs 1st–11th.

## Files and pages

`docs/simulation/board/series-b/lib/world/brain-v5*.mjs`, `graph/brain-v5/`, `docs/simulation/personas/v3/`,
`docs/reports/akp-persona-v3/`, `prereg/drafts/J501-iteration12-draft.md`, two tests.

## Where to see it on staging

Not on a page yet.

## Goal, baseline, done when

- **Goal:** a brain that hears health and offers something you can follow, and people who behave less politely.
- **Baseline:** brain v4 and persona set v2.
- **Done when:** measured on the same people and questions, with what did not improve said too.

## Results

See above and `docs/reports/akp-persona-v3/REPORT.md`.

## Verification

Types, lint and tests clean (one unrelated timeout that passes alone); v4 and set v2 rebuild identically. No real people.

## Commits

`f26b4e6`, `969f0cb`, `afd0247`, `1e981f1`, `0725345`, `4c8dcc2`.

## Open questions

Run the 12th with v5 and set v3? The clinical lead's and the catalogue owner's points above.

## Related documents

`docs/reports/akp-persona-v3/`, `docs/reports/11th/REPORT.md`.
