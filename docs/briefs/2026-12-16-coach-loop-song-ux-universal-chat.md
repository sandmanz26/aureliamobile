# Business-owner brief — 2026-12-16: coach loop, song UX, universal chat, Simulation Alpha

Source: WhatsApp screenshots relayed by the product owner, plus three PDFs and two spreadsheets from the business owner. Read only; nothing built from this brief yet.

## 1. What the business owner is asking for

| # | Ask | Notes |
|---|---|---|
| A114 | **Simulation Alpha MVP (urgent).** Ping-pong simulation persona ↔ app/AI from chapter 1 to the StateFlip (ch 15–20+). Two short "system language" logs: user (screens, time, features) and AI/app (what it did back). Find where personas fall off and why; red-team to find features that keep them going. Milestones reverse-engineered (first chapter made → listened → returned → gave up) with new encodings for the uplift. | "100 AIs land a plane": planes = personas trying to win a StateFlip. Phase 1: 10 iterations with business-owner feedback; phase 2: 100 iterations with human scoring. Extends the colleague's existing user-journey baseline. |
| A115 | **Conversion pathways + product sitemap** ch 1 → last chapter, built from product AKPs and funnels; right product metrics and wellness (therapeutic) metrics; build on the AI brain's predictions (chapters, AKP dynamics, time to StateFlip). | Project plan with graphs and admin views first. |
| A116 | **Recalibrate the 96% thinking score** — the business owner expects MVP validation to "bounce back to ~50%". | |
| A117 | **Chat always runs the AI brain's Analysis**: decode previous chapters into insights, plan the next encodings/AKPs. "Super important." | |
| A118 | **Agent team**: specialised agents per chapter range plus a top orchestrator with a helicopter view; "Agent Pro" is the causal AI in the backend. | See blueprint (§2) and agent workbook (§4). |
| A119 | **Dual pipelines**: (1) human-supervised; (2) AI-automated for in-app sessions, learning from (1) over time. | |
| A120 | **Universal floating chat**: one sparkle trigger (Gemini-style icon in Aurelia colours) replaces "Change it", "Talk about this in chat", "Ask about your progress", "Where is this going?"; ~20% peek sheet with a removable context chip, text/voice; Send routes message + context to the session chat. Player, Progress, community regenerate all drive back to chat. | App should move to an "AI application" design with chat as the hub; current app called "too many different old application designs". |
| A121 | **Player sparkle → Causal Coach sheet** with chapter/timeline controls and one-tap song/Lego tweaks; logs telemetry, plans chapter 2. "Make it very simple." | |
| A122 | **Data Sources under Me**, just below Sessions, maybe renamed "Connections"; push users to connect as many as possible. | |
| A123 | **Sessions = playlists, chapters = tracks** (Spotify-like). The build-up of chapters is the user's biggest asset; show it in an honourable, rewarding, "candy" way. Today it is hidden. | |
| A124 | **Reduce / rethink the proactive chat media list** (Ocean Breath / Dream Drift / Slow Piano Drift + Play the first one / Not now / Why?). | Circled in the screenshot. |
| A125 | **Simplicity mandate**: "not rocket science" — set a goal, make wellness audio chapters, drive progress. | |
| A126 | **Video track**: option 1 (human touch) chosen; cinematic quality; a video for every session with >20 regenerate conversions; find an experienced AI video developer; "Math of Healing video universe" of 500+ clips of 30 s–1 min. Higgsfield €59 on the next invoice; asks what it buys and whether it can talk to the AI brain. | |
| A127 | Smaller items: "Your numbers" under Progress → Overview; remove "<name>, your morning suggestions"; story page bugs (red line on the right edge; author name does not open the profile); Recent = recent chats with See all (exists at /recent); poster shows both eyes (done, J374); keep 4 tabs (A105). | |

## 2. PDF — Proactive Causal AI Coach: 1–15 chapter production blueprint

- One front-stage coach persona; six back-stage agents: State & Context, Arc & Pacing, AKP & Lego Assembler, Audio & Cache Producer, Causal Flip Evaluator, Safety & Scope Guard.
- Four phases (Mental Fog → Mental Clarity): Clear the Static (ch 1–3, 6-min ch 1, one Lego test), Anchor Attention (ch 4–7, proactive "Chapter 4 is queued", Focus +15%), Build Cognitive Stamina (ch 8–11, 10–12 min, evaluator prunes), Lock In the StateFlip (ch 12–15, Great Progress! card, +60%, status=WON, maintenance or next goal).
- Ping-pong contract, 4 beats: trigger → causal decision (<300 ms, next AKP combo + ≤3 Lego tweaks) → pre-cached synthesis ($0.18–0.55) → telemetry (session_id, chapter_num, akp_ids, compute_cost, clarity_delta; raise FPKS, lower CPKWF).
- Guardrails: zero blank screen (next chapter always queued); max 3 one-tap tweaks per turn; stem caching first (~40% net margin at $19.99/month; $0.55/flip stage-3 target).

## 3. PDF — StateFlip as a pleasant song

- Harmony (tension → resolution), melody (motif), timbre (warmth), pacing & space (fewer words).
- Thesis: the user experiences a song arc, not a catalogue.
- Flow: opening verse (ch 1) → live arrangement tune (≤3 chips) → developing chorus with daily check-ins (ch 5–11) → resolution and Great Progress! (ch 12–15).
- Guardrails: keep music/AI complexity invisible; protect continuity (crossfades, shared motifs, cached stems).

## 4. PDF — Universal floating chat & screen-context handoff

Routing matrix: Your journeys → adjust trajectory; Chapter arc (ch 3, 48/100, +11) → explain the lift, tailor ch 4; Progress (4-week trend, top lever) → connect progress to the active session; Player (ch 1/15, clarity 28%) → capture listening feedback, plan and pre-cache ch 2. Steps: unify the trigger → build the ~20% peek → route message + payload.

## 5. Spreadsheets (older concept material)

- **AI agents workbook** (12 sheets): a 21-category agent taxonomy (MethodMapper, ToneBalancer, StructurePlanner, EngagementNudger, EntropyModulator, FeedbackLoop, EthicsGuard, RevisionMaster, revenue/yield agents, SE/UI/SA algorithm agents, Predictive Insight…); a ~32-role roster with tone and competencies (The Oracle as task allocator, Sentiment Analyst, Wellness Strategist, Data Forecaster…); SA (skill) / SE (state entropy) / UI (path) metric dimensions; a Magentic-One-style gap analysis (central orchestrator with task and progress ledgers, nested loops, logging); a three-tier framework (top agent → cognitive layer → modular commands); an agent marketplace screen spec; a scientific-fields list.
- **Ping-Pong Interactive Experience workbook** (4 sheets): player components (audio, synced "lyrics", music, reflection prompt, insight report, XP, DAN rank, active/incoming scripts ◉○, journey bar, predicted duration); chat components (companion modes, shortcuts, contextual suggestions, credits, history, check-ins, publish); feature matrix (campaign tracker, semantic coaching feed, games hub, community gameboard, DMs with your Pro, predictive path forecasting); Pro touchpoints (a wellness Pro's presence across intro, header, commentary, remix notices, weekly summary); a control pad (goal, skill, mood, method, confidence, semantic alignment).

## 6. How it fits what exists

- AI brain already has flipChapterPlan / steer / pacing (src/brain), StateFlip plans 125/125, chapter-time model, Coach Planner (v7), wellnessSim. The blueprint's four phases and 4-beat loop map onto these; FPKS/CPKWF are not modelled yet.
- In-flight: v14 interactive prototype with a scenario graph (seed for Simulation Alpha), v14 docked ask bar + v15 guided journeys (the universal sparkle chat would replace the ask bar).
- Tension to resolve: the workbooks lean to XP, ranks, credits and many agent modes; Aurelia's recorded positions are community without ranks (v5) and simplicity (A125, "keep this simple"). The newer PDFs win where they conflict.
