# J340 · Predictions: forecasts, feature chances, per-1,000 lens

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Business owner's asks, relayed by the product owner |
| **Kind** | Code + research |
| **Journal** | J340 in `docs/WORK-JOURNAL.md` |
| **Update** | U251 (`74212cf`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: prediction models for Product and Business in the same manner as wellness; every feature ranked against the targets ("x% chance if x, y, z ship"); a per-1,000 lens like CPM.

## Interpretation and assumptions

one Monte Carlo (2,000 seeded draws, common random numbers) over ten core metrics (Product 4, Wellness 2, Business 4) starting from `productGoalsLive` values, a simulated → real gap factor (ours), feature uplifts from What's next and the feature review with delivery chances from the persona agents, features shipping by horizon/priority, Causal AI stage 2 in phase 3; targets only from `productGoals.ts`. Per 1,000 from the StateFlips model (sleep, stages 1–3) and the plan's $4.98/$2.04/$0.58, value $19.99 per StateFlip won. The WIP on p1-predict was rebuilt, not cherry-picked (it read the old AI brain metrics).

## What was done

Predictions (J340), business owner's asks A51, A1, A5, A59, staging only (`RELEASES.brainPredict`).

Journal record:

Business owner's asks A51, A1, A5 and A59, finished from the paused WIP branch p1-predict (rebuilt on current code rather than cherry-picked: its base was 73 commits old). Done as U251 (staging, `RELEASES.brainPredict`): Admin → Overview → Predictions, after Product goals. Product, Wellness and Business core metrics forecast over the four roadmap phases as ranges with drivers and the chance of each target (targets read from `productGoals.ts` only); every What's next and feature-review feature ranked against the targets with chances from the persona agents and a pick-features selector; the per-1,000 lens (cost, StateFlips won and value per 1,000 sessions, per 1,000 won StateFlips and per 1,000 sign-ups; our model and the plan $4.98 → $0.58) on the page and as a strip on the Dashboard. Headline: average chance per target 13% → 25%; output per dollar ×10.5 from stage 1 to 3. Report `docs/research/predictions-per-1000.md`. Local branch p1-predict deleted after the push.

## Files and pages touched

`src/admin/data/predictions.ts`, `perThousand.ts`, `predictions.test.ts`, `src/admin/pages/brain/PredictionsPage.tsx`, `src/admin/components/Per1000Strip.tsx`, `BrainDashboardPage.tsx`, `App.tsx`, `AdminLayout.tsx`, `releases.ts`, `elementVersions.ts`, `pageHelp.ts`, `ownerAsks.ts`, `docs/research/predictions-per-1000.md`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.brainPredict`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** no prediction for Product and Business, a share-of-target ranking → ranges, drivers and chances per phase for three functions, a chance-based feature ranking with a selector, per-1,000 tables and a Dashboard strip.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `74212cf` 2026-12-10 code / content commit recorded in the update log (U251)
- `31c5ae9` 2026-12-10 Logs U251/J340: predictions and the per-1,000 lens

Revert: `git revert --no-commit 74212cf` then `git checkout HEAD -- docs/`.

## Open questions and follow-ups

- Business owner's asks referenced: A1, A5, A51, A59 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — Predictions: forecasts, feature chances, per-1,000 lens (U251, J340)"
- `docs/research/predictions-per-1000.md`
- `docs/update-log/patches/U251-74212cf.patch`
