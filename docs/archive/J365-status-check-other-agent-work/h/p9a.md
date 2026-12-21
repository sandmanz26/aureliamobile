## 9 · Open items, and decisions (approved and pending)

### 9.1 Approved on 10 December 2026, "Approved, next to build" (A99, O59)

**Status on 15 Dec:** all seven What's next features exist on the model side (U260, J349: simulation quality 66 to 74, StateFlips with a plan 1 to 4), as screens in design v10 (U261, J350) and, improved, in v11 (U264, J358). Only the StateFlip-for-every-brief loop is Met; the other six stay Not met in `SHIPPED` / `shippedResults()` until a backend and the pilot measure them. Production readiness stays 2. The records of that work: `docs/research/approved-features-build.md`, `docs/research/v10-approved-features.md`, `docs/research/scoring-by-design-version.md`, `docs/research/simulated-market-validation.md`.

On 10 Dec 2026 the business owner **approved the recommended features** (relayed
by the product owner in chat). The approval covers the seven features of Admin →
Overview → What's next and the top seven recommendations of Feature review v2. **Since built:** the model
side (U260, J349), the screens as design v10 (U261, J350), scored on v10 (U262,
J351) and carried into v11 (U264, J358). The build order and the backend start
belong to the product owner (O59). Where each lives in the data: `NEXT_FEATURES[].loop.status =
'approved'` (new `LoopStatus` value, label "Approved, next to build", in
`productGoals.ts`), and `AppFeature.approved = true` plus `APPROVAL` and
`approvedFeatures()` in `featureReviewV2.ts`; the What's next loop table and the
Feature review table and key facts show the tag. Tests: `whatsNext.test.ts`,
`featureReviewV2.test.ts`.

**What's next, 7 features (from `src/admin/data/whatsNext.ts`), all Approved, next to build:**

| # | Horizon | Feature | Goal it moves (assumed uplift) | Effort | Backend | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Now | **A real first chapter in three minutes**: three questions, then a three-minute chapter made for the person, with an honest wait | Hears a session on the first visit, +3 to 6 points | 4-8 weeks | Yes: generation pipeline, voice and music suppliers, accounts to keep the result | Activation reaches 70% in the pilot and the median time from first open to audio is under 90 seconds |
| 2 | Now | **Safety screen and a route to care**: screen every brief and check-in, say plainly when to see someone | Safety misses (guardrail), +1 to 3 on feels better | 3-5 weeks | Yes: screening before generation, route logging; clinical review of the wording | Zero safety misses in the reviewer's audit and all five safety pieces live before strangers are invited |
| 3 | Now | **A StateFlip for every brief, with chapter plans beyond sleep**: match every audience cluster to its own StateFlip and write reviewed plans for stress, anxiety and low mood | Simulation quality, +1 to 3 (the computed lever is +4 to 70) | 2-4 weeks | No for the model and plans; a wellness reviewer for the plans | Simulation quality reaches 70, no cluster falls back to its area default, reviewed plans exist for stress, anxiety and low mood |
| 4 | Next | **Proactive chat from Data sources**: when the chat opens Aurelia says what the night's data noticed and offers the chapter that fits | Back after a week, +2 to 4 | 4-6 weeks | Yes: wearable connections, a daily insight job, consent store | Back after a week rises by 2 points or more against people without a connected source, with no rise in turn-offs |
| 5 | Next | **A check-in that steers the next chapter**: a short validated question after each chapter and a sentence saying what it changed | Feels better after a session, +1 to 3 | 2-3 weeks | Yes: store scores per chapter | Feels better reaches 60%, every check-in shows a replan sentence, half of completers improve their ISI by 6 or more |
| 6 | Next | **Flexible pacing and a gentle reminder**: chapters fit the minutes a person has, catch-up without guilt, one reminder at their time | Back after a week, +2 to 4 | 2-3 weeks | Yes: notifications and a schedule per person | Back after a week reaches 15% and active people finish 3 chapters a week |
| 7 | Later | **A monthly recap in the Wrapped style**: five story cards a month: minutes, the state shift, what helped, a quote, the next StateFlip | Still using after a month, +1 to 2 | 2-3 weeks | Yes: a month of history (needs accounts) | Still using after a month reaches 5% and NPS is measured in the same survey |

**Feature review v2, top 7 by mean uplift (from `src/admin/data/featureReviewV2.ts`), all Approved, next to build:**

| # | Feature | Status in the app | Priority | Goal | Mean uplift (simulated) | Effort | Backend | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Real first chapter, with an honest wait (`generate`) | New | Must | Hears a session on the first visit | +2.3 pts | 4-8 wk | Yes | Make the first chapter for real; show what is being made and offer a short ready session meanwhile |
| 2 | First-run onboarding (`onboarding`) | Existing | Must | Hears a session on the first visit | +2.1 pts | 1-2 wk | No | Make the v9 three-question set the default and ask the rest one at a time after check-ins |
| 3 | Reminder at the chosen time (`reminder`) | Existing | Should | Back after a week | +2.1 pts | 2-3 wk | Yes | A gentle notification at the time the person picks, with flexible pacing |
| 4 | A clear Plus offer at the free limit (`paywall`) | New | Could | Pays for Plus | +1.7 pts | 2-4 wk | Yes | One offer at the limit: what Plus adds, the price, a free week, cancel any time |
| 5 | Simple player (`player`) | Existing | Could | Finishes their own first session | +1.7 pts | 1 wk | No | Resume where you stopped, and a gentle close when the session ends |
| 6 | Chapter card and daily check-in (`chapter`) | Existing | Should | Feels better after a session | +1.6 pts | 2-3 wk | Yes | Make the check-in adjust the next chapter and say so in one line |
| 7 | Safety screen and crisis route (`safety`) | New | Must | Feels better after a session | +1.6 pts | 3-5 wk | Yes | Screen every brief and check-in; show a calm crisis screen with local help lines |

Two lists, one overlap: the first chapter, the safety screen, the reminder / pacing
and the check-in appear in both (What's next features 1, 2, 5, 6 = Feature review
items 1, 7, 3, 6). The Feature review adds onboarding in three questions, the Plus
offer and the player resume; What's next adds the StateFlip match and plans beyond
sleep, proactive chat and the monthly recap. **Not covered by the approval:** the
Must-have "accounts that keep history" (`persist`), which is a Must in the first
review but not in the top seven by uplift; it is the dependency of the first
chapter, the check-in and the recap, so ask the product owner whether it joins
(O59). All uplifts are simulated and very small; back after a week stays short of
15% even with the four retention features, so approval is a build decision, not a
promise of the target.

