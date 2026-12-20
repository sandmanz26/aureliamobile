# Foundation audit: the Monday commitment, every ask, harmony and presentation (28 Nov 2026)

**Read-only audit; no code changed.** Branch `web_app`, HEAD `1c1531c` (U160 / J216). Written from six seats at once: head of product, head of design, wellness expert, head of engineering, head of UX and head of copy. The product owner wants a foundation that becomes the knowledge base, and no more misses. Every finding names a file or route and a concrete fix.

**How it was checked.**
- **Read in full:** `EUGENE-CONTEXT.md` (§0 A1–A46, timeline rows 1–49, §4–§7); every `docs/briefs/*.md`; the spec PDF as text (§3 three-line metrics, §5 five worlds, §6 equations); the screenshots in `2026-11-27-chat-chapters-akp/`, in particular 2 (the card he circled) and 19 (the triangle he circled).
- **Code:** `src/admin/AdminLayout.tsx` (NAV2), every AI brain and Reports page, the data modules named in the brief, `src/guides/`, `docs/api/v2/`, `docs/akp/`, `docs/how-aurelia-heals/`.
- **Live numbers:** worked out by bundling the data modules and running them in Node (`aiBrain`, `stateFlipFormulas`, `stateFlipCosts`, `costModel.goal`, `metricLines`, `akps`, `buyerRunV5`–`V9`, `businessFunnel`).
- **Rendered pages:** a staging-like build (`VERCEL_ENV=preview`, branch `web_app`), served with `vite preview` and walked with Playwright at 1440 px in dark mode, Summary and Detail tabs, 19 routes. The text, word count, page height and screenshots were captured. There were no page errors. The server was stopped afterwards.

**Words.** "He" and "the business owner" mean Eugene. "Owner" means the product owner. A **StateFlip** is one bad → good change. A **chapter** is one audio sitting.

---

## 0. The one-paragraph verdict

Everything on the Monday list exists somewhere in the admin, but **only one of the six items is complete as he would read it** (item 2, sleep in detail).
- The other five are partial.
- In three of them the cause is **disagreement between pages, not missing work**.
- **The card he circled on 26 Nov is unchanged** (screenshot 2: "Sessions until sleep is good 42 … Chance it works 54%", Cost report). It still shows the flat spec numbers and does not link to the explanation that was built on StateFlips. The Cost report headline (**$36.55** per person helped) disagrees with the AI brain and StateFlips (**$26.46**), with the 125-StateFlip average (**$16.33**), with the metric lines (**$27.47**) and with the spec target (**$4.98**).
- **The delivery sheet promised for Monday is stale.** It says 1,046 AKPs, 409 drafted, the "AKP catalogue tab" and "How numbers are made". The live system has 3,106 AKPs, 2,469 of them drafted by us, AKPs on their own page and a rail item called "Number checks".
- **Eight pages that are not reports open with "What this report is for".**

None of this is hard to fix. Section 6 lists ten P0 fixes, about two to three days of work in total.

---

## 1. The Monday list (A42), item by item

Grades: **Complete** (as he would read it), **Partial**, **Missing**.

| # | Committed | Where it is | Grade | What is cut or thin | Fix |
|---|---|---|---|---|---|
| 0 | **Define the first 1k AKPs as foundation** (6h) | `/admin/akps` (`AkpsPage.tsx` → `StateFlipsCatalogue.tsx` `AkpCatalogue`); data `akps.ts` + `generated/akpSource.ts` (`scripts/akp/extract.py`); files `docs/akp/` (README, `akp-v2.xlsx`, CSVs, AKP-ROAST) | **Partial** | (a) There is **no "foundation 1,000"**: the catalogue is 3,106, and nothing marks which 1,000 are the foundation. (b) Only **637 (20.5%) come from his workbooks**; 2,469 are "drafted by us — to review". (c) **0 are reviewed**; every row is `draft`. (d) Brand's 400 are drafted from his ReadMe *type names* while the sheet is still missing (A30). (e) The delivery sheet still says 1,046 / 409 and sends him to "StateFlips → AKP catalogue tab" (`2026-11-30-delivery-sheet.md` rows 1 and §1). (f) Two pages say "about 3,100", hard-coded (`AkpsPage.tsx:17`, `StateFlipsPage.tsx`, `AdminLayout.tsx:284` hint). | Add `foundation: true` to a fixed set in `akps.ts`: the 500 goal AKPs (125 StateFlips + 375 X/Y/Z steps) plus about 500 strategy AKPs **from his sheets**. Pick the latter by coverage: every StateFlip's chapter kit (script, voice, music, image), sleep first, then the most-linked. Show a tile "Foundation 1,000 · N reviewed", a filter chip, a sheet "Foundation" in the xlsx (`scripts/akp/export.py`), and status "reviewed" once the owner signs off. Read every count from `akpSummary()`. 0.5–1 day. |
| 1 | **Graph diagram data over time with therapeutic metrics** (1.5h) | `/admin/stateflips?tab=detail#…` "The group over time: chapter by chapter" (average sleep score, where the group is, what drives each step); `/admin/reports/cost?tab=detail` "Three metric lines" (`metricLines.ts`, `MetricLinesChart.tsx`) | **Partial** | (a) "Time" is **chapters** (StateFlips) or **Causal AI stages 1–3** (metric lines), never weeks; he said "over the time … like cohort view". (b) **The two graphs use different models.** The metric lines run the flat `costModel.goal()` per person and give stage 1 **$27.47** per StateFlip, with **22%** flipped within 8 weeks. The cohort on the same subject uses `stateFlipFormulas` and gives **$26.46** and **49%** in the end. Nothing on screen says the 22% is "within 8 weeks". (c) The Cost report, where he asked, has no link to the cohort graph. (d) Only sleep has a graph; the other 124 StateFlips have numbers only (`StateFlipsCatalogue.tsx` `FlipDetail`: text, no chart). | Add a **weeks axis** under the chapter axis (chapters ÷ that person's chapters a week; the cohort already has `perWeek`). Rebuild `metricLines()` on `sleepCohort(stage)` so stage 1 equals the cohort exactly, and label "flipped within 8 weeks". Put a 120 px sparkline of the cohort in `FlipDetail` for every StateFlip (the cohort function generalises; `flipNumbers` already computes the group). Link the Cost report graph to `#sf-cohort`. 1 day. |
| 2 | **Better explanation and detail for bad to good sleep** (1h) | `/admin/stateflips?tab=detail` "The sleep StateFlip, complete": four check-in markers → score, bad 25 / good 85, X 45 / Y 65 / Z 85 with DOJO links, who has it (92 → 90); wiki `/wiki/heals` (`docs/how-aurelia-heals/HOW-AURELIA-HEALS.md`) | **Complete** (content) | (a) The Summary tab calls chapters "**Audio sessions** to good sleep" while Detail says "Chapters to flip". (b) The 45 / 65 / 85 cut-offs are ours and wait for his answer (delivery sheet Q2). (c) The page is 3,190 words and 7,392 px. (d) The Cost report card still reads "Sessions until sleep is good … +1.43 a session". | Use one word ("chapter") everywhere (see §3.2). Put the four check-in questions and the X → Y → Z ladder as one picture at the top of Summary (§4). Fix the Cost card (P0-1). 2 h. |
| 3 | **Detail how it is calculated** (1h) | `/admin/stateflips?tab=detail#…` "How chapters to flip and chance it works are worked out", with three worked people (`stateFlipFormulas.ts` `personFlip().why`); `/admin/reports/cost` graph nodes (`costModel.ts` `GRAPH_NODES`); `/admin/reports/metrics` | **Partial** | **Two formulas for the same thing are live:** <br>• **Cost report:** chapters = ⌈60 ÷ 1.43⌉ = **42** for everyone; chance = 54% × adherence, capped at **97%**; cost = 42 × $0.47 ÷ 0.54 = **$36.55** (`costModel.ts:417`). <br>• **StateFlips:** a layered uplift (mood 1.6 / habit 1.05 / skill 0.72 × start × acuity), median **34**; chance = 54% × adherence × readiness × severity × fit, kept within 5–**90%**; cost = $0.47 × 27.5 chapters played ÷ 0.488 = **$26.46** (`stateFlipFormulas.ts:119, 250`). <br>• **AI brain** adds a third meaning of "chance": stage chance = min(1, current ÷ target) (`aiBrain.ts:48`), which yields "0.9% chance" headlines. <br>He asked "how do we calculate it… as it's a prediction". Today the answer depends on which page he opens. | Make `stateFlipFormulas` the **only** chance, chapters and cost-per-StateFlip model. `costModel.goal()` keeps the supplier arithmetic and returns cost per chapter; its flat sum is shown as "the spec's flat sum, for comparison". The Cost report's connected graph takes chapters and chance from `personFlip()` for a chosen start. Rename the AI brain metric to "**share of target reached**", not "chance" (§3.1). One "How it is calculated" block, reused on StateFlips, Cost and the wiki. 1 day. |
| 4 | **Adding AKPs to our agent as the main item** (3h; priority and usage "set by the owner") | AKPs on their own rail item (U159); sleep chapter 1 AKP graph (`akpChapterGraph.ts`); `akpAssembly.ts` `chapterKit` / `personalChapter`, used in buyer test 9 (`buyerRunV9.ts`); `/admin/session-builder` (Meta → Path → Script, worked example) | **Partial** | (a) **No agent uses AKPs.** The cockpit chat and the build flow in the app do not read them (`grep -i akp src/chat src/pages` finds nothing but the demo flag). The "agent" that does is the buyer agent (test 9's offer preview). (b) There is no written **AKP → prompt contract**: what the script, voice, music and image calls would receive from a chapter's AKPs. (c) The owner's decision 4.6 (priority and usage) is still open, and the default is not written into the product. (d) "Main item": the rail puts AI brain → **Overview** first and AKPs second, and the AI brain Summary does not mention AKPs. (e) **API v2 lags the catalogue.** `docs/api/v2/general.md:138–139` lists kind `goal, strategy` and link types without `drives` / `measures`; families WN, BZ, BR and AN are missing (code: `akps.ts:28–33`). | Write `docs/akp/AGENT-CONTRACT.md` and render it on How a session is built as "**What the agent receives**": the JSON a build gets from `personalChapter(persona, flip)` (ordered AKP ids, per-medium parameters, the safety contraindications from identity), the prompt template slots it fills, and the default priority rule (goal AKPs choose; strategy AKPs ranked by layer fit, then by link count; contraindications veto). Add a "Try it" picker (persona × StateFlip → the chapter's AKPs and the JSON). Update API v2 enums. Lead the AI brain Summary with an AKP line. 1 day. |
| 5 | **Improve the persona system** (2h) | `/admin/personas` (`PersonasPage.tsx`, `personas/PersonasV4View.tsx`); identity in `personaIdentityV4.ts` (12 Grand dimensions, 30 Light values, mindspace across 4 functions); condition in `personaConditionV4.ts` | **Partial** | (a) **The improvement is invisible until you open one person.** The Wellness Identity and mindspace render only inside the profile drawer (`PersonasV4View.tsx:177–229`). The Summary ("1,000 made-up people from 15 countries…") and the 2,133-word Detail never mention identity, archetypes or mindspace (checked in the rendered text). (b) "**One persona like its own AI system**" (his words, 26 Nov 21.29) is not modelled: identity is a static derivation, with no state, no update rule and no prediction per persona. (c) Two persona sets coexist: 300 (tests 1–7: panels of 10/36/60/100) and 1,000 (tests 8–9, StateFlips), and no page says which number is "the" persona system. (d) The owner's persona screenshots never arrived. (e) A stale comment says "Staging only" (`PersonasV4View.tsx:176`); the flag is on everywhere. | Personas Summary leads with "**1,000 people, each with a 12-part wellness identity and a mindspace for wellness, product, business and brand**". Add an identity panel: archetype mix, a 12-dimension distribution strip, and the share with contraindications. Add a "**This persona as an AI system**" card in the drawer with three rows: State (condition + identity), What updates it (a check-in moves condition by the marker deltas; drift in `meta`), What it predicts (chance, chapters, would-pay from tests 8/9, its chapter's AKPs). Label the 300 set "persona set v2, used by tests 1–7". 1 day. |

**Grades: 1 complete, 5 partial, 0 missing.** The delivery sheet grades five items as Done, Draft or Partial. Its numbers and locations are stale (§3.4).

---

## 2. Every ask, re-verified against the code

"§0 says" is the status in `EUGENE-CONTEXT.md` §0. "Verified" is what the code and the rendered pages show today. **Bold** in the Verified column means §0 is wrong or stale.

| Ask | §0 says | Verified | Evidence | Fix if not done |
|---|---|---|---|---|
| A1 AI brain: P/W/B with metrics, targets, prediction, connected | partly done | Partial | `aiBrain.ts`: the "prediction" is a closeness ratio, min(1, current ÷ target), multiplied together. Brand and Analysis have no target. | Rename to "share of target reached"; add a range forecast per function (low / mid / high from the run spread); draw the triangle with live values (§4). |
| A2 5 dims × top 10 issues, cost bad → good each | done as draft | Done as draft | `stateFlipCosts.ts`: 125 rows and per-dimension cost ($12.26 spiritual … $20.83 physical). | Explain beside it why ours is 3–10× the spec's per world (spec §5: sleep $4.62, mental $1.52). The spec chapter costs $0.059–0.178; our Balanced 10 min costs $0.47. |
| A3 Bad-to-good slider dynamics for every scenario | done | **Partial** | The sliders exist only on the Cost graph, for sleep (`DEFAULT_GOAL`, `CostReportPage.tsx:241`). The per-StateFlip drawer has text numbers and no chart (`StateFlipsCatalogue.tsx:66–135`). | A StateFlip picker (reuse `FlipCombobox`) on the Cost graph; a sparkline cohort in `FlipDetail`. |
| A4 Therapeutic funnel in Product lab | done | Done | `/admin/therapeutic-funnel`. | **Tracker link points to the Wellness map** (`ownerAsks.ts:47`); the status text names "Healing Map". Point it to `/admin/therapeutic-funnel`. |
| A5 Features ranked vs MVP targets; agents populate; x% if x,y,z ship | done as model | **Partial** | `aiBrain.ts:79–106`: 2 of 13 features take their lift from runs (tests 8, 9); 11 are hand-assumed. No run writes to the ranking. | Each run declaration (`runChanges.ts`) emits a feature lift; the ranking reads all runs; each top feature names the human measure that would confirm it. |
| A6 Backend follows product | partly done | Partial | API v2 healing model, 12 endpoints. **It lags AKP v2**: no `measure` kind, no WN/BZ/BR/AN families, no `drives`/`measures` link types. | Update `general.md` §5 and `admin.md` §4.9; add a test that the enums match `akps.ts`. |
| A7 Weekly summary report | done | **Done with a defect** | `aiBrain.ts:206` `weeklyReport()`: "Chance to reach the business targets with the first-chapter preview: **6.7% → 6.7%**". Would-pay is above its 15% target before and after (17.4% → 25.1%), so the capped ratio cannot move. Copy only; no history kept. | When before = after because of the cap, say "already above target (17% → 25% vs 15%)". Keep one dated snapshot a week (KV, as akp-edits). |
| A8 AI retreat as an event: cost it | waiting | Waiting | `retreatFunnel.ts` is digital only. | Ship a costing template with ranges (venue, stay, facilitators, per seat), filled when details arrive. |
| A9 Cost of bad → good across 5 media | done | Done, **inconsistent** | Cost report; $36.55 vs $26.46 vs $16.33 (§3.1). | P0-1, P0-2. |
| A10 Reports with sources, summary first | done | Done | Every page ends with Data sources (`dataSources.ts`). | — |
| A11 B2B2C HTML draft | done | Done (artifact, outside the repo) | — | — |
| A12 Healing Map | in production; citations to verify | Partial | Renamed **Wellness map** (U154); 9 of 45 links research-backed, 36 design sample (rendered summary). | Verify the 9 citations; casing (§3.3). |
| A13 Competitors Calm / Headspace / Waking Up | open | Open | `docs/research/reports/` holds Insight Timer only. | One research round per competitor. |
| A14 GA against admin | open | Open | — | A GA4 event ↔ metric ↔ page map. |
| A15 Wiki v2 unified KB | open | Partial | The glossary and How Aurelia works exist; no unified KB. | §5 of this audit is the spine. |
| A16 Make the icon correct | open | Open | Unclear which icon (`2026-11-24-chat-part0-healing-map.md:51`). | Ask him once, with the 2025 set attached. |
| A17 His thesis in the wiki | open | **Done** | `/wiki/b2b2c/owner-thesis` (`docPages.ts:31`). §0 contradicts A39. | Set to done. |
| A18 Insight Timer quick wins as an app version | needs permission | Waiting | Mobile frozen (CLAUDE.md). | Ask for "Need help now?" only. |
| A19 Feature lock | open | Open (O54) | — | Draft the lock for him to sign. |
| A20 The 10 metrics approved and shown | open | Open | U109 "approved" vs O46 "pending" still contradict. | Decide; then one metric dictionary (§5). |
| A21 Retreat / B2B2C decisions | waiting | Waiting | O45, O49. | — |
| A22 Cohort graph per chapter for the sleep StateFlip | done | Done for sleep | `StateFlipsPage.tsx` cohort; chapter axis only. | Weeks axis; link from Cost (P0-1). |
| A23 Explain "chance it works" | done | **Partial** | Two formulas live (§1 item 3). | P0-2. |
| A24 AKPs, entities, tournaments, Grand 4 layers | done as draft | **Partial** | Catalogue 3,106 (Grand 4 layers read). Entities not mapped (A38). AKP and AI-model tournaments not built (`/admin/session-builder`: "not built"). The tracker link still says "StateFlips (AKPs)". | Link to `/admin/akps`; a tournament page that shows the spec's reward function and prune rules on sample arms, labelled. |
| A25 Personas in 12 Wellness Identity dimensions, own AI system | done | **Partial** | Drawer only; no "own AI system" (§1 item 5). | §1 item 5. |
| A26 Five worlds deepened with Deeksha (4 + 11 pillars, 151 needs) | done as draft | Partial | `stateFlipSummary()`: 54 StateFlips created from a UN, **68** linked to one of 151. HANDOFF U141 says "98 tied to a Deeksha universal need" (record mismatch). The pillar structure is not shown anywhere. | A "Universal needs" tab: 4 → 11 pillars → 151 needs → their StateFlips (and the ones with none). Correct HANDOFF. |
| A27 Objective Learning KB (goals ↔ strategies ↔ script building) | done as draft | Partial | Goal ↔ strategy links done. **BAR / ELEMENTS not imported as data**: the session builder's own next step says "Import the workbook's bars, elements and frameworks as data: three steps depend on it". | Extend `extract.py` with the BARS, ELEMENTS and Frameworks KB tabs. |
| A28 Meta → Path → Script in the admin | done | Done as a map | 16 steps: 9 in part, 7 missing (honest). | Swimlane visual (§4). |
| A29 125 StateFlips | done as draft | Done as draft | `stateFlips.ts`. | Review states per StateFlip. |
| A30 Marketing AKPs sheet | waiting | **Drafted, waiting** | 400 BR- AKPs drafted from the ReadMe types (`akps.ts`). | Status text: "drafted from the ReadMe; the sheet will replace them". |
| A31 Three metric lines + top drivers | done | **Partial** | By stage, not time; built on the flat model, so it disagrees with the cohort (§1 item 1). The tracker link points to Report metrics, not to the Cost report's metric lines. | Rebuild on the cohort; link to `/admin/reports/cost?tab=detail#metric-lines`. |
| A32 AI speed and quality appendix | open | Open, never started (since 13 Nov) | The only "30–60" in `src/` is a CRM row (`commerce.ts:353`). | Half a day: latency per medium from supplier docs, quality bars, as backend goals. |
| A33 2025 backend wiki finish (logo, diagram, story) | open | Open | Needs his files. | Ask in the decisions pack. |
| A34 Feedback project → Digital Retreats | open | Open | No "digital retreat" in `src/guides/content/*.html`. | After the retreat decision (O45). |
| A35 Aurelia Pro sizing | open | Open | Partly in `/wiki/b2b2c/employers`. | A one-page sizing. |
| A36 Cross-split dialogues as a standing rule | open | Open | Not in `AI-KNOWLEDGE.md`, `CLAUDE.md` or `HANDOFF.md`. | 15 min: write the rule in AI-KNOWLEDGE §positions. |
| A37 Admin version of the AKP Graph Explorer | open | **Partial** | `AkpGraph.tsx` (U149): zoom, follow path, drag-to-link, edits. No modality or layer filters in the graph; no health monitor or version history. | Modality and layer filter chips on the graph; a "health" strip (unlinked, unused, drafted). |
| A38 Entities as gateways / Notion entity model | open | Open | No mapping anywhere. | A table: Notion entity → our AKP family / API table. |
| A39 Thesis labelled | done | Done | `/wiki/b2b2c/owner-thesis`. | — |
| A40 One AI brain, 5 functions | partly done | Partial | 5 sections on `/admin/ai-brain`. The rail shows **"Brand · coming soon"** while `/admin/akps` holds 400 Brand AKPs. Analysis has no page. | A "Brand" rail item opening the AKPs page filtered to Brand; Analysis likewise; drop "coming". |
| A41 Base values first, no media | agreed | Agreed | — | — |
| A42 Monday commitment | done for Monday | **Partial** | §1. | §1, P0. |
| A43 AKP depth per function | done as draft | Done as draft | Product 596 / 1,970, Business 304 / 1,680, Brand 400 / 1,847, Wellness 1,443 / 4,590 (`prototypeMap()`). | Say "draft depth, 79% ours" in the headline. |
| A44 Mindspace per persona | done | Done (drawer) | **Tracker link points to "Buyer agent test 8"** (`ownerAsks.ts:37`). | Link `/admin/personas`. |
| A45 UI/UX Product AKPs sheet | sheet saved | **Partial (more than §0 says)** | 596 PR- AKPs with logic layers 0–4, 312 applied to our 8 screens. "Product AKPs write high-precision features" is not done. | A feature card generated from product AKPs (input layer → render). |
| A46 Version thinking (1,328 Figma versions) | parked | Parked | — | A "What changed" admin page from UPDATE-LOG and RELEASES (no Figma). |

**§0 is stale or wrong on 13 asks:** A3, A4, A5, A7, A17, A23, A24, A25, A30, A31, A37, A42, A45. The tracker (`ownerAsks.ts` reads §0 at build) therefore shows him these errors directly. The file's own header is also stale: "Last updated 2026-11-24 … (J168)", while it holds rows to 49 (J201).

### 2.1 Asks in the transcripts that are not in §0

| # | His words (where) | Status | Fix |
|---|---|---|---|
| T1 | "AI models compete (optimal quality and cost)": the **AI-model tournament**, separate from AKP tournaments (`2026-11-27-chat-chapters-akp.md`, 21.16) | Not built; the Cost report has a supplier picker, not a tournament | Add as A47. A sample tournament table using the spec's reward function and prune rules (spec p.5: wu 10, wp 4, wk 1.5, prune at a report rate above 8% or a gap above 0.35), labelled spec. |
| T2 | "In the **API Hub** you can see … all our AI model suppliers" (prototype, 23.03) | Not in the admin as such | A48. The Cost report supplier catalogue as an "API Hub" view per function. |
| T3 | **MVP Market-Fit Command Center**: "use 10,087 AKPs to identify the minimum viable feature set" (23.10) | Feature ranking does not use AKPs | A49. Score features through product AKPs (ties to A45). |
| T4 | **Champions** (127 champions, 94% effectiveness) | No concept | Define "champion" = an AKP that wins its tournament slot. Show it as 0 until real data exists, labelled. |
| T5 | "Product and Business needs core metrics and **prediction model** on its reasoning, in same manner as wellness" (25 Nov 23.19) | Closeness ratios only | Fold into A1. |
| T6 | "Compute cost **for each chapter/versions** … and the predicted incremental move" (24 Nov 19.22) | Cost per chapter is flat; uplift varies by layer only | A per-chapter cost-and-uplift strip on the cohort (cost is constant, uplift by layer). |
| T7 | "final metric line must be **medical therapeutic towards real world user**" (19.53) | The therapeutic line is simulated (22% flipped) | Label it simulated; name the pilot measure that replaces it. |
| T8 | "We need to be great in using **Claude on APP**" (25 Nov 22.46) | No item | Belongs to the agent contract (§1 item 4). |
| T9 | "Each update NEEDs to satisfy business targets" (25 Nov 22.46) | A process rule, nowhere written | Add to AI-KNOWLEDGE: every U-entry names the MVP metric it targets. |
| T10 | "Remind Claude to understand our Product too … grounded in HOW this is done with real world users" (24 Nov 19.59) | A process rule | Same place as A36. |
| T11 | The owner's point 5: "**persona screenshots to come**" (J197) | Never arrived | Ask in the decisions pack. |
| T12 | UI/UX sheet "Example 2 Transition Logic" (10 nudge features, e.g. "The Probability Ghost" = DP8 + NM6) | Not used | Use as the first product-AKP feature cards (A45). |

---

## 3. Harmony: where pages disagree

### 3.1 The same metric, different numbers

All values were worked out live from the data modules at HEAD.

| Metric | Values in the admin | Where | Why they differ | One source of truth |
|---|---|---|---|---|
| **Cost to help one person (sleep), stage 1** | **$36.55** | Cost report Summary and Detail; Reports overview "Cost to help one person sleep well, today" (`reportBriefs.ts:104`) | Flat `goal()`: 42 chapters × $0.4699 ÷ 0.54 | `sleepCohort(1).costPerFlip` |
| | **$26.46** | AI brain `w-cost` (`aiBrain.ts:62`); StateFlips sleep drawer | Cohort: $0.4699 × 27.47 chapters played ÷ 0.4878 | (same) |
| | **$27.47** | Cost report "Three metric lines", stage 1 (`metricLines.ts`) | `goal()` per person over the cohort's starts | rebuild on the cohort |
| | **$16.33** | Cost report "Cost per StateFlip", all 125 (`stateFlipCosts.ts`) | People-weighted mean across 125 StateFlips | label it "average of all 125", never "sleep" |
| | **$15.13** | `populationCost()` average per person | One person's whole journey, not one StateFlip | label it "per person, all needs" |
| | **$4.98** | AI brain target; Cost report spec column | Spec: 42 × $0.1186 (its own cheaper chapter) | keep as "spec target", say why ours is 5× (chapter cost) |
| **Cost at stage 3** | $3.02 (Cost Summary), $2.29 (metric lines), $0.58 (spec) | as above | Same split as above | the cohort at `stage=3` |
| **Chance it works (sleep)** | **54%** | Cost report card "Chance it works 54%" (the one he circled); spec | Flat stage success | cohort mean, with the spec beside it |
| | **49%** (48.8%) of 90 | StateFlips Summary and Detail | 5-factor formula, 90 people (risk-flagged left out) | |
| | **48%** of 92 | Therapeutic funnel Summary (`therapeuticFunnel.ts`) | Same formula on **92** (risk-flagged in) | use the 90-person group, or say why 92 |
| | **22%** | Metric lines "flipped" stage 1 | Within 8 weeks, flat model | label "within 8 weeks"; rebuild on the cohort |
| | **17%** | AI brain "Wellness: chance to reach target" | 0.488 ÷ 0.54 × the other wellness ratios | rename (below) |
| | about 44 people | Delivery sheet ("of 92 … about 44 expected to flip") | 92 × 0.48 | read the module |
| **"Chance"** as a word | 0.9% MVP, 6.7% Business, 80% Product (`aiBrain.ts`) | AI brain, weekly report | A closeness ratio, not a probability; a product of 12 ratios is always small | call it "**share of target reached**", show per-metric bars; drop the product-of-products headline |
| **Chapters to flip (sleep)** | **42** (Cost card, wiki "with everything average"), **34** median (StateFlips), **27.5** played on average (cost basis), **33.8** average all needs (`populationCost`) | | 42 is the calibration point at start 25; 34 is the real group's median | headline 34 (median) with "42 for a start at 25, the spec's case" |
| **Would pay** | **17%** "would pay $10 a month" | Buyer agent Summary; Reports overview | **Test 5: 6 of 36 people**, `buyerSummary()` (`reportSummaries.ts:174–233`) | the latest test, with the question in the label |
| | **17.4%** (170 of 975) | Test 8 B (journey + free week) | Different offer, different panel; the match with 17% is a coincidence | |
| | **25.1%** (245 of 975) | AI brain `b-paid`; test 9 B | First chapter shown | |
| | **1.6%** (16 of 975) | Test 8 A (today's offer) | | |
| | **9%** | Business funnel / Combination "Choose to pay at the free limit" | The funnel's Plus step, agent prediction | |
| **Would try** | **44%** (16 of 36, test 5) | Buyer agent Summary "Would try Aurelia today" | Same stale source | |
| | 33% → 42% | Weekly report (test 9) | | |
| | 51% → 61% | Test 7 (100 people) | | |
| **Persona counts** | 1,000 (v4), 975 eligible, 25 risk-flagged; **300** (v2, tests 1–7, panels 10 / 36 / 60 / 100); sleep group **90 / 92 / 300** "poor sleep band" / **344** "have the issue" | Personas, Buyer agent, StateFlips drawer (`withIssue 344, mainNeed 92, group 90`) | Each is right for its question; no page says which | a persona-count line in the glossary and on Personas: "1,000 people (persona set v4); tests 1–7 used the earlier 300" |
| **AKP counts** | **3,106** (live), "about 3,100" (hard-coded ×4), **1,046 / 409 / 547 / 499** | Live: `/admin/akps`. Stale: delivery sheet; `AI-KNOWLEDGE.md:149`; `docs/research/b2b2c/13-assumptions-and-claims.md` row 15; `docs/akp/AKP-ROAST.md` (historic, fine) | Written before U150 | read `akpSummary()`; a stale-count test (§5) |
| | Wellness **1,443 vs 4,590**, Product 596 vs 1,970, … | AI brain prototype map | Correct and labelled | keep |
| **StateFlips tied to a universal need** | **68** (live), **98** (HANDOFF U141 row) | `stateFlipSummary().linkedToUN` | Changed in U145, record not updated | correct HANDOFF; show on page |
| **Chance cap** | 97% (Cost, `costModel.ts:422`), 90% (StateFlips, `CHANCE_CAP`) | | two models | one model |
| **Asks done** | "22 done" (heading) vs Done chip **21** (+1 "On staging or production") | Start here → Your asks | The heading adds `live` to `done` | say "21 done, 1 live" or merge the statuses |
| **Number of buyer tests** | glossary "We ran **seven**" (`glossary.ts:23`) vs tests 1–**9** | every page with a {{test}} tooltip | Stale glossary | `ALL_RUN_DECLARATIONS.length` |

### 3.2 Different words for the same thing (and the same word for different things)

| Concept | Words in use | Where | Decide |
|---|---|---|---|
| One audio sitting | **chapter** (StateFlips, wiki, API `chapters`), **session** (Cost card "Sessions until sleep is good", "+1.43 a session", "Cost to make one 10-minute session"), **audio session** (StateFlips Summary tile; glossary `chapter` = "Audio session (chapter)") | `glossary.ts:26`, `CostReportPage.tsx`, `reportBriefs.ts` | **Chapter**. "Session" = the journey made of chapters (glossary `session`, line 60, already says so). Today the glossary defines both "audio session" and "session", and they contradict. |
| Bad → good change | StateFlip, **flip** (ids `cost-per-flip`, "Flip probability" node), **"person helped"** (Cost), "bad to good", "State-Flip" (his), "reach good sleep" | Cost report, `costModel.ts` GRAPH_NODES, `glossary.ts:27` | **StateFlip** in labels; "person helped" only beside a price. Change the "Flip probability" node to "Chance it works". |
| A number's origin | 5 vocabularies: **Spec / Assumption / Computed / Research** (`stateFlipSleep.ts:18`); **Measured / Company price / Third-party / Estimate / Scenario** (`costModel.ts:14`); **Measured / Simulated / Assumed / Owner / Research** (`dataSources.ts:13`); **measured / simulated / assumed** (`reportBriefs.ts:31`); **measured / simulated / assumption / not-measured** (`therapeuticMap.ts:18`) | The same 54% is "Scenario" on Cost, "Spec" on StateFlips, "Assumed" on summaries; 49% is "Computed" in Detail and "Simulated" in Summary | **One vocabulary of five**: Measured · Research · His plan (spec) · Our assumption · Simulated (computed from made-up people). The glossary's `assumption` ("a number from the business owner's plan", `glossary.ts:30`) contradicts StateFlips' "Assumption = our stated choice". |
| AI learning level | "learning stage" (`glossary.ts:28`) and "Causal AI stage" (`:65`), two entries | glossary | One entry, "Causal AI stage (learning stage)". |
| AKP location | "AKP catalogue tab" (Start here `DashboardPage.tsx:148`, `dataSources.ts:208`, StateFlips inner tab, `docs/akp/README.md`), "AKPs" (rail, page H1) | | "AKPs" page; keep the StateFlips tab only as a link to it, or remove it. |
| Report traceability page | "**Number checks**" (rail, `AdminLayout.tsx:318`), "**Report metrics**" (H1 `ReportMetricsPage.tsx:225`, Reports overview card, `ownerAsks.ts:49`, `reportMetrics.ts:1480`, `dataSources.ts:142`), "**How numbers are made**" (delivery sheet, `HANDOFF.md:201`, UX recheck) | | Pick one ("Number checks") and use it for the H1, cards and docs. |
| The map | "**Wellness map**" (rail), "**Wellness Map**" (H1), "**healing map**" (Start here card `DashboardPage.tsx:135`), "Healing Map" (§0 A4, A12, `AI-KNOWLEDGE`), route `/admin/healing-map`, source `healing-map` (`reportSources.ts:375`, under group "Product", while the rail puts it under Wellness) | | "Wellness map" (sentence case) everywhere visible; the route stays. |
| Old group name | "**Product lab**" in `releases.ts` comments, `AI-KNOWLEDGE.md:16,69,118,175`, §0 A4 | | "AI brain" in current docs; history logs untouched. |
| Five areas of life | "dimensions" (StateFlips, personas), "worlds" (Wellness map, spec §5), "pillars" (Deeksha), "functions" (the AI brain's five, an unrelated set) | `dimensions.ts` maps worlds to dimensions | Glossary entry "Dimension (his 'world')", and never call the five brain functions "dimensions". |
| Rail and H1 names | AI brain "Overview" vs H1 "AI brain"; "Cost" vs "Cost report"; "Buyer agent" vs "Buyer agent report"; "Buyer agent runs (older version)" vs "Buyer agent results" | | One page registry (§5) with `rail` and `title`; a test. |

### 3.3 Stale copy and broken or wrong links

| Where | Stale text or link | Should be |
|---|---|---|
| `docs/briefs/2026-11-30-delivery-sheet.md` (the Monday document) | 1,046 AKPs, 547 / 499, 653 links, 409 drafted; "StateFlips → AKP catalogue tab"; "Reports → How numbers are made"; item 6 "Done" | 3,106 / 637 / 2,469, 3,266 links; `/admin/akps`; "Number checks"; honest grades from §1 |
| `src/admin/pages/DashboardPage.tsx:135, 148` (Start here) | "StateFlips, the **healing map** …"; "StateFlips: … and the **AKP catalogue tab**, where AKPs are read and edited" | "Wellness map"; add an AKPs line first (the main item) |
| `src/admin/data/ownerAsks.ts:31–51` (`ASK_LINKS`) | A4 → Wellness map; A24 → "StateFlips (AKPs)"; A31 → Report metrics; A44 → Buyer agent test 8; A12 label "Wellness map" is fine; **A22, A23 → `/admin/stateflips` (Summary)**, not the sections; no link for A28, A42, A25 identity | A4 `/admin/therapeutic-funnel`; A24 `/admin/akps`; A31 `/admin/reports/cost?tab=detail#metric-lines`; A44 `/admin/personas`; A22/A23 `?tab=detail#sf-cohort` / `#sf-formulas`; A28 `/admin/session-builder`; A42 a delivery page |
| `src/admin/AdminLayout.tsx:285, 303` | StateFlips hint "… and the AKP catalogue (read, edit, link, export)"; "Brand · coming" | Drop the catalogue clause; Brand → AKPs filtered to Brand |
| `src/admin/data/dataSources.ts:208` | "The AKP catalogue tab." | "The AKPs page." |
| `src/admin/pages/lab/StateFlipsPage.tsx:673` | "The 20 AKPs and 30 links are in AKP catalogue → How AKPs relate." | "…on the AKPs page → How AKPs relate" (link) |
| `src/admin/data/glossary.ts:23` | "We ran seven" | nine, from the data |
| `src/admin/pages/personas/PersonasV4View.tsx:176`, `releases.ts:35, 37, 39, 43, 47` | "Staging only", "Product lab → …", "300 synthetic research personas" | Current names; 1,000 |
| `docs/AI-KNOWLEDGE.md:149` | "(1,046, all draft)" | 3,106 (U150) |
| `docs/research/b2b2c/13-assumptions-and-claims.md` row 15 | "our catalogue holds 1,046 drafts, 409 written by us" | 3,106, 2,469 |
| `docs/HANDOFF.md:201` | "How numbers are made" | Number checks |
| `docs/akp/README.md` line 3 | "the admin's Download catalogue box on StateFlips → AKP catalogue" | AKPs page |
| `EUGENE-CONTEXT.md` line 3 and §0 | "Last updated 2026-11-24 (J168)"; A4 "Healing Map"; the 13 stale statuses in §2 | Current date and J; corrected statuses |
| Cost report connected graph (`CostReportPage.tsx` around line 114) | "Sessions until sleep is good 42 · +1.43 a session · Scenario"; "Chance it works 54% · 54% success at this learning stage" | Chapters and chance from the cohort, with "spec: 42 / 54%" beside them and a "How it is calculated" link to StateFlips |

### 3.4 One source of truth for each

| Fact | Single source (module / function) | Who must read it |
|---|---|---|
| Chance it works, chapters to flip, cost per StateFlip, per StateFlip and stage | `stateFlipFormulas.ts` (`personFlip`, `sleepCohort` generalised to `cohortOf(flipId, stage)`) | Cost report, AI brain, Reports overview, StateFlips, Therapeutic funnel, metric lines, weekly report, wiki "How Aurelia works" |
| Cost per chapter by media and supplier | `costModel.ts` `chapterCost()` | the above, via the cohort |
| Spec numbers | `costModel.ts` `STAGES` (rename `SPEC_STAGES`) | shown only as "his plan" beside ours |
| AKP counts and coverage | `akps.ts` `akpSummary()` | every page and doc; no hard-coded counts |
| Persona sets and counts | `personasV4.ts` (`PERSONA_COUNT_V4`), `personas.ts` (`PERSONA_COUNT`, marked "set v2, tests 1–7") | Personas, buyer pages, glossary |
| Buyer results | `runChanges.ts` `ALL_RUN_DECLARATIONS` + each `buyerRunVn.ts` tallies | Buyer agent Summary (the **latest** run), Reports overview, AI brain |
| Funnel targets and agent predictions | `businessFunnel.ts` `funnelMetrics()` | Business funnel, Combination, AI brain |
| Page names, routes, kinds | **new** `src/admin/pages.ts` registry: `{ route, rail, title, hint, kind: 'report' \| 'page' \| 'tool' }` | `AdminLayout` NAV2, `PageHeader`, `ReportHeaderCard`, `ownerAsks` links, Start here, `dataSources` |
| Terms | `glossary.ts` | every page; the wiki key terms (generate `HOW-AURELIA-HEALS` key terms from it) |
| Number-origin labels | **one** `NumberOrigin` type (§3.2) | replaces the five vocabularies |
| His asks | `EUGENE-CONTEXT.md` §0 (already read at build) | Your asks; delivery sheet |

---

## 4. Presentation: why it feels heavy, and what to show instead

**Measured at 1440 px, dark mode, rendered text** (words / page height):

| Page | Summary | Detail |
|---|---|---|
| Start here | 1,599 w / 4,470 px (no tabs) | — |
| AI brain | 210 / 900 | 2,888 / 5,859 |
| AKPs | **no Summary tab**: 4,258 / 5,885 | same |
| StateFlips | 211 / 900 | 3,190 / 7,392 |
| How a session is built | 219 / 900 | 2,734 / 5,228 |
| Therapeutic funnel | 211 / 900 | 1,175 / 2,893 |
| Personas | 176 / 900 | 2,133 / 6,169 |
| Buyer agent report | 218 / 900 | **4,645 / 8,420** |
| Cost report | 221 / 900 | 1,119 / 2,514 (plus sliders and cards) |
| Number checks | 220 / 900 | 2,945 / 7,292 |
| B2B2C | 202 / 900 | 2,530 / 6,540 |

The Summary tabs are short and consistent; that work (U151) holds. The weight is in three places:
1. **Detail tabs of 2,000–4,600 words**, which are where his links land (`?tab=detail#…`).
2. **Numbers without a picture of the one thing he asked about.** The cohort chart sits below 1,000 words of key terms.
3. **Jargon in the headline numbers**: "0.9% chance", "Product of stage chances", "Simulated · Assumed · Computed · Spec · Scenario".

**"Report" on pages that are not reports.** `ReportHeaderCard.tsx:90` prints "What this report is for" on every page that uses it, which includes **8 non-report pages**: AI brain, StateFlips, How a session is built, Therapeutic funnel, Personas, User journey, Business funnel and Wellness map. Fix: a `kind` prop from the page registry, so the label reads "What this page is for". Update `reportHeaderLength.test.tsx`.

Icons are Lucide (house rule). Charts follow the admin's existing `Charts.tsx` and token palette, light-only per the house overrides.

| Page | Why he found it heavy | Plain headline (one sentence) | Visual treatment | Cut or fold |
|---|---|---|---|---|
| **AI brain** `/admin/ai-brain` (BrainCircuit) | "0.9% chance" reads as "the project fails". The product of 12 closeness ratios is not a probability. The Summary has no picture of his triangle, the one diagram he circled (screenshot 19). Brand and Analysis are text. | "Business is the bottleneck: people try us, but too few come back or pay." | **The triangle as the hero**: Wellness, Product and Business nodes, each a ring gauge of "share of target reached". Brand and Analysis are smaller satellite nodes showing AKP counts. Edges are labelled with what flows (uplift → coming back → Plus, as in `therapeuticMap.ts`). Below it, a **dumbbell chart** for the feature ranking (now → if shipped). | Weekly report and prototype map fold into disclosures. The product-of-products headline goes. |
| **AKPs** `/admin/akps` (Blocks) | No Summary tab: 4,258 words open at once. Eleven equal tiles, then the editor, then the graph. "2,469 drafted by us" sits in a sentence. | "3,106 building blocks: 637 from your sheets, 2,469 drafted for your review; Foundation 1,000 marked." | Summary tab: **one stacked bar per function** (from his sheets / drafted / reviewed) against his prototype counts as a ghost bar, and a **Foundation 1,000 progress ring**. The graph comes first in Detail. | Editor controls move to an "Edit" tab. The "What is an AKP?" chip strip stays (it is good). |
| **StateFlips** `/admin/stateflips` (MoonStar for sleep, or TrendingUp) | Detail opens with four "Key terms" cards before the answer. The cohort chart is below about 1,000 words. 7,392 px. Spec / Assumption / Computed / Research badges on every line. | "Half the sleep group reaches good sleep in about 34 chapters (about 11 weeks); 49% get there in the end." | **Hero: the cohort line**, average sleep score 25 → 85, with X/Y/Z bands, a weeks axis under the chapters axis, and the spec's straight 42-chapter line as a dashed ghost. Next to it a stacked area (still going / flipped / stopped). For all 125, a **5 × 25 heatmap** (dimension × StateFlip, cell = chance) that opens the drawer. | Key terms → glossary hover only. DOJO links folded (already). One badge legend at the top, not per line. |
| **How a session is built** (Workflow) | 16 steps as long text rows, 2,734 words. | "9 of 16 steps exist in part; 7 must be built before the AI can write a chapter." | **Swimlane**: Meta → Path → Script, 16 nodes coloured exists / partial / missing, the context loop drawn. The worked example as a **10-minute timeline strip** of bars and elements (E01 …), with the AKP ids as chips. Add the "What the agent receives" JSON panel (§1 item 4). | The per-step table moves under the swimlane, collapsed. |
| **Therapeutic funnel** (Filter) | Fine in length. The 92 vs 90 mismatch and "Reaches Y" jargon. | "Of 90 people with bad sleep, about 44 reach good sleep; most are lost before falling asleep faster." | **Horizontal funnel bars** with the drop-off count on each gap and the biggest gap highlighted (the data exists in `therapeuticFunnel.ts`). | — |
| **Personas** (Users) | The new identity and mindspace are hidden in a drawer, so his item 5 looks undone. 6,169 px of distribution tables. | "1,000 made-up people, each with a 12-part wellness identity and a mindspace across wellness, product, business and brand." | **Identity radar** (12 axes) for the median person and an archetype mix bar. The four-quadrant **mindspace** card. A "persona as an AI system" State → Update → Predict strip. | Distribution tables become small bars; the full table becomes an "All 1,000" tab. |
| **User journey** (Route) | Fine; "0 of 10 moments without a screen" is an odd headline. | "Every moment people reach for Aurelia has a screen; the next work is checking each one serves its moment." | Keep the board. | — |
| **Business funnel** (Filter) | Fine. | "Coming back is the leak: 6% return after a week against 15%." | Already a funnel. | — |
| **Wellness map** (Map) | Casing; "9 bad states" vs 125 StateFlips confuses. | "A first map of which building blocks help which state; 9 of 45 links are backed by research." | Keep; label each link solid (research) or dashed (design sample). | — |
| **Reports overview** (FileChartColumn) | Quotes a 36-person test as "Aurelia is not proven yet … 17% would pay". | "Not proven yet: people would try, too few would pay $10, and one person helped costs $26 today." | One row per report: a status dot plus a one-line answer. | — |
| **Buyer agent report** (Users or Scale) | The longest page (4,645 words, 152 charts). **The headline quotes test 5 (36 people)**, not tests 8–9 (975). | "In the latest test (9, 975 people), showing each person their first chapter raises would-pay from 17% to 25%." | **One dumbbell per test** (1 → 9): try and pay, A → B, sized by panel. Click to open its detail. | Tests 1–7 fold under "Earlier tests". |
| **Cost report** (Coins) | Carries the flat card he circled; the headline $36.55 contradicts the brain. Sliders are mixed with explanations. | "Helping one person sleep well costs about $26 today and falls to about $3 once the AI has learned; voice is most of it." | A **waterfall** for one chapter (script → voice → music → image → reuse → stage discount). The **cost-down / uplift-up line** (exists). The connected graph keeps its sliders and gains a StateFlip picker. | Supplier catalogue folded. "Read this first / Built on / Limits" collapse into the Sources block. |
| **B2B2C** (Handshake) | 2,530 words of channel prose. | "Start with creators and a free first week; a team plan next." | A scored **channel matrix** (channels × criteria, heat cells). | Prose folds per channel. |
| **Number checks** (ListChecks) | 182 small charts; H1 says "Report metrics". | "103 of 107 numbers trace back to their data; none differ." | A status donut plus a table grouped by report, collapsed. | — |
| **Start here** (Compass) | 1,599 words: the 46-row ask table sits under the intro. | "Start with the AI brain; your 46 asks and where each one stands are below." | Asks as a **progress bar by status**, plus a compact list filtered to "not done" by default. | Read-order list stays. Fix "healing map" and "AKP catalogue tab". |

---

## 5. Foundation as knowledge: what the next person or AI needs

### 5.1 Write down (one place each)

1. **`docs/foundation/README.md`**, the spine, half a page. The model in one picture: **5 dimensions → 151 universal needs → 125 StateFlips (X → Y → Z) = goal AKPs → strategy AKPs (Grand 4 layers + voice + product + business + brand) → chapter kit → Meta → Path → Script → chapter → check-in → cohort → chance, chapters, cost**. It links each box to its module and its page.
2. **Single-source table**: §3.4 of this audit, kept current.
3. **Glossary**: `glossary.ts`, fixed per §3.2, plus his vocabulary mapped to ours: AKP / entity / Lego bite / champion / tournament / world / dimension / function / Maxwell / TheraGPS / State-Flip / chapter / session / version.
4. **Formulas**, written once, with the live constants:
   - uplift = 1.43 × layer (1.6 / 1.05 / 0.72) × start × acuity;
   - chance = 0.54 × adherence × readiness × severity × fit, within 5–90%;
   - survival = 1 − 0.6 × (1 − chance);
   - cost per StateFlip = cost per chapter × chapters played ÷ chance;
   - spec flat sum for comparison;
   - "share of target reached" (AI brain);
   - feature score = impact × confidence ÷ effort.

   Render them from `stateFlipFormulas.ts` constants, so the text cannot drift.
5. **Number origins**: the one five-word vocabulary, what each means, and who may change each kind (the spec only by him; ours by the team with a U-entry).
6. **Regeneration steps**, already partly in `docs/akp/README.md`:
   - `python3 -I scripts/akp/extract.py` → `AKP_EXPORT=1 npx vitest run src/admin/data/akpExport.test.ts` → `python3 -I scripts/akp/export.py`;
   - persona seeds (`SEED_V4 20264`, `IDENTITY_SEED 20266`); buyer runs are pinned per declaration;
   - IDs append-only;
   - the Foundation 1,000 flag rule.
7. **Decisions and defaults**: AKP priority (4.6), X / Y / Z cut-offs, the 10 metrics, funnel targets. Each with "our default until he answers".
8. **Process rules** (A36, T9, T10): cross-split check of every output against the journey, the funnel and the AI brain; every update names the MVP metric it targets; ground every model in what the app does today.
9. **EUGENE-CONTEXT §0 upkeep rule**: a status changes only with evidence (route, file); the header date moves on every edit.

### 5.2 Tests that guard each

| Guard | Test (new unless noted) | Fails when |
|---|---|---|
| One chance, chapters and cost | `src/admin/data/harmony.test.ts` | Cost report brief, Reports overview, AI brain `w-cost` / `w-chance`, StateFlips, Therapeutic funnel or `metricLines()[0]` differ from `cohortOf('SF-PHY-01', 1)` |
| No stale counts in copy | `src/admin/data/staleCopy.test.ts` | Any `src/**/*.tsx`, `src/**/*.ts`, `docs/briefs/2026-11-30-delivery-sheet.md`, `docs/akp/README.md`, `docs/AI-KNOWLEDGE.md` or `docs/research/b2b2c/13-*.md` contains a number followed by "AKPs" that is not `akpSummary().total` rounded, or the strings "Healing Map", "How numbers are made", "AKP catalogue tab", "Product lab" (history logs allow-listed) |
| Page names | `src/admin/pages.test.ts` with the registry | Rail label ≠ registry `rail`, H1 ≠ registry `title`, or a page of kind `page` / `tool` renders "What this report is for" |
| Ask links | extend `ownerAsks` with a test | An `ASK_LINKS` route is not in the registry, or the anchor does not exist on the page |
| §0 freshness | extend `src/guides/records.test.ts` | The EUGENE-CONTEXT header date is older than its newest timeline row, or an ask marked done has no link |
| API ↔ code enums | `docs/api/v2` check in `src/admin/data/apiContract.test.ts` | `AkpKind`, `AkpFamily` prefixes or `LinkType` values in `akps.ts` are missing from `general.md` §5 |
| Weekly report honesty | extend `aiBrain.test.ts` | A "before → after" line shows equal values without a "no change because" clause |
| Glossary facts | extend `glossary.test.ts` | "We ran N" ≠ the number of run declarations; a term is defined twice (learning stage / Causal AI stage) |
| Buyer headline is the latest run | extend `reportSummaries.test.ts` | `buyerSummary()` quotes a run older than `ALL_RUN_DECLARATIONS.at(-1)` without saying so |
| Number-origin vocabulary | `numberOrigin.test.ts` | A page uses a label outside the one vocabulary |
| Foundation 1,000 | extend `akps.test.ts` | The foundation set is not exactly 1,000, includes a goal AKP without its StateFlip, or a StateFlip lacks a foundation chapter kit |

---

## 6. Prioritised fix list

Effort: S ≤ 2 h, M ≤ 1 day, L > 1 day.

### P0: before showing the business owner (Monday)

| # | Fix | Files | Effort |
|---|---|---|---|
| P0-1 | **The card he circled.** The Cost report's connected graph and Summary read chapters, chance and cost from the sleep cohort (34 median, 49%, $26.46), show "spec: 42 / 54% / $4.98" beside them, call them chapters, and link "How it is calculated" to `StateFlips?tab=detail#sf-formulas` and the cohort chart. | `CostReportPage.tsx`, `costModel.ts` (`goal()` keeps cost per chapter), `reportBriefs.ts:104`, `reportSummaries.ts` (cost summary) | M |
| P0-2 | **One model for chance, chapters and cost per StateFlip.** Rebuild `metricLines()` on the cohort per stage and label "within 8 weeks"; make the Therapeutic funnel use the 90-person group (or state why 92); remove the 97% cap path. Add `harmony.test.ts`. | `metricLines.ts`, `therapeuticFunnel.ts`, `stateFlipFormulas.ts`, `aiBrain.ts`, new test | M |
| P0-3 | **AI brain wording.** "Chance to reach target" → "share of target reached"; drop the "0.9% MVP" headline for per-function bars; fix the weekly report's "6.7% → 6.7%" (already above target). | `aiBrain.ts:48–70, 206–232`, `reportBriefs.ts` (AI brain brief), `AiBrainPage.tsx` | S–M |
| P0-4 | **Rewrite the delivery sheet** with live numbers (3,106 / 637 / 2,469; 3,266 links), current routes (`/admin/akps`, Number checks, Wellness map) and honest grades from §1. | `docs/briefs/2026-11-30-delivery-sheet.md` | S |
| P0-5 | **Define Foundation 1,000**: the flag, a tile, a filter, an xlsx sheet; counts from `akpSummary()`, no "about 3,100". | `akps.ts`, `StateFlipsCatalogue.tsx`, `AkpsPage.tsx`, `AdminLayout.tsx:284`, `scripts/akp/export.py`, `akps.test.ts` | M |
| P0-6 | **Stale copy and links**: Start here (healing map, AKP catalogue tab), `ASK_LINKS` (A4, A22, A23, A24, A31, A44, add A28, A42), StateFlips hint and line 673, `dataSources.ts:208`, `docs/akp/README.md`, `AI-KNOWLEDGE.md:149`, assumptions row 15, `HANDOFF.md:201`, EUGENE-CONTEXT header and the 13 statuses in §2. | listed | S–M |
| P0-7 | **Buyer agent headline from the latest test** (9, 975 people), with the question in each label ("would pay $10 a month after a free week, first chapter shown"); the Reports overview reads the same. | `reportSummaries.ts:174–240`, `reportBriefs.ts:100–126` | S |
| P0-8 | **"What this page is for"** on the 8 non-report pages; rail and H1 aligned (Number checks, Wellness map casing, AI brain Overview); Brand rail item → AKPs filtered to Brand. | `ReportHeaderCard.tsx`, `reportHeaderLength.test.tsx`, `ReportMetricsPage.tsx:225`, `HealingMapPage.tsx`, `AdminLayout.tsx` | S |
| P0-9 | **Personas show item 5**: Summary headline and an identity panel on the page (archetype mix, 12-dimension strip); the drawer gets the "persona as an AI system" card. | `PersonasPage.tsx`, `PersonasV4View.tsx`, `reportBriefs.ts` (personas brief) | M |
| P0-10 | **Glossary contradictions**: chapter vs session vs audio session; "assumption" meaning; "We ran seven"; one Causal AI stage entry. Rename "Sessions until sleep is good" / "+1.43 a session" / "10-minute session" to chapter. | `glossary.ts`, `CostReportPage.tsx`, `costModel.ts` GRAPH_NODES, StateFlips Summary tile | S |

**Total P0: about 3 days of focused work, mostly S/M; P0-1, P0-2 and P0-6 first.**

### P1: within the week after

| # | Fix | Files | Effort |
|---|---|---|---|
| P1-1 | **AKPs in the agent**: `docs/akp/AGENT-CONTRACT.md`, the "What the agent receives" panel and a persona × StateFlip picker on How a session is built; default priority rule written in. | `sessionBuilder.ts`, `SessionBuilderPage.tsx`, `akpAssembly.ts` | M |
| P1-2 | **API v2 catches up** with AKP v2 (kind `measure`, families WN/BZ/BR/AN, links `drives`/`measures`), plus the enum test. | `docs/api/v2/general.md`, `admin.md`, `openapi-v2.yaml`, new test | S |
| P1-3 | **One number-origin vocabulary** across the five label systems, plus a test. | `stateFlipSleep.ts`, `costModel.ts`, `dataSources.ts`, `reportBriefs.ts`, `therapeuticMap.ts` | M |
| P1-4 | **Page registry** (`src/admin/pages.ts`) driving the rail, titles, kinds and ask links, plus `pages.test.ts`. | `AdminLayout.tsx`, `ownerAsks.ts`, `DashboardPage.tsx` | M |
| P1-5 | **Per-StateFlip cohort sparkline** in the drawer; a StateFlip picker on the Cost graph (A3). | `StateFlipsCatalogue.tsx`, `stateFlipFormulas.ts` (`cohortOf`), `CostReportPage.tsx` | M |
| P1-6 | **Weeks axis** on the cohort chart (A22, Monday item 1). | `StateFlipsPage.tsx` | S |
| P1-7 | **Visual pass** on the heaviest pages (§4): AI brain triangle hero, AKPs Summary tab, StateFlips hero and 5 × 25 heatmap, session-builder swimlane, buyer dumbbells. | the pages | L |
| P1-8 | **`docs/foundation/README.md`** spine, plus `staleCopy.test.ts` and the `records.test.ts` freshness check. | docs, tests | M |
| P1-9 | **Feature ranking fed by every run** (A5): each run declaration emits lifts. | `runChanges.ts`, `aiBrain.ts` | M |
| P1-10 | **BAR / ELEMENTS / Frameworks KB imported** as data (A27; three cascade steps depend on it). | `scripts/akp/extract.py`, `sessionBuilder.ts` | M |
| P1-11 | **Process rules** into AI-KNOWLEDGE (A36, T9, T10); the AI speed and quality appendix (A32). | `docs/AI-KNOWLEDGE.md`, a wiki page | S + M |
| P1-12 | **Universal needs tab** (4 → 11 pillars → 151 needs → StateFlips) and the HANDOFF 98 vs 68 correction (A26). | `StateFlipsPage.tsx`, HANDOFF | M |

### P2: next

| # | Fix | Effort |
|---|---|---|
| P2-1 | AI-model and AKP tournament page on the spec's reward and prune rules, sample arms labelled (A24, T1, T4) | M |
| P2-2 | AKP graph: modality and layer filters, health strip (A37) | M |
| P2-3 | Entity map: Notion entities → AKP families and API tables (A38) | S |
| P2-4 | API Hub view and a product-AKP feature card (T2, T3, A45, T12) | M |
| P2-5 | Competitor research: Calm, Headspace, Waking Up (A13) | L |
| P2-6 | GA4 event ↔ metric ↔ page map (A14) | S |
| P2-7 | Event-retreat costing template (A8) | S |
| P2-8 | Playbook as Digital Retreats, after O45 (A34); Aurelia Pro sizing (A35); 2025 wiki finish when files arrive (A33) | M each |
| P2-9 | "What changed" admin page from UPDATE-LOG and RELEASES (A46) | S |
| P2-10 | Weekly report history (dated snapshots in KV) (A7) | S |
| P2-11 | Ask him: icon (A16), persona screenshots (T11), marketing sheet (A30), AKP database existence, X / Y / Z cut-offs, AKP priority | S |

---

## Counts

- **§1 Monday list:** 6 items: 1 complete, 5 partial, 0 missing.
- **§2 Asks:** 46 verified. §0 is stale or wrong on 13. Today 13 are done or done as draft (two with defects: A7, A9), 16 partial, 17 open, waiting, agreed or parked. 12 transcript asks are not in §0 (T1–T12).
- **§3 Harmony:** 16 metric conflicts (§3.1), 10 term conflicts (§3.2), 13 stale-copy or link locations (§3.3), 11 single sources defined (§3.4).
- **§4 Presentation:** 15 pages treated; 8 non-report pages say "report".
- **§5 Knowledge:** 9 documents or sections; 11 test guards.
- **§6 Fixes:** 10 P0, 12 P1, 11 P2.
