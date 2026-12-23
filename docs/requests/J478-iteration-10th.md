# J478 · Iteration 10th: it asks before it offers (prompt-v5)

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Code + simulation |
| **Journal** | J478 in `docs/WORK-JOURNAL.md` |
| **Update** | U367 (`90cf9e8`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "After that, please run simulations 9 and 10 using the best result so far; I forgot who won."

## Interpretation and assumptions

Roast the 9th honestly, fix what was found, run the same people and week. A second week for seven people, on which both coaches ran, because the 10th was written after reading the first.

## What was done

Prompt-v5, seven patches, 27 runs plus seven of the 9th on the second seed, checks, two judge sets, a 38-turn read, both pages, both reports and one PDF. Amendment 1: a fault in our own code; four runs redone, first versions kept.

Staging: `/admin/simulation/10`, linked in the Simulation Board header.

## Goal, baseline, done when

Written before the first run in `docs/simulation/board/series-b/prereg/J478-iteration10-ai.md`.

## Results

**Best so far on five of six scores for the seven; better than the 9th on all twenty.** Worse: Grace against the 9th; empathy on the second week (4.29 → 4.00); fewer practices played (92 → 87); cost per StateFlip $1.17 → $1.41 (mid tier). Prompt-side gate findings 92 → 72, not 0.

## Verification

Saved runs replay byte for byte; frozen files match the pre-registration; no email address or AI model name in the saved files; `iterationAi.test.ts`; the page at 1440 and 375 with no horizontal scroll; typecheck, lint, tests and build before the push.

## Commits

`08ee168`, `b9ab81d`, `62e2250`, `90cf9e8` and the records commit.

## Open questions and follow-ups

Showing the full crisis card less often (T3) and the safety sentences await the clinical safety lead (O79, O88). O89 unchanged. Findings R10–R18 are for a prompt-v6, only if asked.

## Related documents

`docs/reports/10th/REPORT.md`, `docs/reports/9th-10th/aurelia-simulation-9-10.pdf`, `docs/requests/J474-9d-prompt-v3-brain-v4.md`.
