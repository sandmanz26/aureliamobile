# Design v20: what others do, what the evidence says, and a roast of v19 (J506)

The product owner asked for the next version: fix the UX, improve the experience, and weigh what competitors do and
how an app can really serve somebody's wellbeing. v20 is **v19 plus the changes in §4**. Staging only.

This is desk research and an expert review. **No real person has used v20.** Sources were read as search summaries on
25 December 2026, not as full papers; each line says where it comes from, and vendor claims are marked.

## 1 · What the evidence says about serving people with a wellness app

| # | Finding | Source | What it means for us |
| --- | --- | --- | --- |
| E1 | The median meditation and wellness app keeps **about 1.2% of people at day 30**. | [Adjust, 2026 trends](https://www.adjust.com/blog/meditation-and-wellness-app-trends-2026/) | Almost everybody leaves. The work is the first week and the way back, not a longer catalogue. |
| E2 | In 79 trials of apps for low mood and anxiety, most people start (92%) and about 62% do the minimum. **Reminders and human support go with more engagement; gamification does not.** Adherence was higher with clear instructions (67%), personalisation (69%) and symptom monitoring (67%). | JAMA Psychiatry 2025 meta-analysis, read through [AJMC](https://www.ajmc.com/view/addressing-uptake-adherence-and-attrition-in-mental-health-apps) and [HCPLive](https://www.hcplive.com/view/mental-health-apps-gain-high-uptake-struggle-adherence-retention) | A reminder the person sets, something they can tell another person, and a light way to track how the nights go. No points, no pets. |
| E3 | Calm found its reminder buried in Settings: under 1% used it. Moving it up went with much better retention. | [Amplitude case study](https://www.amplitude.com/case-studies/calm) (vendor) | Ask for the reminder at the moment it makes sense, in one tap. |
| E4 | A broken streak hurts most when the person feels it was their fault, and much less when it can be repaired. The authors advise not announcing a break. | Journal of Consumer Research, via [INSEAD](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive) | "Three nights in a row" is a streak that one missed night resets. Make it repairable. |
| E5 | Posts about fitness and calorie apps show shame and demotivation from rigid targets. | [UCL, Oct 2025](https://www.ucl.ac.uk/news/2025/oct/emotional-strain-fitness-and-calorie-counting-apps-revealed) (negative posts only) | Nothing that counts against the person. |
| E6 | Very short exercises given in the moment lower stress right after; an exercise that can be put off to a later time is more likely to be done (OR 1.77). | [JMIR Mental Health 2024](https://mental.jmir.org/2024/1/e48974/PDF), [workplace JITAI study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11427862/) | A one-to-three-minute "right now" next to the plan, and "later" as a first-class answer. |
| E7 | Sleepio (digital CBT for insomnia, recommended by NICE) is a sleep test, weekly sessions and a **sleep diary**; drop-out in trials runs from 11% to 62%. | [NICE](https://www.nice.org.uk/guidance/HTG624/chapter/the-technology) | A sleep plan that never asks how the night was is flying blind. One tap in the morning. |

## 2 · What competitors do

| Product | What it does well | What we take | What we leave |
| --- | --- | --- | --- |
| **Calm** (and Calm Sleep, 2025; Shift, 2026) | A short questionnaire gives a sleep plan with small tasks through the day; Shift changes mood "in the moment" with sound. [TechCrunch](https://techcrunch.com/2025/09/16/calm-launches-standalone-ios-app-for-sleep-support), [Calm](https://www.calm.com/blog/shift) | Something for right now, beside the plan. | A readiness bar to fill: it is a score. |
| **Headspace** (Ebb) | Says what the AI is and is not before the first use; picks from its own library; "not a therapist". [Headspace](https://www.headspace.com/ebb) | One plain line on the plan: what this is, and where help is. | A chat that opens everything. |
| **How We Feel** | A check-in in two taps that gives people a **word** for the feeling; weekly patterns. [App Store reviews](https://apps.apple.com/us/app/how-we-feel/id1562706384) | A word after the scale, and "this week" in words. | A 144-word grid. |
| **Finch** | A reason to come back at a set time; widgets. [Deconstructor of Fun](https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl) | The appointment: a time the person chose. | The pet, the shop, collecting (E2: gamification does not help retention; reviewers say the care moved behind the cosmetics). |
| **Sleepio** | Structure, and a diary that the plan reads. | The morning question. | Sleep restriction: not without a clinician (J495). |
| **Woebot** (closed its app in 2025) | [STAT](https://www.statnews.com/2025/07/02/woebot-mental-health-chatbot-shuts-down-founder-says-ai-moving-faster-than-regulators/) | A reminder that a chat alone did not hold people. | |

## 3 · Roast of v19, against §1 and §2

| # | What is wrong | Evidence |
| --- | --- | --- |
| R1 | **No reminder anywhere in the journey.** The only way to get one is to ask the chat for a calendar file. The strongest lever we know of is missing. | E2, E3 |
| R2 | **Nothing for right now.** A person awake at 3am or tense before a meeting gets tonight's chapter or nothing. The one-minute breathing is hidden for anybody with asthma, a heart condition, pregnancy or panic attacks. | E6, Calm Shift |
| R3 | **The check-in is a number.** Five dots from Heavy to At ease. Nobody learns a word for what they feel, and Journey can only say "lighter". | How We Feel |
| R4 | **A sleep plan that never asks about the night.** It asks how you feel after ten minutes of practice and calls that sleep. | E7, E2 (symptom monitoring) |
| R5 | **"Three nights in a row"** is the second light. Miss the third night and the count starts over. | E4, E5 |
| R6 | **No week in view.** Journey shows the whole plan and the last seven dots; nothing says what this week was like. | How We Feel, E2 |
| R7 | **It never says what it is.** No line that this is practice, not treatment. | Headspace Ebb |
| R8 | **The chat names practices the plan no longer plays** (v18's eight). | our own weak-point list, J504 |
| R9 | **The tab bar was broken on a real iPhone** and nobody had looked at a real phone width. | J505 |

## 4 · What v20 changes

| # | Change | For |
| --- | --- | --- |
| C1 | **A reminder in one tap**, asked after the first chapter and shown on Today; a calendar file the phone keeps, no account. Changeable in Me. | R1 |
| C2 | **Right now**: three short helps on Today (cannot sleep, tense, thoughts racing, feeling low: the three that fit the plan), two to three minutes, from the brain's own scripts and inside the health notes. They do not count as a chapter. | R2 |
| C3 | **A word after the scale**: six words that fit the answer, one tap, optional. | R3 |
| C4 | **"How was the night?"** in the morning after a sleep chapter: Rough, Okay, Good. | R4 |
| C5 | **Three nights in a week**, not in a row. A missed night takes nothing back. | R5 |
| C6 | **This week** on Journey: chapters, nights, the words you chose, what left you lighter. | R6 |
| C7 | One line on the plan: **practice, not treatment**, with the way to help. | R7 |
| C8 | The chat names **tonight's real practice**. | R8 |

Everything is rules and the brain's file in the browser: no AI, no backend (J465 holds).

## What was checked (25 Dec 2026)

- Driven in the built app at 320 × 568, 375 × 667 and 393 × 852 with a phone's user agent and touch: no sideways scroll; "Rest well" in reach on all three; the reminder file downloads; the right-now practice runs to its end; the night question shows the next morning; Journey's week reads the person's own words.
- v18 and v19 against the build before, at 402 px and 1440 px, five screens each: 0 pixels.
- v20 at 1440 and 1024 px: the right-now link, the night question and the reminder sit under the ask field, in the words' column.
- Tests: `src/v20` (9), and the related folders.

## Weak points, said plainly

- No real person has used v20. The three-nights-in-a-week milestone and the word list are ours.
- The reminder is a calendar file: it does nothing until the person opens it, and the app cannot know whether they did.
- "Something for right now" is three fixed practices, picked by rule. It is not a crisis tool; "Need someone now?" is.
- Chromium only. Not tried in a real Safari.
