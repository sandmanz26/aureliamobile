# Feature review, December 2026

A simulated, iterative review of the consumer app's features (staging, design
v8) against persona set v5 and the AI brain's models. Admin → Overview →
Feature review (staging only, `RELEASES.featureReview`). Data and every score:
`src/admin/data/featureReview.ts` (tested in `featureReview.test.ts`).

**Limits.** Simulated, not real users: personas are generated and every score is
our judgement. The three v5 interviews are the only human input and likely
tested an older build. Uplifts are assumptions in percentage points; effort
ranges are estimates before the backend plan is reconciled.

## How it ran

Inputs → persona walkthroughs per feature → scoring rubric → synthesis →
iterations (round 1 → round 2).

- **Inputs (10):** persona set v5; AKP 3.0, StateFlips and chapters; the
  readiness model; the Business funnel; the User journey; the therapeutic
  funnel; the causal network and AI Judge; buyer agents v2 and v3; the v5 user
  interviews; the v8 Wrapped direction.
- **Personas (6), each placed in one of the business owner's audience types:**
  the stretched professional (Work-Life Balance), the new parent (Parental
  Status), the self-tracker (Self-Monitoring), the spiritual seeker (Spiritual
  Practices), the app switcher (Brand Affinity), living with a health challenge
  (Health Challenges).
- **Rubric (1–5 each, weights ours):** need fit 35%, low friction 15%, value
  20%, trust and safety 15%, retention impact 15%. A cell is the weighted sum
  × 20, rounded to 5.
- **Round 1:** each persona walked every feature from the screen alone.
- **Round 2:** the same walkthroughs re-run against the models. Changes: safety
  moved to the top (free text and the health persona exposed no safety screen);
  onboarding and the Coach Planner lost friction points once minutes a day were
  counted (chapter time model); persistence became a Must (the deck, story and
  check-ins forget everything on reload); progress in words gained value, coins
  lost it; every recommendation was tied to one funnel target.

## What the matrix says

Strongest: the simple player, progress in words, the chapter card and check-in,
the Why? on suggestions. Weakest: coins and the free limit, sharing, Data
sources (for everyone but the self-tracker), first-run onboarding. The new
parent and the spiritual seeker are served least well.

## Features needed and why

| Priority | Feature | Kind | Evidence | Metric (target) | Effort | Backend |
| --- | --- | --- | --- | --- | --- | --- |
| Must | Safety screen and crisis route | Build | Health, parent, professional; readiness: no safety piece live; therapeutic funnel: no exit for states a session should not treat | Feels better (60%), +1 to 3 pts | 3–5 wk | Yes |
| Must | Accounts that keep history | Build | Tracker, professional, switcher, parent; the AI Judge needs outcome history | Back after a week (15%), +2 to 4 | 2–4 wk | Yes |
| Must | Real first chapter, with an honest wait | Build | Professional, switcher, parent; readiness: no session generated yet | Activation (70%), +3 to 6 | 4–8 wk | Yes |
| Must | Onboarding in three questions | Improve | Parent, switcher, professional; the placement rule needs three answers | Activation (70%), +2 to 5 | 1–2 wk | No |
| Should | Validated check-in scale | Build | Tracker, health, switcher; no validated scale live; buyer trust objection | Feels better, +1 to 3 | 2–3 wk | Yes |
| Should | The Judge's reason on every card | Improve | Tracker, health, seeker; all three interviewees asked "why" | Feels better, +1 to 2 | 1–2 wk | No |
| Should | Start the planner with one StateFlip | Improve | Parent, seeker, professional; chapter time model; time objection | Back after a week, +1 to 3 | 1–2 wk | No |
| Should | A gentle reminder at the chosen time | Build | Professional, switcher, parent; D7 is furthest from target | Back after a week, +2 to 4 | 2–3 wk | Yes |
| Should | Consent first in Data sources | Improve | Tracker, health; wearables wanted with consent | Back after a week, up to +1 | 1 wk | No |
| Could | A clear Plus offer at the free limit | Build | Switcher, professional; price objection | Plus at the limit (15%), +2 to 5 | 2–4 wk | Yes |
| Could | A monthly recap in the Wrapped style | Build | Switcher, tracker, professional; v8 direction; "a report every few weeks" | Still using after a month (5%), +1 to 2 | 2–3 wk | Yes |

## Remove or simplify

- **Remove coins** (Should): no persona can say what they buy; buyers object on
  price and trust, never on rewards.
- **Share only from the recap, with a privacy line** (Could): sharing needs a
  reason and clear privacy.
- **One progress surface** (Could): words first, details behind More, instead
  of four ways to tell the same story.

---

# Version 2 (10 Dec 2026): in depth, with statistical impact

Scoped to the consumer app. Data: `src/admin/data/featureReviewV2.ts` (tested
in `featureReviewV2.test.ts`); mockups in `featureMockups.ts`, drawn by
`src/admin/components/featureReview/`. Printable report:
`/admin/feature-review/print` ("Export PDF" on the page); a static copy is
`docs/reports/2026-12-10-feature-review.pdf`, built by
`scripts/report/feature-review-pdf.mjs`.

**21 features:** the 15 existing ones plus six recommended new ones (safety
screen and crisis route, accounts that keep history, real first chapter with an
honest wait, validated check-in scale, a clear Plus offer, a monthly recap). The
first review's "gentle reminder" is merged into the existing reminder. Each
feature has its screens, the design versions it appears in (v5–v9), the current
state, the problem with evidence, a score and a reason per persona (new features
are projected from the spec), the recommendation, a spec (user stories, flow,
states, acceptance criteria), effort and dependencies.

## Method of the impact

- **Today's value** of the feature's goal (product goals tree) comes from the
  buyer agents; every one of 2,000 seeded draws multiplies it by the simulated
  → real gap (triangular 0.6 / 0.9 / 1.15), the same draws for every feature.
- **The feature** adds its assumed uplift (points) with a chance of delivering:
  the predictions model's uplift and chance where the feature is a candidate
  there, else the persona review score.
- **Shown:** today's median → the median with the feature and its 10th–90th
  percentile; mean uplift; Cohen's h; chance of reaching the closed pilot target
  before and after; simulated people served (the 1,000 agents grouped into the six
  personas, our grouping, counted where need fit is 4 or 5); confidence (Medium
  or Low, never High: nothing is measured); and the sensitivity to three
  assumptions (the gap, the uplift size, the delivery chance).

## Top 7 by mean uplift (simulated)

| # | Feature | Goal | Today → expected (likely) | Mean uplift | Target chance |
| --- | --- | --- | --- | ---: | --- |
| 1 | Real first chapter, honest wait | Hears a session on the first visit | 79% → 81% (67–95%) | +2.3 | 80% → 84% |
| 2 | First-run onboarding (three questions) | same | 79% → 82% (67–94%) | +2.1 | 80% → 84% |
| 3 | Reminder at the chosen time | Back after a week | 5.8% → 8.1% (5.4–9.8%) | +2.1 | 0% → 0% |
| 4 | A clear Plus offer | Pays for Plus | 8.0% → 9.4% (7.1–13%) | +1.7 | 0% → under 1% |
| 5 | Simple player (resume) | Finishes their own first session | 47% → 49% (41–57%) | +1.7 | under 1% → 3% |
| 6 | Chapter card and check-in | Feels better after a session | 49% → 50% (41–58%) | +1.6 | 2% → 5% |
| 7 | Safety screen and crisis route | same | 49% → 50% (41–58%) | +1.6 | 2% → 6% |

Mockup plans (phone wireframes in Aurelia tokens, numbered callouts, a flow
strip) for 1, 3, 4, 5, 6 and 7; onboarding uses the real v9 screenshot.

**Reading.** Every effect is very small (Cohen's h under 0.2). Back after a
week reaches about 10.9% with all four of its features, short of 15%: features
alone do not close retention. The expected values are driven mostly by today's
simulated level (the gap assumption), not by the features. Safety is a Must
for its risk, not its uplift.
