# Aurelia roadmap proposal

*Head of product, for the business owner, 9 December 2026. Asked for by the product owner. The same content is on Admin → AI brain → Roadmap (staging), which since v2 has six views: Timeline, Phases, Marketing, Risks and branches, Milestones and Metrics (section 6 below). Data: `src/admin/data/roadmap.ts`. Keep the two in step.*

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
- The 200-hour backend estimate holds within ±40%. **We have not read the Backend API Plan v2 (Pilot) PDF**: only the business owner’s 200-hour figure reached us, so every backend date moves once it is read.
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

## 6 · Roadmap v2: depth added (9 December 2026)

The page now has six views behind a sticky switcher. The address remembers the view (`?view=timeline|phases|marketing|risks|milestones|metrics`). On a phone the timeline reads top to bottom: phases stacked, gates as markers, branches as indented forks. Every table becomes a stack of cards. Nothing is wider than the screen, and no text is under 13px.

**Not yet read:** the business owner's Backend API Plan v2 (Pilot), a 53-page PDF. Only its 200-hour figure reached us. Every backend date is a range around that figure.

### 6.1 Budget and hiring per phase (ranges, US dollars)

These figures assume a blended $5k–9k per full-time equivalent a month. Founders' time is not counted. The low end fits a lower-cost market (decision D1).

| Phase | Budget | Joins (role, when) |
| --- | --- | --- |
| 0 · Foundation | $45k–110k | Backend engineer (wk 0), full-stack and AI engineer (wk 0–2), clinical safety lead and health-data counsel (contract, wk 1–4), wellness reviewer (part-time, wk 2–6) |
| 1 · Closed pilot | $40k–100k | Safety lead on 24-hour call (wk 0), research help (part-time, wk 2–6), growth lead search starts (wk 6) |
| 2 · Soft launch | $150k–400k | Growth lead (wk 0), AI engineer (wk 0–4), content and wellness lead (wk 2–6), support (part-time, wk 4–8) |
| 3 · Scale | $600k–2M | 3–5 engineers (months 0–3), employer sales lead (months 0–2), partnerships manager (months 2–4), 1–2 support and operations staff (months 3–6) |

That comes to about $85k–210k to reach Gate 1, and $835k–2.6M for all four phases.

### 6.2 KPIs per gate, with the line below which we branch

- **Gate 0.** Safety pieces must be 5 of 5; if any is missing, no external invites. We need 20 internal testers for one clean week. 100% of pilot chapters must pass the checks; under 90% means fallback content. Cost per chapter must be within 2× the model; over 3× means swapping the supplier. The waitlist target is 300–800; under 150 means more partners first.
- **Gate 1.** Activation target 70%; under 50% means onboarding rework. D7 target 15%; under 10% takes the retention branch. D30 target 5%; under 3% takes the retention branch. "Very disappointed" target 40%; under 25% takes the retention branch. Paid share target 15%; under 7% means a price test, then B2B. Safety misses must be 0.
- **Gate 2.** D30 with strangers at 5% or more. Paid share at 15% with payments on. On the best channel, cost per paying member must be under ⅓ of first-year revenue. NPS must be 30 or more; under 10 means a product review before any spend. We aim for 2–5 employer pilots.
- **Gate 3.** Real readiness at the market-ready line. Payback under 12 months. Employer renewal at 70% or more. Revenue growing month on month.

### 6.3 What we will not do

- **Phase 0:** no second StateFlip, no store apps, no paid acquisition, no new simulation versions, no medical claims.
- **Phase 1:** no open sign-up. At most one product change a week. No charge before a refund window exists. No stress or energy StateFlips. No second language unless D1 says so.
- **Phase 2:** one market and one language at a time. No paid scale before a channel pays back. No clinical or insurer partners. No feature without a gate metric.
- **Phase 3:** no medical-device route unless the business owner chooses one. No StateFlip without its own evidence. No new market without its own consent and data review.

### 6.4 Owner role per workstream (RACI-lite)

| Workstream | Accountable | Responsible |
| --- | --- | --- |
| Product and backend | Product owner | Backend engineer, full-stack engineer |
| AI brain | Product owner | AI engineer |
| Content and suppliers | Content and wellness lead (the product owner until hired) | Wellness reviewer, AI engineer |
| Marketing and growth | The business owner (the growth lead from Phase 2) | Growth lead, creator partners |

### 6.5 Dependencies and the critical path

Twenty dependencies link the four workstreams. The Milestones view lists what each item waits for. The critical path is: **Backend v2 (wk 0–8) → Pilot app and dashboard (wk 10–20) → Open sign-up, payments, store (wk 20–36) → Mobile apps (wk 36–78).** First chapters feed the pilot app from the content lane: they wait on supplier terms, the AKP review and the export contract.

### 6.6 Worst cases: early warning, owner, cost and the next fork

| Branch | Early warning (watched weekly) | Owner role | Cost impact | If that fails too |
| --- | --- | --- | --- | --- |
| Backend delayed | Burn-down under 15 h a week for two weeks running, or the export contract still open at wk 4 | Backend engineer (R), product owner (A) | +$5k–15k hosted services; 40–80 h of rework | Still under 60% at wk 12 → cut the employer cohort and payments |
| Suppliers unavailable | No term sheet by wk 3; data terms change | Product owner | +10–25% cost per chapter | No voice licence by wk 10 → human-read core chapters |
| Safety incident | Referral flags rise, PHQ-4 above the line, distress in free text | Clinical safety lead (A) | $3k–8k external review | A second incident → stop the pilot |
| Pilot retention poor | Day-3 return under 30%; under half of check-ins answered in wk 1 | Product owner | +$10k–30k team time | Two cohorts below the line → B2B or narrow the segment |
| Consumer channels too expensive | Cost per paying member over ½ of first-year revenue after round 1 | Growth lead (R), the business owner (A) | A sales hire instead of media | No employer signs in 6 months → hold and raise |
| Funding short | Runway under 9 months at Gate 1 | The business owner | Saves $100k–300k | Runway under 3 months → freeze hiring |
| People do not pay | Free-to-paid under 10% in the first two cohorts; refunds over 15% | Growth lead (R), the business owner (A) | Revenue 30–60% under plan | Seats also short → license the engine |

### 6.7 Go-to-market additions

**Positioning.** For adults whose sleep broke under stress or a busy life, Aurelia is a nightly audio coach that makes tonight's chapter from how you slept last night. Unlike a meditation library, it changes as you do, and a real person checks every chapter.

**Marketing spend per phase (inside the phase budget).**

| Phase | Spend | Main channels |
| --- | --- | --- |
| 0 | $2k–5k | Waitlist, 2–3 creators, one community |
| 1 | $5k–14k | Invitations, creators with voice samples, one employer, interviews |
| 2 | $30k–80k | One paid social platform, search, creator revenue share, store, referral, employer pilots |
| 3 | $120k–460k | The proven channel scaled, employer sales, partnerships |

Each phase on the page also lists its pricing experiments, content themes, launch moments, partnerships and brand/PR beats. The pricing experiments are: $70 a year against $10 a month in the pilot; annual against monthly as the default; free week against free first chapter; two employer seat prices.

### 6.8 Metrics per phase

| Metric | Phase 0 | Phase 1 | Phase 2 | Phase 3 |
| --- | --- | --- | --- | --- |
| Activation | Internal only | 70% | 70% | 70% or more |
| D7 | Internal only | 15% | 15% | 15%+, stable |
| D30 | Internal only | 5% | 5% with strangers | 5%+, stable |
| NPS | Not measured | Measured, no target | 30+ | 30+ |
| Paid share | Asked, not charged | 15% choose to pay | 15%, payments on | 15%+, payback < 12 months |
| Real readiness | 20–30 | 40–50 | 55–70 | 75–85 |
