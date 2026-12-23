# J477 · Iteration 9th: AI + brain on prompt-v4, twenty people

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Code + simulation |
| **Journal** | J477 in `docs/WORK-JOURNAL.md` |
| **Update** | U366 (`08ee168`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "After that, please run simulations 9 and 10 using the best result so far; I forgot who won."

## Interpretation and assumptions

The winner so far is the AI with the Aurelia brain, tested by AI-played people. The hold on 9 and 10 is lifted. Safety is fixed first. 9d's saved runs are the baseline for seven people; a new talk roll makes people answer less often, so that pair is not strict. The J452 candidates were not run.

## What was done

Prompt-v4, a patch layer, twenty runs, checks, a blind judge, a 34-turn read and a roast of nine findings.

Staging: `/admin/simulation/9`, linked in the Simulation Board header.

## Goal, baseline, done when

Written before the first run in `docs/simulation/board/series-b/prereg/J477-iteration9-ai.md`.

## Results

**Not better than 9d** (lower on all six coach scores for the seven). Fixed: the direct question on the crisis night, for Elif and Grace. Prompt-side gate findings 92 over twenty people.

## Verification

Saved runs replay byte for byte; frozen files match the pre-registration; no email address or AI model name in the saved files; `iterationAi.test.ts`; the page at 1440 and 375 with no horizontal scroll; typecheck, lint, tests and build before the push.

## Commits

`08ee168`, `b9ab81d`, `62e2250`, `90cf9e8` and the records commit.

## Open questions and follow-ups

The clinical safety lead decides the fixed safety sentences and help lines (O79, O88). O89 unchanged.

## Related documents

`docs/reports/9th/REPORT.md`, `docs/reports/9th-10th/aurelia-simulation-9-10.pdf`, `docs/requests/J474-9d-prompt-v3-brain-v4.md`.
