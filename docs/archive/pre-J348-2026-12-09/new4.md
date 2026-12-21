**State as of J325 / U236** (9 Dec 2026). This line is checked by `src/guides/records.test.ts`: it must name the latest J and U, so §4 is rewritten with every request (owner, J214: "HANDOFF must be done and never fall behind again"; repeated J292: "always do this").

**Latest (J325 / U236, 9 Dec, docs only):** the product owner asked for a complete handoff another AI can read cold and continue from. Done: `docs/HANDOFF-AI-2026-12-09.md` (orientation, standing rules, workflow, flags, design versions, the admin today, consumer v8, the A-row ledger, open work, traps, verification, file paths), this §4 rewritten to be current through U235, and `docs/AI-KNOWLEDGE.md` brought up to date. No app code changed. **Start a cold session with that file**, then this section.

**Where things stand (9 Dec 2026), by area.**
- **Admin, density and type (U231, U235):** Source Sans 3 scale 32/24/18/16/14 with a 13px floor; spacing tightened through the shared read primitives (sections 32/24, card padding 16, headings over a rule); the menu is two levels (Overview, Knowledge, Wellness model, People and market, Integrations, Reports, Research, then the four sample-data operations groups and the Wiki), every page with its own icon. Open question: hide "Brand AKPs (drafted)" or not.
- **Dashboard v4 and readiness (U226, U233, U235; staging, `RELEASES.brainDashboard`):** two headline numbers that share no part: **model thinking readiness 65** (seven weighted parts, config v3) and **production readiness 2** (the real side, knowledge base excluded); design maturity 49 as a secondary figure. **AKP readiness = backend-consumable, 84**, ten computed checks (JSON contract 0, chapter data 51, orphans 91, the rest 100); levers are JSON export and schema +10, chapter plans +5, map 383 orphans +1; the validation checklist (review, evidence, safety list, chapter content) is information only and not counted. Update `brainReadiness.ts` whenever the AI brain changes.
- **AKP 3.0 (U223) final:** core 1,549 / extended 1,415 / dormant 1,094, naming v2, ids pinned by a fingerprint; AKP Explorer (U218) and AKP Insights (U213) read it; the old proposals 1.0 / 2.0 / 2.1 redirect to it on staging.
- **API Hub v7 (U231)** and **Dictionary v3 (U231)** are the bar for admin overview pages (compact tiles then a readable table; cards with topic chips); API Hub v5/v6 history is in §17.
- **Roadmap v2 (U232, U234; staging, `RELEASES.roadmap`):** `/admin/roadmap`, six views, four phases from 14 Dec 2026 (8–12, 8–12, 12–20, 26–52 weeks; budgets $45–110k, $40–100k, $150–400k, $600k–2M), gates, seven worst-case branches; says the Backend API Plan v2 PDF has not been read.
- **Consumer v8 (U222, U229, U230; staging, `RELEASES.uiV8`):** a Wrapped-style collectible card deck in Aurelia's own style, up to four stacked cards, the "Your journey" story, features wired to MVP metrics; the lead's Figma patterns are deferred (remind the product owner).
- **Production:** `web_prod` is at `1a2d424` (J288), 75 commits behind `web_app`; nothing from U206 onward is on production. A production release is pending and only on an explicit request.
- **Paused work (local only, may be lost):** three WIP branches `p1-predict` (6e0e187: A51/A1/A5/A59), `p2-brain` (982ac2d: A40/A26/A25), `p3-product` (f5bac2f: A45/A58/A12), never pushed. Redo from the descriptions in `docs/HANDOFF-AI-2026-12-09.md` §9.
- **Other open work:** the AKP 2.1 PDF update (reframe the insights, add a red-team section), the wellness simulator (A97), the forecast roadmap needing the unread Backend API Plan v2 PDF, the AKP improvement plan (JSON export contract, orphan mapping by embeddings, near-duplicate merge, metadata enrichment, chapter plans, AI-labelled contraindications, evidence tagging per core technique, coverage gaps, persona journey simulation, an AKP changelog).

Recent history in one line each (full text in §17 and the journal): J324 / U235 density, two readiness numbers, two-level menu; J323 / U234 Roadmap v2; J322 / U233 AKP readiness for the backend; J321 / U232 roadmap proposal; J320 / U231 admin type, API Hub 4-up, Dictionary cards; J319 / U230 v8 stack; J318 / U229 v8 in Aurelia's style; J317 / U228 v8 deck and journey; J316 / U227 API Hub v6; J315 / U226 Dashboard; J314 / U225 API Hub v5; J313 / U224 reading pass; J312 / U223 AKP 3.0; J311 / U222 v8 and roadmap asks; J305 / U218 AKP Explorer; J304 / U217 StateFlip depth; J301 / U216 next steps; J299 / U214 AKP 2.1 PDF; J298 / U213 AKP Insights.

### 4.1 Branches, SHAs and what is actually live

| Branch / site | Commit | Notes |
| --- | --- | --- |
| `web_app` = `admin_cms` (staging) | check `git log --oneline -1 origin/web_app origin/admin_cms` | Always equal. |
| `web_prod` (production branch) | `1a2d424` "Logs J288: all to production" | Moves only on request, fast-forward only. 75 commits behind `web_app` on 9 Dec. Holds everything through U205 only. |
| **Production site** (Vercel `aureliaprod`) | a recent `web_app` preview shows as "success" on 9 Dec; production serves what `web_prod` is | The 24-hour "Deployment rate limited" of J287 has long reset; check the statuses below rather than trusting this row. |
| **Staging site** (Vercel `aureliamobile`) | the newest `web_app` commit | Deploys completed normally on 9 Dec. |
| `mobile_app`, `storybook` | stopped at 27 Sep | See §4.7. |

