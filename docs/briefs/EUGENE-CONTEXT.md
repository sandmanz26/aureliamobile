# Eugene: everything known about him and his requests

**Last updated 2026-12-16: A129, design v15, guided journeys (J388); earlier 2026-12-16: A128, Simulation Alpha MVP groundwork: the scenario graph and the v14 journey prototype (J387); earlier 2026-12-16: A114 to A127, the business owner's coach-loop, song-UX and universal-chat brief, read only (J386); earlier 2026-12-16: A113, one ask bar on every menu (J385); earlier 2026-12-15: A105, keep four bottom tabs (J366); earlier 2026-12-11: A100, market validation through AI simulation, on staging (U263, J352); earlier 2026-12-10: A99, he approved the recommended features (What's next and the Feature review's top seven), next to build (U258, J347); earlier 2026-12-08: A98 red team → AKP 3.0 on staging (U223, J312); earlier: 2026-11-29, §0 re-verified and the foundation audit's P0 fixes made (U162, J216)** (covers his inputs up to timeline row 49, J201; §0 statuses checked against the code and pages by `docs/briefs/2026-11-28-foundation-audit.md`, and the 12 asks found in the transcripts added as A47–A58).

**Why this file exists.** The product owner asked on 24 Nov 2026: "tolong simpan semua context eugene yang sudah ada. jangan sampai terlewatkan, taruh dalam md file atau apapun itu." Eugene's material is spread across the work journal, four briefs, the B2B2C research, the handoff, AI-KNOWLEDGE and the session transcript. This is the single place to read it.

**How to keep it current.**
- Every new Eugene input (WhatsApp screenshot, PDF, deck, link, or a request the owner relays from him) gets a new dated row in §3, in the **same push** as its journal J-entry.
- Update §5 (decisions), §6 (adaptations) and §7 (open items) when they move. Move the "Last updated" line.
- Quote him verbatim, spelling included. Mark anything that could not be read or verified.
- No secrets: no passwords, tokens, pairing codes, and no private share links (they are in the transcript and the journal entry; refer to the entry instead).
- This file does not replace the journal. The journal stays the record of each request; this is the index of everything Eugene.

**Sources read for this version:** `docs/WORK-JOURNAL.md` (every J-entry and O-item that mentions Eugene or his topics), `docs/briefs/*` (three Markdown briefs, two PDFs read as text, the xlsx via its review), `docs/AI-KNOWLEDGE.md`, `docs/HANDOFF.md`, `docs/UPDATE-LOG.md`, `docs/research/b2b2c/00-summary.md`, `07-plan.md`, `08-roast.md`, `docs/research/reports/`, and the user messages in the session transcript (`92e8d9f8-….jsonl`, the only session file; it starts 27 Oct 2026, so earlier inputs come from the journal and the transcript's continuation summaries).

---

## 0. Everything he has asked, one list (keep this current)

*Every ask from his chats and files, newest first, with where it stands. If a new chat adds an ask, add a line here and a row in §3 the same day. Statuses: done (or done as draft), partial (says what is missing), on staging, planned, waiting on him, open. A status changes only with evidence (a route or a file), and the "Last updated" line moves with it.*

| # | Ask | From | Status |
| --- | --- | --- | --- |
| A129 | Guided journeys: help kickstart the journey to a StateFlip, real guidance, milestone insights and proactive coaching that inspires (“I feel having hard time to kickstart the journey towards StateFlips.. No real guidance, milestone insights.. proactive coachings that inspires me.”); short "system language" logs, screen time, features used, assisted feature conversions, milestones as MVP validation | WhatsApp relayed by the product owner, J388 | on staging (U291, J388): StagingBar → v15 → sign in → Create, Progress, chat; /__demo/insights |
| A128 | Simulation Alpha MVP groundwork (A114, A115): the scenario graph from the first open to the StateFlip and beyond, an interactive v14 prototype of it with set outcomes and choice pop-ups, a journey graph (sitemap and conversion pathway) and a user ↔ AI trace log | Relayed by the product owner, J387 | on staging (U290, J387): v14 → Try the journey; Admin → Overview → Journey graph; `public/proto/scenario-graph.json` for the simulation |
| A127 | Smaller items: "Your numbers" under Progress → Overview; remove "<name>, your morning suggestions"; story page bugs (red line on the right edge; author name does not open the profile); Recent = recent chats with See all (exists at /recent); poster shows both eyes (done, J374); keep 4 tabs (A105). | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A126 | **Video track**: option 1 (human touch) chosen; cinematic quality; a video for every session with >20 regenerate conversions; find an experienced AI video developer; "Math of Healing video universe" of 500+ clips of 30 s–1 min. Higgsfield €59 on the next invoice; asks what it buys and whether it can talk to the AI brain. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A125 | **Simplicity mandate**: "not rocket science" — set a goal, make wellness audio chapters, drive progress. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A124 | **Reduce / rethink the proactive chat media list** (Ocean Breath / Dream Drift / Slow Piano Drift + Play the first one / Not now / Why?). Circled in the screenshot. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A123 | **Sessions = playlists, chapters = tracks** (Spotify-like). The build-up of chapters is the user's biggest asset; show it in an honourable, rewarding, "candy" way. Today it is hidden. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A122 | **Data Sources under Me**, just below Sessions, maybe renamed "Connections"; push users to connect as many as possible. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A121 | **Player sparkle → Causal Coach sheet** with chapter/timeline controls and one-tap song/Lego tweaks; logs telemetry, plans chapter 2. "Make it very simple." | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A120 | **Universal floating chat**: one sparkle trigger (Gemini-style icon in Aurelia colours) replaces "Change it", "Talk about this in chat", "Ask about your progress", "Where is this going?"; ~20% peek sheet with a removable context chip, text/voice; Send routes message + context to the session chat. Player, Progress, community regenerate all drive back to chat. App should move to an "AI application" design with chat as the hub; current app called "too many different old application designs". | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A119 | **Dual pipelines**: (1) human-supervised; (2) AI-automated for in-app sessions, learning from (1) over time. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A118 | **Agent team**: specialised agents per chapter range plus a top orchestrator with a helicopter view; "Agent Pro" is the causal AI in the backend. See blueprint (§2) and agent workbook (§4). | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A117 | **Chat always runs the AI brain's Analysis**: decode previous chapters into insights, plan the next encodings/AKPs. "Super important." | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A116 | **Recalibrate the 96% thinking score** — the business owner expects MVP validation to "bounce back to ~50%". | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A115 | **Conversion pathways + product sitemap** ch 1 → last chapter, built from product AKPs and funnels; right product metrics and wellness (therapeutic) metrics; build on the AI brain's predictions (chapters, AKP dynamics, time to StateFlip). Project plan with graphs and admin views first. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A114 | **Simulation Alpha MVP (urgent).** Ping-pong simulation persona ↔ app/AI from chapter 1 to the StateFlip (ch 15–20+). Two short "system language" logs: user (screens, time, features) and AI/app (what it did back). Find where personas fall off and why; red-team to find features that keep them going. Milestones reverse-engineered (first chapter made → listened → returned → gave up) with new encodings for the uplift. "100 AIs land a plane": planes = personas trying to win a StateFlip. Phase 1: 10 iterations with business-owner feedback; phase 2: 100 iterations with human scoring. Extends the colleague's existing user-journey baseline. | WhatsApp, PDFs and spreadsheets relayed by the product owner, J386, `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | read only, nothing built (J386); see the brief and the Open items O69 to O74 |
| A113 | Keep the ask docked at the bottom on every menu, the same concept as on Create when scrolling (“Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus.”) | WhatsApp relayed by the product owner, J385 | on staging (U289, J385): StagingBar → v14 → sign in → any menu |
| A112 | Drop the Details section on a session, show the date as a small tag, add play and heart icons; show the chapter card on Discover sometimes instead of the film | WhatsApp relayed by the product owner, J382 | on staging (U286, J382) |
| A111 | Explore many Progress solutions with the personas and keep it as simple as Claude, Apple and ChatGPT Health | WhatsApp relayed by the product owner, J381 | on staging (U285, J381) |
| A110 | Call Library Sessions, and a calmer, zen thinking animation | WhatsApp relayed by the product owner, J380 | on staging (U284, J380) |
| A109 | Merge the roadmap into the week calendar and expand it on request; fix the story page edge and make authors open | WhatsApp relayed by the product owner, J379 | on staging (U283, J379) |
| A108 | Make Progress look and feel closer to ChatGPT Health | WhatsApp relayed by the product owner, J376 | on staging (U280, J376) |
| A107 | Show both eyes on the Discover film poster | WhatsApp relayed by the product owner, J374 | on staging (U278, J374) |
| A106 | Progress: Journey and Plan show the same content twice, and Progress overwhelms on first view (“Journey and Plan is having the same content with slight different data and CTAs … this is really not good UX.” and “When I enter Progress.. I feel overwhelmed.. this is my first impression.”) | WhatsApp relayed by the product owner, J370 | on staging (U274, J370): StagingBar → v13 → Progress (Overview + Journeys) and the Summary in any chat |
| A105 | Keep four bottom tabs, not five: Create, Discover, Progress, Me (his WhatsApp message "No for is the way to go no?", read as "No, four is the way to go") | WhatsApp relayed by the product owner, J366, `docs/briefs/2026-12-15-four-tabs.md` | done (J366): decided, no code change needed; every design from v4 up already has exactly four tabs; our reading of the typo is stated in the brief and should be confirmed if a fifth tab was ever meant |
| A104 | Replace the v13 Discover hero card's photo with his video, with his image as the thumbnail | relayed by the product owner, J364 | on staging (U270, J364): StagingBar → v13 → Discover, tap play |
| A103 | The v13 Progress Overview feels like a widget dashboard: simplify it, keep it meaningful, and write it as a calm, warm wellness app about how the person feels | relayed by the product owner, J363 | on staging (U269, J363): StagingBar → v13 → Progress → Overview (First time / Active / Rough) |
| A102 | Add the v12.4 "Your numbers" section to the v13 Home for signed-in people, in Aurelia's light branding (white, gold gradient, espresso, Mulish), not the dark look | relayed by the product owner, J362 | on staging (U268, J362): StagingBar → v13 → sign in → Create |
| A101 | Use the v12 "Me" cover layout for the v13 profile, in Aurelia's tone: white and the yellow/gold gradient | relayed by the product owner, J361 | on staging (U267, J361): StagingBar → v13 → Me |
| A100 | Validate the market fit of the product through AI simulation, as the stand-in until real users exist | relayed by the product owner, J352 | on staging (U263, J352): Admin → Dashboard, simulated market validation (1,000 agents × 30 days, six criteria against the product goals, calibrated to published benchmarks, PDF); real validation not tested |
| A99 | Approved the recommended features: the seven What's next features (Now: a real first chapter in three minutes, a safety screen and route to care, a StateFlip for every brief with chapter plans beyond sleep; Next: proactive chat from Data sources, a check-in that steers the next chapter, flexible pacing and a gentle reminder; Later: a monthly Wrapped-style recap) and the Feature review's top seven (real first chapter, onboarding, reminder, a clear Plus offer, the player, the chapter card and check-in, the safety screen) | chat 10 Dec, relayed by the product owner | agreed (U258, J347): approved, next to build. Every one of them now has the status Approved in What's next and in the Feature review (staging). The order inside the list is the product owner's call; **10 Dec, U260 / J349: all seven built on the model side (Shipped (sim)); the StateFlip-for-every-brief loop is Met (simulation quality 66 → 74), the other six Not met until v10 screens, a backend and the pilot measure them; production readiness stays 2. **10 Dec, U261 / J350: all seven on screen as design v10 (staging only); scores unchanged until v10 reaches production or the pilot.** **11 Dec, U262 / J351: on the product owner's ask the scores are computed on v10 (the current design), production v5 kept beside it: North Star 35 → 61 (simulated), back after a week 6.5% → 10.4%, feels better 54.5% → 58.4%, simulation quality 74 → 77; mock screens at half weight; verdicts unchanged (one Met, six Not met); production readiness stays 2.** The recommended start was StateFlip plans for stress, anxiety and low mood, the safety screen and the three-question first chapter |
| A58 | Use the UI/UX sheet's "Example 2 Transition Logic" (10 nudge features, e.g. "The Probability Ghost" = DP8 + NM6) as the first product-AKP feature cards | transcript, UI/UX sheet (audit T12) | open |
| A57 | His persona screenshots ("persona screenshots to come", the owner's point 5) | J197 (audit T11) | waiting on him: never arrived |
| A56 | "Remind Claude to understand our Product too … grounded in HOW this is done with real world users" | chat 24 Nov 19.59 (audit T10) | open: a process rule to write down |
| A55 | "Each update NEEDs to satisfy business targets" | chat 25 Nov 22.46 (audit T9) | done as a process rule (U249, J338): every update names the goal it moves from the product goals tree, its baseline and a "done when"; written in AI-KNOWLEDGE; What's next shows it per feature (staging) |
| A54 | "We need to be great in using Claude on APP" | chat 25 Nov 22.46 (audit T8) | open: part of the AKP → agent contract (Monday item 4) |
| A53 | "Final metric line must be medical therapeutic towards real world user" | chat 24 Nov 19.53 (audit T7) | open: the therapeutic line is simulated and labelled so; the pilot's check-ins replace it |
| A52 | "Compute cost for each chapter/versions … and the predicted incremental move" | chat 24 Nov 19.22 (audit T6) | on staging (U217): StateFlips → Any StateFlip shows each chapter's cost (its own minutes and media; re-listens make no new content) and predicted uplift, points per dollar, cost spent against score, marginal cost per point by phase (sleep: mood $0.096, habit $0.188, skill $0.365), and today vs the repetitions proposal like for like; sleep from the full plan, the others from the model's per-phase values, labelled |
| A51 | Product and Business need core metrics and a prediction model "in same manner as wellness" | chat 25 Nov 23.19 (audit T5) | done as simulation (U251, J340, staging): Product, Wellness and Business core metrics forecast over the roadmap phases with ranges, drivers and the chance of each target, on Admin → Overview → Predictions; a real prediction needs pilot data |
| A50 | Champions ("127 champions, 94% effectiveness") | prototype, 27 Nov (audit T4) | built on staging (U253, J342): Admin → AI brain → Champions; a champion is the AKP that wins its StateFlip slot in the AKP tournament (evidence-weighted simulated uplift); 500 champions, 57% effectiveness against the runner-up, simulated; badges in the Wellness simulator, Dashboard tile |
| A49 | MVP Market-Fit Command Center: "use 10,087 AKPs to identify the minimum viable feature set" | prototype, 27 Nov 23.10 (audit T3) | partial (U198, J271; on production since U200): /admin/command-center picks the smallest feature set that reaches the MVP targets and lists the AKPs behind it; simulated, his 10,087 shown beside our 4,058 |
| A48 | API Hub: "all our AI model suppliers" per function | prototype, 27 Nov 23.03 (audit T2) | done as draft (U196, J269; on production since U200): /admin/api-hub, 22 suppliers across 7 tasks; checklists to confirm, nothing integrated |
| A47 | AI-model tournament: "AI models compete (optimal quality and cost)", separate from AKP tournaments | chat 27 Nov 21.16 (audit T1) | partial (U196, J269; on production since U200): framework + simulation in /admin/api-hub (assumed quality, list prices, computed cost); a real one needs the backend and users |
| A22 | Graph over time, cohort view: how each of the 42 chapters adds up to the sleep StateFlip (25 → 85) and what drives each step | row 42 | done for sleep: cohort graph chapter by chapter (U140, U145); no weeks axis yet, other StateFlips have numbers only |
| A23 | Explain how "chance it works" (54%) is calculated, as a transparent prediction | row 42 | done: one model for chance it works, chapters and cost per StateFlip on every page, the plan’s 54% / 42 / $4.98 shown beside it (U162); formulas with worked examples on StateFlips (U140) |
| A24 | Understand AKPs (about 120,000 building blocks) and entities, the AKP and AI-model tournaments; read the "Grand 4 layers - APK - master knowledge" sheet | row 42 | partial: 4,058 AKPs since the PathAtlas and Brand imports (U184; 3,106 before: 637 from his workbooks, 2,469 drafted by us), 0 reviewed, the Foundation 1,000 marked (U162), editable, graph, xlsx/csv (U150); entities not mapped (A38); AKP and AI-model tournaments not built |
| A25 | Expand personas into the 12 Wellness Identity dimensions (Grand tab): each persona as its own AI system | row 43 | partial: 12 Wellness Identity dimensions and a mindspace per persona, shown on the Personas page itself since U162; "each persona as its own AI system" not modelled yet |
| A26 | Five wellness worlds with more depth, using Deeksha pillars (4 + 11) and 151 universal needs | row 43 | partial: 125 StateFlips, 68 tied to one of the 151 Deeksha universal needs (U141, U145); the 4 + 11 pillar structure is not shown yet |
| A27 | Objective Learning knowledge base: 5 dimensions → hundreds/thousands of universal needs → concrete bad-to-good StateFlips (goal AKPs), linked to strategy/tactic AKPs (Grand 4 layers) and to script building (BAR / ELEMENTS). "Everything I sent today is very important to get right" | row 44 | done as draft: goal and strategy AKPs linked to StateFlips (U141, U145) |
| A28 | Admin shows the system logic right: the Meta → Path → Script cascade ("snapshots of our own Causal AI") | row 45 | done: How a session is built, Meta → Path → Script with a worked sleep example (U148) |
| A29 | Start with 125 bad-to-good states (25 × 5); used to make sessions and chapters via AKPs and solve them on real humans | row 45 | done as draft: 125 StateFlips (U141, U145) |
| A30 | Marketing AKPs sheet (ReadMe tab: campaign goals, levers, audience states, growth vectors, strategies, tactics, story arcs, voices, aesthetics, anchors, channels, adaptive knobs): read the whole doc to understand AKPs better; same logic for Business | row 46 | done, on production (U184, U200): his 215 rows as Brand AKPs, with the Tree view |
| A31 | Three metric lines over time (compute cost, Causal AI density and velocity, therapeutic) and top Causal AI drivers | gap check J198 (was missing here) | on staging (U217): the three metric lines over the Causal AI stages (U146, U162) now also by chapter or calendar week from the chapter time model (minutes a day, days a week), definitions unchanged; "flipped within 8 weeks" shown at 15 min a day (23%) beside each person\'s own pace (31%) |
| A32 | AI speed and quality appendix (30–60 s, Spotify-level quality) (O25) | gap check J198 (was missing here) | built on staging (U253, J342): Admin → Integrations → AI speed and quality and `docs/research/ai-speed-quality.md`; recommended config P95 33.7 s, first audio 3.7 s, $0.21 a session, modelled; quality bars, QA checklist, fallback |
| A33 | 2025 backend wiki: black logo, his diagram, the 2025 → 2026 story (O25) | gap check J198 (was missing here) | open: no natural place yet |
| A34 | Feedback project rewritten as Digital Retreats in the wiki (O43 part 3) | gap check J198 (was missing here) | open: waits on the retreat decision |
| A35 | Aurelia Pro, corporate wellness exploration (O32) | gap check J198 (was missing here) | partial (U255, J344): a planned Aurelia Pro track on the staging Roadmap: offer, buyer, price ranges against named competitors, design partners to paid pilots to contracts, gates, risks, B2B goals and an HR dashboard mock plan; open: the business owner's decision to pursue it and his pricing view |
| A36 | Cross-split dialogues as a standing rule | gap check J198 (was missing here) | open |
| A37 | An admin version of the old AKP Graph Explorer | gap check J198 (was missing here) | draft on staging (U218): Admin → AI brain → AKP Explorer: the whole catalogue as a graph with media, layer, function, source, usage and connection-type filters, his four stat tiles (AKPs in the graph, cross-modality links, underused, snapshots), minimap and saved snapshots; AKP Health Monitor (8 checks, Foundation 1,000 by function × layer); AKP Version History (dated steps 1,046 → 3,106 → 4,058, version diff, per-AKP ids old → universal → prepared v2). Production on request. Earlier: graph on /admin/akps with zoom, follow path, drag-to-link and edits (U149) |
| A38 | Map his entities as gateways to AKPs and the Notion entity model | gap check J198 (was missing here) | open |
| A39 | His deck's scale claims shown as his thesis, labelled | gap check J198 (was missing here) | done: thesis page in the wiki, labelled not measured (U146) |
| A40 | One unified admin AI brain with 5 interconnected functions, each its own AKP universe and causal network: Wellness, Brand, Product (18 dimensions), Business, Analysis (MicroBite "Maxwell", TheraGPS "Governor"); move his Figma Make prototype (display only, no logic) into our admin | row 47 | partly done: AI brain page (U147); Brand AKPs drafted by us pending his sheet; Analysis placeholder |
| A41 | Agreed: define predefined base values (AKPs as lego pieces) first, no media generation; AI improves them later | row 47 | agreed |
| A42 | **Committed by the product owner, due Monday, then invoice:** define the first 1,000 AKPs as foundation (6h) + graph over time (1.5h), bad-to-good sleep detail (1h), how it is calculated (1h), AKPs in our agent (3h), persona system (2h) | row 48 | partial: see docs/briefs/2026-11-30-delivery-sheet.md: Foundation 1,000 defined (draft), sleep detail and how it is calculated complete; graph over time, AKPs in our agent and the persona system partial |
| A43 | Product, Business, Wellness, Brand in the admin each need AKP depth like the prototype; our triangle = his 4 layers | row 48 | done as draft: AKPs for Wellness, Product, Business, Brand (ours, pending his sheet) and Analysis (U150) |
| A44 | Each persona gets a mindspace across 4 functions (Wellness, Business, Product, Brand) via Wellness Identity AKPs | row 48 | done: mindspace across 4 functions per persona (U141) |
| A45 | UI/UX Product AKPs sheet (13 dimensions, Aurelia OS somatic-causal architecture): product AKPs write high-precision features | row 48 | partial: 596 product AKPs (PR-) with logic layers 0–4, 312 applied to our 8 screens (U150); product AKPs do not write features yet |
| A46 | Think of version updates in Admin and App the way he iterated 1,328 Figma Make versions; extract the Figma Make code and research and run it against our app to see what is useful | row 49 | parked (Figma on hold by the product owner) |
| A59 | "Per 1,000" lens on all key operations (like CPM): cost, flips, value per 1,000 sessions and per 1,000 won StateFlips, to show whether Causal AI and AKP growth raise therapeutic output per dollar; read his Gemini chat (last 10 chats) | row 50 | done (U251, J340, staging): cost, StateFlips won and value per 1,000 sessions, per 1,000 won StateFlips and per 1,000 sign-ups, our model and the plan, stages 1–3, on Predictions and the Dashboard; output per dollar ×10.5 (model) / ×8.6 (plan) from stage 1 to 3 |
| A60 | Uplift per chapter for a scenario (bad to good sleep): how each chapter brings the user closer to the target, and which AKPs drive it | row 51 | done as draft: StateFlips → Sleep → "Every chapter and its AKPs" (U165); AKP-to-chapter assignment is ours, to review |
| A61 | A brand section in the design system, based on Kayak and Momondo plus our app design, so brand principles can be applied in everything via Claude at scale | row 51 | received; not built yet |
| A62 | How fast can design and brand quality be nailed (he is curious how the lead's assignments end up) | row 51 | answered (J266): the product owner's lead is not always hands-on; the product owner runs the vibe coding and wellness logic. Open part: how fast design/brand quality can be nailed |
| A63 | Regenerate button hidden behind the tab bar on session details (mobile) | row 52 | done (U169) |
| A64 | Remove the Challenge section from the MVP; wait with this feature | row 52 | done (U169) |
| A65 | Landings miss "the personal touch.. like Justine for example" (he likes v1 best) | row 53 | done as draft: /landing4 = v1 + Aurelia brand + Justine's real photo (U173), on production |
| A66 | Simplify the AKP system from an AI-engineering view: one universal structure, fewer dimensions, 16 build steps → 8, 4 functions + Analysis | row 54 | done: proposal 1.0 and 2.0 on production (U176, U180, U184) |
| A67 | One universal naming convention within the 4 functions, one language across all AKP sections | row 55 | done, on production (U181) |
| A68 | Brand gets the same media pipeline (script, voice, music, image, video) from his workbook's logic, for marketing; Wellness makes media for the product | row 55 | draft on production since U200 (U183): /admin/akps → Media pipeline |
| A69 | Each function as sub-dimensions in a knowledge tree (like Script's 6) | row 55 | done, on production (U181, U184 tree) |
| A70 | Every version update gets a simple before/after page for sign-off | row 55 | done: before/after pages for 2.0, v6, v7; approval boxes hidden, he decides in chat (U188) |
| A71 | Data sources like ChatGPT Health: logos, compact list, connect flow | row 56 | on staging only: draft in design v6 of the app (U178); sign-off at /admin/versions/v6 |
| A72 | Progress analytics like the reference, run against the AI brain | row 56 | on staging only: draft in design v6 of the app (U178); simpler, with a forecast range and What helped, in design v9 (U245); sign-off at /admin/versions/v6 and v9 |
| A73 | Import PathAtlas (methods, techniques, frameworks, categories, links) and the PATH layer differentiation into Path steps 4–10 and the AKPs | row 57 | on production (U184, U200): 737 Wellness AKPs, with the Tree and Pipeline views |
| A74 | Chapter model with time: AI-made minutes, listens per chapter, days to flip, per StateFlip | 2026-12-03 brief | draft: the chapter time model is on /admin/chapters (production); the app's use of it is design v7, staging only (U182) |
| A75 | Coach Planner: 3 StateFlips in parallel with dynamic game plans (predictions vs check-ins) | 2026-12-03 brief | draft: the Coach Planner is on /admin/chapters (production); in the app it is design v7, staging only (U182) |
| A76 | Chapter model with the repetition mechanics of training models (fitness, martial arts, sport): amounts of doing for an effect | 2026-12-04 brief | on staging only (U252, J341): the repetition model (dose, frequency, overload, spaced revisits, deloads, belts, minimum dose, streak tolerance) in `src/admin/data/chapterRepetition.ts`, Admin → Chapters → Repetition, repeat markers in the Wellness simulator, the Coach Planner forecast; sleep 71 days vs 75 linear and 56% vs 54% at 15 min, 6 days a week; research `docs/research/chapter-repetition-model.md`. Not the live plan until asked |
| A77 | Business is one function; B2C, B2B etc. are inside it | 2026-12-04 brief | done (U184): B2C / B2B / B2B2C / Shared inside every Business branch of the 2.0 tree |
| A78 | Work as an AI engineering and AI research expert when redesigning AKPs: "AI that builds AI", everything composed the right way | 2026-12-04 brief | standing (J244) |
| A79 | Voice, music, image and video pipelines like Script's (Meta → Path → Script), solidified; one big prompt; suppliers' files assembled by the backend into an audiobook session in the app | 2026-12-01 brief (ask 1) | done, on production (U186): /admin/session-builder → Voice … Assembly |
| A80 | "a high level view of Our Personas.. check tab PersonalCluster here": his Audience CNN sheet (segments → persona clusters → behavioural states → onboarding and scripts) as the top of Personas | 2026-12-04 WhatsApp + `2026-12-04-audience-cnn.xlsx` (row 60) | draft on production since U200 (U194): /admin/personas → Audience CNN; our mapping marked "ours, to review"; 8 questions open (`docs/briefs/2026-12-04-audience-cnn.md`). Since U206 (J289, staging): persona set v5, 1,000 people generated from his 195 clusters (assumed: clusters above, people made from them; his onboarding places each back in its type; his states for 21 clusters, drafted for the rest), v4 kept; assumptions in `docs/briefs/2026-12-04-persona-v5-assumptions.md`. Persona set v5 is staging only until the product owner asks |
| A1 | AI brain: Product, Wellness, Business, each with metrics, MVP targets and a prediction model, connected | row 40 | done as simulation (U251, J340, staging): the prediction model for each function, connected through the shared draws and the North Star, on Predictions; targets from Product goals; a real prediction needs real data |
| A2 | 5 dimensions × top 10 issues, cost of bad to good each, baseline then real figures | rows 39–40 | done as draft: 125 StateFlips across 5 dimensions with cost per flip (U141, U145) |
| A3 | Bad-to-good slider dynamics for every scenario, not only sleep | row 40 | on staging (U217): every one of the 125 StateFlips has a trajectory chart with sliders (start score, minutes a day, days a week, price tier), X/Y/Z, days and cost, in its drawer and on StateFlips → Any StateFlip; only sleep has an AKP plan per chapter, the others say so |
| A4 | Therapeutic funnel in Product lab (next to user journey and business funnel) | rows 39–40 | done: Therapeutic funnel per StateFlip (U148), on the same 90-person group as StateFlips since U162; Therapeutic map and Wellness map in production |
| A5 | Every feature ranked against MVP targets; buyer agents populate the ranking; "x% chance to reach targets if x,y,z ship" | row 40 | done as simulation (U251, J340, staging): every feature from What's next and the feature review ranked by the chance it adds to the targets, delivery chances from the persona agents, and a pick-features → chance selector on Predictions |
| A6 | Backend follows product: endpoints derived from the flows | row 40 | partly done: API contract v2 healing model, 12 endpoints (U146); backend not built |
| A7 | Weekly summary report to him | row 40 | done: weekly report with Copy on the AI brain page (U147); a line that cannot move now says why (U162); no weekly history kept yet |
| A8 | AI retreat as an event: cost it | 26 Nov clarification | waiting on event details |
| A9 | Cost of moving bad to good across text, voice, music, image, video; cost down vs impact up | row 37 | done (Cost report, cost per StateFlip U145) |
| A10 | Reports with sources, summary first | rows 37–39 | done: every report ends with its data sources (U146) |
| A11 | B2B2C features as an HTML draft with diagrams | J184 | done (artifact, shared by the owner) |
| A12 | Healing Map ("the math of healing") | row 38 | in production as the Wellness map (U131, U154); 9 of 45 links research-backed, citations still to verify |
| A13 | Competitor research Calm, Headspace, Waking Up (G) | row 37 | done (U195; on production since U200): /admin/reports/competitors + `docs/research/competitors-calm-headspace-wakingup.md` |
| A14 | Google Analytics against our admin (H) | row 38 | researched (J265): `docs/research/google-analytics-vs-admin.md` (gap list, GA4 event ↔ metric ↔ page map, consent); no tag added; waiting on his decisions: GA4 or cookieless, property ID, consent banner, which pages |
| A15 | Wiki v2 unified knowledge base (I) | row 37 | open |
| A16 | Make the icon correct (J) | row 38 | open, unclear which icon |
| A17 | His thesis (meta-AI, $1 per flip floor) in the wiki (K) | row 37 | done: his thesis page in the wiki, /wiki/b2b2c/owner-thesis, labelled not measured (U146) |
| A18 | Insight Timer quick wins as an app version | row 38 | needs permission to change mobile |
| A19 | Feature lock so the final API can be planned | J164 | open (O54) |
| A20 | The 10 metrics approved and shown | row 31 | partial (U249, J338): all ten placed in the product goals tree on staging (eight on a goal, two kept as diagnostics); approval still open (O46) |
| A21 | Retreat-in-a-Box questions; B2B2C Phase 0 decisions | rows 30, 35 | waiting on him (O45, O49) |
| A81 | Business should have the 18 AKP dimensions from the Figma Make prototype | 2026-12-04 brief (18.58) | drafted (U199, J275): 18 Business dimensions of ours on /admin/akp-proposal-2-1, 304 Business AKPs mapped, draft to review; his Business list still never sent; on production since U200 (the U207 visual pass, titles answering his five questions, is staging until the next requested push) |
| A82 | Wellness looks too simple in 2.0: show what is inside Script, Music, Image… | 2026-12-04 brief (18.59) | done (U199, J275; on production since U200, visual pass U207 on staging): third level (layer → sub-branch, real AKPs) on /admin/akp-proposal-2-1 |
| A83 | How we build the dynamic contextual prompts, and the script or video | 2026-12-04 brief (19.00) | done (U199, J275; on production since U200, visual pass U207 on staging): one diagram with sleep chapter 7 filled, prompt slots and the video path on /admin/akp-proposal-2-1 |
| A84 | AKP Insights: which AKPs drive a StateFlip outcome (e.g. good sleep: minutes, days, chapters, euros), each AKP's contributed therapeutic uplift, AKPs per chapter across 5 media, the AKP journey across chapters | 2026-12-05 brief | draft on staging (U213) |
| A85 | AI Judge: human feedback first, developed by the team over time; show how it selects AKPs per chapter and composes new AKP combinations (causal synergies) | 2026-12-05 brief | draft on staging (U213) |
| A86 | Interconnected causal network visual (his Vimeo "The State-Flip"): AKP nodes and links shifting as chapters move | 2026-12-05 brief | draft on staging (U213) |
| A87 | A PDF on the newest AKP (2.1, naming v2) and everything asked before: its impact, the changes in every aspect, before → after, simulation examples, colour charts | 2026-12-05, relayed by the product owner | done (U214, J299): `docs/reports/2026-12-05-akp-2-1-report.pdf`, 20 pages; to be sent by the product owner |
| A88 | Brand needs analysis too: brand awareness across organic channels, marketing analysis, CAC + LTV | 2026-12-05 brief (22.01) | done in the API Hub plan (U215, staging) |
| A89 | Deep research: the next step for the AI brain and Admin that makes sense for MVP market-fit validation ("we have directed it into substantial business AI system for wellness"); the PDF regenerated to the latest state | 2026-12-05 chat (02.01–02.02), relayed by the product owner | done (U216, J301): `docs/research/next-steps-ai-brain-admin.md` (12-week, 3-phase plan to a 60–100-person sleep pilot with preset go/iterate/pivot rules) and the rebuilt 24-page PDF with a closing "What comes next" section; waiting on his 8 pilot decisions |
| A90 | Be careful with insights: the Bahasa/language finding feels off against the depth we want to uncover (therapeutic, causal) | 2026-12-05 brief (02.55) | received; reframe proposed (J302) |
| A91 | Forecast roadmap with time estimates (admin finish → app iterations → backend ~200 h per his Backend API Plan v2 → pilot); backend asks when to start | 2026-12-07 brief | draft on staging (U222) |
| A92 | Version-update model: app iterations simulated against personas and MVP targets, showing which features drive uplifts (Product = target metrics; Wellness = StateFlips, chapter uplifts) | 2026-12-07 brief | kept (not started) |
| A93 | App simplicity: v7 copy is overwhelming, "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity in UI and copy size | 2026-12-07 brief | built on staging as design v9 (U244, J333): three onboarding questions, no coins, one Progress view, fewer share buttons, 678 → 224 words on the main screens; Admin → v9 before / after for sign-off; production on request |
| A94 | Proactive chat: first message summarises latest Data-source insights and recommends more media | 2026-12-07 brief | mock built (U243, J332): staging, design v8+, `RELEASES.proactiveChat`; example readings; backend endpoint described in API contract v2 Apps |
| A95 | Wrapped-style shareable progress story (minutes listened, rank) | 2026-12-07 brief (21.03) | draft on staging (U222) |
| A96 | Every new version carries a model: features → assumed uplift on Product metric targets and Wellness (StateFlips, chapter uplifts); version notes wired to metric targets ("a red line in everything, driven by metric targets") | 2026-12-07 brief (21.39–21.44) | partial (U249, J338): features carry a goal, baseline, expected uplift and "done when" (What's next feature report, staging); version notes not yet wired |
| A97 | Agreed weekly scope (due this week; monthly planning after): red-team AKP 3h, v7 UI update 4h, forecast roadmap 3h, UI iteration from the AI brain 8h, wire to metric targets 2h, wellness simulator 6h | 2026-12-07 brief (21.58–22.26) | agreed, not started |
| A98 | "Stress test it a bit with red team" (AKP 2.1 and its insights) | brief 2026-12-05-akp-insights | on staging (U223, J312): red team in `docs/research/akp-red-team.md` (14 findings) and AKP 3.0 at /admin/akp-3, final; waiting on him for AKP-1 and AKP-2 and the review owner |

---

## 1. Who Eugene is and how to read him

**Role.** Co-founder and business lead of Aurelia. The records name him differently: "lead or founder" (AI-KNOWLEDGE §2), "Owner / stakeholder" (HANDOFF §1), "eugene (owner)" and "client / eugene" in the owner's own messages (13 Nov, 18 Nov). He decides on product direction and commercial model; the session owner runs the build day to day. In the user-journey walkthrough (J123) he is the one who **decides**, the PM owns, design and content read.

**How his input arrives.** Never directly. The session owner (writes in Indonesian; Eugene addresses them as Daniel in WhatsApp, per HANDOFF) forwards:
- WhatsApp screenshots, sometimes with red markings (the markings are the request: HANDOFF A1.4);
- PDFs (Retreat-in-a-Box specs), an xlsx (the 2025 measurement system), a zip (journey blueprint, attributed to him in J142), Google Docs and a Notion wiki (2025 backend), a Gemini deck link (unreadable);
- design frames (Headline in Motion).
Deliverables meant for him are in **English**; the owner is answered in Indonesian.

**His style.**
- **Big frames.** "the grand master PLAN.. bits by bits design an AI that can build the AI"; "Dual tracks"; "Moving from Bad to Good. A lighthouse for the project to reach."
- **Borrowed mechanics.** He imports growth patterns from other categories (dating, social casinos, Duolingo hearts and streak freezes, vertical drama, live gifting) and asks how Aurelia can "reach similar".
- **Invented KPIs as illustration.** His specs carry precise-looking numbers (8,450 participants, 31.4%, sleep +85.7%, stress −50%, 14.2M reach). They are targets or mock values, not measurements, and some contradict each other (§4.3).
- **Thinks in systems and loops**, wants things "simple" in the end ("DONT USE EVERYONE… we still want to keep things simple").
- **Wants AI used visibly:** he asked for the work to be analysed "with AI" (J048), for Claude to pick the top-10 metrics (J136), and for "replica agents" (J148).
- **Quick pace, message bursts** (five screenshots in an hour on 23 Nov, 17:55–18:52).

**Standing cautions (the owner's instructions).**
- 23 Nov 2026, 17:05 UTC: "jujur saya kadang bingung yang dimaksud si eugene. tolong work as head of product, **jangan ditangkap mentah mentah** tapi coba artikulasi goal apa yang sbeetulnya dia mau buat." Read his material as head of product: state the goal underneath, then adapt.
- The owner to Eugene, on the lighthouse: "but still adjust it, to align with our product."
- 11–12 Nov (J073, J078): **do not put Eugene's name in shared documents** ("harusnya kamu tidak perlu memasukan nama eugene di dokumen supaya tidak aneh"). Internal records (this file, the journal) may name him; the wiki front page and share files must not. (The B2B2C wiki pages do name him as the asker and in "Decisions for Eugene"; flagged in §7.)
- 23 Nov (J153): "saya tidak mau eugene ada complain": roast every deliverable as Eugene would before calling it done.
- 18 Nov (J128): the owner once parked his ideas ("oke abaikan dulu yang dipikirkan oleh eugene") to do personas first. Parked is not rejected; O36 still holds them.

---

## 2. His goal in one paragraph

Eugene wants to **prove market fit fast**: do people pay to move from a bad state to a good one ("bad to good sleep"), and do they stay? The vehicle is a **daily dual-track loop**. Track one is real people in **paid, creator-led 8-week digital retreats** (Retreat-in-a-Box, €19.99 a seat, feeding Aurelia Plus); the feedback group becomes the first paid cohort ("So its commercially aligned"). Track two is **buyer agents** walking synthetic personas through the same path. Both are measured the same way, on the same **business funnel** (the lighthouse: frictionless entry → AI aha → usage cap → Plus upsell, plus staying), with a short list of market-fit metrics; the product team fixes the biggest leak and the loop runs again. The admin's **user journey** (an evolving, Trello-like board of moments), **business funnel** and **buyer agent results** are the tools that run that loop. Further out sits the "grand master plan": every pipeline across data and functions has clear logic and recorded decisions, so that eventually **an AI can build the AI**. (Synthesised in J151; confirmed by his own words in J127, J140, J148, J150.)

---

## 3. Timeline of every Eugene input

Dates are the journal's; UTC times are from the transcript where it has the message. "Owner" = the session owner relaying. Status: **done**, **open O##**, **superseded**, **parked**.

| # | Date | What he sent (verbatim where available) | Stored in | J / U | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | 2026-10-18 | WhatsApp: "how can we remove parts without removing?": simplification before beta users arrive with the backend; he mentioned the backend | J013–J015; HANDOFF B.2 | J013, J014, J015 | Beta preset not built: **open O2** |
| 2 | 2026-10-21 | WhatsApp screenshot crossing out the chat's filter row: "This filter system.. should go here below instead..", red line to the "+" sheet above "Improve based on diagnosis" | UPDATE-LOG U045 | J030 / U045 | **done** (v2, v3); two lists remain **open O12** |
| 3 | 2026-10-25 | WhatsApp: UX simplification "without removing much of the core"; the core named as community AI generations incl. profiles, the chat that builds chapters, analytics, the ecosystem of third-party data sources | `docs/reviews/Aurelia-Simplification-Plan-2026-10-25.pdf`; HANDOFF B.3 | J038, J041, J042 / U051 | D1–D6 **done** in v4; D7 Figma pass **open O16**; second pass S1–S7 **open O18** |
| 4 | 2026-10-25 | WhatsApp brief: give Claude the first-time-user retention metric; simulate personas with different wellness needs on the current version with a sequenced questionnaire; "can a user have a simple flow to solve their wellness goal", "why will they return to build more and reach other goals"; probability of return per suggestion | `docs/reviews/Aurelia-Retention-Simulation-2026-10-25.pdf`; HANDOFF B.4 | J039, J040 / U050 | **done**; D2 persistence and real test **open O17** |
| 5 | 2026-10-27 | Wants the work analysed **with AI** ("karena memang eugene mau saya analisa dengan AI", owner) | `docs/reviews/Aurelia-Owner-Report-2026-10-27.pdf` (the "owner report" was for Eugene: probable, from J048) | J047, J048 | **done**; label rule HANDOFF A7.3 |
| 6 | 2026-10-30 | "This header has to follow as you scroll down.." (Explore) | UPDATE-LOG U056 | J054 / U056 | **done** (staging; production later) |
| 7 | 2026-10-30 | "Whats missing is a section on the outputs from user analytics 'how well have each user improved their well-being theraputicly'" | Admin → Well-being outcomes; HANDOFF B.10 | J054 / U056 | built on sample data; WHO-5 etc. **open O21** |
| 8 | 2026-11-10 | "a group of 30 people with different issues/illnesses that will try aurelia for a certain period of time to see if they can solve and win them (bad sleep to good sleep, mental fog to mental clarity etc)"; "make a section in admin for this project where we can track and measure the feedback group in validation of therapeutic outcomes to our MVP"; "Develop a section called experimentation… over 2 months period — and make the PDF that explains the project in close design and reason to the other PDFs" | Admin → Experimentation; `docs/reviews/Aurelia-Feedback-Group-Study-2026-11-10.pdf` | J062 / U058 | **done**; study itself **open O23** |
| 9 | 2026-11-10 | Section hidden "until the client's pricing arrives" (the client is probably Eugene: unverified) | — | J063 / U059 | **superseded** (reopened J064 / U060) |
| 10 | 2026-11-11 | "Design the PDF so it tries to explain the part of admin that is experimental… the process for how to succeed over the course of 2 months testing and iteration… clear what each milestone of the project is about to the project manager who will start… she will find up to 30 users… guiding them daily… using our MVP"; "Let the AI be creative… this market fit validation MVP process."; "Link it to the new section in admin because the new project manager… will use this admin section as source of truth to validation of users' therapeutic goals." | `/wiki/playbook`; `docs/reviews/Aurelia-Feedback-Group-Playbook-2026-11-11.pdf`; `docs/share/Aurelia-Feedback-Group-Playbook.html`; admin Experimentation v2 (Milestones, coaching log) | J067–J074 / U062–U065 | **done**, on production (U064); PM name/start **open O23** |
| 11 | 2026-11-11 (approx.) | A WhatsApp screenshot relayed with "apakah kamu memahami ini ?" (content in the transcript summary only) | transcript summary | — | unverified |
| 12 | 2026-11-13 16:28 | "baca ini, ini ada permintaan dari eugene (owner)" + WhatsApp screenshots + two Google Docs and a Notion wiki (the 2025 backend). Seven asks: (1) playbook "simpler, playful and inspiring (less techy)" so the PM can "win"; (2) Insight Timer replica study by agents; (3) buyer-agents test of v1 with a report; (4) the 2025 backend/AI docs as a /guide tab with a black logo and his diagram, 2025 and 2026 as one story; (5) an AI research appendix: **speed** = compute time from AI partners (text, image, voice, music, video) plus assembly, Eugene guesses **30–60 s**; **quality** = music, voice, text, image and video metrics "against human-made Spotify-level quality", as GOAL requirements for the backend; (6) the final design system in Product requirements; (7) desktop main menu as a narrow icon rail | J088 (records them as "the owner's" requests); links in the transcript | J088–J095 | see rows 13–17 |
| 13 | 2026-11-13 → 16 | (from row 12, ask 2) Insight Timer replica, then deep research | `docs/reviews/insight-timer-replica-2026-11-13.html`; `docs/research/reports/Insight Timer deep research.md` (+ PDF, HTML); `/wiki/research` | J089, J094, J095, J104 / U076, U080 | **done**; recommendations **open O24** |
| 14 | 2026-11-14 | (row 12, ask 3) buyer test of production versions | `docs/reviews/founder-test-prod-versions-2026-11-14.html`, `Aurelia-Founder-Test-2026-11-14.pdf` | J091 | **done**; fixes **open O26** |
| 15 | 2026-11-15 | "Make feedback playbook more simple and playful language" (his line, quoted by the owner) | `/wiki/playbook?v=2`, `?v=3` | J096–J098 / U077, U078 | **done**; default version **open O27** |
| 16 | 2026-11-15 / 16 | Owner: "oke dari convo bersama eugene, tolong recap…", "dari semua chat eugene bisa kamu rekap…" | J093, J103 (recorded as "the owner's requests") | J093, J103 | recap **done** |
| 17 | 2026-11-15 → 17 | (row 12, ask 4) the two unreadable sources arrive as PDFs: "Technical Architecture Documentation", "Wiki Aurelia" | `/wiki/backend-old`, `/wiki/artefact`; HANDOFF B.12 (PDFs kept out of the repo) | J095, J099, J109, J111, J112 / U085 | tabs **done**; black logo, his diagram and the 2025→2026 mapping not done; the 2025 code **open O31**; ask 5 (speed/quality appendix) **not started**, no later entry: **open O25**; ask 6 **done** as the wiki's Design system tab (U083); ask 7 **done** (row 21) |
| 18 | 2026-11-17 | "How big of a exploration is the make feature propositions for doing Aurelia Pro - cooprate Wellness .. the one we built now is for consumer side.. but its really not far to make B2B2C out of it.."; forwarded `Aurelia-Retention-Simulation-2026-10-25.pdf`; "You know making this for coopeate wellness.. suggestions on adaptable features etc" | J110 | J110 | **open O32** (partly answered by the B2B2C research's team tier, row 33) |
| 19 | 2026-11-18 | Journey-blueprint zip and screen recording for an admin "user journey map" (J115 calls it the owner's zip; J142 calls it "Eugene's zip": attribution unverified) | Admin → Product lab → User journey | J115 / U088 | **done** |
| 20 | 2026-11-18 | Tagging and classification for the journey ("info dari user"; likely Eugene: unverified) | `?view=tags` in User journey | J116 / U089 | review **open O34** |
| 21 | 2026-11-18 | Screenshot: "client / eugene mau untuk desktop version ada model sidebar yang bisa di squeeze atau di minimize… tapi nanti ada opsi expand nya"; also: the journey must still "mengakomodir kebutuhan eugene" | admin sidebar rail | J119–J121 / U091–U094 | **done**, on production since U108 |
| 22 | 2026-11-18 | Insight Timer, deeper: "intinya si eugene ini mau benar benar kita bisa mengadopsi apa yang dimiliki insight timer untuk bisa kita ambil dan tiru" | `docs/research/reports/Insight Timer behaviour and journeys.md`; `/wiki/research` | J126, J130 / U095, U098 | **done**; "now" list **open O37** |
| 23 | 2026-11-18 16:11 | On the user journey: "It should be driven by Product team to populate more moments and scenarios across the 4 stages"; "Iron out all possible scenarios moments user might use aurelia for/during"; "So it should be designed as evolving platform"; "A little bit the same way trello or asana works when making task tickets across projects"; "The different purposes and moments"; "So our Claude AI can start to reason and analyze user journey and product logic in a more creative way"; "Pls keep in mind the grand master PLAN.. bits by bits design an AI that can build the AI"; "So all pipelines across data and functions needs to have a clear logic and pathways"; "For accumulation of right decision making once building upwards" | J127 | J127 (answers J122–J124's question) | O35 answered; three phases **open O36** (parked by the owner in J128) |
| 24 | 2026-11-18 → 19 | His idea of a **buyer test agent** (owner: "kalau yang saya tangkap eugene itu ada mau kita buat buyer test agent") | Admin → Product lab → Personas, Buyer agent results | J128, J131–J134 / U096, U099–U102 | built; design **open O38**, next run **open O39** |
| 25 | 2026-11-19 | Owner: run buyer agent v3 using "banyak dokmen dari eugene" as reference | `src/admin/data/buyerRunV3.ts` | J135 / U103 | **done**; Offer B choices **open O40** |
| 26 | 2026-11-19 | "Pls play with core retention metrics. As well, to understand user journey map. Bounce rates, where in the funnel they might be blocked or leave. Whats holding them back from doing more AI plays. Etc etc. Just make sure the designs is as close our upcoming real world feedbackgroup testing project. Also its very good if insights of how we need to test on humans via agent buyers comes in. So admin can become stronger for the process to market fit validation. Ask Claude the top 10 MVP market fit validation metrics. And use them in this buyers agents testing. OK?" | J136 | J136–J139 / U104 | re-run **done**; v4 **open O41**; wearable move **open O42** |
| 27 | 2026-11-19 | Three screenshots: "This funnel. Including MVP metrics for market fit validation. Business logic needs to be similar to user journey but for hard core business values.. market fit validation metrics.. the funnel to it"; "I mean business analytics. Like user journey map. But business funnel map. Incl metrics for mvp market fit validation"; the lighthouse "Moving from Bad to Good"; "Pls include all this as guiding data for the Buyers Agents simulation…"; "…So we do a Dual, one via agentic buyers and one with real world humans… Pls update the feedback Project in Wiki to this model"; Gemini link "Psychology of High-Retention Freemium Apps" (Aurelia Creator-Led Cohort Engine, 11 slides) | J140–J143 | J140–J143 | funnel built in row 32; playbook rewrite as dual track **open O43**; Gemini deck unreadable |
| 28 | 2026-11-23 17:01 | Owner: "kamu masi ingat yan diminta eugene soal retreat a box ?" Nothing on record | — | J147 | **superseded** by rows 29–30 |
| 29 | 2026-11-23 (sent 17:55–18:52) | Five WhatsApp screenshots: replica agents ("Its very important with replica agents to extract all successful features on InsightTimer… Its a quick win for us!"); high-retention freemium psychology (5 verticals, common formula); "Our game in aurelia is State-Flips…" and parts 3–4 (metered AI, frustration backfire); the lighthouse table; dual track. Owner: "keep dulu itu nanti saya berikan lagi supaya lengkap context nya" | `docs/briefs/2026-11-23-eugene-freemium-state-transition.md` | J148 | kept as context; parts 1–2 and the deck still missing: **open O43** |
| 30 | 2026-11-23 17:05 | Two PDFs: "Retreat-in-a-Box: PO Specification & Blueprint" (Admin v0.2.0) and "Retreat-in-a-Box Prototype Functional Requirements & UI Component Spec" (v1.0); WhatsApp: the Gemini deck card, "Pls update the feedback Project in Wiki to this model", "So its commercially aligned", the box mock-up, "Retreat-in-a-Box concept... a physical 'Welcome' card and an elegant gold activation piece to give the 8-week digital journey a tactile sense of occasion", "And here is how I wish you to build the prototype in Admin.." + a Google Doc link (unreadable) | `docs/briefs/2026-11-23-retreat-in-a-box-po-spec.pdf`, `…-functional-spec.pdf`, `2026-11-23-retreat-in-a-box-reading.md` | J149 | five questions **open O45** |
| 31 | 2026-11-23 | Five screenshots + `Measurement_system.xlsx`: approves the owner's tagging + multi-persona buyer plan; Eugene writes the feedback playbook as **Digital Retreats**, the owner owns user journey and business-logic funnel "as a workflow for the product team"; journey as Trello/Asana board; grand master plan, dual tracks via digital retreats and buyer agents **looping daily**; "Check all tabs against our own admin to see if Claude can extract some more angles to how we measure things. DONT USE EVERYONE. Just those Claude AI thinks based on our Admin and MVP product 2026 has important to include for better analysis. It was designed for old Aurelia 2025, so much might not make sense. Let Claude make a deep analysis and return based on importance scores what metrics segment might be useful for the new product design. Because we still want to keep things simple. And use the most critical that Admin doesn't cover."; asks for the admin link for the backend team | `docs/briefs/2025-measurement-system.xlsx`, `2026-11-23-measurement-system-review.md` | J150, J151, J152 | 10 metrics **open O46**; admin link to send **open O46** |
| 32 | 2026-11-23 23:04 | Owner: build the business funnel, put every decision on both sites, "setelah selesai roast ulang lagi dan lakukan improvement, saya tidak mau eugene ada complain." | `/admin/business-funnel`, `src/admin/data/businessFunnel.ts` | J153 / U108, U109 | **done**; targets **open O48** |
| 33 | 2026-11-23 23:21 | "B2B2C ideation, plan, research" (relayed: "ada permintaan dari eugene…") | `/wiki/b2b2c` + nine pages; `docs/research/b2b2c/`; `docs/research/reports/Aurelia B2B2C models and plan.md` | J154, J155 / U110 | research **done**; redesign approved (row 36); rest **open O49** |
| 34 | 2026-11-24 07:52 → 08:01 | Owner asks for the "animated text"; then Eugene's frame "Headline in Motion (Well-being Variations)": "Create the peace / mind / energy / state you imagine.", "Make this animated…", note: 500ms, gentle ease-in-out | `src/components/ui/RotatingWord.tsx` (Home headline) | J156, J157 / U111 | **done** (desktop, both sites); O50 closed |
| 35 | 2026-11-24 08:08 → 08:49 | "sekalian di HP juga deh", "untuk headline motion update juga di prod ya" | same | J158 / U112 | **done** (phones, both sites; explicit mobile request) |
| 36 | 2026-11-24 08:52 | Owner: "oke saya setuju untuk desain ulang, kemudian lakukan pembuatan untuk business funnel nya. harusnya itu akan ada tambahan di admin kan ? tolong simpan semua context eugene yang sudah ada…" Approves the B2B2C redesign of Retreat-in-a-Box; asks for its funnel in the admin and this file | `src/admin/data/retreatFunnel.ts` (header says U113, J159), this file | J159 / U113 (in progress when this file was written; verify in the journal) | redesign **decided**; build in progress |
| 37 | 2026-11-24 19.26–22.25 | Long chat (zip part 1: 15 screenshots plus 2 PDFs). He asks for:
| 38 | 2026-11-24 18.08–18.51 | Chat part 0 (12 screenshots), earlier the same day. **Retreat purpose:** build a global influencer network: 1) reach through retreat leaders, 2) funnel participants into the app, 3) convert to paid plans. Mock-up: "Sahaj Kaur × Aurelia Nervous System Retreat" (box kit, AI companion, live cohort).
| 39 | 2026-11-24 18.55–19.25 | Chat middle part (Archive.zip; 6 of 12 screenshots new). He asks to:
- cross-check research against the user journey and the funnel ("cross split dialogues … as a natural habit");
- give 3 more competitors the Insight Timer depth;
- "include music, image, voice … AVG cost for 3, 5, 10 min sessions … likelihood they succeed with the state-flip".

Causal AI as a broker that learns which Legos drive uplift. Use case: bad to good sleep. **All three parts combined into one task list (A–K)** | `docs/briefs/2026-11-24-chat-combined.md` | J170 | **task list awaiting the owner's confirmation** |

**Tasks:**
- make the icon correct;
- research Google Analytics against our admin;
- Insight Timer quick wins, as a list and then an app version;
- a dynamic **Healing Map**, like Insight Timer's Map of Healing but "ours": a Wellness State Graph that learns from results, "the math of healing… as medical foundation for our AI".

Also: investor visuals (wellness refinery, TeraPhenoms, ping-pong, the Chronal Recalibration game) and two Vimeo videos | `docs/briefs/2026-11-24-chat-part0-healing-map.md` | J169 | **received**; Healing Map in the backlog |
- a compute **Cost** model across text, voice, music, image and video, "how much does it cost to move Bad to Good", current model first then the best tier to see the uplift;
- three metric lines: compute cost, Causal AI velocity and density, therapeutic;
- a graph of cost down against impact up, showing profit;
- the bad-to-good stage process;
- a **therapeutic map in Product lab**, a Product/Business/Wellness triangle with targets;
- a v2 unified wiki and admin knowledge base.

Also: his "mathematical inevitability" thesis (meta-AI, momondo of AI, 5B state-flips, $1 per flip floor); the "MVP, Causal AI & Admin Spec" (simulated stages 42→32→22 chapters, $4.98→$0.58 per flip); the 2025 "AI vision"; the old admin's cost analytics (€40.27 across 5 media). "Pls Prio all these tasks today" | `docs/briefs/2026-11-24-cost-causal-ai-chat-part1.md`, `2026-11-24-mvp-causal-ai-admin-spec.pdf`, `2025-ai-vision-aurelia.pdf` | J168 | **received, more parts coming**; Gemini "chat nr 2" = the spec PDF (J171) |
| 40 | 2026-11-25 19.05–23.19 | **The AI brain.** 5 dimensions (mental, emotional, relational, spiritual, physical): top 10 issues each and the cost of moving bad to good, as a baseline adjusted by real figures ("our golden standard"); connect to the bad-to-good slider graph for every scenario; a **therapeutic funnel in Product lab**; Product, Wellness and Business each with core metrics, MVP targets and a prediction model "in the same manner as wellness", talking to each other like departments; every update ranked against the MVP targets, buyer agents populating the feature ranking; backend follows by reverse engineering; weekly summary as a report. "Use our time and compute wisely" | `docs/briefs/2026-11-25-chat-ai-brain.md` | J187, J188 | **planned** (AI Brain v1, steps 1–5) |
| 41 | 2026-11-26 | The DOJO objective-learning workbook (17 sheets: VES, DOJO concepts, duals and nuances, causal layers, skills) | `docs/briefs/2026-11-26-dojo-objective-learning.xlsx` | J187 | **saved**; source for the 5 dimensions |
| 42 | 2026-11-26 20.54–21.24 | Cohort graph of how each chapter adds to the sleep StateFlip; how "chance it works" 54% is calculated; AKPs (120,000 building blocks, entities as gateways), tournaments of AKPs and AI models, old admin's AKP Graph Explorer, and the Google Sheet "Grand 4 layers - APK - master knowledge" | `docs/briefs/2026-11-27-chat-chapters-akp.md` + folder | J192 | **received, more coming** |
| 43 | 2026-11-26 21.26–21.35 | Personas as their own AI system: the Wellness Identity AKP dimensions (Grand 12, Light 35); five wellness worlds deepened from the Deeksha 12P pillars and UN universal needs; plus the Grand 4 layers AKP master sheet | `docs/briefs/2026-11-27-chat-persona-dimensions.md` + three .xlsx | J193 | **received, more coming** |
| 44 | 2026-11-26 21.35–21.45 | The structure: universal needs in 5 dimensions with 100s of concrete StateFlips; goal AKPs vs strategy/tactic AKPs; BAR / ELEMENTS operating model for building scripts; plus a Notion export on the 2025 backend's LLM prompting | `docs/briefs/2026-11-27-chat-objective-learning.md`, `2026-11-27-bar-elements-operating-model.xlsx`, `2026-11-27-notion-wiki-aurelia-backend-llm.pdf` | J194 | **received, more coming** |
| 45 | 2026-11-26 21.46–22.23 | "Check this tab" (cascading logic Meta → Path → Script), admin must get the system logic right; 25 × 5 = 125 bad-to-good states to start, 100,000+ in the real world; purpose: make sessions and chapters via AKPs and solve them on real humans | `docs/briefs/2026-11-27-plan-objective-learning.md` | J195 | **complete; plan proposed** |
| 46 | 2026-11-26 22.34 | Marketing AKPs sheet, ReadMe tab; "upload the whole doc to Claude to understand AKPs better, like the wellness AKPs" | `docs/briefs/2026-11-27-plan-objective-learning.md` (addition) | J196 | **waiting for the file** |
| 47 | 2026-11-27 22.52–23.05 | AI brain prototype: 20-AKP chapter simulation, 120,000 AKPs → 500B variations, 5 brain functions with their own AKP universes, API Hub of suppliers, Product's 18 dimensions; Figma Make "Wellness-Campaign-Setup-Interface" is display only | `docs/briefs/2026-11-27-chat-ai-brain-prototype.md` + screenshots 14–18 | J199 | **received, more coming** |
| 48 | 2026-11-27 23.06–23.15 | Product AKP source sheet; the product owner's commitment (1k AKPs + 5 items by Monday, then invoice); MVP Market-Fit Command Center; personas with a 4-function mindspace; UI/UX Product AKPs 13 dimensions | `docs/briefs/2026-11-27-chat-ai-brain-prototype.md` (continued) + screenshots 19–23 | J200 | **received; commitment due Monday** |
| 49 | 2026-11-27 23.16–23.18 | 1,328 Figma Make versions; version thinking for Admin and App; extract the Figma code and research. Files: UI/UX Product AKPs .xlsx (Grand 13, Logic layers 0–4, examples), Wellness Identity re-export | `docs/briefs/2026-11-27-chat-ai-brain-prototype.md` (last part), `2026-11-27-uiux-product-akps.xlsx` | J201 | **complete** |

| 50 | 2026-11-29 01.27–01.54 | "Per 1,000" metrics for every key operation (CPM-style), plus a Gemini link with his last 10 chats | `docs/briefs/2026-11-29-chat-per-1000.md` | J218 | **received** |
| 51 | 2026-11-29 23.04–23.39 | Summary and takeaway; how he sees the AI system, functions and app vs. other AI projects and Insight Timer; uplift per chapter and the AKPs behind it; a brand design system (Kayak/Momondo + app) applied via Claude; Husein's assignments | `docs/briefs/2026-11-29-chat-summary-chapters-brand.md` | J221 | **received**; A60 built (U165) |
| 52 | 2026-11-30/12-01 | Bug: Regenerate hidden; request: remove Challenges from MVP | — | J224, J225 | **done** (U169) |
| 53 | 2026-12-02 | On the retreat landings: "But missing the personal touch.. like Justine for example"; prefers v1. Justine's photo supplied by the product owner | `docs/briefs/2026-12-02-landing-v4-justine.md` | J231 / U173 | **done** as draft (staging) |
| 54 | 2026-12-02 20.07 | "I see it better that Claude does a deep research analysis from AI engineering point of view and try to simplify it"; "16 here maybe can shrink to 8"; "4 functions (wellness + product + business + brand) with Analysis that runs mathematics" | `docs/briefs/2026-12-02-akp-simplification.md` | J232, U174 | **proposal ready** (D1–D7 open) |
| 55 | 2026-12-02/03 23.32–00.26 | On the AKP proposal: "within the 4 functions.. there has to be a universal naming convention"; Brand "will produce multi media as well.. but for marketing purpose"; "Each function as under dimensions.. as a knowledge tree"; "You should do this for every version update going forward.. very easy to understand and sign off" | `docs/briefs/2026-12-03-akp-naming-feedback.md` | J238 / U179 | **proposed** in AKP proposal 2.0 (staging) |
| 56 | 2026-12-03 18.44–18.58 | "Pls update this UI screen.. to look more like this" (Data sources vs ChatGPT Health); "to try to reach this kind of analytcis design"; "pls run it against AI brain and other important sources" | screenshots 307/308/309 | J237 / U178 | **draft on staging** (design v6) |
| 57 | 2026-12-03 | PathAtlas CNN + PATH layer differentiation workbooks; "It's this one" (How a session is built → Path) | `2026-12-03-pathatlas-cnn.xlsx`, `2026-12-03-wellness-script-layer-differentiation-path.xlsx`, `2026-12-03-pathatlas-coach-planner.md` | J242 / U183 | **draft on staging** (import) |
| 58 | 2026-12-04 | "Also Chapter model needs mechanics for existing training process models.. like fitness world, martial arts or sport world" / "The repetitions - amounts of doing something for getting effect" / "Pls research this into this chapter model" / "Business is business" / "Inside its.. b2c..b2b etc" / "Make sure you ask Claude to be AI engineering and AI research expert" / "When redesigning AKPs" / "AI that builds AI" / "All needs to be compose in the right way" | `2026-12-04-chapter-reps-business-dimensions.md` | J244 / U184 | **done** (U184; Business, AKP fix), **next** (chapter repetitions) |
| 59 | 2026-12-01 01.13–01.14 | "This is only building the foundation script.. then we have similar process to build voice, music, image and videos - for a given session in the app" / "Becomes a big prompt" / backend assembles files "into audiobook session" | `2026-12-01-chat-script-redteam-progress.md` | J246 / U185 | **draft on staging** |
| 60 | 2026-12-04 | "Damn forgot to include this one to a high level view of Our Personas.. check tab PersonalCluster here" (Google Sheet "Audience CNN") | `2026-12-04-audience-cnn.xlsx`, `2026-12-04-audience-cnn.md` | J264 / U194 | **draft on staging** (Audience CNN on Personas) |
| 61 | 2026-12-05 | Asks (via the product owner) for a PDF about the newest AKP and everything he asked before: results, chapters and so on | `docs/reports/2026-12-05-akp-2-1-report.pdf` | J299 / U214 | **done** (PDF delivered to the product owner) |
| 62 | 2026-12-05 | "Ask Claude to make a deep research and explain what next step for our AI brain and Admin. That makes sense for MVP market fit validation. Because we have directed it into substantial business AI system for wellness." | `2026-12-05-next-steps-ai-brain-admin.md`, `docs/research/next-steps-ai-brain-admin.md` | J301 / U216 | **done** (research + rebuilt PDF; pilot decisions waiting on him) |
| 63 | 2026-12-10 | Approved the recommended features (relayed by the product owner): the seven What's next features and the Feature review's top seven are next to build (A99) | this file, WORK-JOURNAL O59 | J347 / U258 | **agreed**; status Approved in the data, build not started |
| 64 | 2026-12-11 | Wants market validation through AI simulation (relayed by the product owner, A100) | this file, WORK-JOURNAL J352 | J352 / U263 | **on staging**: Dashboard sections; real validation not tested |
| 65 | 2026-12-15 | WhatsApp "No for is the way to go no?", read as "No, four is the way to go": keep four bottom tabs, not five (relayed by the product owner, A105) | `docs/briefs/2026-12-15-four-tabs.md` | J366 | **done**: decision recorded, no code change |
| 66 | 2026-12-16 | WhatsApp: “Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus.” (relayed by the product owner) | `docs/requests/J385-v14-one-ask-bar-every-menu.md` | J385 / U289 | **on staging** |
| 67 | 2026-12-16 | WhatsApp screenshots, three PDFs and two spreadsheets: coach loop and 1-coach-plus-6-agents blueprint, StateFlip as a song, universal floating chat, Simulation Alpha, sessions as playlists, Connections under Me, video track (relayed by the product owner, A114 to A127) | `docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` | J386 | **read only**: analysis, nothing built |
| 68 | 2026-12-16 | Users stop after chapter 1; the journey to the StateFlip as an interactive prototype on a scenario graph, with a journey graph and trace log (relayed by the product owner, A128, groundwork for A114) | `docs/requests/J387-v14-journey-prototype-scenario-graph.md` | J387 / U290 | **on staging** |
| 69 | 2026-12-16 | WhatsApp while testing: “I feel having hard time to kickstart the journey towards StateFlips.. No real guidance, milestone insights.. proactive coachings that inspires me.” and, earlier and partly cut, short system-language logs, screen time, features used, assisted feature conversions, milestones for MVP validation (relayed by the product owner) | `docs/requests/J388-design-v15-guided-journeys.md` | J388 / U291 | **on staging** |

**69 rows** (rows 1–62 are his own inputs; rows 63 to 69 are decisions and asks of his relayed by the product owner).

---

## 4. His models and documents

### 4.1 The lighthouse: "Moving from Bad to Good" (J140, J148)

"Product and growth lighthouse… A lighthouse for the project to reach."

| Stage | His version | Aurelia's version (adapted, J140/J152/J153) |
| --- | --- | --- |
| 1. Frictionless entry (free tier) | Quick daily check-ins (mood, sleep, energy), basic tracking, zero barrier. Trigger: low-effort habit, sunk-cost data. | Quick Start plays without an account, plus the daily check-in. Both exist. |
| 2. The AI "Aha!" (free sample) | Talk to the AI coach in a bad state ("Why am I waking up at 3 AM?"); the AI connects the dots from logs and gives a micro-plan. Trigger: peak anticipation and trust. | The first personal session that connects their check-ins, with a next chapter; v5's progress in words and Why? are a start. |
| 3. The usage cap ("The Block") | After X free AI messages / analyses / protocols. Trigger: momentum interruption. | The existing free limit: 3 sends, then 30 minutes, counted after the first build (v4, v5). |
| 4. The upsell ("Aurelia Plus") | "Unlock unlimited AI coaching, full sleep/mood trend analysis, and personalized recovery plans with Aurelia Plus." Trigger: loss aversion and relief. | `/upgrade` exists ("Aurelia AI Plus", $10 a month or $100 a year), reached from the free-limit notice; nothing can be bought. Missing: an offer naming the person's own progress (decision d4). |
| (5. Staying) | not in his table | added in the built funnel: back after a week / a month. |

Built as Admin → Product lab → Business funnel (U108, U109): entry → aha → cap → Plus → staying, eight metrics with editable targets (agent defaults: activation 70%, own session finished 60%, feels better 60%, free limit 30%, Plus 15%, back after a week 15%, a month 5%, "very disappointed" 40%: **ours, not his, O48**), agents' prediction beside the feedback group (sample data, shown as a ceiling), biggest gap, Fix next panel, decision log d1–d7.

### 4.2 Freemium psychology and the state-transition model (J148)

Full transcription: `docs/briefs/2026-11-23-eugene-freemium-state-transition.md`.
- **Five verticals** (dating; social casinos and puzzles; gamified edtech and fitness, Duolingo/Strava converting about 8–9% vs a 2–5% freemium average; vertical drama, episode 11 at a cliffhanger, $0.50–1.00 an episode; live streaming gifting). Median day-30 retention across categories about 4%.
- **Common formula:** zero-friction entry; interrupt peak momentum (paywall mid-experience, never before value is felt); price the relief, not the product.
- **Aurelia:** "Our game in aurelia is State-Flips.. reaching wellness Objective... bad to good sleep… we have to find the sweet spot - when user starts moving from Bad to Good Sleep.. we ask for Aurleia Plus subscription"; "a state-transition freemium model powered by an AI metering paywall". Monetises relief and transformation.
- **Part 3, metered AI beats static paywalls:** personalisation lock-in, natural value scaling (casual users free at low inference cost), contextual timing.
- **Part 4, risks:** "frustration backfire"; "Don't block mid-crisis"; show a "good state" preview ("Sleep improves +14% when you follow…").
- **Missing:** parts 1 and 2; the Gemini deck (11 slides).

### 4.3 Retreat-in-a-Box (J149; both PDFs read as text for this file)

**PO Specification & Blueprint (Admin v0.2.0, "Growth & Creator Engine Module").**
- Vision: scale "Aurelia's validated 8-Week Digital Retreat program ('Moving from Bad to Good')" into a self-serve **B2B2C creator engine** in the admin; vetted wellness creators, co-branded retreat infrastructure.
- Wave 1 targets: **50** handpicked creators; **14.2M** combined reach (Substack, YouTube, IG, TikTok); **8,450** participants (about **169** seats per cohort, cap **200**); **€168,915** gross at **€19.99**; **~30%** of graduates to Plus at **€9.99/mo**.
- Navigation: a GROWTH section with Retreat-in-a-Box [50], Creator Payouts (Stripe Connect), Aurelia Plus Funnel; touchpoints to People (Day 1 vs Day 56 outcomes), Product (AI Studio prompts), Revenue (**60/40** split, Plus attribution).
- Screen 1 KPI bar: 50/50 creators, 14.2M, 8,450, €168,915, **31.4%** Plus graduation; tier pills Substack (Anchor), YouTube (Habit), Instagram (Community), TikTok (Discovery); cohort cards with seat fill (196/200), WoW retention (92.4%), cohort revenue (€3,918.04).
- Screen 2 "+ Handpick Creator" drawer: profile, co-branded landing page `aurelia.app/retreat/[slug]`, ticket €19.99, split 60/40, cap 200, Stripe Connect ID, "Aurelia Plus Trial Bundle: Included 8-Week Access Mode".
- Screen 3 curriculum: Week 1 Baseline Assessment & Deconstruction; 2 Regulating the Physical Baseline; 3 Pattern Identification & Cognitive Reframing; 4 Mid-Point Reflection & Integration; 5 Constructing Daily Micro-Routines; 6 Navigating External Triggers; 7 Consolidating Emotional Resilience; 8 Graduation & Aurelia Plus Transition. AI Studio prompt customiser with a `<creator_philosophy_override>` block; **hard-coded clinical guardrails stay active**; two live sessions (week 1 keynote, week 8 Q&A) and Sunday discussion prompts.
- Screen 4 outcomes: sleep **4.2 → 7.8 (+85.7%)**, stress **7.8 → 3.9 (−50%)**, reflection 1.2 → 5.6 sessions/wk (+366.6%); funnel 8,450 → week 4 **84.2%** (7,114) → week 8 **76.5%** (6,464) → Plus **31.4%** (2,653) → ARR **€318,041**. Metered trigger at **15+ weekly AI interactions**; graduation offer **€7.99/mo for life** vs €9.99.
- Data model (CreatorCohort, CohortParticipant, RetreatTemplate) and PostgreSQL tables; roadmap Sprint 1 UI shell with data for 30 founding / 50 simulated creators, Sprint 2 provisioning + Stripe, Sprint 3 payouts + outcomes; design tokens Warm Alabaster #FAF9F6, Dark Espresso #1E160E, Aurelia Gold #E2A84B, Playfair Display + Plus Jakarta Sans.

**Functional Requirements & UI Spec (v1.0).** Growth model "444 total cohort runs to secure 15,000 paid Aurelia Plus subscribers"; `/admin/growth/retreats`; `<KPIBar />` polled every 30 s over WebSocket; `<PlatformFilterPills />`, `<CohortCard />`, `<ProvisioningDrawer />` (reach min 10,000; niches Sleep, Nervous System, Circadian Health, Mindfulness; price locked at 19.99 for the MVP wave; seats 50–500); REST endpoints `GET /api/v1/admin/growth/retreats`, `POST …/provision`; its own CSS tokens; sprint checklists. Sample creator names in its JSON are examples.

**The box (WhatsApp only):** a physical welcome card and "an elegant gold activation piece".

**Our reading:** see §5 and §6; full text in `2026-11-23-retreat-in-a-box-reading.md`; redesign in §5.

### 4.4 The 2025 measurement system and the 10 metrics (J150)

`docs/briefs/2025-measurement-system.xlsx`: 8 tabs (IVAN 28 rows, Sheet17 16, Wellness 89, User Experince 46, Business 48, three example tabs), about 250 rows, built for the 2025 creator product. About 230 rows do not fit 2026. Shortlist (scored decides × measurable × gap, keep ≥12), in `2026-11-23-measurement-system-review.md`:

| Group | Metric | Score | Funnel stage |
| --- | --- | --- | --- |
| Getting started | 1 Time to first play (+ share playing on first visit) | 27 | entry |
| | 2 Drop-off point inside a session | 27 | entry |
| Coming back | 3 Measured return D1/D7/D30 by cohort | 18 | staying |
| | 4 Forgiving consistency, sessions in last 7 days ("4 of 7") | 18 | staying |
| State flip | 5 Before → after a session (check-in) | 18 | aha |
| | 6 Time to flip, first low check-in → steady good one ("Eugene's sweet spot") | 18 | staying |
| What works | 7 Building-block effect (utility index idea) | 18 | aha |
| | 8 Supply against demand | 12 | — (user journey coverage) |
| Paying and cost | 9 Cap → Plus within 7 days | 18 | cap / upsell |
| | 10 CAC and LTV:CAC by channel (creator, retreat, organic) | 9, kept as the retreat's number | — |

Distinct from the **ten MVP market-fit metrics** proposed in J136 for buyer agents: activation, funnel drop-off by step, first-session completion, D1/D7/D30, repeat AI plays and second-build rate, felt better, Sean Ellis "very disappointed" (40% bar), willingness to pay, recommend/referrals, ranked leave reasons. The agent can predict 1, 2, 7, 8, 9, 10 and estimate 3, 5, 6; only people give 4 and real values.

### 4.5 B2B2C: ideation, plan, research (J154, J155)

`/wiki/b2b2c` (summary) and nine pages from `docs/research/b2b2c/`; full report `docs/research/reports/Aurelia B2B2C models and plan.md`. Five tracks, about 330 links in notes, 184 cited.
- **Answer:** go to market through people who already have the customer; paid ads do not pay back (2.9% install → payer, about **$100–170** of media per payer).
- **Retreat-in-a-Box as specified breaks** on: the split (creators keep **87–97%** elsewhere; Maven 10%, Patreon 10%, Teachable 0–7.5%, Kajabi 0%); AI cost (Aurelia's **€6.45** share of a €19.99 web ticket vs about $13 for 24 personalised premium-voice sessions, a loss of about €6.75); the box (**$14–28** delivered, fulfilment $9–18); **76.5%** at week 8 (about 16× mindfulness apps at day 30; 4.7% at day 30 in J154).
- A full 200-seat cohort earns a creator about **€1,936** at 60%.
- Ranking (/18): trial codes and gifting 16; **creator cohort, redesigned 15**; retreat and studio aftercare 14; team tier for small employers 13 (about **$50–70 a seat a year**); insurers/DiGA/NHS 6–7.
- Per 100 ticket buyers: about **3 / 10.5 / 23** Plus (low / middle / spec); a full wave of 50 × 200: about **300 / 1,050 / 2,300** (estimates).
- Regulation: claims decide medical-device status; feelings are health data; crisis protocol mandatory (California SB 243); EU AI Act bans emotion inference at work.
- **Plan:** Phase 0 (about 4 weeks, no backend): buyer agent v5 on the redesigned retreat (€19.99 vs €39, with/without digital kit); **Eugene interviews 5–10 creators** (Indonesia included); claims pack and creator contract; admin prototype on sample data; answer O45. Gate 0: at least three creators would sell on affordable terms. Phase 1 needs a minimum backend (accounts, payments with Aurelia as merchant of record, consented storage, crisis flow, age gate, no ad pixels on feelings screens): 3–5 creators. **Five pilot numbers:** median paid seats ≥100; active at week 8 ≥35%; Plus per ticket buyer ≥8%; refunds <10%; AI + payment cost < a third of Aurelia's share. Phases 2–3: 20, then 50 creators; wearables; Indonesian carrier billing.
- **Roast** (`/wiki/b2b2c/roast`): nine fixes, two of them read as Eugene ("You tell me my numbers are wrong. What is the answer for Retreat-in-a-Box?"; "What does a full wave of 50 creators give us?").
- "Redesign" means the offer's **terms**, never the UI (J155).

### 4.6 Aurelia Pro, corporate wellness (J110)

A scope estimate and proposal, not a build: a company pays, employees use the consumer app. Not the 2025 "pro" (creators). Reusable: admin, feedback-group study, WHO-5 outcomes, challenges and community without ranks, roles. New: company and seats, invite code or SSO, HR dashboard with anonymous aggregates and a minimum group size, company content, per-company crisis/EAP link, buyer reporting, per-seat billing, an employee privacy promise. Exploration 1–2 days; building needs backend and accounts. The B2B2C research now covers employers (team tier $50–70/seat/yr; 38% of enrolled employees used any digital tool; 44% never opened the app).

### 4.7 Headline in Motion (J157, J158)

His frame: "Headline in Motion (Well-being Variations)", "Create the peace / mind / energy / state you imagine.", "Make this animated…", 500ms gentle ease-in-out. Built: Home headline, the gold italic word cycles peace → mind → energy → state, each shown 2.6 s, 500ms ease-in-out cross-fade, still under reduced motion, every version, every width, both sites. The cycle never says "space" (the word that misled an interviewed user, U053).

### 4.8 The user journey as a Trello-like board (J115–J127, J143–J144)

Admin → Product lab → User journey: 4 stages (Reflect / Create / Experience / Share), 10 moments, 8 tag groups, screens tied to the Product surface tag, persona demand per moment, a 9-step guided overlay. His intent (row 23): product-team driven, every scenario across the 4 stages, an evolving board like Trello/Asana, data Claude can reason over, decisions accumulated along clear pathways. Proposed phases (O36): (1) shared storage, status workflow Idea → Validated → Planned → Building → Live → Measured, owner, Board view, activity log; (2) scenario template, evidence, decision log, export to the knowledge base; (3) AI assist after a backend. Blocker: edits are per browser.

### 4.9 Buyer agents (J132–J139, J146, J153)

His idea, built as Product lab → Personas (300 synthetic, generator 2 coherent) and Buyer agent results (v1 demo 10 personas; v2 36; v3 A/B on his documents: trying 13 → 25, paying 0 → 4 yes; re-run on production v1–v3 with the ten metrics; dashboard; the re-run now walks the cap: 15% hit it, 9% of those choose Plus). Guard rails: compare A vs B, never absolute rates; validate with real people. Next: v4 on real screens (O41), v5 on the funnel and the retreat offer (O43, O49).

### 4.10 Feedback group, playbook and Experimentation (J062–J074, J096–J098)

30 people, six cohorts, 8-week single-arm pilot, WHO-5 (and ISI, PSS-10), Admin → Experimentation v1/v2 (Milestones M0–M5, Wins, This week, Engagement, coaching log), protocol PDF, playbook in three versions (Original, Mission guide, Quick start) at `/wiki/playbook`. His later direction: rewrite it as **Digital Retreats** on the dual track (he said he would write it himself, J150), the group becoming the first paid cohort. Not yet rewritten (O43).

### 4.11 Simplification (J013–J015, J038, J043)

"Remove parts without removing": reduce what people see, not the features. J038 found 7 ways to start creating, progress on 6 screens under 4 names, coins in about 10 headers. Built in v4 (U051): four tabs Create / Discover / Progress / Me matching his four core features, coins only in Me, Insights retired, one change list. Open: D7 Figma pass (O16), S1–S7 second pass (O18), beta preset (O2).

### 4.12 Well-being outcomes (J054)

Admin → Well-being outcomes: WHO-5 every two weeks, ≥10-point change meaningful, ≤28 flags a human follow-up, check-ins and resting heart rate, framed as observational, sample data (O21).

### 4.13 The 2025 backend documents (J088–J112)

Deep Dive (10 slides), Technical Architecture Documentation (6 pages), Wiki Aurelia (20 pages): prompts, Pydantic shapes, a rubric, principles, **no code**. The 2025 product was a creator tool (campaigns, Luma AI, Beatoven.ai, TTS, LLM-scored `utility_index` −1…1). Wiki tabs Backend (old) and Artefact (eleven lessons). The 2025 Python codebase must be asked for (O31).

---

## 5. Decisions taken on his requests

| Date | Decision | Where |
| --- | --- | --- |
| 2026-10-21 | Filter moved into the "+" sheet; its line shows the largest gain, not a sum | U045 |
| 2026-10-26 | Simplification D1–D6 built in v4 only; v2/v3 untouched | J042, U051 |
| 2026-10-27 | AI-produced analysis carries "AI analysis · Based on Claude self-analysis and deep research" | J048, HANDOFF A7.3 |
| 2026-11-10 | Feedback group as a pre-registered single-arm 8-week pilot, pseudonymous ids, sample data until backend | J062, U058 |
| 2026-11-11 | Playbook + coaching log; playbook first in the wiki and on production | J067, J071, U062–U064 |
| 2026-11-11/12 | No personal names in shared documents | J073, J078 |
| 2026-11-12 | The wiki is identical on staging and production | J076 |
| 2026-11-18 | User journey = internal opportunity map owned by the product team (Eugene confirmed) | J122, J127 |
| 2026-11-18 | Desktop admin sidebar folds to a 72px rail, minimised by default | U091–U094 |
| 2026-11-19 | Buyer agents predict stated intent; behaviour (retention, bounce) is measured on people; every metric marked predicted or measured | J136 |
| 2026-11-19 | A/B to test: production v3 (staging v5) vs production v2 (staging v4) | J138 |
| 2026-11-23 | Business funnel built as the hub; status and biggest gap from agents only; feedback group shown as a ceiling; never show a gap without a next move | J153, U108, U109 |
| 2026-11-23 | Every staging-only flag released to production ("animasi" read as the sidebar rail) | J153 |
| 2026-11-23 | Retreat-in-a-Box: build only Sprint 1 on sample data marked as targets, in our design system, under the existing Growth group; spec fonts/colours not used | J149, AI-KNOWLEDGE |
| 2026-11-24 | Headline in Motion on every width, every version, both sites | U111, U112 |
| **2026-11-24** | **The owner approved the B2B2C redesign of Retreat-in-a-Box** ("oke saya setuju untuk desain ulang"): split **70/30 plus a share of the Plus each cohort drives**; **one pre-produced journey in the creator's voice with personal inserts** instead of 24 fully personalised sessions; a **digital welcome kit** (physical box only as a paid add-on); **test €19.99 against €39**; targets **20–50% active at week 8** (not 76.5%), with **Plus measured per ticket buyer**; **no invented outcome claims** ("+85.7% sleep", "stress −50%" never used). Its funnel goes into the admin (U113, J159, in progress). Still Eugene's to confirm: Phase 0, creator interviews, first market, backend owner (O49). | J155, J159 |
| **2026-12-10** | **The business owner approved the recommended features** (relayed by the product owner): the seven What's next features and the Feature review's top seven are marked Approved, next to build. The build order and the start date are not decided | A99, O59, U258, J347 |
| **2026-12-15** | **The business owner decided to keep four bottom tabs, not five** (Create, Discover, Progress, Me; WhatsApp "No for is the way to go no?", read as "No, four is the way to go"). No code change: every design from v4 up already has four | A105, J366 |

---

## 6. Where we disagreed with or adapted his material, and why

| His material | What we did | Why |
| --- | --- | --- |
| Invented KPIs (8,450; 31.4%; 14.2M; €318,041; "validated" programme) | Labelled as targets or examples; never shown as results | Nothing is validated: no backend, no paying user, no 8-week programme (the app has a five-chapter journey). The app removed invented numbers on purpose after interviews (J049, U053). |
| Numbers that disagree | Called out | 31.4% is of enrollees (41% of graduates); ARR ignores the €7.99 graduate price (about €254,370); 444 runs → 15,000 means about 20%, not 31%. |
| Health claims (+85.7% sleep, stress −50%, "Sleep improves +14%") | Never used; a preview must use the person's own logs or say it is an example | Claims decide medical-device status; they are mock values. |
| 60/40 split | 70/30 plus a Plus share (approved 24 Nov) | Creators keep 87–97% on course platforms; €1,936 per full cohort will not attract big creators. |
| 24 fully personalised sessions per buyer | Pre-produced creator-voice journey + personal inserts | Voice cost would exceed Aurelia's €6.45 share. |
| Physical box in every seat | Digital kit; box as paid add-on | $14–28 delivered is most of the ticket; undefined in the PDFs. |
| 76.5% active at week 8, 30% to Plus | 20–50% target; Plus per ticket buyer; pilot gate ≥35%, ≥8% | Mindfulness apps keep about 4.7% at day 30; no public benchmark for programme → subscription. |
| Streak protection, Duolingo hearts, blocking at peak momentum, cold paywalls | Not adopted; cap only after the aha, never mid-session or at night, block new builds not replays; d7 "staying" uses the check-in's next-chapter time, **no streaks** | Insight Timer research: streak pop-ups and misplaced paywalls are top leave reasons (1–2 star share 9% → 23%). His own part 4 ("Don't block mid-crisis") agrees. |
| Spec design tokens (Playfair, Plus Jakarta Sans, own colours, new nav) | Our admin design system and groups | One design system; ours is already espresso and cream. |
| Creator "philosophy override" | Clinical guardrails non-negotiable per creator | Safety stays fixed (his spec agrees). |
| 2025 measurement sheet (~250 rows) | 10 metrics only | 230 rows measure the 2025 product; he asked to keep it simple. |
| "Business logic" for the funnel | Read as business analytics (an admin map), not backend logic | His own clarification: "I mean business analytics. Like user journey map." |
| Funnel targets | Agent defaults, editable, pending his confirmation | They are ours, not his (O48). |
| Buyer agents as validation | Prediction only, compared A vs B, then checked against people | Synthetic buyers are too agreeable; v1's 8/10 "try" became 15/36 under calibration. |
| Insurers / clinical routes (implied by "therapeutic outcomes") | Out of scope for now | Requires becoming a medical device; Headspace and Pear write-downs. |
| "Therapeutic" outcomes | Framed as observational, self-reported, not proof or diagnosis | Compliance wording needed (O21). |
| Headline on phones | First desktop only, then phones on explicit request | Mobile layout frozen unless asked (CLAUDE.md). |

---

## 7. Open questions for Eugene and open items

**Questions to put to him (from the briefs and plan):**
1. Retreat prototype: who is it for (internal, creators, investors)? Do the 30 founding creators exist, real names or invented? Is the box for every participant or a premium edition, and inside €19.99? Does €19.99 include Plus for the 8 weeks ("Included 8-Week Access Mode")? Is the 8-week curriculum a longer journey or a separate programme from today's five chapters? (O45)
2. B2B2C: approve Phase 0 and who interviews creators (the plan names him); confirm the redesign terms with creators; which ticket to test; the pilot's first market (EU, UK, US or Indonesia); who builds the minimum backend and when; confirm insurers and clinical claims are out. (O49)
3. Funnel targets: confirm or change the eight defaults; pick which proposed decision (d1–d4, d7) first. (O48)
4. The 10 metrics: approve the shortlist (U109 calls them "his ten approved metrics", but O46 still lists approval as pending: unresolved). (O46)
5. Send: the Gemini deck as text/PDF; parts 1–2 of the strategic breakdown; the readable Google Doc "how I wish you to build the prototype in Admin"; his diagram and the black logo for the backend tab; the 2025 repository and access. (O43, O25, O31)
6. Aurelia Pro: go ahead with the exploration, and validate with whom (a pilot company?). (O32)
7. The feedback group: PM name and start date, recruitment, incentive, clinical advisor, which design version they see. (O23, O41)
8. Wiki B2B2C pages name him ("Asked by Eugene", "Decisions for Eugene") despite the no-names rule for shared documents (J078): confirm whether that is acceptable for this tab. (not yet an O item)

**Open items that involve him (text as in the journal, shortened only where noted):**

| # | Item |
| --- | --- |
| O2 | Beta simplification list: what stays visible, merged, behind flags. Product owner + Eugene to agree; then a "Beta" preset in `/__demo`. |
| O16 | Simplification: still open D7 (a designer's Figma pass for the tab bar, Me rows, Recent, Library chips); storybook stories for `TabBar`; Flutter; production question. Product owner + Eugene, then a designer. |
| O17 | Retention follow-ups: D2 persisted sign-in for a real retention test; the real 8–12 person test; empty states; R10; stories. Product owner + Eugene. |
| O18 | Second simplification pass S1–S7 (all v4). Product owner + Eugene. |
| O19 | v5: promote or keep on staging; real wearable backend; voice choice; friends/local groups; sharing reward; two-week report; persistence. Product owner + Eugene; backend. |
| O21 | Well-being outcomes: confirm WHO-5 and when; backend storage; Compliance wording; who owns follow-up at WHO-5 ≤ 28. Product owner + Eugene; backend; compliance. |
| O22 | API contract decisions: persistence, limits, versions, free-plan N and Plus/Pro, AI cost posture, vendors, residency, safety, payments, WHO-5, hosting. Product owner + Eugene; legal; engineering. |
| O23 | Feedback-group study: which version, recruitment and incentive, clinical advisor and ethics, licensing, start date (needs D2), PM name and start date, coaching log needs backend. Product owner + Eugene; clinical advisor. |
| O25 | His 13 Nov asks not finished: AI speed/quality appendix (his 30–60 s and Spotify-level quality goals), the backend tab's black logo and diagram, 2025→2026 alignment. |
| O31 | The 2025 backend code: ask for the repository and access. Product owner / Eugene. |
| O32 | Aurelia Pro / corporate wellness exploration (employee and HR personas). |
| O35 | Purpose of the user journey: **answered by Eugene (J127)**. |
| O36 | User journey as an evolving platform, three phases. Product owner + Eugene (parked J128). |
| O37 | Insight Timer round 2 "now" list (incl. the every-sign-in check-in, "Need help now?"). Product owner + Eugene. |
| O38 | Buyer test agent design and where it runs. Product owner + Eugene. |
| O40 | Offer B: which of v3's changes first (no account first 16, languages 13, data line 11, …); larger text for 65+, student price. Product owner + Eugene. |
| O41 | Buyer agent v4 and the feedback group: real screens, ten metrics predicted vs measured, human test plan; needs group date, size, countries, ages, design version. Product owner + Eugene. |
| O42 | Move v5's wearable question to after the first session. |
| O43 | Business funnel model: (1) funnel, built (U108); (2) buyer agent v5 walks it; (3) wiki playbook rewritten as the dual track. Needs the Gemini deck. Brief kept in `docs/briefs/`; more context to come. Product owner + Eugene. |
| O45 | Retreat-in-a-Box: the five questions, then the order (Sprint 1 prototype on staging; buyer agent v5 on €19.99; the wiki feedback project as first paid cohort; backend only after validation). Product owner + Eugene. |
| O46 | The 10 metrics: approve; add to buyer agent reports and admin pages; send Eugene the staging admin link for the backend team, password given privately. Product owner + Eugene. |
| O47 | Mostly done (U108), except d4 (upgrade offer naming the person's own progress) and the Retreat cockpit (O45). |
| O48 | Funnel targets and proposed decisions. Product owner + Eugene. |
| O49 | B2B2C plan: approve Phase 0; the redesign (**approved by the owner 24 Nov**); first market; minimum backend owner; insurers and clinical claims out. Eugene + product owner. |
| O50 | Closed: it was his Headline in Motion (U111, U112). |

---

## 8. File map

**Briefs (his material and our readings):** `docs/briefs/`
- `2026-11-23-eugene-freemium-state-transition.md`: transcription of row 29.
- `2026-11-23-retreat-in-a-box-po-spec.pdf`, `2026-11-23-retreat-in-a-box-functional-spec.pdf`: his PDFs (row 30).
- `2026-11-23-retreat-in-a-box-reading.md`: head-of-product reading, five questions.
- `2025-measurement-system.xlsx`: his workbook (row 31); `2026-11-23-measurement-system-review.md`: the 10 metrics.
- `2026-11-24-chat-*.md`, `2026-11-24-mvp-causal-ai-admin-spec.pdf`, `2025-ai-vision-aurelia.pdf`: the 24 Nov chats and PDFs (rows 37–39).
- `2026-11-25-chat-ai-brain.md`: the AI brain chat (row 40).
- `2026-11-26-dojo-objective-learning.xlsx`: the DOJO workbook (row 41).
- `2026-11-27-plan-objective-learning.md`: his last messages, what he wants, the 5-step plan (row 45).
- `2026-11-27-chat-objective-learning.md`, `2026-11-27-bar-elements-operating-model.xlsx`, `2026-11-27-notion-wiki-aurelia-backend-llm.pdf` (row 44).
- `2026-11-27-chat-persona-dimensions.md`, `2026-11-27-grand-4-layers-akp-master-knowledge.xlsx`, `2026-11-27-wellness-identity-akp-first-view.xlsx`, `2026-11-27-deeksha-objective-learning.xlsx` (row 43).
- `2026-11-27-chat-chapters-akp.md` and `2026-11-27-chat-chapters-akp/` (5 screenshots): chapters, chance it works, AKPs (row 42).
- `EUGENE-CONTEXT.md`: this file.

**Research for him:** `docs/research/b2b2c/00-summary.md` … `09-full-report.md`; `docs/research/reports/Aurelia B2B2C models and plan.md`, `Insight Timer deep research.md`, `Insight Timer behaviour and journeys.md`, `Aurelia-Insight-Timer-Deep-Research-2026-11-15.pdf`, `insight-timer-deep-research.html`; notes in `docs/research/research_notes/`.

**Reports:** `docs/reviews/` — `Aurelia-Simplification-Plan-2026-10-25.pdf`, `Aurelia-Retention-Simulation-2026-10-25.pdf`, `Aurelia-Owner-Report-2026-10-27.pdf`, `Aurelia-v5-Proposal-2026-10-27.pdf`, `Aurelia-Feedback-Group-Study-2026-11-10.pdf`, `Aurelia-Feedback-Group-Playbook-2026-11-11.pdf`, `insight-timer-replica-2026-11-13.html`, `founder-test-prod-versions-2026-11-14.html`, `Aurelia-Founder-Test-2026-11-14.pdf` (each with its HTML/folder). Share files: `docs/share/Aurelia-Feedback-Group-Playbook.html` and the three other branded documents.

**Wiki (`/wiki`, identical on both sites):** `/wiki/playbook` (`src/guides/content/pm-playbook*.html`), `/wiki/research` (`research-insight-timer.html`), `/wiki/b2b2c` and `/wiki/b2b2c/{ideation,creators,employers,partners,economics,regulation,plan,roast,sources}` (`src/guides/docPages.ts`, `GuidePage.tsx`), `/wiki/backend-old`, `/wiki/artefact`, `/wiki/admin` (admin guideline), `/wiki/design-system`.

**Admin (`/admin`):**
- `/admin/business-funnel`: `src/admin/pages/BusinessFunnelPage.tsx`, `src/admin/data/businessFunnel.ts`; creator retreat funnel `src/admin/data/retreatFunnel.ts` (+ test; U113/J159; view `?view=retreat`).
- `/admin/buyer-agent`: `BuyerResultsPage.tsx`, `pages/buyer/`, `data/buyerRuns.ts`, `buyerRunV2.ts`, `buyerRunV3.ts`, `buyerSim.ts`, `buyerRerunSummaries.ts`.
- `/admin/personas`: `PersonasPage.tsx`, `data/personas.ts`.
- `/admin/user-journey` (tags at `?view=tags`): `UserJourneyPage.tsx`, `data/userJourney.ts`, `journeyTags.ts`, `journeyBundle.ts`.
- `/admin/experimentation`, `/admin/experimentation/v2`, `/admin/experimentation/:pid`: `ExperimentationPage.tsx`, `ExperimentationV2Page.tsx`, `data/study.ts`, `coachingLog.ts`.
- `/admin/outcomes`: `OutcomesPage.tsx`, `data/outcomes.ts`.
- Sidebar rail: `src/admin/AdminLayout.tsx`.

**App:** Home headline `src/components/ui/RotatingWord.tsx` (Headline in Motion); `/upgrade` (the existing upsell); free limit in `ChatPage.tsx`.

**Records:** `docs/WORK-JOURNAL.md` (rows in §3), `docs/UPDATE-LOG.md` (U045, U050–U051, U056, U058–U065, U077–U079, U085, U088–U114), `docs/HANDOFF.md` (§1 People, §14 open decisions, B.2–B.4, B.10, B.12, §17 ledger), `docs/AI-KNOWLEDGE.md` (§2 People, §6 positions).

---

## Unverified or inconsistent points found while compiling

- **Names.** HANDOFF §1 calls him "Eugene (Eugene Werner)" and says he addresses the session owner as Daniel; AI-KNOWLEDGE §2 calls the session owner "Werner". One of them is wrong.
- **J088–J103 say "the owner's requests";** the transcript shows the owner said "permintaan dari eugene (owner)" (13 Nov) and "convo bersama eugene" / "semua chat eugene" (J093, J103). Those seven asks, the playbook-tone request and the recaps are Eugene's.
- **His speed/quality numbers** (30–60 s; Spotify-level quality) appear only in the transcript summary, not in J088, and the appendix was never built.
- **Journey blueprint zip:** "owner's" in J115, "Eugene's" in J142.
- **"Client's pricing"** (J063) is probably Eugene's; not confirmed.
- **The "owner report"** (J047) was probably for Eugene (J048's reason); not confirmed.
- **"Approved" metrics:** U109 says his ten metrics were approved; O46 says approval is pending.
- **The 11 Nov "apakah kamu memahami ini ?"** screenshot's content is not recorded anywhere.
- **The Gemini deck and the Google Doc** links were never readable.
