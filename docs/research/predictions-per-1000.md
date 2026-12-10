# Predictions and the per-1,000 lens

*U251 · J340 · 10 Dec 2026 · staging only (`RELEASES.brainPredict`) · Admin → Overview → Predictions*

Answers the business owner's asks A51 and A1 (a prediction model for Product and
Business "in the same manner as wellness"), A5 (every feature ranked against the
targets: "x% chance to reach targets if x, y, z ship") and A59 (a "per 1,000"
lens, like CPM, on every key operation). **Every number is simulated.** Nothing
is measured on real people.

Code: `src/admin/data/predictions.ts`, `src/admin/data/perThousand.ts`, tests in
`predictions.test.ts`; page `src/admin/pages/brain/PredictionsPage.tsx`; Dashboard
strip `src/admin/components/Per1000Strip.tsx`.

## 1 · Method

| Part | Where it comes from |
| --- | --- |
| Targets | `productGoals.ts` only (the closed pilot's Gate 1). The module defines none; a test checks it. |
| Core metrics | Product: activation, completion, back after a week, still using after a month. Wellness: feels better, reaches the StateFlip. Business: pays for Plus, hits the free limit, "very disappointed", cost per StateFlip. |
| Start values | `productGoalsLive.currentValues()`: buyer agent v3 × production v3 for the funnel; the StateFlips model (sleep group) for the StateFlip chance and its cost. |
| Simulated → real gap | Each draw multiplies a buyer-agent value by a triangular 0.6 / 0.9 / 1.15 (synthetic buyers tend to over-state) and a model value by 0.8 / 1 / 1.2. Our assumption. |
| Features | Every What's next feature and every build / improve item in the feature review; four duplicates merged; items already shipped in the simulation left out. Each moves its goal by its assumed uplift range. |
| Chance a feature delivers | From the persona agents: the feature review's persona score (0–100 → 0–1) where it has one, else the persona simulation's quality gain with its levers on, else 50% (unknown). |
| Phases | Now / Must → closed pilot, Next / Should → soft launch, Later / Could → scale. The StateFlip chance and its cost follow Causal AI stage 2 in scale and monetise (our reading of "10,000+ sessions"). |
| Draws | 2,000 seeded draws, the same random numbers for every feature set, so output is deterministic and a difference between sets comes from the features alone. Range = 10th–90th percentile. |

## 2 · Headline predictions

- **Average chance per core target: 13% today → 25% at the end of the roadmap.**
  Product 21% at the pilot → 26%; Wellness 6% → 55% (driven by Causal AI stage 2);
  Business 9% throughout.
- **North Star** (weekly better-feeling listeners per 1,000 sign-ups, target 90):
  23–48 at the pilot, 42–87 at the soft launch; 8% chance of reaching 90.
- **Likely to hit:** first-visit activation (78–84%), and the StateFlip chance at stage 2.
- **Unlikely without more:** back after a week (20% even with every feature),
  completion, still using at a month, Plus, the free limit, and cost per
  StateFlip ($26.46 in our model against the plan's $4.98; $8–10 at stage 2).
- Chance all ten targets are met at once: under 1% for every feature set.

## 3 · Features ranked (A5)

Ranked by the points of average chance each adds when the rest of the plan
ships (leave one out). Top of the list:

| # | Feature | Goal | Delivers | Its goal: without → with |
| --- | --- | --- | --- | --- |
| 1 | Flexible pacing and a gentle reminder | Back after a week | 70% | 4% → 20% |
| 2 | Proactive chat from Data sources | Back after a week | 55% | 4% → 20% |
| 3 | Accounts that keep history | Back after a week | 50% | 6% → 20% |
| 4 | Start the planner with one StateFlip | Back after a week | 65% | 9% → 20% |
| 5 | A real first chapter in three minutes | Hears a session on the first visit | 50% | 78% → 84% |

Retention features rank first because back after a week is the target furthest
from reach and the one the North Star multiplies. The page has a "pick features,
see the chance" selector; the top 3 alone give a 14% average chance per target.

## 4 · Per 1,000 (A59)

Session = one chapter played. StateFlip won = a person who reaches the good
state. Value = $19.99 per StateFlip won (the spec's pay-per-flip anchor).
Sign-ups → starters at activation now (89%, simulated).

**Our model (sleep group):**

| Stage | Cost / 1,000 sessions | StateFlips / 1,000 sessions | Value / 1,000 sessions | Cost / 1,000 StateFlips | StateFlips / 1,000 sign-ups | StateFlips per $1,000 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | $470 | 18 | $355 | $26,463 | 434 | 38 |
| 2 | $273 | 30 | $600 | $9,078 | 598 | 110 |
| 3 | $122 | 49 | $972 | $2,514 | 701 | 398 |

**The plan ($4.98 → $2.04 → $0.58 per StateFlip):** cost per 1,000 StateFlips
$4,980 → $2,040 → $580; StateFlips per $1,000 of AI 201 → 490 → 1,724.

**Answer:** yes. Therapeutic output per dollar rises about 10.5× from stage 1
to 3 in our model and 8.6× in the plan, because Causal AI growth and a denser
AKP base both cut chapters per StateFlip and raise its chance while the cost per
chapter falls. Today, at stage 1, our model returns $0.76 of value per $1 of AI
cost; it passes $1 at stage 2.

## 5 · Limits

- Every input is simulated or assumed; the uplift ranges are our judgements.
- Features are treated as independent; overlaps beyond the four merged pairs are not modelled.
- Per 1,000 uses the sleep group only and the AI cost only (no acquisition, staff or store fee).
- A real prediction needs the pilot's measurements; replace the start values and the gap factor then.
