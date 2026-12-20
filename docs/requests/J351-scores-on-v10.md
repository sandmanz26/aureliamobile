# J351 · Scores computed on design v10

| | |
| --- | --- |
| **Date** | 2026-12-11 |
| **Requested by** | Product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J351 in `docs/WORK-JOURNAL.md` |
| **Update** | U262 (`cb37de6`) in `docs/UPDATE-LOG.md` |

## Original request

The scores must be computed from v10, the newest design with the approved features. Today the simulated buyer agents behind the North Star and the funnel read the production screens (production v3 = staging v5), so v10 moved nothing. Make the simulated buyers and the funnel models evaluate a selectable design version with v10 as the default "current design"; describe each v10 screen in the same structured way as the v5 descriptions, crediting only what the screens do and giving mock or example data reduced weight; recompute every number (North Star, funnel, simulation quality, predictions, readiness) with production readiness moving only for real things; update the shipped verdicts against v10; show "Current design (v10, staging)" and "Live on production (v5)" side by side on the Dashboard, Product goals, Predictions and the What's next shipped report; add tests and docs.

## Interpretation and assumptions

- "Current design" is staging v10; production keeps v5 and its numbers must not change. Both are always shown, v10 first.
- The v10 screens are described from `src/v10/` and the v10 previews (`V10_OFFERS` in `buyerSim.ts`). A screen is **built** when it does the thing for real on staging, **mock** when it runs on example data or a stand-in: the first chapter's wait (no generation), proactive chat (example readings), the monthly recap (example month), the contraindication notes (AI-labelled, unreviewed rules).
- The reduced-weight rule (ours): a mock screen's effect on a probability × 0.5, and a mock screen never improves a step's outcome.
- On v10 the seven shipped features are already in the start values, so predictions do not add their uplift a second time.
- Readiness: design-side judgements only; production readiness does not move because nothing real changed.

## What was done

1. `buyerSim.ts`: `ScoreDesign` (1–3 production, 10 staging v10), `CURRENT_DESIGN = 10`, `LIVE_DESIGN = 3`, `V10_OFFERS`, `MOCK_WEIGHT`, and the v10 walk (three questions, the short track, the steering check-in's once-a-day rule, the return pull of the plan, reminder, Next for you, help route, proactive chat and recap at their weights). Every v1–v3 path unchanged.
2. `businessFunnel.ts`, `productGoalsLive.ts`: values on a design (v10 default), `designComparison()`, verdicts judged on v10 with v5 → v10 before/after, an iteration-log entry; `modulesBeforeAfter()` keeps U260's record.
3. `simulationQuality.ts`: `design` option and `SCREEN_CREDITS` (v10 only). `predictions.ts`: design-aware starts, forecasts, ranking and drivers. `brainReadiness.ts`: `V10_JUDGEMENTS`, config v7, `readinessOn`, `READINESS_HISTORY` v7.
4. UI: `DesignCompare` and `DesignPicker`; goals strip, Product goals, Predictions (selector) and the shipped report show both designs.
5. Tests: `scoringDesign.test.ts` (v10 default, v5 unchanged, deterministic, mock reduced weight).

## Files and pages touched

`src/admin/data/buyerSim.ts`, `businessFunnel.ts`, `productGoalsLive.ts`, `productGoals.ts`, `simulationQuality.ts`, `predictions.ts`, `brainReadiness.ts`, tests; `src/admin/components/DesignCompare.tsx`, `GoalsStrip.tsx`, `ShippedReport.tsx`; `src/admin/pages/ProductGoalsPage.tsx`, `brain/PredictionsPage.tsx`. Pages: Admin → Overview → Dashboard, Product goals, Predictions, What's next; Start here (shipped report, compact).

## Staging location

Admin → Overview on staging (flags `brainDashboard`, `productGoals`, `brainPredict`, `whatsNext`). Not on production.

## Goal, baseline and "done when"

North Star target 90 per 1,000 sign-ups. Baseline (production v5) 35; on v10 61. The shipped features' own "done when" bars are unchanged; only the StateFlip-for-every-brief loop is Met.

## Results and numbers

All simulated (buyer agents, agent v3 panel; 1,000 persona agents).

| Number | v5 | v10 |
| --- | --- | --- |
| North Star | 35 | 61 |
| Activation | 88.9% | 88.9% |
| First-session completion | 53.1% | 62.5% |
| Back after a week | 6.5% | 10.4% |
| Still using after a month | 2.6% | 4.4% |
| Feels better | 54.5% | 58.4% |
| Very disappointed | 43.3% | 51.2% |
| Chooses Plus at the limit | 9.0% | 12.8% |
| Says yes to paying | 2.8% | 8.3% |
| Hits the free limit | 15.2% | 21.9% |
| Simulation quality | 74 | 77 |
| Thinking readiness | 69 | 70 |
| Design maturity | 52 | 53 |
| Production readiness | 2 | 2 |
| Predictions: mean chance per target, today / end | 13% / 25% | 21% / 34% |

Verdicts on v10: StateFlip for every brief Met; safety, first chapter, check-in, pacing, proactive chat and recap Not met (reasons in the shipped report). The per-1,000 lens reads activation, which does not move.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (all pass). Screenshots at 1280, light: Dashboard, Product goals, Predictions, What's next shipped report, from a local vite build with a throwaway site password. Admin only; no mobile layout changed.

## Commits

`cb37de6` (the change); the logging commit follows it on `web_app`.

## Open questions and follow-ups

- The credit points and `MOCK_WEIGHT` are ours; revisit when the pilot measures real numbers.
- v10 reaches production only on request.

## Related research, reports and patches

`docs/research/scoring-by-design-version.md`, `docs/research/v10-approved-features.md`, `docs/update-log/patches/U262-cb37de6.patch`, CHANGE-LOG 2026-12-11. Related: J349, J350.
