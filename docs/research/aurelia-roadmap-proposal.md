# Aurelia roadmap proposal

*Head of product, for the business owner, 9 December 2026. Asked for by the product owner. The same content is on Admin → AI brain → Roadmap (staging). Data: `src/admin/data/roadmap.ts`. Keep the two in step.*

**How to read this.** Durations are ranges in weeks, counted from Monday 14 December 2026. The timeline draws the middle of each range. Headcounts are full-time equivalents the work needs, not people already hired. Funnel targets are the Business funnel's own figures. The sleep-outcome and NPS targets are our judgement. No real user, supplier or buyer exists yet, so every figure after Gate 0 is a target, not a forecast.

## 1 · Where we are today

Real-market readiness is **4 of 100**. Design maturity is **49 of 100** (readiness model v1). Aurelia is a **prototype**. It has no backend: 0 of about 200 planned hours are built. No supplier is connected, no session has been generated, there are 0 real users (3 interviews were held) and 0 of 5 safety pieces are live. The design side is strong: AKP 3.0, the sleep chapter plan, 1,000 personas from 195 audience clusters (set v5) and the buyer simulations. Market fit is decided on the real side, and Phase 0 spends all its effort there. The Pilot-ready stage needs a real score of 40.

## 2 · Phases

| Phase | Duration | Team (assumption) | Real readiness at gate | Gate |
| --- | --- | --- | --- | --- |
| 0 · Foundation | 8–12 weeks | 3–4 people | 20–30 | Safe to invite strangers |
| 1 · Closed pilot | 8–12 weeks | 3–4 people + the business owner on recruitment | 40–50 | Go, iterate or pivot |
| 2 · Soft launch | 12–20 weeks | 5–7 people | 55–70 | Worth putting money behind |
| 3 · Scale and monetise | 26–52 weeks | 8–15 people | 75–85 | Next round or profitability |

The gates fall in these ranges of weeks from the start:

| Gate | Weeks from the start |
| --- | --- |
| Gate 0 | weeks 8–12 (Feb–Mar 2027) |
| Gate 1 | weeks 16–24 (Apr–May 2027) |
| Gate 2 | weeks 28–44 (Jul–Oct 2027) |
| Gate 3 | from week 54 (2028) |

### Phase 0 · Foundation (8–12 weeks)
**Goal:** the thinnest real loop. A person signs up, consents, hears a generated chapter, checks in and is remembered the next day, safely.

**Deliverables by lane:**
- **Product and backend:** the backend built to the Backend API Plan v2 (Pilot). The plan estimates about 200 hours, which we read as 6–10 calendar weeks. It covers persistent accounts, versioned consent, check-ins, an event log and an exposure log. Admin sign-in with two-factor and roles. One payment offer, wired but off.
- **AI brain:** the AKP export contract (chapter plan, AKPs and production brief in one versioned format). The sleep plan and the Coach Planner run on real check-ins. An evaluation harness with a calibrated judge.
- **Content and suppliers:** script, voice, licensed music and image suppliers signed under data processing agreements. The pilot AKPs are reviewed. Chapters are generated a day ahead, with the cost of each call logged.
- **Marketing and growth:** positioning and a claims list. A waitlist with a sleep screener (300–800 sign-ups). Two to three creator or community partners.

**Exit criteria:**
- The safety floor is 5 of 5 live.
- The loop runs clean for 20 internal testers for one week.
- Every pilot chapter passes the judge and a human spot-check.
- 100% of the pilot AKPs are reviewed.
- Cost per chapter is within 2× of the model.

**Gate 0:**
- **Go:** zero safety misses on the red-team set.
- **No-go:** fix first.

### Phase 1 · Closed pilot (8–12 weeks)
**Goal:** find out whether real people come back, feel better and would pay. One StateFlip (sleep), one language.

**Cohorts:** cohort A has 20–50 people and proves the loop and safety. Cohort B has 60–100 people for a readable result: at 40 answers, the "very disappointed" share is ±15 points.

**Deliverables by lane:**
- **Product and backend:** the pilot dashboard. At most one change a week.
- **AI brain:** exposure linked to check-ins. ISI at weeks 0, 2, 4 and 6, PHQ-4 as a screen and the Sean Ellis question at day 14. Models re-fitted to the pilot data.
- **Content and suppliers:** 42 sleep chapters, spot-checked. A generated-audio fallback. 10–15 interviews.
- **Marketing and growth:** recruitment through the waitlist, creators and one community. One employer cohort of 30–50 seats. The price shown at the end.

**Exit criteria (funnel targets):**

| Metric | Target |
| --- | --- |
| Activation | 70% |
| Back after a week | 15% |
| Still using after a month | 5% |
| "Very disappointed" | 40% (overall or in one segment of 20+) |
| Feels better | 60% |
| Chooses to pay | 15% |
| Safety misses | 0 |

Also: half of completers improve their ISI by 6 points or more.

**Gate 1:**
- **Go:** "very disappointed" and month-1 retention reach their targets, and either the sleep outcome or the paid share reaches its target, with no safety miss.
- **Middle band:** one more cohort.
- **Below the line twice:** take a branch.

### Phase 2 · Soft launch (12–20 weeks)
**Goal:** show the result repeats with strangers in one market, and find one channel that pays back.

**Deliverables by lane:**
- **Product and backend:** open sign-up for 300–2,000 people. Presence in the app stores. Payments on.
- **AI brain:** a tournament between reviewed AKP candidates. Stress as the second StateFlip, only if sleep passes Gate 1.
- **Content and suppliers:** creator voices. A second language if the pilot asks for it.
- **Marketing and growth:** 2–3 paid channels on fixed budgets. 2–5 employer pilots. Referral.

**Exit criteria:**
- Month-1 retention at 5% or more with strangers.
- Paid share at 15% or more.
- A channel whose cost per paying member is under a third of first-year revenue per member.
- NPS of 30 or more.

**Gate 2:**
- **Go:** a channel pays back within 12 months.
- **No-go:** stay small, move to B2B, or raise money first.

### Phase 3 · Scale and monetise (26–52 weeks)
**Deliverables:** mobile apps, team plans, a self-serve employer dashboard, 3–5 StateFlips, AKP-level credit, more voices and languages, paid growth and employer sales.

**Exit:** real readiness at or above 75 (market-ready), with revenue growing and cost per paying member stable.

**Gate 3:**
- **Go:** payback under 12 months.
- **No-go:** narrow to the best StateFlip and channel, or to B2B.

## 3 · Worst-case branches (drawn as forks at each gate)

| Gate | Risk | Trigger metric | Contingency path | Cost |
| --- | --- | --- | --- | --- |
| 0 | Backend delayed | Under 60% of the backend plan built by week 8 | Pilot on a hosted stack, smaller scope | +2–4 weeks |
| 0 | Suppliers unavailable | No voice or music licence signed by week 6, or an outage over 24 h | Generated-audio fallback, one voice | +1–3 weeks |
| 1 | Safety incident | Any crisis signal that did not reach help, or any harmful output | Pause, fix, narrow to scripted sleep chapters only | Pilot paused 1–3 weeks |
| 1 | Pilot retention is poor | Back after a week under 10%, or "very disappointed" under 25% | Extend the pilot with one more cohort; B2B after two | +6–8 weeks |
| 2 | Consumer channels too expensive | No channel pays back within 12 months after two budget rounds | Pivot to B2B (employers) | Sales cycle of 2–6 months |
| 2 | Funding or headcount short | Under 6 months of runway, or a key engineer leaves | Hold at pilot scale, sleep only, raise money on the evidence | Phase 2 slips 3–6 months |
| 3 | People stay but do not pay | Paid share under 8% for two quarters | Free tier plus employer-paid seats | A different revenue model |

## 4 · Marketing strategy per phase

**Personas** are drawn from persona set v5's segments. They describe who we recruit; they are not measured people.

| Persona | Segment | Who | What they want |
| --- | --- | --- | --- |
| The wired-tired professional | Lifestyle | 28–40, wakes at 3 am | To switch off in ten minutes, without streaks |
| The anxious overthinker | Psychographics | 22–35, has dropped meditation apps before | Something that responds to last night |
| The life-change sleeper | Demographics | 30–45, new parent or new job | A plan with an end date |
| The habit builder | Behavior | Wears a tracker | To see the number move |

### Phase 0

| | |
| --- | --- |
| **Positioning** | Sleep built around you: a short nightly audio chapter made for your night. |
| **Ideal customer** | Adults 25–45 who sleep badly because of stress. |
| **Channels** | A waitlist with a screener, 2–3 creators, one community. |
| **Pricing** | Not charged yet. The waitlist asks which price feels fair. |
| **Funnel targets** | 300–800 sign-ups. A screener pass rate of 50% or more. |

### Phase 1

| | |
| --- | --- |
| **Positioning** | A six-week sleep journey, made each night from this morning's check-in, with a person checking every chapter. |
| **Channels** | Waitlist cohorts, invitations from creators with a voice sample, one employer. |
| **Pricing** | Free for six weeks. Then about $70 a year or about $10 a month, half of the pilot shown each, with a refund until week 4. |

**Hypotheses:**
- 70% activation.
- 40% "very disappointed" in at least one segment.
- 30% employer activation. Employee assistance programmes see about 5% a year.
- 15% choose to pay.

**Funnel:** activation, D7 and D30 retention, NPS measured.

### Phase 2

| | |
| --- | --- |
| **Ideal customer** | The pilot's best segment. |
| **Channels** | App stores, creator revenue share, 2–3 paid channels, referral, employer pilots. |
| **Message** | Taken from the "very disappointed" members' own words. |
| **Funnel targets** | CAC under ⅓ of first-year revenue per member, NPS 30 or more, store rating 4.5 or more, referral at 15% or more of new members. |

### Phase 3

| | |
| --- | --- |
| **Channels** | Paid growth on the proven channel, employer sales, partnerships. Clinics only through a regulated route. |
| **Funnel targets** | Payback under 12 months, employer renewal 70% or more. |

## 5 · Risks, assumptions, decisions and the next two weeks

**Risks:**

| Risk | Likelihood | Impact |
| --- | --- | --- |
| The backend overruns the 200-hour estimate | High | High |
| Generated chapters are not good enough | Medium | High |
| A safety incident | Low | High |
| Supplier licence or data terms | Medium | Medium |
| Slow recruitment | Medium | Medium |
| Health-data rules in the chosen market | Medium | High |
| The team drifts back into simulation work | High | Medium |

Mitigations are on the page.

**Assumptions:**
- Work starts on 14 December. Each week of delay moves everything by a week.
- The 200-hour backend estimate holds within ±40%. We have not reviewed the plan line by line.
- Wellness-only claims, so no medical-device approval is needed.
- The headcounts are assumptions, not hires.

**Decisions needed from the business owner:**

| Decision | Our recommendation | Needed |
| --- | --- | --- |
| D1 · Pilot market and language | One language, wherever 50 people can be recruited fastest | Before the waitlist |
| D2 · Start the backend now | Start now | This week |
| D3 · Freeze new simulation versions | Freeze | This week |
| D4 · Budget and headcount for Phases 0–1 | Two engineers from the start; a smaller team adds 4–8 weeks | Within two weeks |
| D5 · One employer cohort in the pilot | Yes | Before Gate 0 |
| D6 · Pilot price shown | Show both prices, half the pilot each | Before cohort A |
| D7 · Contract a part-time clinical safety lead | Yes, with a 24-hour escalation route | Before Gate 0 |

**Next two weeks:**
- **Days 1–2:** the business owner answers D2–D4, and the backend starts.
- **Days 1–5:** the pilot slice on one page.
- **Days 2–5:** the AKP export contract.
- **Days 3–8:** admin sign-in.
- **Days 3–10:** supplier terms.
- **Days 5–10:** the waitlist and screener, and the creator brief.
- **Days 5–10:** the clinical safety lead, legal counsel and the start of the DPIA.
- **Day 10:** the first weekly review.
