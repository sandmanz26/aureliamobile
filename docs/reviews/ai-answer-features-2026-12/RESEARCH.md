# What Aurelia could give back besides text

J495, 24 December 2026. Short version: `aurelia-answer-features.pdf` (12 pages). Extends the product audit
(`docs/reviews/product-audit-2026-12/`, J494). **Nothing here is built.** The phones in the PDF are drawings.

**Question.** When a person tells Aurelia something, what should come back besides text, which kinds are worth building,
and in what order?

**Limits, first.** Written by an AI that would also build the result; not a clinician, not user research. Studies were
read as **abstracts** (PubMed, arXiv), not in full. Scores are judgement. Competitor facts are the companies' own claims.

## 1 · Answer

1. **An answer should be something the person does, not more to read.** Trial with 380 adults [1]: replies that helped
   people regulate the feeling themselves and replies that only reassured calmed them equally; the first left more
   confidence and better recovery in a later task without AI, the second a stronger sense of needing the AI. (Short
   term, stated intentions, not dependence itself.)
2. **Build six, test one**, in this order: do it with me · a plan for 3 am · put it down · a message to someone · your
   week in your words · slow music that fades · (test) one personal line before a recorded practice.
3. **None before the safety net and the health question** (J494 items 1 and 2).
4. **All six run on fixed rules.** The decision "no live AI in the product" (J465) can stay.

## 2 · What comes back today (read from the code)

| Where | What |
| --- | --- |
| Design v18 | Plan and road (`StartV18`, `RoadV18`), a chapter that plays one 20-second loop (`PlayerV18`), one minute of breathing from a button on Today (`TodayV18`), one feeling scale after a chapter, five milestones (`MomentV18`), a trail (`JourneyV18`). None is an answer to what the person typed |
| The app's chat (shared) | Scripted text, session change cards ("Increase yellow"), a build with its reasoning, a proactive first message on example readings (v8+), a voice recorder whose transcript is mock |
| Built, then lost or left aside | Crisis route and "Which one is closer?" (`FlipPlanCardV10`, `FirstChapterV10`), a sentence about the next chapter after the check-in (`SteerCheckInV10`), monthly recap on example data (`ProgressRecapV10`), the "that sounds heavy" notice (v11), seven days as dots (`RhythmCardV11`) |
| Coach chat page (`docs/prototypes/coach-chat-artifact/`) | Seven tools: find goals, set plan, note health, set preferences, flag risk, practices for this person now, offer one practice card. Safety screen first. The practice itself arrives as text |
| Mini backend (not deployed) | Turns, plan, chapters, check-ins, media records; the same tools |

**The gap worth most:** brain v4 holds 74 practice types, each with numbered literal steps and changes for pain, age,
after birth, trauma and hearing. No screen walks a person through them.

## 3 · What others give back (their own claims, or press; opened or searched 24 Dec 2026)

| Product | Kinds of answer | Read from |
| --- | --- | --- |
| Headspace, Ebb | Talk, recommendations of existing meditations and activities, remembers, voice since December 2025, a way to crisis support | [product page](https://www.headspace.com/ai-mental-health-companion) opened; voice from [press release](https://www.businesswire.com/news/home/20251208896917/en/Headspace-Rolls-out-Voice-Feature-for-Empathetic-AI-Companion-Ebb), search summary only |
| Oura Advisor | Answers with charts of the person's own data, plans, ready questions | [Oura](https://ouraring.com/blog/oura-advisor/) opened |
| Google health coach | Plans, timely notes in the morning, after exercise and before bed, ask at any time | [Google](https://blog.google/products/fitbit/personal-health-coach-public-preview/) opened |
| Endel | Sound that changes with the moment; "7 times better focus" is a company claim | [Endel](https://endel.io/science) opened |
| Small apps that write and voice a whole meditation per person | Exist; every source found was the maker or an affiliate | search only, not relied on |

Principle taken, not copied: the large ones **recommend checked content and show the person's own data**; the ones that
generate whole sessions are small and unproven.

General assistants: people prefer a generated interactive page to plain text when speed is ignored
([arXiv 2604.09577](https://arxiv.org/abs/2604.09577); [ACL Findings 2026](https://aclanthology.org/2026.findings-acl.74/), "up to 72%" better
liked). Those are preference votes on general tasks, not tired people at night, so this counts as weak support for cards.

## 4 · Evidence by kind of answer

Strength: **good** = several trials pooled, consistent enough · **fair** = trials with real limits · **weak** = one small or uncontrolled study.

| Kind | Finding | Strength | Source |
| --- | --- | --- | --- |
| Getting up when awake (stimulus control) | Component network meta-analysis, 80 studies, 15,351 people: improves self-reported and objective total sleep time. Sleep restriction best for insomnia severity (d −0.45). **No significant effect for relaxation, psychoeducation or cognitive therapy** | good | [2] |
| Breathwork | 12 trials, stress g −0.35 (−0.55 to −0.14); moderate risk of bias; the authors warn of hype | fair | [3] |
| Long out-breaths, 5 min a day, a month | Better mood and slower breathing than mindfulness | fair | [4] |
| Tense and release | 31 trials, 2,277 people, sleep quality SMD −1.74, but I² 92%: too large and too mixed to quote as a size. It also disagrees with [2] on relaxation | fair | [5] |
| Music for sleep | Cochrane, 13 studies, 1,007 people; PSQI −2.79 in 10 studies (moderate certainty); no clear effect on insomnia severity; measured sleep may not change | fair | [6] |
| A specific to-do list at bedtime | Faster sleep onset than listing finished tasks; one lab night, 57 healthy adults aged 18 to 30 | fair | [7] |
| Worry postponement with an if-then plan | 186 people, 14 days: about 15 minutes less worry than plain postponement; **no gain in sleep** | fair | [8] |
| Writing about good feelings online | 70 medical patients with anxiety, 12 weeks: less distress, fewer symptoms after a month; preliminary | weak to fair | [9] |
| AI prompts from the person's own data | MindScape, 20 students, 8 weeks, no control: positive mood +7%, negative −11% | weak | [10] |
| Help at the right moment (JITAI) | 23 studies: g 0.15, small | fair | [11] |
| A human guide | Online therapy for depression, 39 studies: guided a little better at the end (PHQ-9 −0.8), no difference at 6 and 12 months; more so when depression is stronger | fair, and indirect for us | [12] |
| Tailoring a script | AI mindfulness exercises, 143 people: a trained, fitting voice raised ratings to human level; tailoring the prompt had **no** effect. Ratings, not health | weak | [13] |
| Talking by voice | 981 people, four weeks: text, neutral voice and engaging voice did not differ. Those who chose to use it more did slightly worse on loneliness, contact with people, dependence and problem use; dependence was higher in those who found it human-like. The use link is not proof of cause | fair | [14] |
| Generative chatbot as treatment | Therabot, 210 people against a waiting list: large drops. An expert-built treatment, one trial | fair, not transferable | [15] |
| Rule-based against large-model chatbots | Rule-based: modest effect on depression. Large-model: wide interval, not significant | fair | [16] |
| Chatbots and suicide risk | Systematic review: validate well, struggle to escalate and assess | fair | [17] |
| Sleep scores | Clinical description of patients chasing perfect sleep data; a 2026 study ties it to perfectionism, not to tracker use as such | weak | [18] [19] |
| Pictures or films made on the spot, for calm | No relevant study found (a short search) | none | – |

**Strongest:** what to do when awake at night. **Weakest:** anything made whole for one person by AI.
**Surprise:** relaxation showed no significant effect on insomnia in [2]. So "do it with me" is offered for tension and
stress, not as a cure for sleep.

## 5 · Rules (not legal advice; a lawyer should read these)

| Rule | What it means here | Status |
| --- | --- | --- |
| Apple [5.1.2](https://developer.apple.com/app-store/review/guidelines/) and 1.4.1 | Say clearly where personal data goes, including to outside AI, and get a yes first; health claims get closer review | read |
| Google Play [AI-generated content](https://support.google.com/googleplay/android-developer/answer/14094294) | The maker is responsible for what the AI produces; chatbots are named | read |
| [FDA general wellness, January 2026](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices) | Low-risk wellness products stay outside device rules while they promote a healthy lifestyle and do not claim to treat | landing page read, not the full document |
| [EU AI Act, Article 50](https://artificialintelligenceact.eu/article/50/) | People must know they talk to an AI; systems that read emotions carry extra duties. The page gives 2 August 2026; later changes to that date were not checked | read |
| California SB 243 | Companion chatbots need a protocol for suicidal thoughts and extra notices for minors | through [FPF](https://fpf.org/blog/understanding-the-new-wave-of-chatbot-legislation-california-sb-243-and-beyond/); the state's own page refused us |
| Illinois HB 1806 | Limits therapy by AI | search summary only, not verified |

Indonesia's rules were not looked at here.

## 6 · The long list

34 kinds. Score = 2 × benefit + 2 × evidence − 2 × risk + brain fit + brand fit − cost − effort + offline + retreat, each 0 to
3 by judgement (`list.mjs`). Numbers in the verdict column are the ranks in the PDF.

<!-- LIST -->
| Score | Answer | For | Benefit | Evidence | Risk | Brain | Brand | Cost | Hours | Offline | Retreat | Runs on | Verdict | Why |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- |
| 18 | A plan for being awake at 3 am | Help me sleep | 3 | 3 | 1 | 3 | 3 | 0 | 3 | yes | yes | Rules | **2** | The part of sleep therapy with the best support that is safe to offer |
| 16 | Put this worry down until tomorrow | Change my day | 3 | 2 | 1 | 3 | 3 | 0 | 3 | yes | yes | Rules | **3** | Two trials; it also brings the person back for a reason |
| 15 | A short practice done together on screen | Calm me now | 3 | 2 | 1 | 3 | 3 | 0 | 5 | yes | yes | Rules | **1** | The steps are already written for the coach; nothing shows them |
| 14 | Two answers to choose from when unsure | Understand me | 2 | 1 | 0 | 3 | 3 | 0 | 1 | yes | yes | Rules | **Bring back** | Design v10 had it; part of how an answer is chosen |
| 14 | One small step for tomorrow | Change my day | 2 | 2 | 1 | 3 | 3 | 0 | 1 | yes | yes | Rules | **Inside 3** | The second line of the same card |
| 13 | Slow music that fades out by itself | Help me sleep | 2 | 2 | 0 | 1 | 3 | 1 | 3 | yes | yes | Rules | **6** | Good evidence for how sleep feels; needs licensed music |
| 12 | My week on one page, in my words | Show me my progress | 3 | 1 | 1 | 2 | 3 | 0 | 4 | yes | yes | Rules | **5** | The take-home of a retreat; nothing invented on it |
| 11 | A name for the feeling | Understand me | 2 | 1 | 1 | 3 | 2 | 0 | 1 | yes | yes | Rules | **Inside 5** | Small; belongs in the check-in and the week page |
| 11 | Help to write to a real person | Connect me with someone | 3 | 1 | 2 | 2 | 3 | 0 | 3 | yes | yes | Better with AI | **4** | Points away from the app, to people |
| 11 | A note of what the coach remembers, that I can delete | Remember for me | 2 | 1 | 0 | 2 | 2 | 0 | 3 | no | yes | Rules | **With the backend** | Needed for trust; comes with the saved journey |
| 10 | One thing we noticed, with the count | Show me my progress | 2 | 1 | 1 | 2 | 2 | 0 | 2 | yes | yes | Rules | **Inside 5** | The page exists on example data; needs a week of real answers |
| 9 | One personal line before a recorded practice | Help me sleep | 2 | 1 | 1 | 2 | 3 | 1 | 3 | no | yes | Better with AI | **7** | A cheap way to test whether “made for me” matters |
| 9 | Say back what I meant, in fewer words | Understand me | 2 | 1 | 1 | 2 | 3 | 1 | 0 | no | yes | Needs AI | **Have** | The coach’s own rule already (reflect first) |
| 8 | More breathing patterns to pick from | Calm me now | 1 | 2 | 2 | 2 | 2 | 0 | 2 | yes | yes | Rules | **Cut** | A minute of breathing exists; a menu is one more choice |
| 8 | A strict sleep timetable (less time in bed) | Help me sleep | 3 | 3 | 3 | 1 | 1 | 0 | 4 | yes | no | Rules | **No** | Works, and can harm: a clinician’s job |
| 7 | A live group session | Connect me with someone | 2 | 1 | 1 | 0 | 2 | 0 | 3 | no | yes | Rules | **Host** | The retreat host does it better; already in retreat mode |
| 5 | Vibration that leads the breath | Calm me now | 1 | 0 | 1 | 1 | 2 | 0 | 2 | yes | yes | Rules | **Cut** | iPhones do not allow it from a web page |
| 3 | A voice diary | Remember for me | 1 | 1 | 1 | 1 | 2 | 1 | 4 | no | no | Needs AI | **Later** | The phone keyboard already takes dictation |
| 2 | A score for my day | Show me my progress | 1 | 1 | 2 | 0 | 0 | 0 | 2 | yes | yes | Rules | **No** | Turns rest into a test; sleep scores can feed worry about sleep |
| 2 | A chart from my watch | Show me my progress | 1 | 1 | 1 | 1 | 1 | 0 | 8 | no | no | Rules | **Later** | Connections are examples today; a link to worry in perfectionists |
| 2 | A full plan for my day | Change my day | 1 | 1 | 1 | 1 | 1 | 1 | 4 | no | no | Better with AI | **Cut** | A calendar app’s work; more to fail at |
| 1 | A game or a puzzle | Calm me now | 1 | 1 | 1 | 0 | 0 | 0 | 6 | yes | no | Rules | **Cut** | Keeps people on the phone |
| 1 | A bedtime story made on the spot | Help me sleep | 1 | 0 | 1 | 1 | 2 | 1 | 4 | no | no | Needs AI | **Later** | Pleasant, unproven, nobody can check it first |
| 0 | A picture made for the person | Calm me now | 1 | 0 | 1 | 0 | 1 | 1 | 3 | no | no | Needs AI | **No** | No study found; eyes are closed; a made-up picture can be wrong |
| 0 | A mind map of my problem | Understand me | 1 | 0 | 1 | 1 | 1 | 1 | 5 | no | no | Needs AI | **Cut** | Work for a tired person |
| -1 | A personality or stress type | Understand me | 1 | 0 | 2 | 0 | 0 | 0 | 3 | yes | no | Rules | **No** | A label is close to a diagnosis |
| -1 | A talk with the coach by voice | Connect me with someone | 1 | 1 | 2 | 1 | 2 | 2 | 10 | no | no | Needs AI | **No** | No better than text in the largest trial; costs more; a roommate hears it |
| -2 | A film made for the person | Calm me now | 1 | 0 | 1 | 0 | 1 | 2 | 5 | no | no | Needs AI | **No** | Dear, slow, and a bright screen at night |
| -2 | A whole guided session written and voiced per person | Help me sleep | 1 | 1 | 2 | 1 | 1 | 2 | 6 | no | no | Needs AI | **No** | In the one study found, tailoring the words made no difference; nobody hears it first |
| -5 | Food, supplements or medicine tips | Change my day | 1 | 0 | 3 | 0 | 0 | 1 | 2 | no | no | Needs AI | **No** | Medical advice |
| -5 | Matching with other users | Connect me with someone | 1 | 0 | 3 | 0 | 1 | 0 | 12 | no | no | Rules | **No** | Nobody to match yet, and nobody to watch over it |
| -6 | A prediction of tomorrow | Show me my progress | 0 | 0 | 2 | 0 | 0 | 1 | 5 | no | no | Needs AI | **No** | We cannot know it, and it can come true by being said |
| -7 | Reading my voice or face for feelings | Understand me | 1 | 0 | 3 | 0 | 0 | 1 | 8 | no | no | Needs AI | **No** | Extra legal duties in the EU, often wrong, feels watched |
| -7 | An AI friend with a name and a face | Connect me with someone | 1 | 0 | 3 | 0 | 0 | 1 | 8 | no | no | Needs AI | **No** | Dependence risk; the strictest laws |
<!-- /LIST -->

**Where the rank differs from the score, and why.** "Do it with me" is first although the 3 am plan scores higher: it
serves all four goals, uses what the coach already holds, and gives J494's "real 3-minute version" something to show; the 3 am plan
serves sleep only. "A message to someone" is fourth although others score as high: it is the one answer that points away from the app. Music
drops to sixth until its licence is clear.

**The list, roasted.** Cut on the second look: a mind map (work for a tired person), a full day plan (a calendar's job),
more breathing patterns (a menu), vibration (not possible on an iPhone web page), a bedtime story (pleasant, unproven,
unchecked). Folded in: naming the feeling and "one thing we noticed" went into the week page; one small step went into
"put it down"; "two answers to choose from" became part of how any answer is chosen. **Hardest objection to the six:**
they are six more things to look after while the app still has no real chapter. True: that is why J494's items come first and why the
short list for a small budget is two (1 and 5).

## 7 · The seven, with their rules

Coach words follow the natural-conversation standard: reflect in the person's own words first, one question, chips that answer
it, no cheer, no promise. They have not been through its gate or read by a clinician.

| # | Person says | Aurelia says | Comes back | Must not appear when | It worked if (proposal) | Agent hours |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | "My shoulders are up by my ears and I can’t switch off." | "Shoulders up by your ears, and still switched on. Want to let them down together? It takes two minutes." | A followed practice, step by step, led by the light | Safety check fired; health answer rules it out; driving; said not now | 6 of 10 started are finished; feeling after not lower than before | 4–6 |
| 2 | "I wake at 3 and just lie there checking the clock." | "Awake at three, watching the clock. Want to make a small plan for it now, so you don’t have to think then?" | Four lines they can change; at night one dim screen, no clock | Getting up is unsafe: use the in-bed version. Never sleep restriction | Half of plan makers open it on a bad night, or say they did not need it | 2–3 |
| 3 | "I keep going over tomorrow’s meeting." | "The meeting keeps coming back round. Want to put it down until tomorrow?" | A card: the worry, one first step, a time; returns once | The worry is about harm, illness or safety | Half opened next day; the worry is said to be smaller | 2–3 |
| 4 | "It’s been a heavy week and I haven’t told anyone." | "A heavy week, and nobody knows. Would you like help to tell one person a little of it?" | A short draft from their words; they choose, edit and send | Any sign of danger; after one no; never name the person | 1 in 4 copied, nobody felt pushed | 2–3 |
| 5 | "Did any of this do anything?" | "Here’s your week, in your words. You can judge better than I can." | Feelings as lights, one own line, what they finished | Fewer than three check-ins; the days after a crisis | 15 of 20 keep it and name one thing to go on with | 3–4 |
| 6 | "It’s too quiet in here, I hear everything." | "Quiet rooms can be loud. Want slow music that fades out by itself?" | 20 or 45 minutes, then silence | Straight after a crisis message | Half use it again that week | 2–3 |
| 7 (test) | "I keep going over tomorrow’s meeting." | – | One new sentence before the shared recording, in a voice named as a computer's | Danger, health, or another person's name in it | More finish with the line than without | 2–3 |

**With and without live AI.** Rules: brain v4's word lists find the need; when unsure, two answers to choose from; drafts and cards use fixed
openings around the person's words. Live AI adds understanding of freer sentences and better drafts, and is required for 7 to be good.
It would reopen J465.

## 8 · Cost

From `docs/reports/backend-options/variables.json`, middle case. Six of the seven: $0 a use on rules. An AI answer: $0.026
(12,000 tokens read, 200 written); three a day for 20 people for a week: about $11. Four shared 3-minute music tracks: about 157 credits,
about $7, once. One spoken line of 100 letters: about $0.02. Everything new per person for the retreat: $1,212 against $302 shared.
**Waiting time for generated sound was not measured.** Total agent time for 1 to 6: 15 to 22 hours, after 5 to 7 for the safety net and
health question, and without recording, review and licences.

## 9 · The retreat

Use: 1, 5, 2, 3 (11 to 16 hours). 6 if the licence is clear. 4 waits: in that week the host is the person to talk to. 7 after. If only
two: 1 and 5. The week page is the content of J494's "page for day 8", not a second page. Twenty invited people can show whether
something is used and liked, not whether it helps health.

## 10 · Not checked

Full papers; Indonesian law; the live staging site; any real person; the coach lines with a clinician or teacher; generation speed; products
behind a login; pages that refused an automated visit (GAO, California's bill page, Calm's help pages, WHOOP) were not forced and are not cited.

## Sources (opened 24 Dec 2026)

1. https://pubmed.ncbi.nlm.nih.gov/42774417/ · 2. https://pubmed.ncbi.nlm.nih.gov/39504928/ · 3. https://pubmed.ncbi.nlm.nih.gov/36624160/ ·
4. https://pubmed.ncbi.nlm.nih.gov/36630953/ · 5. https://pubmed.ncbi.nlm.nih.gov/41633054/ · 6. https://pubmed.ncbi.nlm.nih.gov/36000763/ ·
7. https://pubmed.ncbi.nlm.nih.gov/29058942/ · 8. https://pubmed.ncbi.nlm.nih.gov/41347618/ · 9. https://pubmed.ncbi.nlm.nih.gov/30530460/ ·
10. https://arxiv.org/abs/2409.09570 · 11. https://pubmed.ncbi.nlm.nih.gov/41027677/ · 12. https://pubmed.ncbi.nlm.nih.gov/33471111/ ·
13. https://pubmed.ncbi.nlm.nih.gov/41057603/ · 14. https://arxiv.org/abs/2503.17473 · 15. https://pubmed.ncbi.nlm.nih.gov/42932588/ ·
16. https://pubmed.ncbi.nlm.nih.gov/41343858/ · 17. https://pubmed.ncbi.nlm.nih.gov/43097719/ · 18. https://pubmed.ncbi.nlm.nih.gov/27855740/ ·
19. https://pubmed.ncbi.nlm.nih.gov/43149380/
