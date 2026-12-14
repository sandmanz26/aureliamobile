# What's next: internal research, competitors and the next features (December 2026)

Written by: head of product and research. Asked by: the product owner,
9 December 2026. Admin → Overview → What's next (staging only,
`RELEASES.whatsNext`) shows the same content; the data is
`src/admin/data/whatsNext.ts` and its test.

Every internal figure is simulated and is read from its own model (brain
readiness, simulation quality, the feature review, StateFlips, the sleep
chapter plan). Competitor facts are from public listings, help pages and press
as of December 2026; prices vary by region and offer. User themes come mainly
from Trustpilot pages and store listings, not Reddit, and are anecdotal.

## 1 · Internal analysis

| Finding | Value | What it means |
| --- | --- | --- |
| Thinking vs production readiness | 67 / 2 | The models are far ahead of anything live. Every point of the real score needs a backend, a generated session or a real person. |
| Simulation quality | 66 | 41% of 1,000 agents satisfied, 4% not. Progress (54) and wanting to continue (51) are the weakest criteria for almost every persona type. |
| Weakest persona types | Platform Usage Time 55, Device Usage 57, Decision-Making Style 58 | All three fail on fit: 307 of 1,000 agents still fall back to their area's most common StateFlip. The biggest single lever is matching the remaining clusters (+4, to 70). Others: contraindication list +2, flexible pacing +1, short-sitting track +1. |
| Feature review | 4 musts | Safety screen and crisis route; accounts that keep history; a real first chapter with an honest wait; onboarding in three questions. |
| AKP coverage | 1 / 125 | Only sleep has a reviewed chapter plan (42 chapters with named AKPs). The other 124 StateFlips are built by the simulator from rules. |
| Design v9 | 678 → 433 words | The simple version (three onboarding questions, no coins, one Progress view) is built and waits for sign-off. |
| Business owner asks still open | A93–A96 | Simplicity (v9, waiting), proactive chat (mock), Wrapped story (draft), every version tied to its metric targets (agreed, not started). |

Reading: the product is not short of ideas; it is short of a first real
session, a safety route, and StateFlip coverage outside sleep. The persona
data says people are not unhappy with what they get; they do not see progress
and do not see a reason to come back.

## 2 · Competitors

| Product | Key features | Personalisation | Pricing | Praise | Complaints | Borrow | Where Aurelia wins |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Calm | Sleep Stories, Daily Calm, music, courses | Recommendations from usage and a goal | ~$69.99/yr (to $79.99 by region), 7-day trial | Production quality, voices | Repetitive after a while, "not as personalised as the ads"; renewals without warning | A sleep ritual and a renewal reminder | A session made for tonight's state |
| Headspace | Courses, Ebb AI companion, Sleepcasts | Ebb suggests from mood and time; content pre-recorded | ~$69.99/yr, $12.99/mo | Teaches basics; Ebb supportive | "Very repetitive"; renewal and refund complaints; glitches | A companion that routes to content | The companion makes the content |
| Insight Timer | Huge free library, teachers, timer | Community discovery; little AI | Free; MemberPlus ~$59.99/yr | Generous free tier | Uneven quality; hard to start | Useful free tier; quiet UI | One right next step |
| Endel | Generative soundscapes, background mode | Adapts to time, weather, heart rate | ~$99.99–$119.99/yr US, $19.99/mo; limited free edition | Works as background sound | Expensive; unclear what adapts | Signal-driven music beds | Sound plus guidance plus measured change |
| Balance | Daily adaptive plan, singles | A daily question reshapes the next session | First year free (offer); then ~$69.99/yr | Feels personal | Recordings run out | One question that visibly changes the next session | Every chapter is new |
| Rise Science | Sleep debt, energy schedule, reminders, AI coaching add-on | Circadian model from phone/wearable | Membership; periodic lifetime offers; AI add-on | One clear number; timed reminders | Data, little to do in the moment | Timed reminders | What to play tonight |
| Oura | Ring, readiness, Oura Advisor | Scores from the ring; Advisor Q&A | Ring + ~$5.99/mo or $69.99/yr | Accurate sleep data | Score without a next step | Morning one-line summary | Reading → session → did it help |
| Whoop | Strap, recovery, Coach, journal | HRV recovery; journal correlations | ~$199–$359/yr by tier | Recovery and "what helped" | Price; score anxiety | Plain "what helped" | A gentle state change, not performance |
| Bearable | Mood/symptom tracking, correlations | From what is logged | Mostly free; ~$34.99/yr | Fair price, privacy | Logging is work | "This seems to help you" | Insight with an action |
| How We Feel | Emotion grid check-in, 1-min strategies, AI weekly review | Patterns from check-ins | Free (non-profit) | Easy to name feelings | Generic strategies | A quick check-in | The check-in changes the next chapter |
| ChatGPT Health | Health space; Apple Health and some US records | Grounded in connected data, consent per source | In ChatGPT, incl. free tier (US) | Simple, data in one place | Not care; privacy worries; not everywhere | Consent per source in one line | It explains; Aurelia makes and follows up |
| AI-made meditation apps (Waves, Kalma, MySerenify) | A script and voice from a typed mood | New script per request | Low-priced or free betas | Feels made for me | No plan, no progress, no safety screen | Speed from sentence to audio | Reviewed knowledge, a plan, a measured StateFlip |

### Feature-parity matrix (0 none, 1 partial, 2 strong; Aurelia as designed, not as live)

| | Made for the person | Multi-step plan | Adapts after check-in | Wearable data | Speaks first | Shows change | Safety route | Simple first minute |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Aurelia | 2 | 2 | 1 | 1 | 1 | 1 | 0 | 1 |
| Calm | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 2 |
| Headspace | 0 | 1 | 1 | 0 | 1 | 0 | 2 | 2 |
| Insight Timer | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Endel | 1 | 0 | 1 | 2 | 0 | 0 | 0 | 2 |
| Balance | 0 | 2 | 2 | 0 | 0 | 0 | 0 | 2 |
| Rise Science | 0 | 1 | 1 | 2 | 2 | 2 | 0 | 1 |
| Oura | 0 | 0 | 1 | 2 | 1 | 2 | 0 | 1 |
| Whoop | 0 | 1 | 1 | 2 | 1 | 2 | 1 | 0 |
| Bearable | 0 | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| How We Feel | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 2 |
| ChatGPT Health | 1 | 0 | 1 | 2 | 0 | 0 | 1 | 2 |
| AI-made apps | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |

### Whitespace

1. **Made for you, and a plan.** Libraries plan but do not make; AI apps make but do not plan.
2. **From a reading to a session.** Wearables stop at a score; none offers something to play and checks whether it helped.
3. **A check-in that steers.** Trackers keep the answer; only Balance acts on it, from recordings that run out.
4. **Safe AI-made content.** No AI-made session app screens the input. Aurelia's weakest cell (safety 0) is also the cheapest trust win.

## 3 · What's next: seven features

Metric targets are the Business funnel's own: activation 70%, feels better 60%,
back after a week 15%, still using after a month 5%. Uplifts are assumptions.

### Now

**1. A real first chapter in three minutes.** Problem: the first session is a
sample and the questions come first. Evidence: feature review (two musts),
chapter model (chapter 1 is 3 min), no session generated; AI newcomers win on
speed, Insight Timer and ChatGPT Health on a simple first minute. For: the
stretched professional, the app switcher, the new parent. Flow: one sentence →
two taps (strength, minutes) → a wait screen naming practice, voice and music
(10–40 s) → 3-min chapter → one-tap check-in → tomorrow and a reminder time.
Done when: open to audio under 90 s at the median; at most three questions; a
ready-made chapter plays (and says so) past 40 s; the check-in changes chapter
2. Metric: activation +3 to 6 pts. Backend: generation pipeline and suppliers.
Effort 4–8 weeks. Risks: latency and cost; a weak first script.

**2. Safety screen and a route to care.** Problem: a crisis brief gets a
relaxation session; no safety piece is live. Flow: screen every brief and
check-in → crisis: no session, local helplines → contraindication: drop
affected practices and say why → log the route without the text. Done when:
every brief is screened before generation; reviewed contraindication list
applied to AKP picks; clinician-reviewed wording; no session for a crisis
brief. Metric: feels better +1 to 3; simulation safety lever +2. Backend.
3–5 weeks. Risks: false positives; country helplines.

**3. A StateFlip for every brief, with plans beyond sleep.** Problem: 307 of
1,000 agents fall back to an area default; only sleep has a plan. Flow: match by
meaning → below threshold ask "which is closer?" with two StateFlips → open the
reviewed plan. Done when: no cluster falls back; reviewed plans for stress,
anxiety and low mood; simulation quality ≥ 70. Metric: feels better +1 to 3.
No backend (a wellness reviewer). 2–4 weeks. Risks: plans outpace review.

### Next

**4. Proactive chat from Data sources (A94).** Opener with one reading, one
meaning, one suggestion, three quick replies, source and consent shown. Done
when: only with a consented source (never example data in production); three
sentences at most; every number links to its source; two dismissals pause it a
week. Metric: back after a week +2 to 4. Backend: wearables, a daily insight
job, consent store. 4–6 weeks.

**5. A check-in that steers the next chapter.** Faces plus one validated item,
then one sentence saying what changes (the replan rules: better → compress,
same → swap, worse → extend). Done when: under ten seconds; every answer shows
its replan; scores stored per chapter; scale licence checked. Metric: feels
better +1 to 3 (progress and continue criteria). Backend. 2–3 weeks.

**6. Flexible pacing and a gentle reminder.** Minutes and a time set once; a
missed day folds forward, never doubles; one reminder a day naming tonight's
chapter. Metric: back after a week +2 to 4. Backend: notifications. 2–3 weeks.

### Later

**7. A monthly recap in the Wrapped style (A95).** Five cards: minutes, the
state shift, what helped, a moment, next month. Only the person's own data, no
ranks, share only the last card with a privacy line. Metric: still using after
a month +1 to 2. Backend: a month of history. 2–3 weeks.

## 4 · Draft scripts from the AI brain

Built deterministically: `simulate()` chooses the StateFlip and AKP 3.0 picks
for a goal (10 minutes a day, moderate, audio), `simulateMedia()` assigns
voice, music, ambience and image, the chapter model sets lengths and the
replan rules; the wording was then edited by hand. The page shows all nine,
each with its AKP ids and a Copy button. All are drafts.

**First chapter, 3 min: persistent stress → tranquility.** AKPs
WL-SKL-SKI-009 (Stress recovery), WL-TEC-PRE-018 (voice), WL-TEC-RIH-004
(music, Resonance 60–70 BPM), WL-MET-VM2-005 (image, Mandala symmetry);
ambience Cetacean song.

> [Resonance, 60–70 BPM, fades in; cetacean song underneath]
> Hi. This is three minutes, just for you, just for now. Let your shoulders
> drop a little. You don't have to do this well. … Today's practice is stress
> recovery. Nothing to learn; just follow the voice. Breathe in through your
> nose for four… and out, slowly, for six. … Notice one small thing that feels
> a little closer to tranquility than three minutes ago. Any change counts.

**Morning opener after a short night (proactive chat).** AKPs WL-MET-CON-126
(Relaxation routines), WL-TEC-PST-004, WL-OUT-MOU-004 (Sleep onset, 50–60 BPM),
WL-TEC-LFT-018; example ring reading.

> Good morning. Your ring says you slept about 5 h 40 min, and woke twice after
> 3 am. That often shows up as a foggy afternoon, not a disaster. Tonight I'd
> suggest a short chapter of relaxation routines, with Sleep onset at 50–60 BPM.
> [Play tonight at 22:30] [Something else] [Not now]

**Check-in follow-up after "about the same".** AKPs WL-SKL-SKI-009 →
WL-MET-FRA-011 (the swap rule).

> Thanks. "About the same" is useful to know. Next time we'll swap stress
> recovery for breathing techniques, and keep the same length.

**Wrapped monthly recap.** AKPs WL-MET-CON-126, WL-MET-CON-109,
WL-TEC-TEC-030, WL-MET-CON-112 (the sleep plan's first 12 chapters).

> 1 · You listened for 119 minutes across 12 chapters. 2 · Sleep moved from 40
> to 62 on your check-ins. 3 · What helped most: relaxation routines, sleep
> hygiene, paradoxical intention for sleep, sleep quality. …

Also on the page: first chapter for sleep, a "which is closer?" choice for
anxiety vs low mood, an afternoon stress opener, an after-"better" follow-up,
and the evening and missed-night reminders.

**Content review finding.** The simulator leads anxiety with "Sensual bliss"
(WL-MET-CON-021), a poor first step for someone on edge. The anxiety picks
should go to the AKP review before that plan is written (feature 3).

## 5 · Next wave · five strategic candidates (December 2026, proposed)

Added alongside the seven already-approved features (`NEXT_WAVE_FEATURES` in
`src/admin/data/whatsNext.ts`, all `proposed` so none overwrites the approved
baseline). Every target is read from `src/admin/data/productGoals.ts`.

1. **3-layer progress triangulation & 14-day validated anchors (`Now`).** Pairs
   daily low-friction Pre→Post micro-signals with 14-day clinical-grade light
   checks (ISI-2 for sleep, PHQ-4/GAD-2 for stress & anxiety, plus one
   daily-function item) and 7-day consented wearable trends. Moves
   `checkin-delta`, `stateflip`, and `felt`.
2. **AKP media caching & unit economics (`Now`).** Pre-generates and caches 375
   StateFlip × phase cover images and licensed music beds while logging actual
   per-slot supplier cost against Pre→Post uplift. Moves `cost-flip` and
   `completion`.
3. **Path Chat vs Quick Relief routing (`Next`).** Separates 1–3 turn
   longitudinal StateFlip Path chats from immediate 3-minute Quick Relief
   moments so acute calm-downs never overwrite active chapter progress or drift
   into open-ended venting. Moves `chapters-week`, `d7`, and `felt`.
4. **Personal causal memory — “Why it works for you” (`Next`).** Translates
   winning AKP attribution into plain human language on Consumer Progress with
   zero raw AKP codes, letting users reinforce or vary their calming mix. Moves
   `ellis`, `d30`, and `felt`.
5. **Pilot launch gate & live AI Judge calibration loop (`Later`).** Connects
   60-user sleep pilot check-ins and 14-day anchors into weekly Predicted-vs-
   Actual AI Judge calibration and contested-champion review. Moves `stateflip`,
   `real-readiness`, and `checkin-delta`.

Two additional draft scripts (`path-vs-relief-route` and
`causal-memory-insight`) are generated from live AKP 3.0 picks in
`scriptIdeas()`.

## Sources

- Calm reviews: https://www.trustpilot.com/review/www.calm.com
- Headspace reviews: https://uk.trustpilot.com/review/headspace.com?page=4
- Annual plan comparison (Calm, Headspace, Insight Timer): https://breethe.com/sleep-and-meditation-app-guide/compare-evaluate/which-meditation-app-has-the-best-annual-plan-a-deep-dive-into-breethe-calm-headspace-and-insight-timer
- Headspace review 2026: https://aisotools.com/blog/headspace-review-2026
- Insight Timer and Calm pricing: https://www.thepricer.org/how-much-does-calm-app-cost/
- Best meditation apps 2026: https://declutterthemind.com/blog/best-meditation-apps
- Endel, App Store: https://apps.apple.com/app/1346247457
- Balance, App Store: https://apps.apple.com/app/id1361356590
- RISE pricing: https://help.risescience.com/hc/en-us/articles/4405177615639-RISE-pricing-and-subscriptions
- Oura Advisor: https://www.wareable.com/news/oura-advisor-puts-ai-coaching-on-hand
- Oura vs Whoop 2026: https://www.sensai.fit/blog/oura-vs-whoop-2026
- Whoop pricing 2026: https://trackervs-566.pages.dev/pricing/whoop-pricing/
- Whoop and clinicians: https://thenextweb.com/news/whoop-doctors-fitbit-air-google-health-ai
- Bearable pricing: https://bearable.app/pricing
- How We Feel, App Store: https://apps.apple.com/us/app/id1562706384
- Introducing ChatGPT Health: https://openai.com/index/introducing-chatgpt-health/
- ChatGPT Health launch coverage: https://fiercehealthcare.com/ai-and-machine-learning/openai-launches-chatgpt-health-connect-data-health-apps-medical-records
- Waves: https://www.producthunt.com/posts/waves-personalized-meditation
- Kalma: https://www.producthunt.com/products/kalma/launches
- MySerenify: https://devpost.com/software/ai-meditation-practice
