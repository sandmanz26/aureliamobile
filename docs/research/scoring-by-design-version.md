# Scoring by design version: the numbers computed on v10 (U262, J351)

11 December 2026. The product owner: the scores must be computed from v10, the newest design with the approved features. Until now the simulated buyer agents behind the North Star and the funnel walked production's screens (production v3 = staging v5), so design v10 (U261) moved nothing.

Everything below is **simulated**: synthetic buyer agents (agent v3 rules, its 36-person panel) and 1,000 persona agents walking a description of each design's screens. Nothing is measured on real people.

## What changed in the models

| Model | Before | Now |
| --- | --- | --- |
| Buyer agents (`buyerSim.ts`) | `walk()` and `report()` took production designs 1–3 | They take a `ScoreDesign`: 1–3 unchanged, plus **10 = staging v10**. `CURRENT_DESIGN = 10` is the default; `LIVE_DESIGN = 3` is production v3 (staging v5). |
| Funnel (`businessFunnel.funnelMetrics`) | agent × production design | agent × any scoring design |
| Goals (`productGoalsLive.currentValues`, `northStarNow`) | agent v3 × production v3 | `currentValues(design = 10)`; `designComparison()` gives every number on both |
| Simulation quality (`simulationQuality`) | the shipped modules | `simulationQuality(shipped, design = 10)`: on v10, `SCREEN_CREDITS` adds what the screens do |
| Predictions (`predictions.ts`) | start values on production v3 | start values on a design (v10 by default); on v10 the seven shipped features are already in the start, so their uplift is not added a second time |
| Readiness (`brainReadiness.ts`) | v6 judgements (modules) | `READINESS_CONFIG` = v7: `V10_JUDGEMENTS` on the design side; `READINESS_CONFIG_V5` keeps v6; `readinessOn(design)` |

Production v1 to v3 walks, the Business funnel's production selector, the re-run report and the combination report are unchanged: they still name production designs.

## What each v10 screen offers, and its credit

Written from the code in `src/v10/` and the v10 previews, in the same structured way as the v5 facts (`V10_OFFERS` in `buyerSim.ts`). v10 also drops the wearable question and the coins (v9).

| Offer | Screen | Credit | What the walk does with it |
| --- | --- | --- | --- |
| Three questions (a sentence, how strong, minutes tonight) | Onboarding | Built | Nobody leaves for too many questions (v5's six-question leave goes); slow readers pass |
| Chapter 1 in about 23 s, ready-made after 40 s | Making your chapter | **Mock**: the wait is a draw from the Fast preset's timing, a catalogue recording plays | Half weight; cannot improve a step, so impatient people still stall at the wait |
| Route to care, Get help now | Route to care, Me, chat | Built | Struggling people: back after a week +2 points |
| Contraindication notes | Session details | **Mock**: AI-labelled, unreviewed rules | Feels better +2 × half for chronic pain or medication |
| A plan for every brief | Create, chat | Built | Back after a week +2 points |
| Steering check-in (0–10 before and after, one sentence, fills the daily check-in) | Player | Built | The daily sheet asks once a day: an impatient person who hates nagging stalls instead of leaving; back after a week +2; feels better +3 |
| Pacing and one reminder (.ics) | Settings | Built | ADHD and 20-minute sessions no longer stall (short track); back after a week +3 for people who do not avoid reminders |
| Proactive chat with the plan chapter | Chat opener | **Mock**: example readings | Wearable users: back after a week +3 × half |
| Monthly recap | Progress | **Mock**: example month until three own check-ins | Day 7 → day 30 carry-over 0.40 → 0.40 + 0.05 × half |
| Next for you card | Create | Built | Back after a week +1 (Home has led with the next chapter since v4) |
| No coins | Create, Me | Built | None: no step of the walk read the coins |
| Simpler copy | Every screen | Built | Only onboarding; still English only, and Settings, the player and Create carry more words than v9 |

"+N points" is on the walk's return probability before day 1 → day 7 (× 0.47) and agent v3's day-30 cap (15%).

### The reduced-weight rule

`MOCK_WEIGHT = 0.5`. A **built** screen does it for real on staging and counts in full. A **mock** screen shows it on example data or a stand-in, and:

1. its effect on any probability is multiplied by 0.5;
2. it never improves a step's outcome: only a built screen can turn a leave into a stall or a stall into a pass.

The same rule applies to the persona scorer's `SCREEN_CREDITS` (on v10 only, and only for a shipped feature): steering check-in +4 progress (built), recap +4 × 0.5 progress, proactive chat +6 × 0.5 continue, the reminder +3 continue (built), the first chapter +4 × 0.5 effort, Get help now +5 safety for severe cases (built). All points are ours; the test `scoringDesign.test.ts` holds the rule.

## The numbers, v5 → v10

| Number | Live on production (v5) | Current design (v10, staging) | Target |
| --- | --- | --- | --- |
| North Star (per 1,000 sign-ups) | 35 | **61** | 90 |
| Hears a session on the first visit (activation) | 88.9% | 88.9% | 70% |
| Finishes their own first session | 53.1% | **62.5%** | 60% |
| Back after a week (D7) | 6.5% | **10.4%** | 15% |
| Still using after a month (D30) | 2.6% | **4.4%** | 5% |
| Feels better after a session | 54.5% | **58.4%** | 60% |
| "Very disappointed" without it | 43.3% | **51.2%** | 40% |
| Chooses Plus at the limit (pays) | 9.0% | **12.8%** | 15% |
| Says yes to paying after a week | 2.8% | **8.3%** | – |
| Hits the free limit in week one | 15.2% | **21.9%** | 30% |
| Simulation quality | 74 | **77** | 70 |
| Agents satisfied (70+) | 80% | 93% | – |
| Model thinking readiness | 69 | **70** | – |
| Design maturity | 52 | 53 | – |
| Production readiness | 2 | 2 | – |

Activation does not move: Quick Start already plays before an account on v5. Satisfied agents jump because many agents sat just under 70.

**Predictions** (2,000 draws, pilot stage): average chance per target today → end of the roadmap 13% → 25% on v5, **21% → 34%** on v10; North Star from pilot to soft launch 23–87 on v5, 39–85 on v10. With nothing new shipped, the chance per core target moves (v5 → v10): first-session completion 0% → 26%, feels better 2% → 10%, "very disappointed" 38% → 80%, mean 13% → 21%; back after a week, a month, Plus and the free limit stay at 0%. **Per 1,000** lens: it reads activation, which v10 does not move, so it is unchanged.

**Readiness v7** (`READINESS_HISTORY`): product built 75 → 80, safety built 45 → 50, measurement built 40 → 45, brain design 75 → 77. The real side and production readiness (2) do not move: v10 is on staging and nobody real uses it.

## Verdicts on v10

| Feature | Measure (v5 → v10) | Bar | Verdict |
| --- | --- | --- | --- |
| A StateFlip for every brief | Simulation quality 74 → 77, fallbacks 0 | 70, no fallback, four plans | **Met** (unchanged) |
| Safety and route to care | Safety pieces live 0 → 0 (real) | five live, zero audit misses | Not met |
| First chapter in three minutes | Activation 88.9% → 88.9% | 70% in the pilot | Not met: reached in the simulation, but the bar is the pilot's and the wait is mock |
| Steering check-in | Feels better 54.5% → 58.4% | 60% + ISI | Not met |
| Pacing and a reminder | Back after a week 6.5% → 10.4% | 15% | Not met |
| Proactive chat | Back after a week 6.5% → 10.4% (all of v10) | +2 points against no source | Not met: example readings, half weight, needs a real source |
| Monthly recap | Still using after a month 2.6% → 4.4% | 5% | Not met (closest) |

No verdict changed; the reasons are now numbers read on v10.

## Where it shows

Dashboard (goals strip: v10 headline, production (v5) under each tile; the hero reads v10), Product goals (the North Star with its v5 value; "Every simulated number, by design"), Predictions (a design selector, default v10, and today's start values by design), What's next and Start here (the shipped report: columns "Live on production (v5)" and "Current design (v10, staging)", verdicts judged on v10, the forecast v5 → v10).

## Honesty notes

- v10 is on staging only; production still serves v5. "Live on production (v5)" is kept so nobody reads the v10 figure as live.
- The buyer agents walk a written description of the screens; their rules and every point above are ours.
- The first chapter is not generated, the readings are examples, the recap month is an example and the contraindication rules are unreviewed: all at half weight.
