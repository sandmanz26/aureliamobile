# Open questions for the business owner

**One list, for the product owner to ask from.** Compiled 4 Dec 2026 (J268) from
`docs/briefs/EUGENE-CONTEXT.md` §0 (A1–A80), the Open items table in
`docs/WORK-JOURNAL.md`, HANDOFF §4 and §14, the briefs and research of
1–4 Dec, and a fresh check of every workbook in `docs/briefs/` (the coverage
table is at the end).

How to read an entry: **Ask** is ready to paste. **Today** is what exists now.
**Why** is what his answer unblocks or changes. **Default** is what we do if he
does not answer. Priority: **Blocking** (work is stuck), **Important** (we are
guessing), **Nice** (would improve it).

Already answered, so not asked again: who leads design and brand on the product
owner's side (J266); approval boxes (he decides in chat, J249); "Business is
business", B2C/B2B inside Business (A77); the 2.0 tree as the structure (J244);
universal IDs `FUNCTION-LAYER-NNN` + legacy id, max 4 words, Outcome / Mechanism /
Method / Technique / Skill meanings (his 1 Dec answers); one universal naming
(D8), Brand media for marketing (D9), knowledge tree per function (D10),
before/after page per version (D11), which are his own words; Challenges out of
the MVP (A64); the Vimeo videos skipped (J171).

---

## Top 5 to ask first

| # | ID | In one line | Why first |
| --- | --- | --- | --- |
| 1 | FILE-1 | Send the files promised but never received (script atlas sheet, persona screenshots, OnScripts simulation sheet, Gemini chats) | Script steps 11–16, persona work and the per-1,000 lens are waiting on them |
| 2 | AKP-1 | Marketing: its own function, or inside Brand? | His 1 Dec answer and his 2 Dec "4 functions" contradict each other; every Brand/Marketing count depends on it |
| 3 | CH-1 | Sleep takes 65 days in our model, 10 in his mock-up: which is right? | The Coach Planner, the chapter cost and the app's promise all read this number |
| 4 | BIZ-1 | Feature lock for API v1 and the 10 metrics: can he sign off a one-page list? | The backend cannot be planned without it (O54, O46) |
| 5 | AUD-1 | Do his 195 persona clusters replace our 15 life situations, or sit above them? (and the duplicate names) | Decides how the Personas page and the buyer agents are built from here |

### WhatsApp-ready (copy as is)

```
Hi! Five quick questions so we can keep moving:

1) Files: could you send (a) the Script Atlas Google Sheet (as .xlsx), (b) the persona screenshots you mentioned, (c) the "simulation" sheet linked from OnScripts in Audience CNN, and (d) the Gemini chats (a shared link we can open, or an export)? The Gemini and Google Doc links we had never opened for us.

2) Marketing: on 1 Dec you said Marketing should be its own function (MK-), not inside Brand. On 2 Dec you said "4 functions: wellness, product, business, brand". Which one do we lock: 4 functions with Marketing inside Brand, or 5 with Marketing separate?

3) Chapters: with real listening (mood chapters once, habit and skill chapters 2-3 times) our model says bad-to-good sleep takes about 65 days at 15 min a day. Your mock-up says 28 chapters, 150 min, 10 days. Is 10 days a target to design towards, or should the plan show our 65?

4) Feature lock: can you sign off a one-page list of what the first backend (API v1) must serve, plus the 10 metrics we track? After that new ideas go to a backlog. We'll send the draft list.

5) Audience CNN: should your 195 persona clusters replace our 15 life situations, or sit above them as the targeting layer? And 20 cluster names appear twice (e.g. P003/P004): duplicates, or two variants?
```

---

## 1 · Files and data he promised

### FILE-1 · The script atlas sheet
- **Ask:** "Can you send the Script Atlas Google Sheet as an .xlsx? We have PathAtlas, but Script steps 11–16 still read from our drafts."
- **Today:** PathAtlas and the PATH layer workbook are imported (737 Wellness AKPs). /admin/session-builder shows Script steps 11–16 as Partly / Missing. The BAR/ELEMENTS workbook has a `ScriptAtlas` tab (73 rows of component descriptions), not the atlas data.
- **Why:** the Script steps are the core of a session; without his atlas we keep our own rules there.
- **Default:** keep our drafted Script rules, labelled "ours".
- **Priority:** Blocking.

### FILE-2 · Persona screenshots
- **Ask:** "You mentioned persona screenshots to come. Are they still coming, or is Audience CNN what you meant?"
- **Today:** never arrived (A57). Audience CNN arrived on 4 Dec and may be the same thing.
- **Why:** closes A57, or tells us what else to expect for the persona system.
- **Default:** treat Audience CNN as the persona source and close A57.
- **Priority:** Important.

### FILE-3 · The OnScripts "simulation" sheet
- **Ask:** "The OnScripts tab in Audience CNN links to a 'simulation' sheet. Can we have it?"
- **Today:** the link is not readable for us; the 11 script examples are on /admin/personas.
- **Why:** it probably shows how a script changes per segment type, which is what the script step needs.
- **Default:** keep the 11 examples only.
- **Priority:** Important.

### FILE-4 · The Gemini chats, the Gemini deck and the Google Doc
- **Ask:** "The Gemini links (your last 10 chats, and the deck) and the Google Doc never opened for us. Could you export them as PDF or text?"
- **Today:** A59 (the per-1,000 lens) says "read his Gemini chat"; not done because the link is private.
- **Why:** the per-1,000 metrics (A59) are not built partly because the reasoning behind them is in those chats.
- **Default:** build the per-1,000 lens from his WhatsApp text alone.
- **Priority:** Important.

### FILE-5 · The 2025 backend code
- **Ask:** "The 2025 wiki lists features as implemented, so there is a 2025 codebase. Can we get the repository (or access)?" Also: "Should we still get access to the old knowledge-base repository?"
- **Today:** three 2025 documents with prompts and data shapes, no code (O31). The knowledge-base repo is not reachable (O33).
- **Why:** decides what we port and what the backend writes from zero.
- **Default:** the backend is written from our API contract; the 2025 docs are reference only.
- **Priority:** Important.

### FILE-6 · The ~120,000 AKPs and the entity model
- **Ask:** "Do the ~120,000 AKPs exist as data somewhere (a sheet, Notion, a database)? And can you share the Notion entity model?"
- **Today:** 4,058 AKPs in the admin (his workbooks + our drafts). Entities as gateways to AKPs are not mapped (A38).
- **Why:** if they exist we import instead of drafting; if not, 120,000 is a target.
- **Default:** treat 120,000 as his thesis (labelled), grow from 4,058.
- **Priority:** Important.

### FILE-7 · His list of Product's 18 dimensions
- **Ask:** "Your UI/UX sheet has 13 product dimensions; the prototype says 18. Which 5 are missing?"
- **Today:** we added 5 dimensions ourselves, marked "his list not received".
- **Why:** replaces 5 of our guesses with his.
- **Default:** keep our 5, labelled ours.
- **Priority:** Nice.

### FILE-8 · Empty or half-filled tabs
- **Ask:** "A few tabs arrived empty: GoldenChip (Audience CNN), DUAL (Deeksha). And Behavioural States cover only 21 of 195 clusters. Are more coming, or should we draft the rest as ours?"
- **Today:** see the coverage table below.
- **Why:** tells us whether to wait or draft.
- **Default:** draft the missing behavioural states, marked "ours, to review".
- **Priority:** Nice.

### FILE-9 · Brand references for the design system
- **Ask:** "For the brand section of the design system (Kayak / Momondo + our app): which screens or principles from them do you mean? Screenshots are enough."
- **Today:** A61 received, not built.
- **Why:** "like Kayak" can mean layout, colour, tone or icons; we would guess.
- **Default:** take tone and clarity principles only, keep the Figma tokens.
- **Priority:** Nice.

---

## 2 · AKP structure and naming

### AKP-1 · Marketing: own function or inside Brand (D2)
- **Ask:** see top 5, question 2.
- **Today:** Marketing mechanics are an MK- group inside Brand (approval checklist: "his call open"). His 1 Dec answer #3 says a separate Marketing (or Growth) function; his 2 Dec message says 4 functions + Analysis.
- **Why:** changes the function count, IDs (MK- vs BR-) and every count on /admin/akp-proposal-2 and /admin/akps.
- **Default:** 4 functions, Marketing inside Brand with MK- ids (no data change either way; it is a grouping).
- **Priority:** Blocking.

### AKP-2 · "Dimension" as a level
- **Ask:** "On 1 Dec you said to drop 'Dimension' as a level (Function → Layer → AKP). The 2.0 tree you liked has Function → Dimension → Layer → AKP. Keep the Dimension level?"
- **Today:** 2.0 tree is canonical; every AKP has `uDimension`.
- **Why:** the two answers conflict; we follow the later one until told.
- **Default:** keep Dimension (the tree he liked on 4 Dec).
- **Priority:** Important.

### AKP-3 · Confirm the remaining proposal decisions D1–D7 in one yes
- **Ask:** "Are these OK as one package? Four functions + Analysis; one AKP shape for every function; media as a tag; Identity as person context, not AKPs; 16 build steps → 8; add columns, delete nothing."
- **Today:** /admin/akp-proposal-2. Only D6 (16 → 8) is unbuilt; the 8-field shape (D3) is on goals only.
- **Why:** D6 changes How a session is built; D3 means filling `transition` and `example` on 4,058 AKPs.
- **Default:** keep as proposed; build D6 next.
- **Priority:** Important.

### AKP-4 · Frameworks as Method
- **Ask:** "We filed PathAtlas frameworks under Method (strategy). Should frameworks be Method or Mechanism (causal driver)?"
- **Today:** 737 PathAtlas AKPs imported, frameworks as Method.
- **Why:** moves about 200 AKPs between layers and changes Path step counts.
- **Default:** Method.
- **Priority:** Important.

### AKP-5 · Our technique ↔ framework matching
- **Ask:** "PathAtlas has no column linking a technique to a framework, so we matched them by shared words. Is there a real link, or is our matching OK?"
- **Today:** the rule is ours, in `akpImport.ts`.
- **Why:** word matching can pair the wrong technique with a framework inside a session.
- **Default:** keep word matching, labelled ours.
- **Priority:** Important.

### AKP-6 · Audience Emotions as Buyer StateFlips
- **Ask:** "We read Audience Emotions & States (e.g. Skepticism → Trust) as Buyer StateFlips, per your 1 Dec answer. Right?"
- **Today:** imported that way (U183).
- **Why:** confirms the buyer side of the one StateFlip object.
- **Default:** keep.
- **Priority:** Nice.

### AKP-7 · Foundation 1,000 recompute
- **Ask:** "The Foundation 1,000 was picked from the 3,106 before your PathAtlas and Brand imports. Recompute it over all 4,058, or keep it as is?"
- **Today:** the 952 imported AKPs are not in it.
- **Why:** his own data is outside the foundation we told him about.
- **Default:** recompute, his rows first.
- **Priority:** Important.

### AKP-8 · 994 names longer than 4 words
- **Ask:** "994 AKP names break your 4-word rule. Shall we shorten them (old name kept), or do you want to do the naming pass?"
- **Today:** reported only, nothing renamed (`nameOk`).
- **Why:** renaming his own sheet rows needs his yes.
- **Default:** shorten our drafted names only; leave his.
- **Priority:** Nice.

### AKP-9 · Who reviews the drafted AKPs
- **Ask:** "About 2,500 AKPs and the 125 StateFlips are drafted by us. Will you (or someone you name) review them in the admin, and which first?"
- **Today:** 0 reviewed; editable in /admin/akps and /admin/stateflips.
- **Why:** nothing is "his" until reviewed; the Foundation 1,000 rests on drafts.
- **Default:** the sleep StateFlip's AKPs first.
- **Priority:** Important.

---

## 3 · Chapters and the Coach Planner

### CH-1 · Days to flip: our 65 vs his 10
- **Ask:** see top 5, question 3.
- **Today:** /admin/chapters and design v7 (/admin/versions/v7): sleep 42 chapters, 85 listens, 591 min, 65 days at 15 min a day. His mock-up: 28 chapters, 150 min, 10 days.
- **Why:** the planner promise, chapter cost and "days to flip" all depend on it.
- **Default:** show our number, labelled "Predicted by Aurelia's model".
- **Priority:** Blocking.

### CH-2 · Apply the repetition rules
- **Ask:** "From fitness, martial arts and sleep research we drafted six rules (rest day each week, easier first week, every 4th week lighter). They make sleep 79 days instead of 65. Apply them?"
- **Today:** modelled on staging (A76, Admin → Chapters → Repetition; `docs/research/chapter-repetition-model.md`): at 15 min and 6 days a week, sleep 71 days vs 75 linear, chance 56% vs 54%. Not applied to the live plan; the question is now whether to make it the live plan.
- **Why:** makes the plan more realistic but longer.
- **Default:** apply R1–R4, skip the deload weeks until real data.
- **Priority:** Important.

### CH-3 · One check-in or two
- **Ask:** "The planner has its own check-in and the app has a daily check-in. Merge them into one?"
- **Today:** two separate check-ins in v7.
- **Why:** two questions a day for the same feeling is friction.
- **Default:** merge into the daily check-in.
- **Priority:** Important.

### CH-4 · Calendar access
- **Ask:** "To plan around busy days the planner needs the user's calendar. Ask for calendar access, or let the user mark busy days by hand?"
- **Today:** busy days are simulated; reminders are an .ics file.
- **Why:** calendar access is a permission and privacy step.
- **Default:** manual busy days first; calendar access later, opt-in.
- **Priority:** Nice.

### CH-5 · Uplift per chapter
- **Ask:** "Today uplift differs only by layer (mood / habit / skill), not by chapter version. Is that enough for now, or do you need a per-version prediction?"
- **Today:** A52 open; one cost per chapter.
- **Why:** per-version uplift needs tournament data that does not exist yet.
- **Default:** per layer until real check-ins.
- **Priority:** Nice.

---

## 4 · Media production

### MED-1 · Words per minute
- **Ask:** "The chapter prompt says 105 words a minute, the voice AKP says 110. Which?"
- **Today:** both in the data; /admin/session-builder.
- **Why:** sets chapter length and TTS cost.
- **Default:** 105.
- **Priority:** Nice.

### MED-2 · One voice per journey
- **Ask:** "Does a person keep one voice for the whole journey, or can it change per chapter?"
- **Today:** no casting rule (Voice step 1 "missing").
- **Why:** decides the casting step and the voice catalogue.
- **Default:** one voice per journey, changeable by the user.
- **Priority:** Important.

### MED-3 · Music licence
- **Ask:** "Generated music, licensed library, or both? Who holds the licence?"
- **Today:** nothing generates media yet.
- **Why:** licence terms limit marketing reuse (Brand pipeline).
- **Default:** generated music with a commercial licence.
- **Priority:** Important.

### MED-4 · Video in wellness chapters
- **Ask:** "Do any wellness chapters get video, or is video for marketing (Brand) only?"
- **Today:** the Video steps exist for both; video was 37% of the 2025 cost.
- **Why:** the biggest cost line.
- **Default:** audio + still images for wellness; video for Brand only.
- **Priority:** Important.

### MED-5 · Brand AKPs for the media steps
- **Ask:** "13 media steps have no Brand AKP from your workbook (Music has only Styles & Tones). Will you send Brand rows for voice, music, image and video, or should we draft them?"
- **Today:** Brand media counts in the approval checklist; the Brand toggle on /admin/session-builder.
- **Why:** the Brand pipeline runs on Wellness rules there.
- **Default:** draft them, marked ours.
- **Priority:** Nice.

---

## 5 · Personas and Audience CNN

### AUD-1 · Clusters vs our life situations, and duplicates
- **Ask:** see top 5, question 5.
- **Today:** /admin/personas → Audience CNN: 215 rows merged into 195 clusters; 20 names repeat with two ids.
- **Why:** decides the Personas structure and what buyer agents are built from.
- **Default:** clusters sit above life situations as the targeting layer; duplicates merged (both ids kept).
- **In use since 4 Dec (persona set v5, staging):** 1,000 people generated FROM his 195 clusters, each borrowing a v4 person as its body; the 20 repeated names are one cluster with both ids kept, its people alternating ids. If he says "replace", the v4 life situation drops out of each person; see `docs/briefs/2026-12-04-persona-v5-assumptions.md`.
- **Priority:** Blocking.

### AUD-2 · Entropy Gain and Utility Index
- **Ask:** "What do Entropy Gain and Utility Index mean, how were they computed, and should they rank clusters (and PathAtlas methods)?"
- **Today:** shown as numbers; since persona set v5 (staging) they weight how many people each cluster gets: 0.5 + 0.5 × their mean, scaled 0–1 over the 195 clusters, times the segment's share of his rows (4–7 people per cluster). They appear in PathAtlas too.
- **Why:** if they are a ranking, the tournament and planner should use them.
- **Default:** display only, except the v5 allocation above (labelled an assumption).
- **Priority:** Important.

### AUD-3 · Onboarding ids that do not match
- **Ask:** "OnUsers links to A021 Stress Levels and A028 Life Goals; in Segments those are A022 and A031, and B024/B025 are missing. Which is right?"
- **Today:** shown as in the sheet.
- **Why:** onboarding must place a user in the right type.
- **Default:** trust the Segments tab. Persona set v5 links questions to types by name, so the ids do not matter there; the placement rule (three answers per type, ties by a priority list) is ours, because his sheet says which type a question fills but not how a person is placed. Can he send his placement logic?
- **Priority:** Important.

### AUD-4 · BS 2 categories
- **Ask:** "Are BS 2's 50 behaviour categories a second axis for every cluster (how they behave in a session)?"
- **Default:** treat as a session-behaviour axis. Since persona set v5 it is also the vocabulary for drafted behavioural states (ours, a fixed template) for the 174 clusters his Behavioral States tab does not cover. **Priority:** Nice.

### AUD-5 · Our mapping
- **Ask:** "We mapped each cluster to a wellness dimension and B2C/B2B/B2B2C. Can you correct any that are wrong on the page?"
- **Today:** all marked "ours, to review" (MEN 84, EMO 33, REL 28, PHY 38, SPI 12).
- **Default:** keep. **Priority:** Nice.

### AUD-6 · Each persona as its own AI system
- **Ask:** "What should 'each persona as its own AI system' do that today's persona (12 identity dimensions + a mindspace) does not?"
- **Today:** A25 partial.
- **Why:** we do not know what to build next for it.
- **Default:** wait. **Priority:** Nice.

---

## 6 · Metrics, analytics and Google Analytics

### MET-1 · The 10 metrics (O46)
- **Ask:** "Do you approve the 10 metrics shortlist? We'll then track them in reports and the funnel."
- **Today:** `docs/briefs/2026-11-23-measurement-system-review.md`; records disagree whether they were approved.
- **Why:** one metric dictionary for funnel, agents and reports (O55).
- **Default:** use the shortlist as approved.
- **Priority:** Blocking (asked together with BIZ-1).

### MET-2 · Funnel targets (O48)
- **Ask:** "Our default targets: activation 70%, own session finished 60%, feels better 60%, Plus 15%, back after a week 15%. Change any?"
- **Default:** keep. **Priority:** Important.

### MET-3 · WHO-5 as the outcome measure (O21)
- **Ask:** "WHO-5 at the start and every two weeks as the well-being measure. OK?"
- **Why:** the therapeutic line (A53) needs one measure.
- **Default:** WHO-5. **Priority:** Important.

### GA-1 · GA4 or cookieless
- **Ask:** "Google Analytics 4, or a cookieless tool (Plausible / Fathom) for the landing pages?"
- **Today:** no analytics tag; our own click insights in the app (`docs/research/google-analytics-vs-admin.md`).
- **Why:** decides consent banner and cost. **Default:** GA4 on landings only. **Priority:** Important.

### GA-2 · Property and owner
- **Ask:** "Which Google account owns the GA4 property, and what is the measurement ID?" **Default:** none until given. **Priority:** Important.

### GA-3 · Consent
- **Ask:** "Add a consent banner (EU/UK at least) and update the privacy policy?" **Default:** yes, banner before any tag. **Priority:** Important.

### GA-4 · Which pages
- **Ask:** "Landing pages only, or the app's public front door too?" **Default:** landings only; therapeutic data never goes to Google. **Priority:** Nice.

### GA-5 · Which conversions
- **Ask:** "Which conversions count for ads: lead, sign-up, purchase?" **Default:** lead + sign-up. **Priority:** Nice.

### GA-6 · One site or both
- **Ask:** "Staging and production share one security policy file. Enable GA on production only?"
- **Why:** needs a config split before a tag can be added. **Default:** production only. **Priority:** Nice.

---

## 7 · Business, retreat and pricing

### BIZ-1 · Feature lock for API v1 (O54)
- **Ask:** see top 5, question 4.
- **Today:** API contract v2 (12 endpoints); no lock; asks still arrive weekly.
- **Why:** the backend cannot be sized or planned against a moving list.
- **Default:** the Pilot slice in the contract.
- **Priority:** Blocking.

### BIZ-2 · Retreat-in-a-Box questions (O45)
- **Ask:** "Who is the prototype for, who are the founding creators, what is in the box, what does €19.99 include, and how does the curriculum map to the 8-week journey?"
- **Today:** `docs/briefs/2026-11-23-retreat-in-a-box-reading.md`; landings 1–4 on staging.
- **Why:** the landings, the retreat funnel and the event cost (A8) wait on it.
- **Default:** keep the landings as ideation. **Priority:** Important.

### BIZ-3 · B2B2C Phase 0 and pilot market (O49)
- **Ask:** "Approve Phase 0 (buyer agents on the retreat at €19.99 vs €39, 5–10 creator interviews, claims pack) and pick the pilot market?" **Default:** wait. **Priority:** Important.

### BIZ-4 · Retreat as an event (A8)
- **Ask:** "For costing the AI retreat as an event: where, how many people, how many days?" **Default:** not costed. **Priority:** Nice.

### BIZ-5 · Aurelia Pro / corporate (A35, O32)
- **Ask:** "Do you want a short exploration of a corporate (employer pays) version now, or after the pilot?" **Default:** after the pilot. **Priority:** Nice.

### BIZ-6 · Prediction model for Product and Business (A51)
- **Ask:** "A real prediction for Product and Business needs real usage. OK to show 'share of target reached' until the pilot?" **Default:** yes. **Priority:** Nice.

---

## 8 · Product direction and competitor ideas

### PRD-1 · Which competitor ideas first
- **Ask:** "From Calm, Headspace and Waking Up, which do we take first? (a) a fixed first chapter that teaches why it works, (b) free if you cannot afford it, (c) sleep-first, (d) clear 'not a therapist' boundaries and crisis routing, (e) reminder before a trial converts and one-tap cancel, (f) an employer evidence pack."
- **Today:** /admin/reports/competitors (staging).
- **Default:** (d) and (e) first (safety and trust), then (a).
- **Priority:** Important.

### PRD-2 · Feature cards from Transition Logic (A58)
- **Ask:** "Shall we turn your 'Example 2 Transition Logic' nudges (e.g. The Probability Ghost) into the first product feature cards?" **Default:** yes, after the feature lock. **Priority:** Nice.

### PRD-3 · Tournaments (A47, A50)
- **Ask:** "AI-model tournaments (suppliers compete on quality vs cost) and AKP champions need real runs. OK to build them as a simulation now, labelled, and real once the backend runs?" **Default:** yes. **Priority:** Nice.

### PRD-4 · Insight Timer quick wins on mobile (A18)
- **Ask:** "The mobile layout is frozen. Do you want the Insight Timer quick wins (help-now link, check-in once a day, never-paid rewind) on mobile?" **Default:** no mobile change. **Priority:** Nice.

### PRD-5 · Open process asks (A32–A36, A15, A16)
- **Ask:** "Still wanted: an AI speed/quality appendix (30–60 s, Spotify-level), the 2025 backend story in the wiki, Digital Retreats in the wiki, cross-split dialogues as a rule, a Wiki v2? And which icon needs correcting?" **Default:** parked until he names one. **Priority:** Nice.

---

## 9 · Words (vocabulary)

### VOC-1 · Rename the chapter "layer"
- **Ask:** "'Layer' means two things: AKP depth (Outcome → Skill) and a chapter's stage (Mood / Habit / Skill). Can we call the chapter one 'Phase'?"
- **Today:** proposed as "Stage" (J254), but his 1 Dec answer reserves "Stage" for compute stages 1–3. So we propose **Phase**.
- **Default:** Phase. **Priority:** Important.

### VOC-2 · Split "dimension"
- **Ask:** "'Dimension' has four meanings. OK to say Area (the 5 wellness areas), Branch (AKP tree), Identity trait (the 12 persona dimensions) and Product dimension (the UI/UX sheet)?"
- **Default:** use these labels in the admin; keep "dimension" in data. **Priority:** Nice.

---

## 10 · Release and process

### REL-1 · What goes to production
- **Ask (product owner decides; tell him what he sees where):** "Every admin page is on production since 4 Dec (U200). Still on staging only: the app's design v6 (Data sources) and v7 (Coach Planner), and persona set v5. Should production show any of them?"
- **Today:** production moves only on request; the product owner says the app (mobile) stays as is on production.
- **Default:** nothing moves. **Priority:** Important.

### REL-2 · Two process rules (A55, A56)
- **Ask:** "OK to write as rules: every update names the MVP metric it targets; every product change says how it was tested with real users?" **Default:** yes. **Priority:** Nice.

---

**Total: 58 questions** (FILE 9, AKP 9, CH 5, MED 5, AUD 6, MET 3, GA 6, BIZ 6, PRD 5, VOC 2, REL 2; the D1–D7 package counts as one).

---

## 11 · API Hub, tournament, Command Center and buyer agent (added J272)

| ID | Question to paste | Context | Why we ask | Our default | Priority |
| --- | --- | --- | --- | --- | --- |
| HUB-1 | Which AI suppliers do you actually want accounts with (script, voice, music, image, video)? | /admin/api-hub lists 22 suppliers; none is called yet. | Integration checklists stay "to confirm" until real accounts exist; the backend needs keys. | Claude for script, ElevenLabs or OpenAI for voice, generated music with a commercial licence (Stable Audio, the API Hub default), FLUX for image, no video. | Important |
| HUB-2 | For the model tournament, is quality 70 : cost 30 the right weight, and may an AI judge count as an early quality signal? | Tournament section on /admin/api-hub, weights are ours. | Decides which supplier wins each task and the cost per StateFlip. | 70/30, AI judge 20% until real users exist. | Nice to know |
| HUB-3 | Music: AI-generated with a commercial licence, or a licensed library? Is video out of the MVP chapters? | Media frameworks + API Hub. | Licence terms and cost per chapter depend on it. | Generated music with a commercial licence (same as MED-3); no video in wellness chapters. | Important |
| CC-1 | Who reviews AKPs, and should we start with the 104 Foundation AKPs behind the Command Center's MVP set? | /admin/command-center: 339 AKPs needed, 0 reviewed. | Review is the main launch blocker. | Start with those 104. | Blocking |
| CC-2 | Your 10,087 AKPs: which families are in it that our 4,058 do not have? | Command Center states both numbers. | We may be missing whole groups. | Keep 4,058 until the data arrives. | Important |
| CC-3 | Should buyer-agent runs feed the feature ranking (11 of 13 lifts are assumptions today)? | AI brain feature ranking, Command Center. | Turns assumed lifts into simulated evidence. | Yes, from buyer agent v2. | Nice to know |
| BUY-1 | Buyer agent v2 says the top objection is "not in my language". Which languages first? | /admin/reports/buyer-agent → v2 (simulated). | Localisation could be the biggest conversion lever. | Indonesian after English. | Important |

## Appendix · Coverage of his data (J268 check)

Every file in `docs/briefs/`: 53 entries (11 .xlsx, 5 .pdf, 32 .md, 1 .webp, 4 screenshot folders with 56 images). No .txt. All .xlsx read with zipfile + XML (shared and inline strings). Used = read by `scripts/akp/extract.py`, `scripts/audience/extract.py` or cited in `src/admin/data/`.

| File / tab | Rows | Used where | Gap |
| --- | --- | --- | --- |
| **DOJO** `2026-11-26-dojo-objective-learning.xlsx` | | | |
| VES_C / VES_M | 54 / 14 | extract.py (7 chakras, meridians) → AKPs | — |
| DOJO_C / DOJO_M | 67 / 102 | extract.py concepts → AKPs; DOJO_LINKS in sleep plan | — |
| DOJO_C_Duals | 618 | extract.py duals → AKPs | — |
| DB-skills | 57 | extract.py skills → AKPs | — |
| Objective Learning System KB | 39 | cited in stateFlips.ts (layer source) | not imported as rows |
| Causal layering | 59 | cited (akps.ts, sleep plan, Big picture) | not imported as rows |
| Causal Layer FInal / Final M, worksheet | 136 / 35 / 22 | — | **not used** |
| CasualNets, Sheet19 | 8 / 18 | — | **not used** (overlaps KB tab) |
| DOJO_C_Naunces, DOJO_M_Duals, DOJO_M_Naunces | 81 / 99 / 99 | — | **not used** (nuances = third level under duals) |
| SystemComponents | 13 | — | **not used** |
| **Brand & Marketing** `2026-12-01-akp-brand-marketing.xlsx` | | | |
| 13 AKP tabs (Brand outcomes … Dynamic Parameters) | 230 | extract.py → 215 Brand AKPs (U183) | — |
| ReadMe | 37 | his type counts in akps.ts / aiBrain.ts | — |
| copy  paste | 927 | the script_to_marketing pipeline | — |
| **PathAtlas** `2026-12-03-pathatlas-cnn.xlsx` | | | |
| Category, Category <> Methods, Methods <> Techniques, Techniques <> CategoryFramework, Cat <> Frameworks, SubCategoryView, CategoryScriptEnhancements | 19 / 407 / 169 / 11 / 218 / 11 / 20 | all read → 737 Wellness AKPs | Entropy/Utility unexplained (AUD-2); no technique↔framework link (AKP-5) |
| **PATH layers** `2026-12-03-wellness-script-layer-differentiation-path.xlsx` Sheet1 | 4 | extract.py `layers` (P-layers) | — |
| **Audience CNN** `2026-12-04-audience-cnn.xlsx` | | | |
| Segments, PersonaClusters, Behavioral States, BS 2, OnUsers, OnScripts, Sheet7, DB, notes, Sheet9 | 45 / 216 / 140 / 51 / 16 / 14 / 28 / 4 / 117 / 5 | scripts/audience/extract.py → /admin/personas | states for 21 of 195 clusters; id mismatches (AUD-3); simulation sheet missing (FILE-3) |
| GoldenChip | 0 | — | **empty** |
| **UI/UX Product AKPs** `2026-11-27-uiux-product-akps.xlsx` | | | |
| 13 dimension tabs + Grand | 117 + 14 | extract.py → 596 PR- AKPs | 5 of 18 dimensions not received (FILE-7) |
| Logic | 19 | logic layers 0–4 in extract.py (hand-mapped) | — |
| EXAMPLE, Example 2 Transition Logic | 26 / 62 | — | **not used** (A58 open) |
| CHECKLIST DP1 – DP8 | 25 | — | **not used** (DP ids only appear as AKP ids) |
| **Grand 4 layers** `2026-11-27-grand-4-layers-akp-master-knowledge.xlsx` Sheet1 | 50 | extract.py `grand4` (modality × layer roles) | — |
| **Wellness Identity** `2026-11-27-wellness-identity-akp-first-view.xlsx` Grand / Light | 13 / 36 | extract.py → identity AKPs, personas | — |
| Sheet3 (LUNASOL) | 6 | — | **not used** |
| **Deeksha** `2026-11-27-deeksha-objective-learning.xlsx` 12P / UN | 17 / 152 | extract.py pillars + 151 universal needs | 4 + 11 pillar structure not shown (A26) |
| DUAL, Sheet3 | 0 / 0 | — | **empty** |
| **BAR / ELEMENTS** `2026-11-27-bar-elements-operating-model.xlsx` | | | |
| BARS, ELEMENTS, Frameworks KB | 19 / 32 / 51 | extract.py → AKPs | — |
| Cascading logic, Wellness Script Assessment, CFAM | 66 / 31 / 79 | read by hand into sessionBuilder.ts | — |
| MetaAtlas, DBs - MetaAtlas, MetaModularCommands, KB expansion, Ontology Layer, SESA, Sheet26, PathAltlas, UI - PathAtlas, ScriptAtlas, In-sessin Metrics, Meta/Path/Script Atlas Metric, DOJO-GO (3 tabs), ImageVideo PromptStrcture, Sheet6–8, Sheet13–14, Sheet31 | ~1,100 | — | **not used** (architecture notes; ScriptAtlas is descriptions, not the atlas: FILE-1) |
| **Measurement system** `2025-measurement-system.xlsx` (Wellness, User Experince, Business, IVAN, Sheets) | 252 | read for the 10-metric review; cited in buyerRunV5.ts | metrics not approved (MET-1) |
| **PDFs**: AI vision 2025, Retreat-in-a-Box ×2, MVP Causal AI admin spec, Notion wiki | 5 | read as text into briefs | — |

**Promised, never received:** persona screenshots (A57), the script atlas Google Sheet (Script steps 11–16), the OnScripts "simulation" sheet, the Gemini chats / deck and the Google Doc (A59), the 2025 backend repository (O31), the ~120,000 AKPs as data and the Notion entity model (A24, A38), Product's 5 extra dimensions (A40), Figma Make code (A46, parked), retreat event details (A8), the icon detail (A16).

**Not used, worth a decision:** the DOJO nuances and meridian duals (~280 rows) could deepen the duals already imported; the UI/UX Transition Logic and DP checklist are ready-made feature cards (PRD-2). The BAR/ELEMENTS architecture tabs describe the 2025 system and are reference, not data.
