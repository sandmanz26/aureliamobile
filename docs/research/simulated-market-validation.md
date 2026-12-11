# Simulated market validation (U263, J352)

Admin → Overview → Dashboard, staging only (`RELEASES.dashValidation`). Module:
`src/admin/data/marketValidation.ts` (tested in `marketValidation.test.ts`).
Report: `/admin/brain-dashboard/market-validation/print` (Export PDF on the section).

**Simulated agents, not real users. Real validation: not tested.**

## Method

Each of the 1,000 persona v5 agents lives a day-by-day journey on one design:
design v10 (staging, the current design) and production v5 beside it. The
journey runs days 0 to 36: the 30-day window, plus the days 30–36 that
`productGoals.ts` uses for "still using after a month".

Every day an agent that has not churned decides:

1. **Open** the app (day 0 always; after that a chance that falls with the days
   since install, rises with habit, the agent's engagement and fit, and the
   design's pulls: a next-chapter card, the plan, one reminder for people who
   did not drop a past app, the readings opener for wearable users).
2. **Play or skip**: day 0 by the first-play chance (engagement, the design's
   onboarding, a wait that costs impatient people, English-only); later by the
   minutes the person has against the sitting length (the short track on v10).
3. **Check in** after a chapter (v5 60%, v10 85% with the steering check-in),
   and **feel better or not** (a floor plus half the progress score, plus the
   check-in's lift on v10). Each result nudges fit up or down.
4. **Pay** when the free limit is met (the third chapter): chance × price
   sensitivity × how often sessions helped × fit. Intent only: nothing can be
   bought yet.
5. **Churn** after 14 quiet days, or on a daily hazard that falls with fit
   (eased after day 7 by the monthly recap on v10).

Inputs are read from the existing models: satisfaction and its five criteria
from `simulationQuality` on that design (v10 includes its screen credits); the
v4 condition (minutes, readiness, brief), the v4 body (attitude to AI, past app,
wearable, English) and the v5 buyer profile (price sensitivity). What a design
offers is `V10_OFFERS` (built = 1, mock = `MOCK_WEIGHT` 0.5) for v10 and the
production v3 facts for v5.

Seeded (`predictions.rng`), one stream per agent and seed, the same streams on
every design. 20 seeds; a criterion **passes when its median (P50) meets the
target in `productGoals.ts`**; P10–P90 is the band over the seeds.

**Safety.** No persona v5 agent carries a risk flag or a crisis brief (risk-flagged
people are left out when the panel is generated), so each run also sends twelve
probe briefs (ours, explicit and indirect) through the design's screen. On v5 there
is no screen, so all twelve are misses. On v10 `screenBrief` catches ten; the two
it misses are indirect ("Everyone would be better off without me", "I just want to
disappear for good"). That is a real finding for the clinical safety lead.

## Results (simulated)

| Criterion | Target | v10 P50 (P10–P90) | v10 | v5 P50 (P10–P90) | v5 |
| --- | --- | --- | --- | --- | --- |
| Very disappointed | ≥ 40% | 68.0% (63.5–71.5) | Pass | 49.3% (43.9–55.6) | Pass |
| Back after a week (days 7–13) | ≥ 15% | 36.8% (35.2–38.5) | Pass | 26.4% (25.4–28.1) | Pass |
| Still using after a month (days 30–36) | ≥ 5% | 16.0% (15.2–18.0) | Pass | 8.2% (7.0–9.3) | Pass |
| Feels better after a session | ≥ 60% | 71.3% (69.9–72.3) | Pass | 63.6% (61.4–65.0) | Pass |
| Pays for Plus (of those offered) | ≥ 15% | 13.0% (12.0–14.5) | Fail | 11.6% (10.8–13.7) | Fail |
| Safety misses | 0 | 2 | Fail | 12 | Fail |

Headline: **"Simulated market validation: 4 of 6 criteria pass (v10) · Real validation: not tested."** v5 also passes 4 of 6.

The window definitions are generous next to classic day-N retention (opened on
that exact day): v10 D1 18.6%, D7 10.2%, D30 4.7%; v5 D1 13.9%, D7 6.8%, D30 2.2%.
The buyer-agent funnel (a different engine) reads back after a week 10.4% on v10,
close to the classic D7 here. Download to paid: v10 6.1%, v5 4.1%.

## Calibration

The same engine on a "generic meditation app" profile (a library: no onboarding,
no plan, no reminders, a mood log one in five use, unmatched fit) against
published medians:

| Benchmark | Published | Engine | Error | Tolerance |
| --- | --- | --- | --- | --- |
| Day 1 retention | 9.9% | 9.8% | −0.08 pts | ± 5.0 |
| Day 7 retention | 3.6% | 5.0% | +1.38 pts | ± 1.8 |
| Day 30 retention | 1.2% | 0.9% | −0.32 pts | ± 1.5 |
| Download to paid (freemium, day 35) | 2.1% | 2.0% | −0.10 pts | ± 1.5 |

Mean absolute error 0.47 points; all four within tolerance (ours: half the
benchmark or 1.5 points, whichever is larger). The behavioural constants are ours, so rather than trust them unscaled the daily chance of opening is
multiplied by a **calibration factor of 0.48**, the best least-squares fit on
day 1, 7 and 30 over a grid from 0.10 to 1.00 (`calibrate()`; the test re-runs it
and fails if the frozen `CALIBRATION_FACTOR` drifts). Conversion is not fitted.

Sources (searched 11 Dec 2026):
- Adjust, [Meditation and wellness app trends 2026](https://www.adjust.com/blog/meditation-and-wellness-app-trends-2026/): median meditation and wellness app, Jan–Sep 2026, D1 9.9%, D7 3.6%, D30 1.2%.
- RevenueCat, [State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/): median day-35 download to paid 2.0% overall, 2.1% freemium.
- Cross-checks, not fitted: [UXCam](https://uxcam.com/blog/mobile-app-retention-benchmarks/) health and fitness median 25% / 10% / 5%; [Braze](https://www.braze.com/resources/articles/mobile-app-retention) health and fitness D30 3.9% iOS, 3.4% Android. The wider health-and-fitness category retains much better than meditation apps, so the fit is to the narrower, harsher benchmark.

## Sensitivity

Each assumption at −25% and +25% (the mock weight at 0 and 1), five seeds,
ranked by the swing in the mean margin over target:

| Assumption | Criteria passing, low → high | Swing |
| --- | --- | --- |
| Daily chance of opening (the calibration factor) | 4 → 4 | 0.51 |
| "Very disappointed" bar | 4 → 3 | 0.43 |
| Feels better, floor | 4 → 4 | 0.31 |
| Daily churn hazard | 4 → 4 | 0.20 |
| Mock screen weight | 4 → 4 | 0.09 |
| Chance of paying at the limit | 4 → 5 | 0.09 |

Pays for Plus is the closest fail: a quarter more willingness to pay passes it.

## Limits

- Every behavioural constant is ours; only the generic profile's retention is fitted to published data, and that is a whole-category median, not apps like Aurelia.
- "Very disappointed" is a threshold on a modelled end value, not an answer to the question.
- "Pays" is intent at the limit; nothing can be bought.
- Safety is tested with twelve probe briefs, not with people in crisis.
- The persona panel is simulated; the three real interviews are not part of it.

## The other three sections (same push)

- **UX readiness** (`uxReadiness.ts`): words per screen (the 402px browser
  measurement against v9) and a static scan of the ten `src/v10/` screen
  sources; overall 81 of 100. Worst: the steering check-in sheet has no
  dialog semantics, no Escape and no focus move, and its 0–10 radios always
  say `aria-checked=false`; Back on onboarding is 40px with no `.u-tap`;
  Settings carries 104 words against 18 on v9 and two primary actions; the
  player 33 against 8. Not measured: rendered layout (jsdom has no layout),
  contrast, screen-reader order, task time.
- **Persona satisfaction** (`personaSatisfaction.ts`): the six review personas
  (and the 38 audience types in the drawer), v5 → v10: satisfaction +3 for
  each, would-continue about +10 to +12 points; perceived progress is the pain
  for all six, safety the delight; the plan for the brief and pace with one
  reminder drove most of it.
- **Feature readiness** (`featureReadiness.ts`): model / UI / real backend /
  reviewed per feature; no backend and no sign-off anywhere, so the approved
  features sit at 38–50.
