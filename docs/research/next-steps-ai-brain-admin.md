# Next steps for the AI brain and the Admin: from simulation to market-fit validation

*Research for the business owner, 5 December 2026. His ask: "Make a deep research and explain what next step for our AI brain and Admin. That makes sense for MVP market fit validation. Because we have directed it into substantial business AI system for wellness."*

**How to read this.** Every Aurelia figure below is read from the live model and labelled: *modelled* or *simulated* means it comes from our own models or synthetic buyers and personas, never from real people. Outside figures are cited with their source at the end. Maturity scores and effort estimates are our judgement, stated as such. Nothing here is medical advice, and no part of the plan makes a medical claim.

---

## 1 · Executive summary

**Where we are.** Aurelia has built an unusually complete *model* of a wellness business: 4,058 knowledge building blocks (AKPs) in one universal structure, 125 StateFlips, a chapter model with time and cost (sleep: 42 chapters, 65 days, 591 listening minutes), 1,000 personas built from the business owner's 195 audience clusters, buyer agents that simulate who buys and why (about 30% buy, $70 a year is the best price, "not in my language" is the top objection), a Command Center that picks the smallest MVP feature set (7 features), an API Hub with 22 AI suppliers across 7 tasks, and AKP Insights that shows which AKPs drive a sleep result.

**What we do not have is a single real user.** No backend, no accounts that persist, no stored check-in, no generated session reaching a person, 0 of 4,058 AKPs reviewed, and an admin anyone can open by URL. Every number that would prove market fit is still simulated. The model has gone as far as a model can go: the next unit of learning can only come from real people.

**The recommendation in one line: stop adding simulation, build the thinnest real loop, and run a 6-week pilot with 60–100 people on one StateFlip (bad sleep → good sleep), with a clear go / iterate / pivot rule decided in advance.**

### Top 8 recommendations

1. **Freeze the model, ship the loop.** No new simulation versions (buyer agents, personas, proposals) until pilot data exists; approve AKP 2.1 as it stands and apply it once.
2. **Pilot one StateFlip, sleep, in one language.** 60–100 adults with poor sleep, 6 weeks, plus one small employer cohort of 30–50 seats as the B2B2C test.
3. **Build the minimum backend in four weeks:** accounts that persist, explicit consent records, a check-in store, an exposure log (which AKPs each person heard), payments for one offer.
4. **Make session production real but supervised:** Claude writes the script from the production brief, one TTS voice, generated music with a commercial licence, one still image; every session passes an automatic check and a human spot-check before release.
5. **Put safety first, not last:** crisis detection with a "Need help now?" route on every feelings screen, a red-team test set, a clinical safety lead, AI disclosure, and wellness-only language everywhere.
6. **Measure with validated short scales:** ISI for sleep at baseline and weeks 2, 4 and 6; PHQ-4 as a screen; a 20-second morning check-in; the Sean Ellis question after two weeks of use.
7. **Turn the AI Judge from modelled to learned in steps:** human AKP review → exposure logging → check-ins linked to chapters → an evaluation harness (LLM-as-judge calibrated against human ratings) → a cautious tournament between two or three candidates per slot.
8. **Make the Admin an operating console:** sign-in and roles first (the P0), then six operational tools (pilot dashboard, review queue, safety queue, users and consent, cost monitor, supplier settings); the explainer pages stay as reference, and the 2025-style sample-data pages are hidden.

### The 12-week plan, in one picture

| Phase | Weeks | Headline | Exit gate |
| --- | --- | --- | --- |
| 1 · Foundation for a real pilot | 1–4 | Admin sign-in, minimum backend, real session production, safety, measurement, consent | 20 internal and friendly testers complete a week with zero safety misses and every event logged |
| 2 · Pilot with real users | 5–10 | 60–100 people on sleep, one employer cohort, one change a week | 40+ Sean Ellis answers, week-4 retention and ISI change measured |
| 3 · Learn and scale | 11–12 | Read the results against the rules set now; first learned AI Judge; decide | Go / iterate / pivot decision, with the next cohort designed |

---

## 2 · Where we are: an honest maturity assessment

Scale (our judgement): **0** nothing exists · **1** concept · **2** modelled or simulated · **3** working with real inputs, internally · **4** ready for a pilot · **5** measured with real users.

| Area | Today | Score | What is real | What is modelled or missing | Target at week 12 |
| --- | --- | --- | --- | --- | --- |
| **AI brain** (five functions, metrics, feature ranking, Command Center) | Five functions with 12 MVP targets; the Command Center chooses 7 features in a budget of 10 | 2 | The structure, the targets, the selection logic | Every "current" value is simulated or assumed; 6 of 12 targets reached only in simulation; no prediction model for Product and Business | 4 |
| **AKPs** (catalogue, universal naming, 2.1 structure) | 4,058 AKPs in one tree; 2.1 adds a sub-branch level and 18 Business dimensions | 2 | The catalogue, its structure and names | 0 reviewed; 339 AKPs stand behind the MVP set (104 of them in the Foundation 1,000), none checked by a human expert | 3 |
| **Chapters and the Coach Planner** | 42 sleep chapters across three Phases; time, cost and re-planning modelled | 2 | The chapter contract and the check-in questions | Uplift per chapter, days to flip and the 49% chance of reaching good sleep are modelled; the repetitions proposal is not applied | 4 |
| **Session production** (script, voice, music, image, assembly) | Media frameworks with 22 steps (17 partly ready, 5 missing); one production brief per chapter | 1 | The brief and the cost per chapter ($0.16–$0.38 at list prices) | No supplier is connected; no session has been generated for a person | 4 |
| **Personas** | 1,000 people from the business owner's 195 clusters (set v5), 1,000 from our 15 life situations (set v4) | 2 | His cluster data | Allocation, placement and states are ours; nobody has been placed by real onboarding answers | 3 |
| **Buyer simulation** | Buyer agent v2 (975 buyers) and v3 (1,000) agree: about 30% buy, $70 a year, B2B2C best | 2 | Competitor anchors, list prices | Stated intent from synthetic buyers; a simulated "very disappointed" of 43% is not evidence of fit | 3 (calibrated against real offers) |
| **Admin** | Around 30 pages: explainers, proposals, reports, plus 19 sample-data operations pages | 2 | Read-only views of the model, version history | No sign-in at all (the P0); no page reads a real person's data | 4 |
| **Backend** | None | 0 | — | Accounts, storage, payments, generation jobs, consent | 4 |
| **Measurement** | Check-in designed (four sleep questions, 20 seconds) | 1 | The questions | Nothing is stored; no validated scale; no analytics; Google Analytics deliberately not added | 4 |
| **Safety and compliance** | "Need help now?" is in the MVP set as the safety floor | 1 | The principle and the PRD's privacy notes | No crisis detection, no escalation route, consent toggles connect nothing, no DPIA | 4 |

**The pattern.** The left side of the system (knowledge, structure, models) is at 2. The right side that touches people (backend, production, measurement, safety) is at 0–1. Market fit is decided entirely on the right side.

**Three numbers that show the gap.** The modelled cost of reaching good sleep is $17.65 per StateFlip reached (the one model's cost per StateFlip at a 10-minute pace is $26.46, against a spec target of $4.98): cost has never met a real supplier invoice. The modelled chance of reaching good sleep is 49%: no one has listened. And 0 AKPs are reviewed: every chapter would ship on drafted content.

---

## 3 · The gap to MVP market-fit validation

Market fit for Aurelia means four things are true for a defined group of people, at the same time:

| Proof | Question | What we need | Today |
| --- | --- | --- | --- |
| **Want** | Do people come back without being pushed? | Activation, week-1 and week-4 retention from real use | Simulated only |
| **Value** | Would they be very disappointed to lose it? | The Sean Ellis question, 40+ answers from people who used it for two weeks | Simulated only (43%) |
| **Outcome** | Does their sleep actually get better? | A validated scale before and after (ISI), plus daily check-ins | Modelled only (25 → 85.7 in 42 chapters) |
| **Economics** | Will they pay, at a cost we can carry? | A real price shown at the end of the free period; measured AI cost per active person | Simulated buyers; list prices |

Everything we need to answer these is missing for the same reason: there is no path for a real person to sign up, hear a generated chapter, check in, and be remembered tomorrow. The plan below builds that path, then uses it.

**What comparable companies teach us about sequencing.**

- **Headspace** began as a London events company in 2010 teaching meditation in person, and only launched the app in 2012, after the content and the voice were proven with people ([Wikipedia](https://en.wikipedia.org/wiki/Headspace_(company))). Content before scale.
- **Calm** won its market with one wedge, sleep: Sleep Stories launched in December 2016, Calm was Apple's App of the Year in 2017 and pulled ahead of Headspace in downloads ([Product Hunt story](https://www.producthunt.com/stories/the-2b-calm-rocketship); [Inc.](https://www.inc.com/jeff-bercovici/calm-billion-mindfulness.html)). One use case, done better than anyone.
- **Woebot** tested its first version in a 70-person randomised trial with students over two weeks, on PHQ-9 and GAD-7, before building out ([Fitzpatrick et al. 2017, JMIR Mental Health](https://mental.jmir.org/2017/2/e19)). In 2025 it closed its consumer app, its founder citing the cost of FDA authorisation, and moved to partners only ([STAT](https://www.statnews.com/2025/07/02/woebot-mental-health-chatbot-shuts-down-founder-says-ai-moving-faster-than-regulators/)). Small rigorous pilots first, and stay out of medical claims unless you are ready to pay for them.
- **Wysa** built its evidence in a specific population (chronic pain with depression and anxiety), which earned an FDA Breakthrough Device designation for that one use, not for the product as a whole ([Wysa](https://blogs.wysa.io/blog/research/wysa-receives-fda-breakthrough-device-designation-for-ai-led-mental-health-conversational-agent)); its NHS route is a hybrid AI-plus-clinician product. Narrow evidence, then a regulated channel.
- **Endel** generates personalised soundscapes from context (time, weather, heart rate) and validated demand through distribution: a Warner Music deal for algorithmic albums in 2019 ([Rolling Stone](https://www.rollingstone.com/pro/news/warner-music-group-endel-algorithm-record-deal-811327/)). Generated audio can be a product, and licensing is part of the design from day one.

The lesson for Aurelia: **one StateFlip, one language, a small rigorous pilot, wellness-only claims, generated audio with clean licences.**

---

## 4 · The recommended sequence: three phases over about 12 weeks

Owner types: **BO** business owner · **PO** product owner (product and wellness logic) · **BE** backend engineer · **FS** full-stack engineer · **AI** AI engineer (can be the same person as FS in a small team) · **WR** wellness reviewer · **CS** clinical safety lead (part-time, qualified) · **LC** legal counsel (external). Effort is in person-weeks (pw), our estimate for a small team.

### Phase 1 · Foundation for a real pilot (weeks 1–4)

| # | Step | Purpose | Deliverable | Owner | Effort | Success metric | Depends on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1.1 | **Lock the pilot slice** | Stop scope moving so the backend can be built | One page: sleep only, the 7 MVP features, one offer, the metrics and targets in §7, the decision rules | BO + PO | 0.5 pw | Signed off in week 1 | — |
| 1.2 | **Admin sign-in and roles (P0)** | Nobody outside the team can open the admin once real data exists | Sign-in with two-factor, roles (owner, reviewer, clinical, operations), an audit log of who changed what | FS | 1 pw | Every admin route refuses an anonymous visitor | — |
| 1.3 | **Minimum backend** | The one path a real person needs | Accounts that persist; consent records (versioned text, explicit, per purpose); check-in store; event log; an exposure log of which chapter and AKPs each person heard; payments for one offer | BE | 4 pw | A tester signs up, listens, checks in, and is remembered tomorrow; every event lands | 1.1 |
| 1.4 | **Session production v1** | Real chapters, safely | Script from the production brief by Claude; one TTS voice; generated music bed with a commercial licence; one still image; assembly; sessions pre-generated a day ahead and cached; cost logged per call | AI + FS | 3 pw | 42 sleep chapters generated for one profile; p95 ready before the person opens the app; measured cost per chapter within 25% of the model's $0.16–$0.38 | 1.3, supplier accounts |
| 1.5 | **Review the AKPs the pilot uses** | No chapter ships on unchecked content | The 20 AKPs the sleep plan uses first, then the 104 Foundation AKPs behind the MVP set, reviewed and approved in the admin | WR (+ PO) | 2 pw | 100% of AKPs used in pilot chapters reviewed | 1.2 |
| 1.6 | **Safety layer** | A mental-wellness product must handle a crisis well | Risk detection on every free-text input and check-in; "Need help now?" with local crisis lines; human escalation within 24 hours; a red-team set of 200+ crisis and edge-case prompts; AI disclosure on screen | AI + CS | 2 pw | 100% of red-team crisis items routed to help; 0 harmful replies in review | 1.3 |
| 1.7 | **Measurement instruments** | Outcomes the market and clinicians recognise | ISI at baseline, weeks 2, 4, 6; PHQ-4 at baseline as a screen (refer out above threshold); the four-question morning check-in; Sean Ellis question at day 14+; retention events | PO + FS | 1 pw | Every pilot person has a baseline; completion of the week-2 ISI ≥ 70% | 1.3 |
| 1.8 | **Privacy and claims** | Lawful processing of health data; no medical claims | DPIA; explicit consent flows; processor agreements with every AI supplier (no training on our data); an approved-claims list ("helps you wind down", never "treats insomnia") | LC + PO | 1 pw (+ counsel) | Counsel signs off before the first external user | 1.1 |
| 1.9 | **Evaluation harness** | Quality is measured, not hoped for | A script rubric (safety, fit to phase, warmth, pacing, accuracy to AKPs); 150 scripts rated by the wellness reviewer; an LLM judge calibrated on them | AI + WR | 1.5 pw | Judge agrees with the reviewer on ≥ 80% of pass/fail calls; every released script scored | 1.4, 1.5 |
| 1.10 | **Internal and friendly test** | Find breakage before strangers do | 20 testers for one week, all on the real loop | PO | 0.5 pw | Zero safety misses; zero lost events; no session late | 1.3–1.9 |

### Phase 2 · Pilot with real users (weeks 5–10)

| # | Step | Purpose | Deliverable | Owner | Effort | Success metric | Depends on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2.1 | **Recruit the B2C cohort** | Enough people for a readable result | 60–100 adults with poor sleep (ISI 8–21, PHQ-4 below the referral threshold), one market and one language | BO + PO | 1 pw | ≥ 60 enrolled with a baseline in two weeks | 1.10 |
| 2.2 | **One employer cohort (B2B2C test)** | Test the channel the research and the buyer agents point to | 30–50 seats at one employer; HR sees counts only, for groups of 10 or more, never scores | BO | 1 pw | ≥ 30% of invited employees activate (EAP use is about 5% a year) | 1.10, a willing employer |
| 2.3 | **Weekly cohort review** | Learn every week, not at the end | A 30-minute review of the pilot dashboard: activation, retention, check-ins, safety queue, cost | PO + BO | 0.2 pw a week | Held every week; one decision recorded each time | 2.1 |
| 2.4 | **One change a week** | Iterate without losing the signal | One change at most per week (a chapter length, an onboarding question, a reminder time), logged with its date | PO + AI | 0.5 pw a week | Every change dated so cohorts can be compared | 2.3 |
| 2.5 | **AI Judge v0: human feedback** | Start the learned judge with the best labels | Reviewer ratings on 10% of sessions plus each person's "what helped?" taps and check-ins, stored per chapter and AKP | WR + AI | 0.5 pw a week | ≥ 300 rated chapter exposures by week 10 | 1.9, 2.1 |
| 2.6 | **Price test** | Real willingness to pay, not stated intent | The $70-a-year offer (or a monthly equivalent) shown at the end of the free period; refund until week 4 | BO + FS | 0.5 pw | Share who pay, measured against the 15% target | 1.3 |
| 2.7 | **Interviews** | The why behind the numbers | 10–15 interviews: the most and the least engaged, and those who left | PO | 1 pw | Each finding tied to a metric | 2.1 |

### Phase 3 · Learn and scale (weeks 11–12)

| # | Step | Purpose | Deliverable | Owner | Effort | Success metric | Depends on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3.1 | **Read the result against the rules** | Decide on evidence set in advance | The pilot report: Sean Ellis by segment, retention curve, ISI change, paid share, measured cost per person, safety log | PO + AI | 1 pw | Every target in §7 answered with a measured number | Phase 2 |
| 3.2 | **Calibrate the models** | Turn simulation into a tool | Buyer agent, chapter uplift and cost model re-fitted to pilot data; the gap between modelled and measured shown on every page | AI | 1 pw | Each model's error against the pilot reported | 3.1 |
| 3.3 | **First learned AI Judge** | Replace the modelled attribution where the data allows | Chapter-level outcome estimates (by Phase and lead technique), clearly marked where the data is too thin for AKP-level credit | AI | 1 pw | Estimates with confidence intervals; modelled shares kept where data is thin | 2.5 |
| 3.4 | **Decide: go, iterate or pivot** | Commit the next 12 weeks | A one-page decision with the next cohort designed | BO | 0.2 pw | Decision made within a week of the report | 3.1 |
| 3.5 | **If go: design the tournament and the second StateFlip** | Scale what worked | A tournament between 2–3 candidate AKPs per slot with safety limits; stress as the second StateFlip | AI + PO | 1 pw | Ready for cohort 2 | 3.4 |

**Total effort, roughly:** 20–24 person-weeks in Phase 1 (four to five people for four weeks), about 2 people full-time during the pilot, and 4–5 person-weeks in Phase 3. Plus AI supplier spend: at the model's $0.16–$0.38 per chapter, 100 people × 42 chapters is under $1,600 in generation at list prices if every chapter is made per person; far less with caching.

---

## 5 · What to stop or defer

We built a lot of simulation, and it was the right way to think the system through. It is now the wrong way to learn. Recommended:

| Stop or defer | Why | Until |
| --- | --- | --- |
| New buyer-agent, persona or proposal versions | Each new version refines a model nobody has checked against reality | Pilot data calibrates them |
| More AKP imports, renaming passes and structure versions | 4,058 AKPs with 0 reviewed: quality, not quantity, is the constraint | The pilot's AKPs are reviewed and used |
| The other 124 StateFlips | Each one needs its own chapter plan, AKPs and evidence | Sleep passes the go rule |
| The AI-model tournament simulation and "champions" | A champion needs real outcomes; simulated quality scores cannot pick one | Phase 3 at the earliest |
| Video in wellness chapters | No slot in sleep chapters; cost and licensing risk | After market fit |
| Mobile design versions beyond the frozen production app; the Flutter app's catch-up | The pilot can run on the web app | A go decision |
| The 19 sample-data operations pages in the admin | They look real and are not; they confuse | Rebuilt on real data when needed |
| Scale claims (10,087 or 120,000 AKPs, "127 champions") in anything external | Unmeasured; investors and clinicians discount them | Measured |
| The "per 1,000" lens, the retreat as an event, Aurelia Pro | Good ideas that need real unit numbers first | After the pilot |

---

## 6 · The AI-brain roadmap: from modelled attribution to a learned AI Judge

Today the AI Judge in AKP Insights credits each chapter's modelled uplift to its five AKPs by a fixed rule (the lead script AKP takes 36–46%, the supporting one 22–24%, voice, music and image 8–16% each). That rule is an assumption. The roadmap replaces it step by step, and each step is useful on its own:

| Stage | What it adds | Data needed | When |
| --- | --- | --- | --- |
| **0 · Modelled** (today) | The structure: which AKPs sit in which chapter, a credit rule | None | Done |
| **1 · AKP review** | Human gold labels: approved, edited, rejected, with reasons | The wellness reviewer's decisions | Weeks 2–4 |
| **2 · Exposure logging** | For every chapter heard: the person, the chapter, its AKPs, the supplier and settings, the cost | The backend's exposure log | Week 4 |
| **3 · Outcomes linked** | Morning check-ins and ISI changes attached to the chapters heard before them | Check-ins, ISI | Weeks 5–10 |
| **4 · Evaluation** | (a) Before release: an LLM judge scores each script on the rubric, calibrated against human ratings; LLM judges reach about 80% agreement with people, the same as people with each other, but show position and verbosity biases that must be controlled ([Zheng et al. 2023](https://arxiv.org/abs/2306.05685)). (b) After release: an outcome model of score change per chapter, by Phase and lead technique, with uncertainty | Rated scripts; outcomes | Weeks 4–12 |
| **5 · Tournament** | For one slot at a time, 2–3 reviewed candidates compete; a contextual bandit with Thompson sampling sends more people to what works while still exploring, with safety rules on top. This is how HeartSteps adapted activity prompts in micro-randomised trials ([NCT03225521](https://clinicaltrials.gov/study/NCT03225521); [Liao et al.](https://arxiv.org/pdf/1909.03539)) | Hundreds of exposures per candidate | Cohort 2 onward |

**What "RLHF-style" means here.** In the MVP the language model is not retrained. What learns is the *selection policy*: which reviewed AKPs fill which slot for which person. Its reward comes from three signals: the person's check-ins and taps ("what helped?"), the reviewer's ratings, and the evaluation judge's safety and quality scores. New AKP combinations ("causal synergies") are proposed by the system and approved by a human before anyone hears them.

**Honest limits.** With 60–100 people and 42 chapters each, the pilot can compare chapter types and a few variants; it cannot credit 20 individual AKPs with confidence. AKP-level credit needs several cohorts and the tournament. Until then the modelled shares stay on the page, labelled as such, beside whatever the data can say.

**Minimum architecture for the pilot.**

```
Person ─▶ App (web) ─▶ API ─▶ Planner (chapter plan, Coach Planner)
                         │            │
                         │            ▼
                         │      Production brief ─▶ Script (Claude) ─▶ Safety check ─▶ Eval judge
                         │                                   │
                         │                     TTS · music · image suppliers ─▶ Assembly ─▶ Cache
                         ▼
         Accounts · consent · check-ins · events · exposure log · payments
                         ▼
             Admin: pilot dashboard · review queue · safety queue · cost monitor
```

One orchestrator per chapter job (a queue with retries and a cost cap), one supplier per task chosen from the API Hub (the current defaults: Claude Sonnet for script, ElevenLabs for voice, Stable Audio for music, Google's image model for the still; no video), and every call logged with its cost. No real-time generation while a person waits: chapters are made the day before.

---

## 7 · The admin roadmap

**First, sign-in (the P0).** Before any real person's data exists, every admin route requires sign-in with two-factor and a role. An audit log records every change to an AKP, a chapter or a setting.

**Then the admin splits into tools and explainers.**

| Becomes an operational tool (reads real data) | Stays an explainer (reference, frozen) | Hidden until rebuilt |
| --- | --- | --- |
| **Pilot dashboard** (from the AI brain and Command Center): activation, retention by week, Sean Ellis, ISI change, paid share, each with its target | Big picture, Dictionary | The 19 sample-data operations pages (coins, challenges, revenue, moderation mock, …) |
| **Review queue** (from AKPs): AKPs and generated scripts waiting for approval, with the judge's score | AKP proposals 1.0, 2.0, 2.1 | |
| **Safety queue**: flagged inputs and check-ins, time to human review | Simulator, Personas, Audience CNN | |
| **Users and consent**: who consented to what, deletion requests | Buyer agent, Combination, Competitors reports | |
| **Cost monitor** (from the Cost report): measured supplier spend per chapter and per active person beside the model | Therapeutic and Wellness maps, How a session is built | |
| **Supplier settings** (from the API Hub): which supplier and settings each task uses, keys held server-side | AKP Insights (until stage 4 of the AI-brain roadmap makes it measured) | |

**Real metrics replace mock data.** Every number on every page carries one of three labels: *Measured* (from pilot data), *Modelled* (from our models), *Sample* (illustration). As pilot data arrives, the Command Center's twelve targets switch from simulated to measured one by one, and the modelled value stays beside each for comparison.

---

## 8 · The PMF validation plan

### Metrics and targets

Set now, so the result cannot be argued afterwards. Targets are our judgement, informed by the benchmarks cited.

| Metric | Definition | Go | Iterate | Pivot signal | Benchmark |
| --- | --- | --- | --- | --- | --- |
| **Sean Ellis "very disappointed"** | Share answering "very disappointed" to "How would you feel if you could no longer use Aurelia?", among people active for 14+ days | ≥ 40% | 25–39% | < 25% | 40% is Ellis's benchmark; Superhuman started at 22% and climbed by focusing on the segment that loved it ([First Round](https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit)) |
| **Activation** | Completes chapter 1 and the next morning's check-in within 48 hours of sign-up | ≥ 60% | 40–59% | < 40% | Our judgement |
| **Week-4 retention** | Listened in days 22–28 | ≥ 25% | 10–24% | < 10% | Median day-30 retention for mental-health apps is 3.3% ([Baumel et al. 2019](https://www.jmir.org/2019/9/e14567)) |
| **Sleep outcome** | Share of completers whose ISI falls by 6+ points by week 6 | ≥ 50% | 30–49% | < 30% | A 6-point ISI change is a published minimally important difference (Yang et al. 2009, as cited in a [2024 reanalysis](https://jpro.springeropen.com/counter/pdf/10.1186/s41687-024-00744-6.pdf)); see also [Morin et al. 2011](https://academic.oup.com/sleep/article/34/5/601/2454963) |
| **Pays** | Share who pay at the end of the free period | ≥ 15% | 8–14% | < 8% | The funnel's own 15% "chooses Plus" target |
| **Safety** | Crisis signals that did not reach help; harmful outputs found in review | 0 | — | Any miss stops the pilot until fixed | Non-negotiable |
| **Unit cost** | Measured AI cost per active person per month | within the model's range | up to 2× | > 2× with no path down | The cost model |
| **Employer activation** | Invited employees who complete chapter 1 | ≥ 30% | 15–29% | < 15% | EAP use is about 5% a year ([Frontiers in Psychiatry 2023](https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2023.1219229/full)) |

### Sample size

- **Enrol 80–100** to have **40+ Sean Ellis answers** at day 14 (expect 40–60% still active). With 40 answers, a measured 40% has a 95% margin of about ±15 points, so the rule reads "clearly above", "clearly below" or "unclear: run cohort 2". Ellis's own minimum is about 40 answers; more is better.
- **For sleep outcome**, a before-and-after change of 3 ISI points (standard deviation of change about 5.5) is detectable with about 30 completers at 80% power; we expect 40+.
- **Segment from day one** (cluster type, B2C vs employer, age band), because, as Superhuman showed, the useful result is often "40% in one segment".

### Decision rules

- **Go** if Sean Ellis ≥ 40% (or ≥ 40% in a segment of 20+ people), week-4 retention ≥ 25%, and at least one of sleep outcome or paid share at its target, with no safety failure. Next: cohort 2 of 300+, the tournament, stress as the second StateFlip.
- **Iterate** if the core metrics land in the middle band: run the Superhuman loop for one more 6-week cohort: keep what the "very disappointed" group loves, fix what holds back the "somewhat disappointed" group, ignore the rest.
- **Pivot** if after two cohorts Sean Ellis stays below 25% and week-4 retention below 10%. The candidate pivots the research already points to: employer-first (B2B2C) instead of consumer-first; a guided programme with a human guide (the retreat format); or a narrower audience segment.

### Outcome measurement: scales and check-ins

| Instrument | What it measures | When | Why it fits |
| --- | --- | --- | --- |
| **ISI** (7 items) | Insomnia severity, 0–28 | Baseline, weeks 2, 4, 6 | The standard sleep outcome; cut-off 10 for clinical insomnia in community samples ([Morin et al. 2011](https://academic.oup.com/sleep/article/34/5/601/2454963)) |
| **PHQ-4** (4 items: PHQ-2 + GAD-2) | Anxiety and depression screen | Baseline, week 6 | Ultra-brief and validated ([Kroenke et al. 2009](https://pubmed.ncbi.nlm.nih.gov/19616305/)); a positive screen means "refer to care", not "include" |
| **PSS-4** | Perceived stress | Baseline, week 6 (and the stress pilot later) | Short and validated in several languages ([Schmalbach et al. 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11742941/)) |
| **Morning check-in** (the four sleep questions) | Daily sleep score that drives the Coach Planner | Every morning, 20 seconds | Already designed; keeps the burden low |
| **Sean Ellis question** | Perceived value | Day 14+, once | The PMF signal |

PSQI is longer (19 items) and covers a month; we recommend ISI instead for a 6-week pilot.

**No medical claims.** Aurelia stays a general-wellness product: it helps people wind down and build sleep habits; it does not diagnose or treat insomnia, depression or anxiety. That keeps it within the US FDA's general-wellness policy (low risk, wellness intended use; reissued January 2026, [FDA](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices)) and outside medical-device rules in the EU and UK. Validated scales are used to *measure*, and results are reported as "people reported sleeping better", never as treatment effects. If clinics later want a clinical claim, that is a separate, regulated programme (the NICE evidence standards describe what each tier needs: [NICE](https://www.nice.org.uk/corporate/ecd7)).

### B2B2C pilot design (employers and clinics)

- **Employer:** one organisation, 30–50 seats, a named HR sponsor, a 6-week window. HR receives counts only, for groups of 10 or more: invited, activated, active in week 4, and the share reporting better sleep. Never an individual's scores. Success: ≥ 30% activation and a renewal conversation.
- **Clinics:** not in this pilot. A clinic partner turns the product into a clinical pathway and invites the regulatory questions above. Prepare the evidence instead: the pilot's ISI results become the basis for a later, properly designed clinic study.
- The B2B2C research already recommends a creator-led pilot as the main bet; the employer cohort here is the cheap side test it proposes, run on the same backend.

---

## 9 · Data, privacy and safety requirements

- **Health data is special-category data under GDPR (Article 9).** Sleep scores, mood check-ins and wellness answers count. The practical lawful basis for a consumer app is **explicit consent**, separate from marketing consent, specific per purpose, as easy to withdraw as to give ([EDPB consent guidelines](https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en)). A DPIA is expected for this processing.
- **Processors.** Every AI supplier receives only what a chapter needs (no names, no free text unless required), under a data processing agreement, with no training on our data. The API Hub's checklists already list each supplier's licence terms; confirm them before signing up.
- **Retention and deletion.** Design both before the first row: check-ins kept for the pilot plus a stated period; deletion that actually deletes, including generated audio.
- **AI disclosure.** Since 2 August 2026 the EU AI Act requires people to be told when they interact with an AI system ([European Commission](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act)). Say it on onboarding and in the player.
- **Crisis handling.** Studies of chatbot crisis responses show quality varies widely between models and depends on safety engineering more than model size ([Arnaiz-Rodriguez et al. 2025](https://arxiv.org/abs/2509.24857)). Aurelia does not run open conversation in the MVP, which lowers the risk, but free-text inputs and low check-ins still need: detection, an immediate "Need help now?" with local crisis lines, a human review within 24 hours, and a standing red-team test run before every release.
- **Google Analytics** stays off the app; any acquisition analytics only on landing pages, behind consent. Therapeutic data never goes to an advertising platform.

---

## 10 · Key risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| **Retention is low, as it is for the whole category** | Median day-30 retention for mental-health apps is 3.3% | A named StateFlip with a visible path, morning check-ins, calendar reminders; judge the pilot against its own targets |
| **Generated sessions are not good enough** | One flat or odd session can lose a person | The evaluation judge plus human spot-checks; pre-generation; a fallback to a reviewed library chapter |
| **A safety incident** | Harm to a person; the end of trust | Safety layer before launch; a clinical safety lead; stop rule |
| **Real cost far above the model** | The model's $17.65 per StateFlip reached already sits above the spec's $4.98 | Measure from week 4; cache and reuse audio; choose suppliers per task in the API Hub |
| **Over-reading a small sample** | 60–100 people cannot credit 20 AKPs | Decision rules set now; confidence intervals; a second cohort when unclear |
| **Recruitment is slow** | No cohort, no learning | Start recruiting in week 3; the employer cohort as a second source |
| **Medical-claim drift** | Turns a wellness app into a medical device | An approved-claims list; counsel review of every external text |
| **Scope creep from the knowledge system** | The AKP universe can absorb every week | The freeze in §5; one change a week |
| **Language** | "Not in my language" is the top simulated objection | Choose the pilot market and language deliberately (decision 2) |
| **Team capacity** | Phase 1 needs four to five people | Decide the team and budget before week 1 (decision 4) |

---

## 11 · Decisions needed from the business owner

| # | Decision | Our recommendation |
| --- | --- | --- |
| 1 | Pilot StateFlip | Sleep only (bad sleep → good sleep) |
| 2 | Pilot market and language | One market, one language; English first unless the Indonesian market is where recruitment is easiest, in which case Bahasa first |
| 3 | Channel mix | 60–100 consumers plus one employer cohort of 30–50 seats |
| 4 | Team and budget for 12 weeks | One backend engineer, one full-stack/AI engineer, the product owner, a part-time wellness reviewer and clinical safety lead, external counsel; AI supplier spend for about 100 people |
| 5 | Feature lock | The pilot slice in step 1.1, signed in week 1; everything else to a backlog |
| 6 | Who reviews AKPs and who is the clinical safety lead | Named people, before week 2 |
| 7 | Claims policy | Wellness-only language, an approved-claims list |
| 8 | Offer and price to test | $70 a year (or monthly equivalent) after a free first week, refund until week 4 |
| 9 | Freeze simulation work | Yes, until the pilot report |
| 10 | Hosting and data location | EU hosting and EU-based processing where possible |

---

## 12 · Sources

**Product-market fit and retention**
- Superhuman / First Round Review, "How Superhuman built an engine to find product/market fit": https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit
- Superhuman blog, the same method: https://blog.superhuman.com/how-superhuman-built-an-engine-to-find-product-market-fit/
- Sean Ellis test, practitioner summaries (benchmark origin and minimum responses): https://www.crv.com/content/product-market-fit-survey · https://learningloop.io/plays/product-market-fit-survey
- Baumel A. et al. (2019), "Objective user engagement with mental health apps", J Med Internet Res 21(9): e14567: https://www.jmir.org/2019/9/e14567

**Outcome measurement**
- Kroenke K. et al. (2009), PHQ-4, Psychosomatics: https://pubmed.ncbi.nlm.nih.gov/19616305/
- Morin C. et al. (2011), the Insomnia Severity Index, Sleep 34(5): https://academic.oup.com/sleep/article/34/5/601/2454963
- Yang M., Morin C.M., Schaefer K., Wallenstein G.V. (2009), "Interpreting score differences in the Insomnia Severity Index", Curr Med Res Opin 25(10): 2487–94: https://analysisgroup.com/Insights/publishing/interpreting-score-differences-in-the-insomnia-severity-index--using-health-related-outcomes-to-define-the-minimally-important-difference
- Reanalysis of ISI change thresholds (2024), J Patient-Reported Outcomes: https://jpro.springeropen.com/counter/pdf/10.1186/s41687-024-00744-6.pdf
- Schmalbach B. et al. (2025), PSS-4 in the German population: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11742941/

**AI evaluation, learning loops and safety**
- Zheng L. et al. (2023), "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena": https://arxiv.org/abs/2306.05685
- HeartSteps micro-randomised trial: https://clinicaltrials.gov/study/NCT03225521 · Thompson sampling in mHealth (IntelligentPooling): https://arxiv.org/pdf/2008.01571 · Personalised HeartSteps (Liao et al.): https://arxiv.org/pdf/1909.03539
- Arnaiz-Rodriguez et al. (2025), "Between Help and Harm: an evaluation of mental health crisis handling by LLMs": https://arxiv.org/abs/2509.24857
- VERA-MH, judge-based suicide-risk evaluation (2026): https://arxiv.org/pdf/2605.13318

**Regulation and privacy**
- US FDA, General Wellness: Policy for Low Risk Devices (January 2026): https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices
- NICE evidence standards framework for digital health technologies: https://www.nice.org.uk/corporate/ecd7
- EDPB, Guidelines 05/2020 on consent: https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en
- European Commission, transparency obligations under Article 50 of the AI Act: https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act

**Comparable companies**
- Headspace history: https://en.wikipedia.org/wiki/Headspace_(company)
- Calm and Sleep Stories: https://www.producthunt.com/stories/the-2b-calm-rocketship · https://www.inc.com/jeff-bercovici/calm-billion-mindfulness.html
- Fitzpatrick K., Darcy A., Vierhile M. (2017), Woebot RCT, JMIR Mental Health 4(2): e19: https://mental.jmir.org/2017/2/e19
- STAT (2025), Woebot shuts down its app: https://www.statnews.com/2025/07/02/woebot-mental-health-chatbot-shuts-down-founder-says-ai-moving-faster-than-regulators/
- Wysa, FDA Breakthrough Device designation (2022): https://blogs.wysa.io/blog/research/wysa-receives-fda-breakthrough-device-designation-for-ai-led-mental-health-conversational-agent
- Rolling Stone (2019), Endel and Warner Music: https://www.rollingstone.com/pro/news/warner-music-group-endel-algorithm-record-deal-811327/

**Employers**
- Employer EAP engagement pilot, Frontiers in Psychiatry (2023): https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2023.1219229/full

**Aurelia's own material this builds on:** the AKP 2.1 report, AKP Insights, the Command Center, the API Hub, the buyer agent and persona reports, the competitor research (Calm, Headspace, Waking Up), the B2B2C research and plan, the Google Analytics review, the chapter repetitions research, the admin audit of 4 December, the frontend-readiness and backend notes, and the open questions list.

**What we could not verify.** The ISI 6-point threshold comes from Yang et al. (2009) as cited in later work; the full text was not read. The Sean Ellis minimum of about 40 answers is a practitioner rule, not a statistical standard. Employer engagement benchmarks are thin and partly vendor-reported. Competitor figures are their own claims. Effort estimates and maturity scores are our judgement.
