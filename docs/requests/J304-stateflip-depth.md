# J304 · StateFlip depth (A3, A52, A31)

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J304 in `docs/WORK-JOURNAL.md` |
| **Update** | U217 (`2309b88`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner, carefully, without changing any live model output: A3 (bad-to-good slider dynamics for every StateFlip, not only sleep), A52 (cost for each chapter/version and the predicted incremental move) and A31 (the three metric lines on a calendar-weeks axis), staging only.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

StateFlip depth (J304; A3, A52, A31; staging, `RELEASES.stateFlipDepth`): new `src/admin/data/stateFlipDepth.ts` (views only: `trajectoryView`, `chapterEconomics`, `versionCompare`, `metricLinesOverTime`, `chapterDays`/`weekOfDay`, `tierCostAt`) and `src/admin/pages/lab/FlipDepth.tsx` (FlipTrajectory, ChapterEconomicsView, MetricLinesOverTime, AnyStateFlip; charts drawn at the container's width). StateFlips page tabs are URL-driven (`?view=any&flip=`), new tab Any StateFlip; the StateFlip drawer shows the trajectory; Cost report `#metric-lines-time` panel and Reports overview metric lines get the over-time view; ask links A3/A52 point at the new views on staging. Tests: `stateFlipDepth.live.test.ts` (snapshot of live outputs written before the module existed), `stateFlipDepth.test.ts` (every StateFlip reaches 85 or states why; per-chapter costs sum to the journey; uplifts sum to the 60.7 lift; weeks consistent with days; both axes end on the existing metric-line values at stages 1–3).

Journal record:

Built as U217 behind `RELEASES.stateFlipDepth`: StateFlips → Any StateFlip (picker over all 125) and each StateFlip drawer get a trajectory chart with sliders (start score, minutes a day, days a week, price tier) and a cost-and-days readout; Any StateFlip adds each chapter's cost and predicted uplift, the cumulative curve, marginal cost per point by phase and today vs the repetitions proposal; the Cost report's metric lines gain a chapters/weeks view. Live outputs pinned by a snapshot written before the new module existed. Sleep: 42 chapters, 65 days, $13.16 journey, $17.65 per StateFlip, 49% (unchanged); cost per point mood $0.096, habit $0.188, skill $0.365; proposal 79 days vs 65, same cost. Flipped within 8 weeks: 23% at 15 min a day, 7 days a week vs 31% at each person's own pace (the existing line). EUGENE-CONTEXT A3, A52, A31 → on staging.

## Files and pages touched

`src/admin/data/stateFlipDepth.ts`, `src/admin/pages/lab/FlipDepth.tsx`, `stateFlipDepth.live.test.ts`, `stateFlipDepth.test.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.stateFlipDepth`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `2309b88` 2026-12-05 code / content commit recorded in the update log (U217)
- `25fa750` 2026-12-05 Logs U217/J304: StateFlip depth (A3, A52, A31) on staging

## Open questions and follow-ups

- Business owner's asks referenced: A3, A31, A52 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — StateFlip depth: slider dynamics for every StateFlip, cost per chapter, metric lines by week (U217, J304)"
- `docs/update-log/patches/U217-2309b88.patch`
