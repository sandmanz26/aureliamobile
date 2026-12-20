# J402 · AI brain: bad states, option B

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner (approved option B); the business owner wants it for v15 |
| **Kind** | Code (AI brain and admin, staging; v15 numbers follow the brain) |
| **Journal** | J402 in `docs/WORK-JOURNAL.md` |
| **Update** | U296 in `docs/UPDATE-LOG.md` |
| **Ask** | A142 in `docs/briefs/EUGENE-CONTEXT.md` |

## Original request

Fix the AI brain's bad states first, then pair a bad state with each persona for the next simulation iteration. Option B: a difficulty and speed per StateFlip, severity bands and triggers per bad state, a brain API for `{ flipId, severity, trigger }`. The business owner said sleep is harder to flip than mental fog.

## Interpretation and assumptions

- Speed is calibrated by a function, not typed: the plan aims at the cohort median × (sleep's 42 ÷ sleep's median 34), so sleep is speed 1 and unchanged. Only sleep, stress, anxiety, low mood and foggy head are calibrated; the rest keep speed 1.
- No severity means start 25 (today's calibration person), so sleep keeps 42 / 40 / 71. Moderate could not be the default without changing sleep (its moderate band starts at 40 to agree with `severityOf`).
- Bands outside sleep (25 / 37 / 55), every trigger, the difficulty cut-offs and the scale notes are assumptions flagged `needsReview`.
- Triggers reorder a layer's leads; they never change the length.

## What was built

See U296 and `docs/research/bad-state-model.md` (model, before/after table, sources, sign-off list).

## Verification

`src/admin/data/badStates.test.ts` (calibration hits the targets, sleep unchanged, band order, triggers pick leads, the brain API); full vitest run, typecheck, lint, build. Screenshots of Admin → Chapters → Bad states at 1440 and 402 (no horizontal page scroll).
