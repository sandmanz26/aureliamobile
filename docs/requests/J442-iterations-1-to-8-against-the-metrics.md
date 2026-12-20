# J442 · Simulation Board: a summary of iterations 1 to 8 against the metrics we set (answered in chat)

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | The product owner |
| **Kind** | Question |
| **Journal** | J442 in `docs/WORK-JOURNAL.md` |
| **Update** | none |

## Original request

The product owner asked the lead for a summary of iterations 1 to 8 against the metrics we set.

## Interpretation and assumptions

The lead first read "iterations" as the design versions (v1 to v15) and started there; the product owner meant the
Simulation Board's Series B iterations, so the answer was redone for the iterations 1st to 8th. "The metrics we set" was
read as the verdict rule's measures (mood per person and retention, chapters played, rule v3.1 from the 7th; rule v2
for 2nd to 6th), the end outcome guard, people who stopped, and the AI cost per chapter (shown, never judged).

## What was done

Answered in chat, no code. A table, one row per step, each against the iteration before it, paired by seed (from
`src/admin/data/simulation/seriesB-trend.json` and the 8th's run): mood per person, retention (chapters played by the
ten), stopped, cost per chapter played and the verdict by the step's own pre-registered rule.

| Step | Against | Seeds | Mood per person | Chapters played | Stopped | Cost a chapter | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2nd | 1st | 20 | 0.655 → 0.655 | 126.5 → 126.5 | 2.60 → 2.60 | $0.375 → $0.375 | Same |
| 3rd | 2nd | 20 | 0.644 → 0.629 | 119.2 → 127.0 | 2.55 → 2.85 | $0.372 → $0.363 | Not better |
| 4th | 3rd | 20 (A-resp) | 0.743 → 0.713 | 114.5 → 109.3 | 2.80 → 2.85 | $0.358 → $0.356 | Not better |
| 5th | 3rd | 20 | 0.638 → 0.636 | 117.7 → 125.8 | 3.30 → 2.70 | $0.360 → $0.370 | Not better |
| 6th | 5th | 20 | 0.623 → 0.623 | 118.5 → 118.9 | 2.60 → 2.65 | $0.371 → $0.365 | Not better |
| 5th·2 | 3rd | 20 | 0.602 → 0.599 | 114.7 → 124.5 | 2.65 → 1.85 | $0.356 → $0.366 | Better (retention) |
| 7th, attempt 1 | 5th·2 | 100 (A-resp) | 0.663 → 0.755 | 121.2 → 124.5 | 2.22 → 2.06 | $0.369 → $0.369 | Better |
| 8th, attempt 1 | 7th | 30 (A-resp) | mood better in 27 of 30 seeds (median +0.133) | retention held (12 / 14) | – | about $0.37 | Better (discovery and confirmation) |

What the lead said with it:

- **Retention gains are robust** from the 5th (a way back after missed days) and the 5th·2 (one chapter a day): more
  chapters played in 13 of 20 and 14 of 20 seeds with none worse, and fewer people stopping.
- **Mood moves only from the 7th**, and only under A-resp (each person reacts to each practice, an assumption the pilot
  must verify); for the 8th it also depends on A-cohort (with transfer off, the 8th is Not better). As our rules are, no
  product change can move mood.
- **Guards never breached**: no step was Worse on the end outcome or the safety-pause guard.
- **Cost per chapter about $0.37** throughout (chapter builds only, chat turns not priced).

## Files and pages touched

None.

## Staging location

Not applicable (an answer in chat). The numbers are on Admin → Simulation Board (header trend, Progress summary).

## Goal, baseline and "done when"

Not applicable.

## Results and numbers

All simulated (Series B, ten made-up people), from the committed runs; see the table above.

## Verification

The table's 2nd to 7th rows were read from `seriesB-trend.json` (rebuilt from the runs by `trend.test.ts`); the 8th's
figures are its committed run's discovery reading (J440).

## Commits

None for the answer; recorded with J443's records.

## Open questions and follow-ups

The next request (J443) made the business owner's own simulation metrics part of every iteration's report.

## Related research, reports and patches

`docs/requests/J443-business-owner-simulation-metrics-cost-ticker.md`, `docs/requests/J439-iteration7-to-10.md`,
`docs/requests/J437-simulator-progress-summary.md`.
