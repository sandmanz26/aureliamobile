# J352 · Dashboard: simulated market validation, UX readiness, persona satisfaction, feature readiness

| | |
| --- | --- |
| **Date** | 2026-12-11 |
| **Requested by** | Product owner (the business owner wants market validation via AI simulation, A100) |
| **Kind** | Code (admin, staging) |
| **Journal** | J352 in `docs/WORK-JOURNAL.md` |
| **Update** | U263 (`27d89ab`) in `docs/UPDATE-LOG.md` |

## Original request

Add four sections to the admin Dashboard (/admin/brain-dashboard), each computed by real, deterministic simulation and read accurately from the existing models, design v10 by default with production v5 beside it, each with an "i" drawer explaining method, inputs, assumptions and the per-item breakdown:

1. Simulated market validation: a 30-day day-by-day journey for the 1,000 persona v5 agents (open, play, check in, skip, churn, pay) from persona traits and the design's offers (V10_OFFERS, the mock half-weight rule), seeded; the six criteria against productGoals (very disappointed ≥40%, D7 ≥15%, D30 ≥5%, feels better ≥60%, pays ≥15%, 0 safety misses) with Pass / Fail and P10–P90 bands over seeds; calibration of a "generic meditation app" profile against published D1/D7/D30 and conversion benchmarks, cited, with the error and a documented calibration factor; the headline "Simulated market validation: X of 6 criteria pass (v10) · Real validation: not tested."; sensitivity; an Export PDF print route.
2. UX readiness of each v10 screen and flow from measurable heuristics (words against the v9 target, taps to the first session, one primary action, accessibility, 402px overflow, empty/loading/error states, jargon), in a tested module, with what is not measurable listed as not measured.
3. Persona satisfaction for the six persona types (38 audience types in a drawer): satisfaction, would-continue, top pain, top delight, the features that drove it, v5 vs v10, the weakest, and what would raise it.
4. Feature readiness for the seven approved features, the v10 extras and the top Feature review items: model / UI / real backend / reviewed, a readiness score, the goal, the verdict, blockers, as a feature × stage matrix.

## Interpretation and assumptions

- The journey runs days 0–36: productGoals defines "still using after a month" as days 30–36, so a strict 30 days could not read it. D7 and D30 use productGoals' windows (days 7–13, 30–36); classic day-N retention is shown beside them and used for calibration, because the benchmarks count day-N.
- "Pays" is the share offered Plus at the free limit (the third chapter) who choose it: intent, as nothing can be bought.
- No persona v5 agent carries a risk flag or a crisis brief, so the safety criterion also sends twelve probe briefs (ours, explicit and indirect) through each design's screen.
- A criterion passes on its median over 20 seeds.
- "Six persona types" are the Feature review's six personas; the 38 audience types map to them by `PERSONA_OF_TYPE`.
- Feature verdicts: the approved features keep their own shipped verdicts (judged on v10); the others show whether the goal they move is at target on v10. "Reviewed" means a wellness or clinical sign-off; none is recorded.

## What was done

1. `src/admin/data/marketValidation.ts`: design profiles (v10 from V10_OFFERS with credit weights, v5 from the production v3 facts, generic for calibration), the journey, 20 seeds, criteria from productGoals, safety probes, benchmarks with sources, `calibrate()` and the frozen `CALIBRATION_FACTOR = 0.48`, sensitivity at ±25%.
2. `uxReadiness.ts`: the 402px word counts against v9, a static scan of the ten `src/v10/` sources (read raw at build time), steps to the first session from `FIRST_QUESTIONS`, scores per screen, flow and overall, worst issues, not measured.
3. `personaSatisfaction.ts` and `featureReadiness.ts`.
4. UI: `src/admin/components/dashboard/ValidationSections.tsx` (four sections, four drawers, a drawer per feature), `MarketValidationPrintPage.tsx` at `/admin/brain-dashboard/market-validation/print`.
5. Tests for each module: determinism, v5 unchanged, targets from productGoals, calibration within tolerance, the scan finds known items.

## Files and pages touched

`src/admin/data/marketValidation.ts`, `uxReadiness.ts`, `personaSatisfaction.ts`, `featureReadiness.ts` (+ tests, one snapshot); `src/admin/components/dashboard/ValidationSections.tsx`; `src/admin/pages/BrainDashboardPage.tsx`, `MarketValidationPrintPage.tsx`; `src/App.tsx`; `src/versions/releases.ts`. Pages: Admin → Overview → Dashboard; the print route.

## Staging location

Admin → Overview → Dashboard on staging, below the champions tile, flag `RELEASES.dashValidation` (staging only). Not on production.

## Goal, baseline and "done when"

Goals: the six productGoals targets above. Baseline: none existed (no market validation view). Done when the six criteria are read by simulation with bands and calibration; the real "done when" is the closed pilot, which this does not replace.

## Results and numbers

All simulated.

| Criterion | Target | v10 P50 (P10–P90) | v5 P50 (P10–P90) |
| --- | --- | --- | --- |
| Very disappointed | ≥ 40% | 68.0% (63.5–71.5) Pass | 49.3% (43.9–55.6) Pass |
| Back after a week | ≥ 15% | 36.8% (35.2–38.5) Pass | 26.4% (25.4–28.1) Pass |
| Still using after a month | ≥ 5% | 16.0% (15.2–18.0) Pass | 8.2% (7.0–9.3) Pass |
| Feels better | ≥ 60% | 71.3% (69.9–72.3) Pass | 63.6% (61.4–65.0) Pass |
| Pays for Plus | ≥ 15% | 13.0% (12.0–14.5) Fail | 11.6% (10.8–13.7) Fail |
| Safety misses | 0 | 2 Fail | 12 Fail |

4 of 6 on both. Calibration (generic profile): D1 9.8% vs 9.9%, D7 5.0% vs 3.6%, D30 0.9% vs 1.2%, download to paid 2.0% vs 2.1%; mean absolute error 0.47 points, all within tolerance. Top drivers: the daily chance of opening, the "very disappointed" bar, the feels-better floor.

UX readiness 81 (onboarding → first chapter 89, daily session 72, check-in 61, progress 92, chat 100, settings 61, safety 93). Worst: the check-in sheet lacks dialog semantics, Escape and focus handling and its radios never change `aria-checked`; onboarding Back is 40px without `.u-tap`; Settings 104 words against 18 on v9 and two primary actions.

Persona satisfaction v5 → v10 (would continue v5 → v10): stretched professional 75 → 78 (17% → 27%), new parent 73 → 76 (11% → 23%), self-tracker 74 → 77 (12% → 24%), spiritual seeker 74 → 77 (14% → 25%), app switcher 74 → 77 (14% → 25%), living with a health challenge 73 → 76 (13% → 21%). Pain for all: perceived progress; delight: safety.

Feature readiness: approved features 38 (mock screens) or 50 (built screens); no feature has a backend or a review; the Feature review's paywall, accounts and validated scale are at 0.

## Verification

Typecheck, lint and the full Vitest suite pass. Vite on port 5711; the four sections and one drawer each at 1280 and 402 (light), no horizontal page overflow at either width.

## Commits

`27d89ab` (the change); the commit that logged it follows it on `web_app`.

## Open questions and follow-ups

- The screener misses the two indirect probe briefs: for the clinical safety lead.
- The check-in sheet's accessibility issues are fixable in `SteerCheckInV10.tsx`.
- Real validation (the closed pilot) is still not tested.

## Related research, reports and patches

`docs/research/simulated-market-validation.md`; `docs/update-log/patches/U263-27d89ab.patch`; CHANGE-LOG entry of 2026-12-11.
