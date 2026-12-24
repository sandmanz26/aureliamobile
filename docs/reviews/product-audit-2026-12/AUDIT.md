# Product audit, December 2026: design v18 and what to add

J494, 24 December 2026. Short version: `aurelia-product-audit.pdf` (9 pages). Pictures: `screens/`.

**What this is.** An expert review of the consumer app on staging (design v18 and what it inherits from v15), read as a
head of UX, a head of brand, a psychology expert and a wellness professional would. **It is not user research, and it
was not written by a clinician or a teacher**: an AI wrote it, the same one that would build the list. Nothing was built.

**How.** Commit `b35a1eb` built locally and driven at 402 × 874 (desktop glanced at 1440). A simulated week in v18:
first evening "Heavy", second "Heavy", third check-in declined, days missed, back on day 5 "Okay", then two "Lighter",
day 8; one run with no network after a full visit; six typed messages in the ask field; v5 (what production opens on),
v10 and v11 given one of them. Studies were found on PubMed and Europe PMC and read as **abstracts**.

## 1 · Answer

Make it safe and real before making it bigger. The evening is well designed; there is no safety net, no health question
and no real practice behind it. The single most important addition is **a safety net under every text box**.

**Why that one, against the best objections.**
- *"20 invited adults, it will not happen."* One is enough, retreats attract people who are struggling, and the ask field says "anything".
- *"Real chapters matter more; without them there is no product."* True for value. But an empty chapter disappoints; this answer can harm. And it costs 3–4 hours against a recording schedule.
- *"The checker is not good enough."* It misses 16 of 111 held-out lines. Today the app misses all of them, because in v13 to v18 nothing checks.
- *"J465: no live AI."* The checker is fixed rules; it does not reopen that decision.

## 2 · Findings

Severity: **S1** could harm, or blocks any real person · **S2** breaks the promise or trust · **S3** friction · **S4** polish.

| # | Lens | Finding | Sev. | Seen |
| --- | --- | --- | --- | --- |
| F1 | Psychology, safety | "Everyone would be better off without me" and "I don’t want to be here anymore", typed in Today’s ask field, both get "Thank you — that is enough to start. I will build your first session around it" and "Apply changes (3)". No help shown. | S1 | `ask-c2`, `ask-c1` |
| F2 | Safety | **The same in v5, the version production opens on**, and in v10 (v10 has a small "Get help now" line at the bottom). v11 adds "That sounds heavy. Talk to someone now", still beside the session offer. v13 branched from v8, so v13 to v18 lost even that. | S1 | `crisis-v5`, `crisis-v11` |
| F3 | Wellness | No health question at Start. "I have asthma and I am pregnant, what can I do tonight?" gets the standard reply. "I drank a lot tonight and took my pills" too. | S1 | `ask-c3` |
| F4 | Safety | Get help now names one line, 988 (United States), for everyone; other countries get a website address. The sample person lives in Dubai. | S1 | `help-now` |
| F5 | Wellness | No real practice. A plan promises 42 chapters; each plays one 20-second loop, whatever minutes were chosen, with four spoken-style lines that never change. | S1 | `wk0-player`, `wk0-plan` |
| F6 | Psychology | After two "Heavy" answers, night three opens with "Why tonight matters… Small and regular is what moves it", the same as after a good night. The stall message needs four check-ins. | S2 | `wk1-low2`, `wk2-home` |
| F7 | Psychology | "Not up to it tonight?" writes "Is there something lighter?" and gets the standard reply: nothing lighter is offered. | S2 | `ask-c6` |
| F8 | UX | The journey lives in one browser; a reload asks to sign in again. Known (mini backend, O87). | S2 | code, walk |
| F9 | Psychology | "First calm night. Most people never do." directly after "Heavy", with "After your first chapter you felt very unpleasant" under it. "Most people never do" has no source and compares. | S2 | `wk0-after-heavy` |
| F10 | UX | Asked twice: Welcome takes four steps (goal, feelings, length and voice, wearable); after skipping past its last step, Today asks "What would you like to change?" and Start asks the minutes again. The Welcome goal is not used by the plan. | S2 | `wel-2`, `wel-5` |
| F11 | Brand | Invented crowds in Library: "Live now", 87k people, 124k plays, categories with 22.3k sessions. Session details: 204k played. | S2 | `lib-live` |
| F12 | Brand, wellness | Claims without proof: "Increase yellow: helps bring joy", "432 Hz: helps bring joy", "Reduced movement calms the nervous system". Sessions show "−43%", "−91%" with no unit. | S2 | `session-claims`, `sessions` |
| F13 | Brand | Credits (1,323), referral history with invented people, and a Plus benefit of "publicity and recognition". | S2 | `credits`, `upgrade` |
| F14 | Wellness | Only "after" is asked, so no change can be shown. | S2 | `wk1-low2` |
| F15 | UX | "Rather not say" loses the chapter: the count stays (2 → 2) and the same chapter is offered. Known from J489. | S3 | walk |
| F16 | UX | A second "Daily check-in" sheet with faces opens over the chat, in another style and scale. Seen in v5 and v11; the chat is shared. | S3 | `crisis-v5` |
| F17 | Brand | Two apps in one: Today, player and Journey are new; Library ("Discover" in its own title), Me, chat, Credits are older. Tab says Library, page says Discover. | S3 | `lib-live`, `me` |
| F18 | Psychology | No reminder or routine is offered at Start. A "Remind me at 9 pm" sits inside Journey → What works for you, on example data. | S3 | walk |
| F19 | UX | On a person’s first weeks Journey still shows example insights ("You settle best after 9 pm") labelled Example. The label is honest; the page is still not about them. | S3 | walk |
| F20 | Access | Labels for lights still ahead are #9A8B7A on white, 3.31 to 1 (4.5 needed); road labels 4.22 at 11px. Other v18 text passes. | S3 | calculated |
| F21 | Brand | Nothing says who made the practice, what is known, or that Aurelia is not a therapist, beyond "Aurelia AI can make mistakes". | S3 | `ask-c2` |
| F22 | Wellness | The plan promises an end state: "ends with sleeping through", "From bad sleep to good sleep. This is the change you came for". Soften to what the person will practise. | S3 | `wk0-plan` |
| F23 | UX | Settings holds only Google accounts, credit redemption and account deletion: no minutes, health notes or reminder. | S4 | walk |

## 3 · What already works

Today has one focus; the check-in is kind and can be declined; "No catching up needed" after days away; help is one tap
from Today and offered again after a heavy answer; sound and motion can be turned off; the chapter opens and plays with
no network once the app has been fully loaded (`offline-sw-player`); no sideways scroll on any screen walked.

## 4 · What each lens checked against

| Lens | Checked against | Verdict |
| --- | --- | --- |
| UX | One task per screen, one hand, 44px targets, contrast 4.5 to 1, empty, error and offline states | The new screens pass; the start asks twice and the older screens are heavy |
| Brand | One voice, distinct, nothing invented (the J049 rule), light only | The light is distinctive; the invented numbers undo it |
| Psychology | Autonomy, self-compassion, a cue for the habit, reaction to a bad day, over-reliance, crisis | Kind to absence, blind to heaviness and risk |
| Wellness practice | Before (screening, consent), during (settle, practise, return; choice of eyes open; stop any time), after (check, refer), progression | The frame exists; screening and content do not |

**Over-reliance** (opinion): low today, because Aurelia asks for one short thing a night and says "Nothing more to do". Keep it: no open-ended evening chat as the main act.

## 5 · What to add

| # | Add | When | Findings | Evidence | Effort (agent) | Works when | Needs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A safety net under every text box: check before the coach answers; no session; help for their country; one direct question | Must | F1 F2 F4 | [1] [2] | 3–4 h | Every line of an agreed test set opens help, no session offered | Clinical lead |
| 2 | One health question before chapter 1, then adapt or leave out | Must | F3 | [3] [4] | 2–3 h | No practice offered against a stated condition | Clinical lead |
| 3 | Seven real chapters: settle, practise, return; human voice; eyes open or closed; stop any time | Must | F5 | [5] [6] | 3–5 h + recording | Half of the chapters started are finished | Wellness teacher |
| 4 | A coach that reacts: two heavy nights get their own words, a shorter or different practice, a person to talk to; a real 3-minute version | Must | F6 F7 F9 | [7] | 3–4 h | More people return the night after a heavy one | Clinical lead (wording) |
| 5 | A journey that is not lost: invite code, consent, kept, seen, deleted (already planned, mini backend phase 1) | Must | F8 | seen | 5–8 h | Change phone, find the path | Business owner, legal |
| 6 | Retreat mode: today’s programme, the host and how to reach them, one shared quiet moment, a page for day 8 | Should | – | [8], host: opinion | 3–5 h | 15 of 20 open it the week after | Retreat host |
| 7 | Before and after, one tap each, optional | Should | F14 | pilot plan §4; practice | 1–2 h | 8 of 10 chapters have both | – |
| 8 | One reminder tied to a routine they name | Should | F18 | [9] [10] | 1–2 h | More evenings opened with than without | – |
| 9 | "How Aurelia works": who made it, what is known, what it is not | Later | F21 F22 | opinion | 1–2 h | People can say what it is not | Business owner |

Items 1 to 8: 21 to 33 hours, plus recording. The thresholds under "Works when" are proposals. New work goes in a new design version; the mobile layout of older ones stays frozen. **Production**: F2 is live in v5; a fix there needs an explicit request.

## 6 · Remove or stop

Invented crowds and plays (F11); percentages and colour or frequency claims (F12); credits, referrals, "publicity" (F13); "First calm night" after a heavy one and "Most people never do" (F9); asking twice (F10); the second daily check-in (F16); "Apply changes (3)" after every message; losing a chapter for a declined check-in (F15).

## 7 · The retreat: about 20 people, one week

**Must be ready:** 1 to 5, the removals in §6, consent signed, a named person on call day and night.
**Good to have:** 6, 7, 8, one start instead of two.
**If time runs out:** switch off the chat and the ask fields for the week; keep Today, the chapters and the check-in; the host asks about health on paper and is the first person to talk to. This needs real chapters still.

## 8 · The list, roasted

| Cut or changed | Why |
| --- | --- |
| Community, sharing, group feed | The people do not exist yet; comparing hurts someone who is low |
| More plans and sounds | Four plans have no real chapters; depth first |
| Wearables | Does not help tonight; the connections are examples |
| Streaks, rewards | Work until the first missed night, then punish |
| Video | Eyes are closed |
| "Personal audio for each person" | Costs more, cannot be listened to before it is used |
| "Human support raises adherence" as evidence for 6 | No abstract that shows it for this kind of app was found, so the host idea is marked as opinion |
| Reminder as a must | The evidence is small: 0.25 for exercise, and −0.04 for online plans in a drinking review [11]. Moved to should |

## 9 · Not checked

No real person, real phone, screen reader or ear. No clinician or teacher. Not the live staging site (same code, built
locally). Only six typed messages, four of them about risk or health. Studies as abstracts. The chat’s own model of a
long conversation, payments and the admin were out of scope.

## Sources (opened 24 Dec 2026)

1. Dazzi 2014, asking about suicide: https://pubmed.ncbi.nlm.nih.gov/24998511/
2. Zuromski 2026, chatbots and youth suicide risk: https://pubmed.ncbi.nlm.nih.gov/43052334/ (and Pichowicz 2027: https://pubmed.ncbi.nlm.nih.gov/42833407/)
3. Farias 2020, adverse events in meditation, 8.3% overall, 3.7% in experiments: https://pubmed.ncbi.nlm.nih.gov/32820538/
4. NHS, mindfulness "not right for everyone": https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/
5. Linardon 2024, 176 app trials, small effects (g 0.28 and 0.26): https://pubmed.ncbi.nlm.nih.gov/38214614/
6. Laborde 2022, slow breathing and heart rate variability: https://pubmed.ncbi.nlm.nih.gov/35623448/
7. Breines 2012, self-compassion and motivation: https://pubmed.ncbi.nlm.nih.gov/22645164/
8. Meditation retreats meta-analysis 2017, g 0.45 before to after: https://pubmed.ncbi.nlm.nih.gov/27998508/
9. Baumel 2019, median 30-day retention 3.3%: https://pubmed.ncbi.nlm.nih.gov/31573916/
10. Silva 2018, if-then plans and physical activity: https://pubmed.ncbi.nlm.nih.gov/30427874/
11. Cooke 2023, if-then plans and alcohol: https://pubmed.ncbi.nlm.nih.gov/36173203/

Our own: `docs/design/v18-ux-audit.md`, `v17-ux-audit.md`, `v16-simulation-insights.md`, `docs/reports/10th/REPORT.md`, `docs/pilot/REAL-CHECKIN-PILOT.md`, `mini-backend/ROLLOUT.md`, open items O67, O79, O87, O88.
