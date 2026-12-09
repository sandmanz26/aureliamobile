# Product metric goals, December 2026

The product owner asked: every feature must add value to the product; when a
feature meets its goal, we iterate again. Do we already have metric goals? If
not, create them.

**Short answer: yes, but in four places.** The numbers existed. There was no
North Star, no single list, no owner per metric and no target per roadmap
phase in one place. This document records the audit, the canonical model that
now replaces the four places, and the feature → value → iterate loop.

Model: `src/admin/data/productGoals.ts` (definitions, targets, phases,
guardrails, owners) and `productGoalsLive.ts` (current values, status, the
feature loop and the iteration log). Page: Admin → Overview → Product goals
(staging only, `RELEASES.productGoals`). Tests: `productGoals.test.ts`.

**Limits.** No real user exists. Every current value is simulated (buyer
agents, the StateFlips model), sample data (the feedback group), computed from
our own models, or not measured; the page and the drawer say which.

## 1 · Audit: where targets lived

| Target | Value | Where it was defined | Also used by |
| --- | --- | --- | --- |
| Activation (hears a session on the first visit) | 70% | `businessFunnel.ts` inline | `roadmap.ts` FUNNEL_TARGETS (copied by hand), AI brain `f-activation` |
| Finishes their own first session | 60% | `businessFunnel.ts` | AI brain `f-completion` |
| Feels better after a session | 60% | `businessFunnel.ts` | roadmap Gate 1, AI brain `f-felt` |
| Hits the free limit in week one | 30% | `businessFunnel.ts` | AI brain `f-cap` |
| Chooses Plus at the limit | 15% | `businessFunnel.ts` | roadmap Gates 1 to 3, AI brain `f-plus` |
| Would pay after the free week (test 9) | 15% | `aiBrain.ts` `b-paid`, typed | none |
| Back after a week (D7) | 15% | `businessFunnel.ts` | roadmap, AI brain `f-d7` |
| Still using after a month (D30) | 5% | `businessFunnel.ts` | roadmap, AI brain `f-d30` |
| "Very disappointed" | 40% | `businessFunnel.ts` | roadmap Gate 1, AI brain `f-ellis` |
| Chance it works, sleep (StateFlip) | 54% | cost model stage 1 success | AI brain `w-chance` |
| Cost per StateFlip | $4.98 | cost model stage 1 | AI brain `w-cost` |
| StateFlips with a strategy AKP | 100% | `aiBrain.ts` `w-cover`, typed | none |
| ISI improves 6+ for half of completers | 50% | roadmap Gate 1 exit, prose | none |
| NPS | 30+ from soft launch | roadmap PHASE_METRICS and marketing | none |
| Zero safety misses | 0 | roadmap Gate 1 "go", prose | none |
| Safety pieces live | 5 of 5 | readiness `REAL_WORLD` | readiness score |
| Simulation quality | 70 | What's next acceptance, prose | none |
| Real readiness per phase | 20–30 / 40–50 / 55–70 / 75–85 | roadmap `realAtExit` | readiness stage lines (pilot 40, market 75) |
| Chapters a week | 3 | cost model default rhythm (an input, not a target) | none |

The twelve "MVP targets" the readiness model counts are the AI brain's
`brainMetrics()`: three wellness, eight funnel and `b-paid`.

**Duplicates and conflicts found:**

1. **The funnel targets were written twice** (businessFunnel inline and roadmap
   FUNNEL_TARGETS), held together only by a test. Now both read the goals.
2. **"Pays 15%" is two different questions with two different readings:**
   "chooses Plus at the limit" (buyer agent, 9%) and "would pay after the free
   week" (test 9, 25%). Same target, different definitions. The canonical goal
   is *Pays for Plus* (people offered it at the limit or the end of the free
   week); the test 9 figure is shown as a second reading in its note, not a
   second goal.
3. **When the "very disappointed" question is asked disagreed:** the funnel says
   "add it to the week-8 survey", the roadmap's pilot says day 14. The goal uses
   day 14 (the roadmap is the later decision); the funnel note should follow.
4. **Labels were defined three times** (What's next, the feature review, the
   funnel). Now one `METRIC_LABEL` in the goals.
5. **Simulation quality 70 and AKP readiness had no formal target**; 70 was a
   sentence in one feature's acceptance criteria. AKP readiness had none at all:
   90 at Gate 0 is proposed here and marked new.
6. **The funnel targets themselves are still unconfirmed** by the business owner
   (MET-2 / O48 in the open questions). Nothing here changes them.

## 2 · The North Star

**Weekly better-feeling listeners: people who feel better this week, per 1,000
sign-ups.** Distinct people who, in a week, finish at least one chapter and
check in better afterwards.

- Formula: 1,000 × (active in the week ÷ sign-ups) × (share of them whose
  check-in after > before).
- Target: 1,000 × 15% (back after a week) × 60% (feels better) = **90**, built
  from two existing targets so it cannot disagree with them.
- Now: **35**, simulated from the buyer agent run (6.5% × 54.5%).

Why this one:

- It is the promise in one number: a person comes back and feels better.
  Revenue lags it; minutes listened can rise while nobody improves.
- It multiplies habit by outcome, so a feature that only adds sessions, or only
  helps people who never return, does not move it.
- It leads the value metrics: people who feel better week after week are the
  ones who would be very disappointed without it, and who pay.
- Safety guards it: a week with a safety miss is not a good week.

## 3 · The metric tree

Nineteen goals in six groups. Headline target is the closed pilot's (Gate 1);
each goal also has a target per phase (Foundation, Closed pilot, Soft launch,
Scale) and a guardrail. Guardrails are the roadmap's own branch triggers where
it has one, otherwise two-thirds of the target (our rule).

| Group | Goal | Target | Guardrail | Owner | Now |
| --- | --- | --- | --- | --- | --- |
| Acquisition and activation | Hears a session on the first visit | 70% | 46.7% | Product owner | 88.9% simulated |
| | Finishes their own first session | 60% | 40% | Product owner | 53.1% simulated |
| Engagement and retention | Back after a week | 15% | 10% (Gate 1 pivot) | Product owner | 6.5% simulated |
| | Still using after a month | 5% | 3.3% | Product owner | 2.6% simulated |
| | Chapters a week | 3 | 2 | Product owner | 4, sample |
| Wellness outcome | Feels better after a session | 60% | 40% | Wellness reviewer | 54.5% simulated |
| | Reaches their StateFlip | 54% → 74.5% → 89% by stage | 36% | Wellness reviewer | 48.8% simulated |
| | Check-in improves by 6+ (ISI) | 50% of completers | 33% | Wellness reviewer | not measured |
| Value and business | "Very disappointed" | 40% | 25% (Gate 1 pivot) | Business owner | 43.3% simulated |
| | Pays for Plus | 15% | 7.5% (Gate 3 pivot) | Business owner | 9% simulated |
| | Hits the free limit in week one | 30% | 20% | Business owner | 15.2% simulated |
| | Net Promoter Score | 30 from soft launch | 20 | Business owner | not measured |
| | Cost per StateFlip | $4.98 → $2.04 → $0.58 | $7.47 | AI engineer | $26.46 simulated |
| Safety (guardrail) | Safety misses | 0 | 0, any miss stops the gate | Clinical safety lead | not measured |
| | Safety pieces live | 5 of 5 at Gate 0 | 5 | Clinical safety lead | 0, real |
| Quality | Simulation quality | 70, later 75 | 60 | AI engineer | 66 computed |
| | AKP readiness | 90 (new) | 75 | AI engineer | 95 computed |
| | Production readiness | 40 (pilot line) | 20 | Product owner | 2 computed |
| | StateFlips that can be built | 100% | 90% | Wellness reviewer | 100% computed |

Every goal except simulation quality, AKP readiness, production readiness and
StateFlip coverage needs the backend for a real value.

**The business owner's ten metrics (A20, J150 shortlist)** are placed in the
tree: eight sit on a goal (time to first play → activation; drop-off →
completion; return by cohort → D7/D30; consistency → chapters a week; before
and after → feels better; time to flip → reaches the StateFlip; free limit to
Plus → pays). Two are diagnostics, not goals: the building-block effect and
supply against demand. CAC and LTV:CAC wait for the soft launch, as the
roadmap's marketing plan already says.

## 4 · Sources that now read from the model

- **Business funnel** (`businessFunnel.ts`): every default target is `targetOf(id)`.
- **Roadmap** (`roadmap.ts`): `FUNNEL_TARGETS`, each phase's `realAtExit`, and
  `PHASE_METRICS` (activation, D7, D30, NPS, paid share, readiness) read the goals.
- **AI brain** (`aiBrain.ts`): all twelve MVP targets read the goals.
- **What's next and the feature review**: metric labels and targets come from
  the goals; every feature's metric is a goal id.

`productGoals.test.ts` checks each of these and fails if one drifts.

## 5 · Feature → value → iterate

Each What's next feature now carries a loop: the goals it moves (the first is
primary), the baseline, the expected range, a "done when", how it is measured
now (simulation) and later (pilot), a status (Proposed, In build, Shipped
(sim), Met, Not met), and the next iteration either way. Where the persona
simulation has a lever for the change, the uplift is computed, not assumed.

| Feature | Primary goal | Baseline | Target | Simulation now | Status |
| --- | --- | --- | --- | --- | --- |
| A real first chapter in three minutes | Activation | 88.9% sim | 70% | none | Proposed |
| Safety screen and a route to care | Safety misses | not measured | 0 | quality 66 → 68, stays under 70 | Proposed |
| A StateFlip for every brief | Simulation quality | 66 | 70 | 66 → 70, would meet | Proposed |
| Proactive chat from Data sources | Back after a week | 6.5% sim | 15% | none | Proposed |
| A check-in that steers the next chapter | Feels better | 54.5% sim | 60% | none | Proposed |
| Flexible pacing and a gentle reminder | Back after a week | 6.5% sim | 15% | 66 → 68 (both levers) | Proposed |
| A monthly recap | Still using after a month | 2.6% sim | 5% | none | Proposed |

In the feature review, three recommendations are **Shipped (sim)**: onboarding
in three questions, remove coins and share only from the recap, all drawn in
design v9 on staging. Every recommendation's metric is a goal.

The **iteration log** on What's next lists the funnel decisions that shipped or
were measured (the free limit counted from the first build; progress in words,
which moved back-after-a-week from 8% to 10% but not to 15%, so: not met) and
today's simulated measurements.

## 6 · Process rule (A55)

Every update names the goal it moves, from this tree, with its baseline and a
"done when". When a feature meets it, write the next iteration; when it does
not, write what changes. This is in `docs/AI-KNOWLEDGE.md` as a standing rule.
