# Change log

Which environment has what, without reconstructing it from three `git log`s.

`web_app` (staging) and `mobile_app` move on every commit — as of the
production split, mobile is being treated the same way: a place things land
and get tried, not a stable copy of anything. `web_prod` is the one that is
allowed to lag, on purpose, and only catches up when the product owner asks
for it. So "are all three the same" is never true for `web_prod` by design;
it is true for `web_app` and `mobile_app` only in the sense that they should
not know about each other's features for long without a reason — not that
their code is identical, since one is React and the other Flutter.

**Kept identical across `web_app`, `admin_cms`, `web_prod`, `mobile_app` and
`storybook`, the same way `docs/PRD.md` is.** Whichever branch you open this
from, it should read the same. Update it in the same commit as the change,
every time — that is the whole point of it existing.

## Entries (newest first; the entry format sits between these and the older entries, from 2026-10-07 back)

### 2026-12-31 — Design v24 opens on the chosen look; music on Create before sign-in (U425, J551)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Icon set switch on /__demo; a moving light behind Progress and a gold sweep on sheets, design 24 (U424, J550)

- `web_app` and `admin_cms`: staging. The icon switch reaches every screen of the web app there (admin included) but only in the browser that chose it. `web_prod`: not touched; on production the switch is off in code. `mobile_app`: not touched.

### 2026-12-31 — Design v24: need marks on chat rows and in the plan sheet (U423, J549)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: Progress and Chats at scale; the Daily check-in no longer opens by itself (U422, J548)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: Progress and the presets after an independent critique (U421, J547)

- `web_app` and `admin_cms`: design 24 (staging), phones. `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: Progress as the plan and the chats; spacing and type presets (U420, J546)

- `web_app` and `admin_cms`: design 24 (staging), phones. `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: Discover rebuilt from studied fundamentals (U419, J545)

- `web_app` and `admin_cms`: design 24 (staging); a new study in `docs/design/`. `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: a question before a data source is disconnected (U418, J544)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: six new Discover variants (U417, J543)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: the Progress looks are chosen on Progress itself (U416, J542)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: four new looks for Discover (U415, J541)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-31 — Design v24: five new looks for Progress in the review panel (U414, J540)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: a review panel on every page, with Copy (U413, J539)

- `web_app` and `admin_cms`: design 24 (staging), consumer app only. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: four Discover layouts to review; hover no longer clips (U412, J538)

- `web_app` and `admin_cms`: the layouts on design 24 (staging); the hover rule on every design, pointer devices only. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: chats, plans and Progress as one story (U411, J537)

- `web_app` and `admin_cms`: design 24 (staging); a new route `/chats`. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: one text style for each kind of element, a step smaller (U410, J536)

- `web_app` and `admin_cms`: design 24 on phones (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: more than one chat, and type roles on a phone (U409, J535)

- `web_app` and `admin_cms`: design 24 (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: the ready-made first messages where a chat starts (U408, J534)

- `web_app` and `admin_cms`: design 24 only (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: rounder corners, tidied text, one plan for each need (U407, J533)

- `web_app` and `admin_cms`: design 24 only (staging); two radius tokens added to the snapshot for every branch's token file. `web_prod`: not touched. `mobile_app`: does not have the two tokens yet.

### 2026-12-30 — AI brain: the engineering fixes from the review (U406, J532)

- `web_app` and `admin_cms`: the brain's generator, its pack, the app's reader and stores, design 24's chapter minutes, the generated safety rules (fields only), tests; and the mini backend (local only, never deployed). No screen looks different. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — AI brain review (J531) and design v24's room above the tab bar (U405, J530)

- `web_app` and `admin_cms`: design 24 only for the spacing (phones); the review is a document, no code. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: the chapter runs as lines, like lyrics (U404, J529)

- `web_app` and `admin_cms`: design 24 only (staging). `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Design v24: Finish now, ready-made first messages, Data sources with More (U403, J528)

- `web_app` and `admin_cms`: design 24 only, behind `RELEASES.uiV24` (staging). Other designs unchanged. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — Mini backend: the app’s own rows on Postgres (U402, J527)

- `web_app` and `admin_cms`: `mini-backend/` only (a port for the app’s rows with an in-memory and a Postgres side, the database rules for them, a first-week review). Not deployed, not under `api/`, not imported by the app; no screen changed. `web_prod` and `mobile_app`: not touched.

### 2026-12-30 — AI brain audit (J526)

- `web_app` and `admin_cms`: records only (`docs/requests/J526-ai-brain-audit-what-is-left.md`). No code. `web_prod` and `mobile_app`: not touched.

### 2026-12-29 — Features the simulations recommend, answered from the saved runs (J525)

- `web_app` and `admin_cms`: records only (`docs/requests/J525-features-the-simulations-recommend.md`). No code, no screen changed. `web_prod` and `mobile_app`: not touched.

### 2026-12-29 — Design v24 finished (U401, J524)

- `web_app` and `admin_cms`: the rest of design v24 behind `RELEASES.uiV24` (staging only): one onboarding, Play docked on Create, something for right now, the reminder, help in the chat’s menu, plain words, nothing invented shown as a fact, a chapter that keeps its own time. Designs 1 to 23 unchanged (29 screens of 8, 15, 21 and 23 compared at 402px, 0 pixels). Not on `web_prod`. `mobile_app` not affected. `storybook`: `Chip` has a new `roomy` prop, no story yet.

### 2026-12-29 — Design v24 (U400, J523)

- `web_app` and `admin_cms`: design v24 behind `RELEASES.uiV24` (staging only). Designs 1 to 23 unchanged (five screens of 8, 15, 21 and 23 compared at 402px). Not on `web_prod`. `mobile_app` not affected.

### 2026-12-29 — Design v23 (U399, J522)

- `web_app` and `admin_cms`: design v23 behind `RELEASES.uiV23` (staging only). Designs 1 to 22 unchanged (compared at 402px). Not on `web_prod`. `mobile_app` is not affected.

### 2026-12-28 — Design v22 (U398, J521)

- `web_app` and `admin_cms`: design v22 behind `RELEASES.uiV22` (staging only), and four new colour tokens used by designs 18 to 22 with unchanged values. Not on `web_prod`. `mobile_app` is not affected; the Flutter client has no design 18 to 22.

### 2026-12-28 — The UI battle report made clear (J520)

- `web_app` and `admin_cms`: `docs/reports/ui-battle/build-pdf.mjs` and the PDF. No app code. Nothing on `web_prod` or `mobile_app`.

### 2026-12-28 — UI battle: design 8 against 15, 18 and 21 (J519)

- `web_app` and `admin_cms`: `docs/reports/ui-battle/` only (a report and its scripts). No app code. Nothing on `web_prod` or `mobile_app`.

### 2026-12-27 — Sign-in and the audit log on Postgres (U397, J518)

- `web_app` and `admin_cms`: `mini-backend/` only. Never deployed, never imported by the app, never run against a hosted database. Nothing on `web_prod` or `mobile_app`.

### 2026-12-27 — The coach’s store on Postgres (U396, J517)

- `web_app` and `admin_cms`: `mini-backend/` (store, schema, scripts) and one dev dependency. Never deployed, never imported by the app, never run against a hosted database. Nothing on `web_prod` or `mobile_app`.

### 2026-12-27 — The adapter for a real AI provider (U395, J516)

- `web_app` and `admin_cms`: `mini-backend/` and one dev dependency. Never deployed, never imported by the app, never run against a provider. Nothing on `web_prod` or `mobile_app`.

### 2026-12-26 — The mini backend rehearsed with a real model; brain v6 and a second reader for risk (U394, J515)

- `web_app` and `admin_cms`: `mini-backend/` only, which is never deployed and never imported by the app. No app code, nothing on `web_prod`, nothing on `mobile_app`.

### 2026-12-26 — The design-reasons PDF, in detail (J514)

- Documents only, `web_app` and `admin_cms`: `docs/reports/design-reasons-v19-v21/` rebuilt (18 pages). No app code.

### 2026-12-26 — Design reasons for versions 19 to 21, side by side (J513)

- Documents only, `web_app` and `admin_cms`: `docs/reports/design-reasons-v19-v21/`. No app code.

### 2026-12-26 — AI + brain versus AI solo: a harness, four rounds, a report (U393, J512)

- `web_app` and `admin_cms`: simulation files, one test and a PDF. No app code, nothing a visitor sees. Not on `web_prod`, not on `mobile_app`.

### 2026-12-26 — A document of what the chat can give back (J511)

- Documents only, `web_app` and `admin_cms`: `docs/reports/chat-content/`. No app code.

### 2026-12-26 — Design v21: micro-interactions (U392, J510)

- `web_app` and `admin_cms`, staging only (`RELEASES.uiV21`); two small fixes also in v20. Not on `web_prod`, not on `mobile_app`.

### 2026-12-26 — The running cost counts generated chapters (J509)

- Documents only, `web_app` and `admin_cms`: `docs/reports/usage-cost/model.mjs`, `docs/reports/backend-options/` rebuilt. No app code.

### 2026-12-25 — The mini-backend PDF for the MVP (J508)

- Documents only, `web_app` and `admin_cms`: `docs/reports/backend-options/` rebuilt, `docs/reports/usage-cost/` keeps only its model. No app code.

### 2026-12-25 — A running-cost report by person and by budget (J507)

- Documents only, `web_app` and `admin_cms`: `docs/reports/usage-cost/`. No app code.

### 2026-12-25 — Design v20: care between chapters (U391, J506)

- `web_app` and `admin_cms`, staging only (`RELEASES.uiV20`). Not on `web_prod`, not on `mobile_app`.

### 2026-12-25 — The v18 and v19 tab bar on a real phone (U390, J505)

- `web_app` and `admin_cms`. The bar's look changes on v18 and v19 only (staging). `viewport-fit=cover` is in `index.html`, so it reaches every version when `web_prod` next moves: bars that already add the safe-area inset then get a real one on iPhones. Not on `mobile_app`.

### 2026-12-25 — Brain v6, the mini backend runs locally, design v19 on phone and desktop (U386–U389, J504)

- `web_app` and `admin_cms`, staging only (`RELEASES.uiV19`). Brain v6 and the mini backend are not served to anybody. Not on `web_prod`, not on `mobile_app`.

### 2026-12-24 — Desktop for v17 and v18 (U384, J503)

- `web_app` and `admin_cms`, staging only, 1024px and wider. The phone layout is unchanged. Not on `mobile_app`.

### 2026-12-24 — Interaksi, and a chat that does things (U383, J502)

- `web_app` and `admin_cms`, staging only (`RELEASES.interactions`), design v18 only. Not on `mobile_app`.

### 2026-12-24 — Personas v3 and brain v5 (U382, J501)

- `web_app` and `admin_cms`: simulation and research files and tests only; the app is unchanged.

### 2026-12-24 — One tap plays in every plan (U385, J498); coach chat Send (U381, J499)

- `web_app` and `admin_cms`. U385 is in the shared audio player, so it reaches every design version on staging; production is unchanged. U381 is the prototype folder and the artifact.

### 2026-12-24 — Design v18: a chapter that ends (U380, J498)

- `web_app` and `admin_cms`, staging only (v18). v1 to v17 and production are unchanged. Not on `mobile_app`.

### 2026-12-24 — CI: a report script no longer needs this container's browser (J497)

- `docs/reports/simulation-iterations/build.mjs` only; no app change.

### 2026-12-24 — Coach chat artifact: the health answer read more strictly (U379, J496)

- `web_app` and `admin_cms` (prototype folder only; the app is unchanged). The private artifact is updated.

### 2026-12-24 — Simulation Board: Iteration 11th in the whole app (U378, J492)

- `web_app` and `admin_cms`, staging only (`RELEASES.sim11`). New page `/admin/simulation/11`; the 10th’s page says it covers the chat only and links to it. The consumer app, the 1st to 10th and production are unchanged. Not on `mobile_app` or `storybook`.

### 2026-12-24 — Research: what Aurelia could give back besides text (J495)

- Documents only, on `web_app` and `admin_cms`. No app code; not on `web_prod` or `mobile_app`.

### 2026-12-24 — Product audit of design v18 (J494)

- Documents only, on `web_app` and `admin_cms`: `docs/reviews/product-audit-2026-12/`. No app code changed on any branch.

### 2026-12-24 — Proposal: hire a backend developer or use the mini backend (J493)

- Documents only, on `web_app` and `admin_cms`: `docs/reports/backend-options/`. No app code; nothing changes on staging, production or `mobile_app`.

### 2026-12-24 — Coach chat artifact: the 10th’s coach on brain v4 (U377, J491)

- `web_app` and `admin_cms`: files under `docs/prototypes/` and one test setting. No app code; nothing changes on staging or production. The artifact itself is updated at the same private link. Not on `mobile_app`.

### 2026-12-24 — Design v18: a living light, built on v15 (U376, J489)

- `web_app` and `admin_cms`, staging only (v18, `RELEASES.uiV18`). v1 to v17 and production are unchanged, except that every CSS rule for v15 now also names v18. Not on `mobile_app`; not on `storybook` (the new parts live in `src/v18/`, not in `src/components/`).

### 2026-12-24 — Design v17 reasons PDF (J488)

- Documents only, on `web_app` and `admin_cms`: `docs/reports/v17-design/`. No app code changed.

### 2026-12-24 — Design v17: the player and the chat (U375, J487)

- `web_app` and `admin_cms`, staging only (v17). v1 to v16 and production are unchanged. Not on `mobile_app`.

### 2026-12-24 — Design v17 on Journey, Me, Welcome and Start (U374, J486)

- `web_app` and `admin_cms`, staging only (v17). v1 to v16 and production are unchanged. Not on `mobile_app`.

### 2026-12-24 — Design v17, the look: a calm room with one warm light (U373, J485)

- `web_app` and `admin_cms`, staging only (v17). v1 to v16 and production are unchanged. Not on `mobile_app`.

### 2026-12-24 — Design v17: Tonight and three tabs, after a UX audit (U372, J484)

- `web_app` and `admin_cms`, staging only (`RELEASES.uiV17`). v1 to v16 and production are unchanged. Not on `mobile_app`.

### 2026-12-24 — Design v16: what the simulations found (U371, J483)

- `web_app` and `admin_cms`, staging only (`RELEASES.uiV16`). v1 to v15 and production are unchanged. Not on `mobile_app`.

### 2026-12-23 — Iterations 9th and 10th in the 8th’s format (U370, J482)

- `web_app` and `admin_cms`, staging only. Same header, tabs, sections and phone replay as the 8th.

### 2026-12-23 — Iteration pages in the dark theme (U369, J481)

- `web_app` and `admin_cms`, staging only. Pages 9b, 9c, 9d, 9th and 10th use the admin colours.

### 2026-12-23 — Iterations 9th and 10th in the Simulation Board list (U368, J480)

- `web_app` and `admin_cms`, staging only. The dropdown and the Progress summary list both; the two header buttons are gone.

### 2026-12-23 — Malware report on the legacy frontend (J479)

- Documents only, on `web_app` and `admin_cms`. The report itself is not in the repository; no app code changed.

### 2026-12-23 — Iterations 9th and 10th: the AI + brain coach with twenty AI-played people (U366, U367, J477, J478)

- U366 / J477: `series-b/ai-coach/9th/`, prompt-v4, `/admin/simulation/9` (staging, `RELEASES.sim9`), `docs/reports/9th/REPORT.md`.
- U367 / J478: `series-b/ai-coach/10th/`, prompt-v5, `/admin/simulation/10` (staging, `RELEASES.sim10`), two links in the Simulation Board header, `docs/reports/10th/REPORT.md`, `docs/reports/9th-10th/aurelia-simulation-9-10.pdf`. The consumer app and earlier iterations are unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-23 — A short, visual report of the AKP and persona improvements (J476)

- J476: `docs/reports/akp-persona-summary/` (a seven-page PDF with sample chats, and its build script). Documents only. Branches: `web_app`, `admin_cms`.

### 2026-12-23 — Mini backend security hardening: defence in depth, tested, not deployed (U365, J475)

- U365 / J475: `mini-backend/` only, plus the root `.gitignore` (a bare `.env` is now ignored) and `package.json` (`mb:check`, `mb:doctor`, `mb:security`, `mb:redteam`, `mb:db-test`, `mb:report-pdf`; no existing script changed). New: `src/security/` (normalisation and screen folds, redaction, HTTP guards, the per-route guard table, the red-team pack), `src/auth/` (hashed invite codes with lockout, signed tokens with rotation and revocation, RBAC, the admin gate, TOTP), `src/llm/` (prompt boundary, tool allowlist and schemas, output guard, token caps), `src/ratelimit/` (KV sliding windows, circuit breaker), `src/crypto/envelope.ts`, `src/audit/auditLog.ts`, `src/privacy/` (consent per purpose, export and deletion with verification), `src/jobs/retentionExecutor.ts`; `db/security.sql` and `db/tests/rls.sql`; `config/` (config.ts, .env.example); `scripts/`; `SETUP.md`; `security/` (RESEARCH, THREAT-MODEL, DATABASE, HEADERS, SUPPLY-CHAIN, REPORT.md + REPORT.pdf, redteam-results.json). Changed: the coach turn (normalisation, consent fix, hardened screen, PII masking, fenced prompt, tool guard, caps, deadline, output guard, token caps, breaker, safe errors), the prompt (v1.2), `openapi.yaml` (refresh route, delete confirmation, cron bearer), `schema.sql` (invite hashing, sessions, encrypted health notes, the audit chain columns). Nothing deployed or routed; `api/`, `vercel.json`, the app and the build output unchanged. Branches: `web_app`, `admin_cms`. Not `web_prod`, not `mobile_app`, not `storybook`.

### 2026-12-23 — Iteration 9d: prompt-v3 and brain v4 for the AI + brain coach, exploratory (U364, J474)

- U364 / J474: `docs/simulation/board/series-b/ai-coach/9d/` (the 9d design with two seeds and seven people, clean-context role processes and their probe, the brain v4 port and MCP server, the patch layer P1–P6 with its dev set and the one held-out score, the runner, 30 saved runs, rules, gate adapter, checks, judge, findings, export), `ai-coach/prompt-v3.md` (prompt-v2 unchanged), `series-b/prereg/J474-9d.md` (pushed before any run), the admin page `/admin/simulation/9d` (staging, `RELEASES.sim9d`, linked from the Simulation Board header), `src/admin/data/simulation/iteration9d.{ts,json,test.ts}`, `docs/reports/9d/` (REPORT.md, the PDF, screenshots). 9c's files, brain v4, the 1st–8th and 9b unchanged. Branches: `web_app`, `admin_cms`. Not `web_prod`, not `mobile_app`, not `storybook` (admin only).
- J474 follow-up: `docs/reports/9d/aurelia-side-by-side.pdf` extended for the business owner (three coaches; one coach with an AI-played and a scripted persona; a conclusion), now rebuilt by `docs/reports/9d/build-side-by-side.mjs`, which reads every chat line from the saved runs. Documents only. Branches: `web_app`, `admin_cms`.

### 2026-12-23 — AKP brain v4: verified evidence, proposed practices, clearer scripts, a real ladder, a stronger crisis screen (U363, J473)

- U363 / J473: `docs/simulation/board/series-b/lib/world/brain-v4*.mjs` (build, evidence and its fetcher, research, crisis dev and sealed held-out banks, scorer, select, harness, decision pack, readability, report), `brain-v3.mjs` (its artifact catalogue and page now written to `docs/prototypes/coach-chat-artifact/brain-v3/`), `series-b/graph/brain-v4/` (practices, need-map, research, evidence, evidence-fetched, proposed-practices, safety, harness, decision-pack.csv, DECISION-PACK.md, SCHEMA.md), the coach chat artifact (`index.html` with the injected brain v4 selector, `catalogue.json` from brain v4 with the proposals off, README, `brain-v3/` kept), `docs/reports/akp-brain-v4/` (REPORT.md, PDF), `src/admin/data/simulation/brainV4.test.ts` and `brainV4Scorer.test.ts`; `mini-backend/` reads brain v3 and v4 (`loadBrain`, a tools adapter; v2 stays the default). The app, `safetyScreen.ts`, akps.ts, graph.json, brain v2's and v3's outputs and runs 1st–8th unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.
### 2026-12-23 — Iteration 9c: personas played by an AI against three coaches, exploratory (U362, J472)

- U362 / J472: `docs/simulation/board/series-b/ai-coach/9c/` (design, brain v3 port and MCP tool server, the deterministic brain coach, the AI and scripted players, the closed-loop runner, rules, gate conversion, checks, blind judge, export; saved runs, judge, checks, cost), `ai-coach/prompt-v2.md`, `series-b/prereg/J472-9c.md`, `src/admin/pages/Simulation9cPage.tsx`, `src/admin/data/simulation/iteration9c.{ts,json,test.ts}`, route in `src/App.tsx`, the board header link, `RELEASES.sim9c` (staging only), `docs/reports/9c/` (REPORT.md, PDF, screenshots). The 1st–8th, 9b, the consumer app, brain v3's files and brain v4 unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-23 — AKP brain v3: two roasts, two rounds of fixes, a persona harness, a versioned safety screen (U361, J471)

- U361 / J471: `docs/simulation/board/series-b/lib/world/brain-v3*.mjs` (build, research, safety, safety cases, select, harness, report), `brain-v2.mjs` (its artifact catalogue now written to `docs/prototypes/coach-chat-artifact/brain-v2/`), `series-b/graph/brain-v3/` (practices, need-map, research, safety, harness, proposals.csv, SCHEMA.md), the coach chat artifact (`index.html` with the injected selector, `catalogue.json` from brain v3, README, `brain-v2/` kept), `docs/reports/akp-brain-v3/` (REPORT.md, ROAST-1.md, ROAST-2.md, PDF), `src/admin/data/simulation/brainV3.test.ts`; `mini-backend/src/brain/catalogue.ts` reads brain v2 from its kept copy (the live artifact catalogue is now v3's shape). The app, `safetyScreen.ts`, akps.ts, graph.json, brain v2's outputs and runs 1st–8th unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-23 — Mini backend prepared, not deployed: a new `mini-backend/` folder (U360, J470)

- U360 / J470: `mini-backend/` (README, ARCHITECTURE, DECISIONS, SAFETY-PRIVACY, SECURITY, COSTS, LEARNING-LOOP, ROLLOUT, CHECKLIST, `api/openapi.yaml` with a Zod mirror in `src/contracts/`, `db/schema.sql` with seed notes and the localStorage migration plan, and a tested skeleton: coach turn, brain tools, virtual brain fallback, provider-agnostic AI client with mocks, output validator, budget caps, learning job, retention planner; 84 tests). `tsconfig.json` gains a project reference and `vitest.config.ts` an include so the folder is typechecked and tested; `docs/FOR-BACKEND.md` links it. Nothing deploys or routes; the app, `api/`, `vercel.json` and the build output are unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-23 — Persona set v2: roast, research, 20 personas, the AI persona player, a quality gate (U359, J469)

- U359 / J469: `docs/simulation/personas/v2/` (personas.mjs, lib.mjs, build.mjs, gate.mjs, player.mjs, PLAYER.md, ROAST.md, research.md, README.md, generated/), `docs/reports/personas-v2/` (REPORT.md, PDF, screenshots), `src/admin/data/simulation/personasV2.ts` and `personasV2.test.ts`, `personaDirectory.ts` (v2 groups and tiles, v1 unchanged), `src/admin/pages/SimulationPersonasPage.tsx` (Set v1 · Set v2 switcher, staging only behind `RELEASES.personaSheet`). Set v1 and runs 1st–8th and 9b unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-22 — AKP brain v2: an overlay for the AI brain, before/after report (U358, J468)

- U358 / J468: `docs/simulation/board/series-b/lib/world/brain-v2.mjs` and `brain-v2-research.mjs`, `series-b/graph/brain-v2/` (practices, need-map, removed, proposals.csv, research, SCHEMA), the coach chat artifact source on brain v2 (`docs/prototypes/coach-chat-artifact/`), `docs/reports/akp-brain-v2/` (REPORT.md, PDF), `src/admin/data/simulation/brainV2.test.ts`. An overlay: akps.ts, the generated sources, graph.json and runs 1st–8th unchanged; no app code, no flag. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-22 — Iteration 9b: the coach played by an LLM agent, exploratory (U357, J466)

- U357 / J466: `docs/simulation/board/series-b/ai-coach/` (prompt-v1, saved AI replies, both arms, gate, cost, blind judge), pre-registration `series-b/prereg/J466-9b-ai-coach.md`, admin page `/admin/simulation/9b` behind `RELEASES.sim9b` (staging only) with a link in the Simulation Board header, `src/admin/data/simulation/iteration9b.*`, screenshots `docs/reports/9b/`. The 1st–9th and the consumer app unchanged. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-22 — Coach chat artifact source (J467)

- J467: `docs/prototypes/coach-chat-artifact/` (`index.html`, `catalogue.json`, `README.md`), the source of a private claude.ai test page (an AI plus the brain), and the records. Docs only, no app code; no flag changed. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-22 — AI gap audit: P0 decisions, effort in agent time (J465)

- J465: `docs/reports/ai-gap-audit-2026-12-22.md` updated (Decisions section and column, agent-time effort with people and calendar dependencies apart, Indonesian items out of scope, a Backlog list, critical path revised) and the records. Docs only, no code; no flag changed. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-22 — AI gap audit (J464)

- J464: `docs/reports/ai-gap-audit-2026-12-22.md` (new) and the records. Docs only, no code; no flag changed. Branches: `web_app`, `admin_cms`; not `web_prod`.

### 2026-12-22 — Iteration pipeline speed-ups: map-check skip, step cache and run logs, parallel checks, memory, drafted records, highlights (U356, J463)

- U356 (J463): simulation pipeline, skills (a highlights paragraph each), a test and docs only, `web_app` and `admin_cms`; not `web_prod`. `run.mjs` skips the app-map check while the consumer UI hash is unchanged, reuses steps with byte-identical inputs (`series-b/cache/`), writes a run log per run (`series-b/runlogs/`), runs the independent checks in parallel, uses less memory per worker and picks workers from free memory; `lib/records.mjs` drafts every record; `lib/highlights.mjs` orders the reading. app-dry and the 8th re-run cold, warm and forced: identical. No consumer UI change.

Branches: web_app, admin_cms.
### 2026-12-22 — Personas: a directory and a layered persona detail (U355, J462)

- U355 (J462): admin only, staging only (`RELEASES.personaSheet`), `web_app` and `admin_cms`; not `web_prod`. New page `/admin/simulation/personas` (menu entry and a link on the Simulation Board) replaces the character-sheet dialog: directory with search, filters and sort; detail with a summary, groups collapsed by default and Expert view; plain source words. No data or number changed; consumer app and mobile layout untouched.

### 2026-12-22 — Persona app behaviour toward human: banners, re-finding, slow network, text size, thumb zones (U354, J461)

- U354 (J461): simulation model, skill, tests and generated reports only, `web_app` and `admin_cms`; not `web_prod`. Behaviours from traits, age and the map's new geometry (`map.mjs` keeps element positions and sizes), U14–U20, ten app metrics, 17 attribute rows per persona; the app dry run re-run (not the 9th), U5 2 → 3 and not decided. Consumer app and mobile layout untouched.

### 2026-12-22 — Persona character sheet on the Simulation Board (U353, J460)

- U353 (J460): admin Simulation Board only, `web_app` and `admin_cms`; not `web_prod` (staging only behind `RELEASES.personaSheet`). A Character sheet per persona: portrait, Big Five bars and radar, Personality, AI interaction, App use, Texting style, Life and routine, Status in a chosen iteration, compare two; each stat with meaning and source. Read by `personaSheet.ts` from the persona files; no simulation number changed. Consumer app and mobile layout untouched.
### 2026-12-22 — Personas use and test the app like a human: the natural-app-use skill (U353, J460)

- U352 (J459): simulation library, skills and docs, `web_app` and `admin_cms`; not `web_prod`. New mandatory skill `.claude/skills/natural-app-use/`; the app model records expectation vs result per tap and adds learning over days, label confusion, interruptions, frustration and night stress (U9–U13, eight app metrics); natural-use files carry machine-readable `attributes`; app dry run regenerated. No consumer UI change; `mobile_app` unaffected (simulation only).

### 2026-12-21 — App readiness closed: U5 at the model, the map's real state, held notes on the board (U351, J458)

- U351 (J458): simulation library, admin Simulation Board and App exploration page, `web_app` and `admin_cms`; not `web_prod`. The app model rolls J456's back rate on every screen; `map.mjs` reads the real state (`/home#new`, /start's two questions, the next evening's coach card and chat); the panel replays a person's days on one page; the board shows the run's held notes under its label. Dry run again (not the 9th); READINESS 10/10; U5 2 findings left as a product-owner decision. No consumer screen changed (the replay driver runs only in the board's frame); `mobile_app` not affected.

### 2026-12-21 — The app layer for the 9th and the board's phone app ↔ chat (U350, J457)

- U350 (J457): simulation library, admin Simulation Board and App exploration page, `web_app` and `admin_cms`; not `web_prod`. The app model (`docs/simulation/board/series-b/lib/app/`, `lib/metrics/app/`), the merged app + chat timeline (`src/sim/app/merged.ts`), the board's phone switching between the real app and the chat for an app-exploration run (`/admin/simulation?app=app-dry`; chat-only runs unchanged), a calibration panel, `run.mjs` steps `mapcheck` / `app` / `panel`, a dry run in `docs/reports/app-explore/app-dry/`, and the 9th ready but not run. No consumer screen changed; `mobile_app` not affected (admin and simulation only).

### 2026-12-21 — Texting norms for the chat, natural use for the app simulation (U349, J456)

- U349 (J456): simulation library, gate and app-explorer preparation only, `web_app` and `admin_cms`; not `web_prod`. Two naturalness classes fixed at the root, words only (the “…, then.” tic capped, N60; careful typists never start lowercase, N61); every run regenerated, every number identical; texting norms per persona (`docs/simulation/research/texting-norms.md`); `docs/simulation/app-explore/NATURAL-USE.md`, per-persona `natural-use/*.json` and the app-log gate `use-gate.mjs`. No consumer screen changed.

### 2026-12-21 — Archive of the December working files (U348, J455)

- U348 (J455): docs only, `web_app` and `admin_cms`; not `web_prod`. `docs/archive/` holds the inventory of the session scratchpad (`INVENTORY.md`, `inventory.json`) and 2,338 saved files (126 MB) under `<J###-slug>/` folders; builds, checkouts and packages are listed with their regenerate command. The Simulation Board Graph quality probe (skipped in J454) ran at 1440 and 402: correct line, no overflow.

### 2026-12-21 — Graph quality audit, review queue and scale plan (U347, J454)

- U347 (J454): simulation library and admin only, `web_app` and `admin_cms`. `series-b/lib/world/graph-quality.mjs` audits the whole admin catalogue (quality report, ranked review queue, curation overlay on the graph layer only) and `graph-scale.mjs` benchmarks 50k / 120k nodes against a proposed sharded v2 layout; the board's Data used tab shows a Graph quality line. `graph.json`, the admin catalogue and every run file unchanged. Not on `web_prod`.

### 2026-12-21 — The before-9th list and one normalised knowledge graph (U345, J452)

- U345 (J452): simulation library and admin only, `web_app` and `admin_cms`. Words-only fixes in the conversation engine (N56–N59 added to the gate; every run regenerated, outcome-identical); ready 9th candidates and a pre-registration draft (not run); the foggy-head ready pieces; `series-b/graph/` (admin catalogue snapshot, graph, health, bench, reviewed edges); the board's Data used tab shows a Graph health line. Not on `web_prod`.

### 2026-12-21 — Simulation Board phone matches the v15 app (U346, J453)

- U346 (J453): admin only (the board's phone frame), `web_app` and `admin_cms`. Phone on design v15 with ChatPage's v15 shell and footer; data cards on CoachCardV15's own surface (`CoachSurface`, a pure extraction with no consumer change on screen). Not on `web_prod`.

### 2026-12-21 — App exploration replay on its own page; Simulation Board back to chat only (U344, J451)

- U344 (J451): admin only, `web_app` and `admin_cms`. The Chat · App toggle is removed from the Simulation Board (file restored to pre-J450). New staging-only `/admin/app-exploration` hosts the replay, the preparation label, doc links, the app map summary and the readiness checklist. Not on `web_prod`.

### 2026-12-21 — Simulation Board: the phone can show the real v15 app, Chat · App (U343, J450)

- U343 (J450): admin and a staging-only frame page, `web_app` and `admin_cms`. The board's phone gets a Chat · App toggle (Chat stays the default). App is `/__sim/app.html`: the real app in design v15, sandboxed storage, `/api` offline, driven from a click-insights event log (the J449 dry run for now, labelled preparation) with taps shown and the app-event log in sync; play / pause / step / speed. Plug-in point for the hybrid in `docs/simulation/app-explore/REPLAY.md`; sample replay data saved. No consumer UI change.

### 2026-12-21 — Simulation: app exploration prepared, nothing wired (U342, J449)

- U342 (J449): docs and tooling only, `web_app` and `admin_cms`. New folder `docs/simulation/app-explore/`: the design (hybrid recommended), `app-map.json` generated from the real v15 app by `map.mjs` (27 routes, 50 screen records, 654 elements, 351 edges; `--check`), a deterministic dry run on the real app headless (`dry-run.mjs`; log in the click-insights schema and six screenshots in `docs/reports/app-explore/dry-run/`), the readiness list; fast test `src/admin/data/appExplore/appExplore.test.ts`. No change to the consumer app, the admin, the board, the series-B library or any run.
- Branches: `web_app`, `admin_cms`.
### 2026-12-21 — Persona psychology: MBTI, Big Five and an AI-interaction profile (U341, J448)

- U341 (J448): admin and docs, `web_app` and `admin_cms` (staging). The ten Simulation Board personas get an MBTI type (label), Big Five scores (operative) and an AI-interaction profile (`series-b/lib/world/persona-psychology.{json,mjs}`), the trait-to-communication formula as assumption A-psych (registered alone), research with sources (`docs/simulation/research/persona-psychology.md`), the person card and a coverage line on `/admin/simulation`. Off in every run: 1st–8th `--check` identical, the bridge (module on, mapping zero) identical to the 8th; a ready 9th config, not run. Branches: `web_app`, `admin_cms`.

### 2026-12-21 — Simulation Board: a header trend for 20 to 50 steps, a formula manifest per run (U340, J447)

- U340 (J447): admin and docs, `web_app` and `admin_cms` (staging). The header trend is the kept product path (running sum of paired changes for mood and retention) plus an iterations × measures grid that scrolls in its own box (`SimulationTrend.tsx`, `trend.ts keptPath`/`keptSums`, `trendFixture.ts`, `?trend=fixtureN` off production); 174 / 196 px at 1440 / 375 (was 183 / 234). Formula manifests `docs/simulation/board/series-b/manifests/<key>.json` for every run (`lib/manifest.mjs`, pipeline step `manifest`, metrics carry `formula` and `expr`, summary in `seriesB-report.json`), shown in a Formula & variables drawer (`SimulationFormula.tsx`); tests `manifest.test.ts`, `trendKept.test.ts`, audit 279/279, page probe 594/594. The `shots` step writes `docs/reports/simulation-iterations/shots/` (webp). Plan item `person-first`, Open item O85. No run changed.
- Branches: `web_app`, `admin_cms`.

### 2026-12-20 — The mapping audit and a naturalness recap of iterations 1 to 8 (U339, J446)

- U339 (J446): admin and docs, `web_app` and `admin_cms` (staging). `series-b/audit/mapping.mjs` (new, read-only: every run link checked against the admin catalogue, missed-day cause), `akpGraph(file, { admin })`, gate check N55 and the composer fix behind it (a short answer is not said back twice); every run regenerated, text only, every number identical (strip-compare); engine re-frozen. No consumer change; nothing on `web_prod`.

### 2026-12-20 — Simulation library: an iteration is a config, one command, Coverage, Why and Headroom, one export (U338, J444); the business owner's PDF of iterations 1 to 8 (J445)

- U338 (J444): admin and docs, `web_app` and `admin_cms` (staging). `docs/simulation/board/series-b/lib/` (registries world, coach, metrics, rules, reports; configs for every run; templates; worker-thread runner; gate, oracle, export, benchmarks) and `series-b/run.mjs` (one command for an iteration). Every run regenerates byte-identical through the library. Results gains "Why, coverage and headroom"; the Progress summary a coverage line and Why per row; both read `seriesB-report.json`. The naturalness gate and the page probe are faster with the same results. No consumer change; nothing on `web_prod`.
- J445: `docs/reports/simulation-iterations/` (v1 PDF and source as sent; v2 built only from the export). Docs only.

### 2026-12-20 — Simulation Board: the business owner’s metrics (the Cost report’s four) and the AI cost ticker (U337, J443)

- U337 (J443): admin, `web_app` and `admin_cms` (staging). The business owner’s simulation metrics are the Cost report’s four (cost to make one chapter, cost to help one person reach their StateFlip with the middle person’s chapters, profit per person helped at $19.99, when we start making money) plus a real-time ticker of AI cost rising over chapters. Every iteration shows them on Results from its own run (the report’s own functions, moved unchanged into `costFunction.ts`), compared with the iteration before over paired seeds, the report’s figures beside them and a three-bar reconciliation; the log’s cost box is now the ticker (all ten, chapter by chapter, with a line chart and chapter steps); the Progress summary has one row per iteration. No Cost report number changed. J442: the product owner’s question on iterations 1 to 8 against the metrics, answered in chat (no code).
- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-20 — Design v15: the v3/v5 scrubber in the player, Data sources on Me, Progress in v14's look (U336, J441)

- U336 (J441): consumer app, design v15 only, `web_app` and `admin_cms` (staging; `RELEASES.uiV15`, not on production). Three asks of the business owner, relayed by the product owner with screenshots: the v15 player uses the v3/v5 seek bar (one shared `Scrubber`, gradient fill and a white knob to drag, elapsed and remaining under it); v15 Me has a Data sources row under Sessions (how many are connected), opening the Data sources page, Back returns to Me; v15 Progress is v14's view built from v14's own parts and filled from the person's plan (a sentence for where they are, their check-ins as the line, the dark next-chapter card in plain practice names such as “Noticing your breath”, the milestones as one line with Your path behind it, one coach line at most, Others below). v1 to v14 render as before (v14 Progress DOM identical; screenshots within noise).
- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook` (a `Scrubber` story is a follow-up).

### 2026-12-20 — Simulation Board: Iteration 8th, attempt 1 (a population prior), good on discovery and confirmation; the 7th's A/A null explained (U333, J440)

- U333 (J440): admin, `web_app` and `admin_cms` (staging). The product owner asked to repeat until good up to the 10th. Step 0: the 7th's power check's A/A null (24% at 100 seeds) was a finite-pool artifact (1,000 fresh seeds: no asymmetry, the test's exact null 1.9%); the 7th's verdict stands; from the 8th the A/A bar reads the exact null. Words, outcome-identical: no filler bridge before a referral, Siti's dinner line, “About last night.” on a bridge shown the next morning (the referral and its timing unchanged, O79). **O84 decided** (the lead): each step judged under A-resp first, our rules as the null check, labelled an assumption the pilot must verify (“under A-resp” ⓘ in the progress summary). **Iteration 8th, attempt 1** on `/admin/simulation` (the default; trend column “8th”; summary row “8th, attempt 1”): a population prior (the coach starts each person from what 30 earlier people with the same needs taught it), pre-registered after its assumption A-cohort, each pushed alone before any run. Simulated, 30 + 30 seeds (its own power check): Better on discovery (mood 27 / 3 seeds, +0.133) and on fresh confirmation (26 / 4, +0.135), retention held / up; A-cohort at zero Not better (reported); good at the first attempt, carried to the 9th. The gate on every seed of its 61 seeds: 0 (a third words pass, outcome-identical). Audit 272/272. Not on `web_prod`.
- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-20 — Simulation Board: Iteration 7th, attempt 1 (a learner that keeps what works), good on discovery and confirmation (U332, J439)

- U332 (J439): admin, `web_app` and `admin_cms` (staging). The product owner asked to go on to the 7th and repeat until the result is good. Step 0, outcome-identical: the J438 read's notes fixed (a plan change told with the next offer; a word back before a statement; Lina's chapter today's; the 086 question), N18 found to be a rendering defect and met, N53 and N54 new, N36 widened. **Iteration 7th, attempt 1** on `/admin/simulation` (the default; trend column “7th”; summary row “7th, attempt 1”): learner L-v3, pre-registered and pushed before any run, judged by rule v3.1 under A-resp against 5th attempt 2. Simulated, 100 + 100 seeds: Better on discovery (mood 76 / 24 seeds) and on fresh confirmation (69 / 31), retention held; good at the first attempt, carried to the 8th. The gate on every seed of its 201 seeds: 0. Open item O84. Audit 245/245, page probe 375/375. Not on `web_prod`.

### 2026-12-20 — Simulation Board: Iteration 5th, attempt 2, rule v3.1 and the gate on every seed (U331, J438)

- U331 (J438): admin, `web_app` and `admin_cms` (staging). The product owner asked to re-check the 5th following the earlier chat-engine feedback (UI/UX held as notes). A new, pre-registered **Iteration 5th, attempt 2** on `/admin/simulation` (the default iteration, trend column “5th·2”, progress summary row): the 5th's way back plus pace by routine and one chapter a day, judged by **rule v3.1** (O81 decided: safety pauses per chapter played, the count beside it). Simulated, 20 seeds: Better than its control (retention 14 / 0 seeds), Not better than the 5th. The naturalness gate now holds on every seed of 1st to 6th (O83; `audit/seeds.mjs`), N52 new, N44 widened; outcomes of 1st to 6th identical. Post-hoc v3.1 lines on 5th and 6th, labelled. Audit 238/238, page probe 326/326.
- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook`.

### 2026-12-20 — Simulation Board: one header button for a progress summary (U330, J437)

- U330 (J437): admin, `web_app` and `admin_cms` (staging). The product owner asked for one button in the header to see a progress summary. `/admin/simulation` has a **Progress summary** button in the header's action row (no added height) that opens a portalled sheet, also by URL (`?summary=1`): the series at a glance (each iteration's change, verdict and rule, mood and retention change as small bars, post-hoc rule v3 for 5th and 6th labelled for information, 6th underpowered), five findings built from the data with every number tested against the runs, the chat engine's top needs and the UI/UX notes held, open decisions O81, O79, O82, O78, and next (7th, not planned yet, rule v3). New `progressSummary.ts` (+ test, snapshot `seriesB-summary.json`), `SimulationSummary.tsx`; `Drawer` gains an optional `wide`. Page probe 286/286.
- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook`.

### 2026-12-20 — Simulation Board: no strange or senseless chat in Iterations 4th to 6th (U329, J436)

- U329 (J436): admin, `web_app` and `admin_cms` (staging). The product owner, a fourth time: no chat that is strange or makes no sense in Iterations 4th to 6th. A full read found 18 classes the gate let through (hanging questions, questions on a bare “it”, answers passed over, chapter lines glued to the person's words, contradictions, catalogue names and notation on cards, a cheerful card the morning after a low night, misreads, empty bubbles, sleep words at breakfast, a question asked twice, a stage line after bad news, two “tonight's” in one evening, a card before the safety referral, parroted good news, “the same as last time” after a swap). Fixed at the root in the banks, the natural layer, the timeline (a display wait after a question left unanswered) and the phone (plain practice names; sleep words dropped in the morning); gate checks N34–N51 fail before and are 0 after. Words, turn-taking and display timing only: every outcome identical (strip-compare), engine re-frozen.
- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook`.

### 2026-12-20 — Simulation Board: every line read (the phrasebook), and a gate that catches what the product owner saw (U328, J435)

- U328 (J435): admin, `web_app` and `admin_cms` (staging). The product owner's third screenshot of an unnatural phone chat (Iteration 6th, Maya ch 2: “How has that left you, against before?”, “low → low” in her bubble, “Unchanged. Okay.”, an order for the body sent a day early) had passed the gate. Every distinct line on the phone (1st to 6th) is now in a reviewed phrasebook (1,254: 1,068 keep, 185 rewrite, 1 delete) that a test holds the data to; the coach's words, the answer to a check-in, the near-sleep turn and the offer were rewritten; a tapped check-in shows as pills (Before Low · Now Low); the gate gained N29–N33 (notation, unanswered feeling, banned phrasing, near sleep, paragraphs and early orders), failing before on every iteration and on that spot, 0 after; the natural-conversation skill makes the phrasebook step 0. Words and rendering only: every outcome identical (strip-compare), the engine re-frozen with a dated note. Not on `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-20 — Simulation Board: verdict rule version 3, mood and retention from 7th (U327, J434)

- U327 (J434): admin, `web_app` and `admin_cms` (staging). The product owner's decision “Mood dan retensi”: from Iteration 7th a change is judged on mood per person and retention (chapters played per person) as co-primaries under Holm, Better when one is clearly better and the other held, guards end outcome and safety pauses. Pre-registered alone first (`62faefb`); Iterations 1st to 6th keep their verdicts, and 5th and 6th show a post-hoc line labelled “for information, not the verdict” (5th Better, 6th Not better). Its power check on 400 fresh seeds labels it underpowered (adopted 200): the count of safety pauses rises when more people keep playing, which holds back most retention gains; count or rate is an open decision (O81). Board: verdict ⓘ, Loop & math, Next tab, trend ⓘ; decision in the assumption registry; pilot plan note (D6, O82). Not on `web_prod`, `mobile_app` or `storybook` (admin only).
  Branches: `web_app`, `admin_cms`.

### 2026-12-20 — Simulation Board: a trend in the header (U326, J433)

- U326 (J433): admin, `web_app` and `admin_cms` (staging). A compact trend card under the Simulation Board title: each iteration's step against the one before (mood per person with the official verdict row; end outcome, chapters played, goal reached, stopped and cost a chapter as small multiples), green better, red worse, grey no clear change; a column opens that iteration. Read from the committed runs only (snapshot checked by a test). Not on `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-20 — Simulation Board: Iterations 5th and 6th (U324, J431; U325, J432)

- U324 (J431): admin, `web_app` and `admin_cms` (staging). Iteration 5th, a way back after missed days (after two missed days no second reminder; one warm line, no question, one tap to the 3-minute version), against Iteration 3rd's product, pre-registered with its own power check: Not better under rule v2 (chapters played better in 13 of 20 seeds, mood per person unchanged). The frozen engine is untouched: hook points are loaded at run time. Board: Iteration 5th, Way back section, mechanism power on Loop & math, the way-back notice on the phone. Not on `web_prod`, `mobile_app` or `storybook` (admin only).
- U325 (J432): admin, `web_app` and `admin_cms` (staging). Iteration 6th, a known life event stays in view (kept while it lasts, asked about once after), against 5th, pre-registered with its own power check (underpowered, 20 seeds by the rule): Not better, almost nothing moved; the event-span feature need falls from 17.7 to 0.6. Board default is now Iteration 6th. Not on `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-19 — Simulation Board: Iteration 4th perfected before 5th and 6th (U323, J430)

- U323 (J430): admin, `web_app` and `admin_cms` (staging). The adversarial review's nine fixes: engine frozen at 37ddcf2 (hash manifest), assumptions in their own registry commit, verdict rule version 2 pre-registered before any run (mood per person decides; end outcome and chapters played under Holm; goal score a diagnostic), the power check extended on 400 fresh seeds (20 seeds kept), learner L-v2 in both arms of Iteration 4th's one-attempt re-run (Not better under A-resp; its proof test: no novelty bias, but a planted better practice not found more often), feature needs over every seed, cost labelled chapter builds only, Iteration 4th relabelled and the pilot document's overclaim corrected. Verdicts: 2nd vs 1st under A-card Worse → Not better, 3rd unchanged, 4th Worse → Not better. Not on `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-19 — Simulation Board: a person talking with a coach that listens (U322, J429)

- U322 (J429): admin, `web_app` and `admin_cms` (staging). The simulation's chats now read like a person texting a coach that listens: reflections of what people wrote, one remembered fact per chapter, one neutral check-in with the format as a caption, chip questions the chips answer, the person's register and hour, no teaser alone at dawn, a bridge line before a referral (referral unchanged), varied reminders, no catalogue practice names (plain chapter label, plan card by stages); people type like themselves and take real time; Phase B adds chip preference, a typed yes, memory answers and short conversations. All four iterations regenerated: every outcome, verdict and the power check unchanged (strip-compare). New gate checks N1–N28 (three measured and not met, reported). Not on `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-19 — Simulation Board: Next iteration with features to build and UI to work on (U321, J428)

- U321 (J428): admin, `web_app` and `admin_cms` (staging). Next iteration reads in about 30 seconds: one-line summary, Features to build, UI to work on (new `uiNeeds.ts` analyser, from Iteration 4th on), Before the next run, How we'll know, and one Details disclosure. No data, number or verdict changed. Not on `web_prod`, `mobile_app` or `storybook` (admin only).

### 2026-12-19 — Natural-conversation skill: the mandatory standard for coach and persona text (U320, J427)

- U320 (J427): a project skill, `.claude/skills/natural-conversation/`, is now the mandatory standard for every Simulation Board iteration and all conversation text between the AI coach and a person (non-negotiables, coach rules C1–C12, persona realism model, the gate with N1–N28 pending Phase A, the per-iteration reading process, worked examples, the research verbatim). Wired into CLAUDE.md, HANDOFF §2 rule 18, AI-KNOWLEDGE and the Simulation Board README; a test guards it. Docs and skill only. Reached `web_app` and `admin_cms`; not `web_prod`, `mobile_app` or `storybook`.

### 2026-12-19 — Design v15: floating ask button, Social Impact in Progress, a calmer Create top (U319, J426)

- U319 (J426): design v15 only (staging). The ask on Create, Discover, Progress and Me is a floating sparkle button that opens into the same field; Send opens the chat with the text sent. Progress reads You and Others (how your shared sessions helped other people; Example figures; See Your Social Impact when nothing is shared); a session's About → Social Impact links to it. Consumer copy says plan, not StateFlip; milestone 5 is Arrived. Create before a plan: no card above the hero, a "New here? Start with two questions" pill under the composer, no demo name. The v14 journey prototype is not offered in v15. Reached `web_app` and `admin_cms`; not `web_prod`, `mobile_app` (the Flutter app has no v15) or `storybook` (stories for `AskFabV15` and `ImpactV15` to follow).
### 2026-12-19 — Simulation Board: heading levels, spacing rhythm, plain Next iteration (U318, J425)

- U318 (J425): `/admin/simulation` gets one heading scale (h1 page, h2 section group with an icon and a muted line, h3 block, h4 card; small uppercase labels are no longer headings) and section groups on all six tabs; 48px between groups, 20px inside, 12–16px between and inside cards; a verdict status pill in semantic colours; one disclosure style; a clearer selected tab; Next iteration in plain words (What we’ll change next, Why, What we expect, How we’ll know; the technical terms behind each ⓘ). Interface only: every number, verdict and generator file unchanged (generators `--check`, audit 109 / 109, naturalness 0, page probe 61 / 61). **Branches:** `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook` (admin-only page, no shared component changed).

### 2026-12-19 — Real check-in pilot: infrastructure and a pre-registered plan (U317, J424)

- U317 (J424): an invite-only real check-in pilot on staging (`RELEASES.checkinPilot`, false on production; `/api/pilot` also refuses there). Participants: `/pilot?code=…` consent, design v15's chapters, the simulator's face / word / number check-in with an optional note (safety words: Get help now, flag only), Delete my data in Settings. `/api/pilot`: reads only with `PILOT_ADMIN_TOKEN`. Admin → Wellness model → Real check-in pilot: codes, stats, export, the learning loop read-only, the plan. Plan: `docs/pilot/REAL-CHECKIN-PILOT.md`. **Branches:** `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook` (a new consumer screen set behind a staging flag; a story can follow if it ships).

### 2026-12-19 — Simulation Board: natural coach turns, a real clock, a standing naturalness gate (U316, J423)

- U316 (J423): the simulator's phone now reads like one real chat in every iteration: at most two bubbles and one question a turn, one consent ask per chapter, the branch following the person's answer, the chapter named naturally and its title never said, questions back answered, and a clock that only runs forward within each person's waking day. A naturalness gate (15 checks) runs in `npm run check`: 1,168 / 1,173 / 1,645 / 1,604 findings before, 0 after. All four iterations regenerated; verdicts recomputed by the same rule: Iteration 2nd under A-card and Iteration 4th under A-resp went from Not better to Worse. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-19 — Simulation Board: adversarial validity audit of every iteration (U315, J422)

- U315 (J422): an audit that tried to break every claim of Iterations 1st to 4th and the feature needs (109 automated checks, the page checked against the data, generators re-run from a clean clone). Six display and records defects fixed; no iteration number and no verdict changed; four items left open with reasons. A Validity check line on Loop & math links the audit file. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-19 — Simulation Board: feature needs from Iteration 4th on (U314, J421)

- U314 (J421): every iteration from Iteration 4th on now shows which features the run says are needed or must be built: status checked against the code, evidence and real persona lines from the run, the metric it would move, a priority from a formula written before the ranking, a confidence and a next step (proposals only). Iteration 4th: 2 missing, 9 partial, 1 exists; top need: price chat turns in the cost model. No number changed. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: verdict first, Results grouped, responsive, natural reply lengths, power check, Iteration 4th as one iteration (U313, J420)

- U313 (J420): Results opens with the verdict against the previous iteration (Better / Worse / Mixed / Same / Not better, by the rule written before the runs, chips for People, AI and Cost with seed counts) and is grouped into Verdict, People's outcomes, How the AI performed, Cost and Caveats. A pre-registered power check (400 paired seeds, A/A null and planted improvements) shows the rule finds the target improvement 98% of the time at 20 seeds and never calls a no-change run better; 20 seeds kept; no verdict changed. Persona replies vary in length (text only, every number unchanged). Iteration 4th is one iteration with two attempts. The page is responsive (375 to 1440). Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: Iteration 4th, a far larger AKP pool; not improved; one fix and a rerun (U312, J419)

- U312 (J419): Iteration 4th lets the learning loop choose the lead practice from 152 catalogue AKPs instead of the plan's own leads, against Iteration 3rd's choosing arm. Its improvement test, committed before the run, failed (goal worse in 14 of 20 seeds); the diagnosis (72% of choices explored) led to one fix, a shortlist of 7 per stage by evidence, and Iteration 4th (rerun), which did not improve either (goal 10 / 10); stopped, as agreed. Both runs on the board, the rerun the default. Iterations 1st to 3rd unchanged (byte-identical). Brain readiness v15, no score change. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: Iteration 3rd, five changes at once (U311, J418)

- U311 (J418): Iteration 3rd runs the product owner's plan against Iteration 2nd under the same reality and is the board's default: real exchanges (people answer like people; the check-in as a face, a word or now and then a number), AI replies like the app's chat (plan, weekly data, ranking bars, titled insights, Apply / Review changes, drawn with the app's own parts), life events (assumption A-life), an insight once and again only when it changes, and a scored Insight agent; each change also runs alone. More StateFlips in 12 of 20 seeds, but mostly because coarser check-ins pause fewer people for safety; felt uplift unchanged. Iteration 1st's and 2nd's files unchanged (byte-identical). Brain readiness v14, no score change. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: Iteration 2nd, every new insight on a card (U310, J416)

- U310 (J416): Iteration 2nd runs the one change Iteration 1st proposed (every new insight on an insight card after the chapter it fires in) and is the board's default; Iteration 1st stays selectable as the baseline. No persona rule reads a card, so it is reported as our rules are (insights seen 5 → 42 of 44, nothing else moved under 20 seeds) and under a labelled assumption set before looking (2/4/4 → 2/3/5: slightly worse). Results shows Iteration 2nd vs 1st with attribution and 20-seed bands and checks Iteration 1st's expectations; the Next iteration tab proposes Iteration 3rd (Stage C). Standing rule (J417): every iteration from 2nd on shows a Changes block (changed, added, same; Iteration 1st reads Baseline), and the product owner's plan for Iteration 3rd is listed on the Next iteration tab (recorded, not built). Iteration 1st's files unchanged (byte-identical). Brain readiness v13, no score change. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: lead-only AKP credit, 20 seeds, iteration registry, "Iteration 1st" (U309, J415)

- U309 (J415): AKP weights credit only the lead AKP with the mood change after it and the next chapter's play (supporting AKPs 0.25); the learned-weights variant runs under 20 seeds with a median and a 10–90% band (picks beat random in 17 of 20; uplift beats the control in 15 of 20; the credit change itself no clearer than the old equal split); an iteration registry drives the board's tabs, sections, values and metrics ("not measured in this iteration" otherwise); the run is shown as "Iteration 1st"; the business owner's asks audited and gaps built (wellness map composed by the log, what followed AI insights and uplifts, reasoning plans per idea, Admin → Causal AI & AKPs). Committed run unchanged. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: learned weights, ranked AKP choice as a variant, causal network, velocity and density (U308, J414)

Admin, staging:

- U308 (J414): every AKP and agent has a learned weight from the ± goal score of its moments, minus × 2 and plus × 1 (`src/brain/akpWeights.ts`); a separate labelled learned-weights variant of Series B · Iteration 1 chooses the lead AKP by Thompson sampling in one predict → act → score → update → choose loop (`learningLoop.ts`; null check 10/10 identical under the committed reality; under an assumed per-person AKP response the variant reached 2 StateFlips vs the control's 4 and picked no better than random); velocity and density in the metric registry; new tabs Learning (variant vs control, ranking, weight paths, causal network) and Loop & math. Committed run unchanged. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: scored two-way log, AI cost, metrics in the brain, the AI's ideas (U307, J413)

Admin, staging:

- U307 (J413): two-way real-time log with a score on every row, agent desk, goal-score line with linked AI-action dots, AI cost per chapter and ticker (cost model reused), metric registry in the brain (`src/brain/metrics.ts`), goal score (`goalScore.ts`), the AI's own ideas (`ideas.ts`), wellness map per session, a 4th tab Next iteration (`?tab=next`), typed persona answers picked by the question's intent. Outcomes unchanged. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation Board: prediction loop and three tabs (U306, J412)

Admin, staging:

- U306 (J412): the brain's Analysis function (`src/brain/analysis.ts`) predicts before each engagement and scores itself; run over Series B · Iteration 1 (391 predictions, Brier 0.197 vs 0.201 static). Board split into Results / Simulation / Data used tabs (`?tab=`), real-time log, agent graph, goals vs simulated. Outcomes unchanged. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Simulation: persona voice rule (U305, J411)

Admin, staging:

- U305 (J411): standing rule that personas type like real, neutral people; Series B · Iteration 1 persona text rewritten from a voice profile per persona (Voice line with ⓘ on the board), lint test added. Outcomes unchanged. Reached `web_app` and `admin_cms`; not `web_prod`.

### 2026-12-18 — Data sources · impact: detail per source (U304, J410)

Admin, staging (web_app, admin_cms):

- U304 (J410): `/admin/source-impact/:sourceId`: each source's real features (Apple Health: sleep stages, HRV, State of Mind…) with the chain feature → signal → rule → AKP change → wellness area, "Not used yet" where not read, Series B numbers, ⓘ details.

### 2026-12-18 — Data sources · impact page (U303, J409)

Admin, staging:

- U303 (J409): new `/admin/source-impact` (AI brain → Data sources · impact): one card per source with what it can do, what it changes in a chapter and what it did for the Series B personas (simulated); details behind ⓘ.
### 2026-12-18 — Simulation Board: the change sheet per chapter (U302, J408)

Admin, staging:

- U302 (J408): Series B · Iteration 1 simulates the chat's "Change this session" sheet at each change offer, filled from that chapter's AKPs (no expected %), with seeded picks and the build after; shown as the real sheet in the phone, a Sheet row in Behind the scenes and a summary card (20 of 120 suggestions added). Outcomes unchanged. `AddSheet` gains an optional `options` prop (no change in the app).

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-18 — Simulation Board: Series A deleted, plain short summary with ⓘ, smaller phone (U301, J407)

Admin, staging:

- U301 (J407): `/admin/simulation` keeps only Series B · Iteration 1 (Series A deleted from the app; generators stay in `docs/`); each summary card is a big number and a few plain words, the details behind ⓘ; the phone is drawn at 0.7 so it fits a laptop screen.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-18 — Simulation restart: Series B · Iteration 1 with data sources (U300, J406)

Admin, staging:

- U300 (J406): `/admin/simulation` opens on Series B · Iteration 1 (baseline, data sources per persona, `decideFromSignals` every chapter, no-data control for attribution); iterations 1 and 2 archived as Series A under "Archived · Series A".

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-18 — Data sources in the AI brain (U299, J405)

AI brain, admin and consumer (v15 only), staging:

- U299 (J405): source registry, unified signals, rules, consent and `signalsForPerson` / `decideFromSignals`; v15 Progress → Data sources from the registry; Admin → Overview → Data sources (`RELEASES.brainDataSources`).

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — Fix: Simulation Board phone refused to connect on Vercel (U298, J404)

Production headers (take effect wherever `vercel.json` deploys):

- U298 (J404): `X-Frame-Options` DENY → SAMEORIGIN and CSP `frame-ancestors 'none'` → `'self'`, so the same-origin iframe of `/__sim/chat.html` loads; other sites still cannot frame Aurelia.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — Simulation iteration 2 on the Simulation Board (U297, J403)

Admin, staging:

- U297 (J403): Iteration 2 in the Simulation Board picker: each persona's explicit bad state and its own plan from `planForBadState`, slot-1 chips with optional say more, a Compare with iteration 1 row (outcome before → after per persona, brain-model vs playbook effect from a control run), bad-state chips and plan length in the persona header, timeline sized by the plan. Generator and data in `docs/simulation/board/iteration2/`.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — AI brain: bad states, option B (U296, J402)

AI brain and admin, staging; consumer v15 numbers follow the brain:

- U296 (J402): each StateFlip has a calibrated speed (from its persona cohort median, sleep the reference at 1), severity bands and triggers; `planForBadState({ flipId, severity, trigger })` in `src/brain`. Stress, anxiety and low mood plans are now 23, 21 and 25 chapters (were 42); sleep unchanged (42 / 40 / 71). v15 kickstart, milestones and "about N weeks" read each plan's own shape. Admin → Chapters → Bad states (staging only). Simulation Board: iteration 1 marked as made with the previous model. Model: `docs/research/bad-state-model.md`.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — Design v15: the player from the business owner's markup (U295, J401)

Consumer, staging only (design v15):

- U295 (J401): the player's cover fades into a panel in the cover's own colour; one Play/Pause; the script line over the fade; big time left, thin bar, title and chapter context; the sparkle opens a small chat with a context chip; paused shows Finish and × Discard. v1–v14 unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — Simulation Board: the real Aurelia chat, real time, builds (U294, J400)

Admin, staging only:

- U294 (J400): `/admin/simulation`'s phone renders the consumer chat's own components in design v14 inside a 402px frame (`/__sim/chat.html`); each step has a time from an assumed routine per persona (labelled), with day separators, gaps, reminder clashes and a clock; build cards where certain. Consumer chat unchanged; data unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — Simulation Board: app-like phone, autoplay, show all (U293, J399)

Admin, staging only:

- U293 (J399): `/admin/simulation`'s phone now reads like the app's chat with an action label and a distinct UI per action type; autoplay through the whole journey (countdown, 1×/2×/4×, previous/next, Replay, Show all); All chapters is one continuous chat; Behind the scenes follows and jumps the replay and is a drawer on mobile. Data unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-17 — Admin Simulation Board (U292, J398)

Admin, staging only:

- U292 (J398): Admin → Wellness model → Simulation Board (`/admin/simulation`, `RELEASES.simulationBoard`): iteration 1 of the simulation as an interactive page (outcome bar, What we learnt, icon-led persona list, 40-step timeline, per-chapter phone replay with numbered behind-the-scenes notes, all-chapters view, How this was built). Data unchanged, lazy-loaded. `.oxlintrc.json` ignores `docs/`.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-16 — Design v15: guided journeys (U291, J388)

Consumer and admin, staging only:

- U291 (J388): Design v15, guided journeys: a two-question start to the first StateFlip, five milestones with insights, coach moments on Create, Progress and in chat, journey events and funnels in /__demo/insights, design 15 scored on the Dashboard.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-16 — v14: the journey prototype and Admin Journey graph (U290, J387)

Consumer and admin, staging only:

- U290 (J387): v14 "Try the journey": an interactive, labelled prototype from the first open to the StateFlip on a scenario graph (choice pop-ups, coach messages, milestones, time skips, rough week, route to care, journey log); Admin → Overview → Journey graph; `public/proto/scenario-graph.json`.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-16 — v14: one ask bar on every menu (U289, J385)

Consumer, staging only:

- U289 (J385): v14: one ask bar docked above the tab bar on every menu, words per menu, opens the chat with the same words; v14 Progress’s ask field removed.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-16 — UI Playground runs the real app (U288, J384)

Playground build only (`npm run build:playground`); staging and production behave as before:

- U288 (J384): playground build mode, override layer and inert `data-pg` keys on v13/v14 Create, Discover, Progress and Me; the UI Playground artifact republished with the real app in its phone. Reached `web_app` and `admin_cms`; not `web_prod`, not `mobile_app` (nothing for Flutter to follow).

### 2026-12-16 — Design v14, and v13 after a day of feedback; U274 merged (U275 to U287, J371 to J383)

Consumer, staging only:

- U275 (J371): v13: Journey says how it felt, Plan says what comes next.
- U276 (J372): v13: Recent is the way back, with its own page.
- U277 (J373): v13: Overview as one computed insight (replaced the same day).
- U278 (J374): v13: the Discover poster shows both eyes.
- U279 (J375): v13: one section heading, and Recent is never blank.
- U280 (J376): v13: the graph is back, with a place to ask.
- U281 (J377): v13: Overview is graph, noticed, numbers, ask.
- U282 (J378): v13: insights that lead somewhere, a way back from Connect, remakes in Recent.
- U283 (J379): v13: one Journey with a calendar, and two story-page bugs.
- U284 (J380): v13: the week says itself, Sessions, and Aurelia thinking.
- U285 (J381): Design v14: a new Progress.
- U286 (J382): v13 and v14: shorter session details, a hero that takes turns, no one-sided bars.
- U287 (J383): Merge with U274: our v13 Progress, with its chat Summary.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-16 — Design v13: Progress as Overview + Journeys with Aurelia's voice, and a Summary for every chat (U274, J370)

Consumer, staging only, v13 only: Progress has two tabs, Overview (What I noticed, Did I get that right?, What I'll adjust next, one next step, a quiet Data sources row) and Journeys (one check-in row, one card per journey with Continue, details in a pop-up); the Plan and Data sources tabs, scores, × and Open in Chat are gone from the cards; the demo state switch is a Preview state menu; each chat has a Summary from its header and from Home's Recent rows.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Design v13: fixed-height Home hero, no feeling shelf, Example numbers, About as a caption (U273, J369)

Consumer, staging only, v13 only: the Start from a feeling photo shelf is gone (the feeling chips stay); the hero's personal line is one line with an ellipsis and the headline always two lines, signed in or out; Your numbers shows a labelled Example until the first check-in; Progress → Overview shows where the picture comes from as a caption instead of an About this disclosure. v1–v12 unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Design v13: Recent chats, Your numbers at the end, Journey pop-ups (U272, J368)

Consumer, staging only, v13 only: Home's Recent lists your last three chats and reopens them; Your numbers and its help list close the page as on v12.4; Progress → Journey details open in a pop-up (sheet on mobile, dialog on desktop) with Talk about this in chat. v1–v12 unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Handoff snapshot of 15 Dec, and the chat-only answers recorded (U271, J365 to J367)

Documents only, no app code: `docs/HANDOFF-AI-2026-12-15.md` (supersedes the 10 Dec snapshot, which points to it), the status check of other agents' work (J365), the business owner's decision to keep four bottom tabs (J366, A105, no code change) and this entry's own request (J367); O63 to O65 marked addressed by v11, O66 to O68 added.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Design v13 Discover: the business owner's film in the hero card (U270, J364)

Consumer, staging only, v13 only: the Discover hero card shows the business owner's image and plays their film inline, with sound, on tap. Media in `public/media/v13/`, not precached. v1–v12 and the other v13 cards unchanged.
### 2026-12-15 — Design v13 Progress Overview as one calm story (U269, J363)

Consumer, staging only, v13 only: Progress → Overview is a greeting in plain words, one soft curve without numbers, two facts and one next step, for First time, Active and Rough. The range toggle, points, scale, guide and stat cards are gone; patterns moved to Journey. v1–v12 unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Design v13 Home: Your numbers in white and gold (U268, J362)

Consumer, staging only, v13 only, signed in: Home shows "Your numbers" (how you left, change per chapter, time for you, chapters, from your own check-ins, the same totals as Me) in one white card with gold glyphs, then Need someone now? and Explore other sessions, above the composer. Signed-out Home and v1–v12 unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Design v13 Me: cover layout in white and gold (U267, J361)

Consumer, staging only, v13 only: own Me opens on the sanctuary cover photo with the avatar on a gold ring, This month and Working on cards, and a gold edit button. v1–v12 unchanged.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-15 — Admin sidebar: Changelog with v13 badge under Start here (U266, J360)

Admin only, staging: the Changelog page moved out of the Reports group to the second sidebar item with a gold `v13` badge.

Reached: `web_app` (staging). Not `admin_cms` yet. Not `web_prod`. Not `mobile_app`.

### 2026-12-14 — Design v13, AI Brain v9 (96%), Competitor Research PDF, unified Changelog and Report Charts (U265, J359)

Consumer app and admin, staging only (`RELEASES.uiV13`; v1–v12 and production unchanged): Design v13, branched off v8, reworks Create/Home (Identity AKP hints, "Start from a feeling", feeling chips → sticky Start Session Chat, signed-out sticky bar and ambient audio), Discover (trusted creators, live sessions, inline preview, intent search), Library, Session Detail and Progress (in-page v1–v4, Overview / Journey / Plan, data-source protection). Admin: AI Brain v9 (thinking 96, built 73, AKP backend 100, 125 of 125 StateFlip plans, production 2), Competitor Research report with PDF, v13 before / after with real screenshots, one Changelog page for v6–v13, and charts on all 9 Reports. Records written late, on 15 Dec.

Reached: `web_app` (staging). Not `admin_cms` yet. Not `web_prod`. Not `mobile_app`.

### 2026-12-12 — Design v11, v11 Dashboard scoring, and Design v12.1–12.4 app-wide luxury minimalist explorations (U264, J358)

Consumer app and admin, staging only (`RELEASES.uiV11`, `RELEASES.uiV12`; v1–v10 and production unchanged): Design v11 adds rhythm without guilt, 3-minute welcome back, learning `.ics` reminder, real monthly recap from own check-ins, UpgradeV11 7-day trial, indirect crisis detection (12/12 probes), and accessible check-in dialog; Dashboard and models move to `CURRENT_DESIGN = 11` (6/6 simulated market validation, North Star 68/90, simulation quality 79, UX readiness 80, 7 of 125 StateFlips with chapter plans, production readiness 2). Design v12.1–12.4 (Paper, Night, Cover, Constellation) redesigns the consumer app end-to-end — pre-login Home, Sign In, Auth/Onboarding tokens, Today, Discover, Chat, Progress, Player, Me, Library, Session Detail, Upgrade, Daily Check-in, and frosted TabBar — in warm travertine alabaster (`12.1`/`12.3`) and full app-wide obsidian dark (`12.2`/`12.4`) with 10 bespoke editorial `.webp` photographs (no people on personal surfaces) and a procedural golden WebGL spiral constellation in `12.4`.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-11 — Dashboard: simulated market validation, UX readiness, persona satisfaction, feature readiness (U263, J352)

Admin and data only, staging (`RELEASES.dashValidation`): four new Dashboard sections, each from a pure tested module with an i drawer: a seeded 30-day journey for the 1,000 persona v5 agents on design v10 and production v5 (4 of 6 criteria pass on each; calibrated to published meditation-app medians, factor 0.48, mean absolute error 0.47 pts) with an A4 print route; UX readiness of the v10 screens (81); persona satisfaction for six personas and 38 types; feature readiness by stage. No consumer screen changed.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
### 2026-12-11 — Scores computed on design v10 (U262, J351)

Admin and data only, staging: the simulated buyer agents, the funnel, simulation quality, predictions and readiness now compute on design v10 (the current design, with the approved features on screen) by default, and keep production v3 (staging v5) beside it. Mock screens count at half weight. North Star 35 → 61, D7 6.5% → 10.4%, feels better 54.5% → 58.4%, simulation quality 74 → 77, production readiness stays 2. Dashboard, Product goals, Predictions (design selector) and the shipped report show v10 and v5 side by side. Report: `docs/research/scoring-by-design-version.md`.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Design v10: the approved features on screen (U261, J350)

Consumer app, staging only (`RELEASES.uiV10`; v1–v9 unchanged): v10 = v9 + the seven approved features — first chapter in three minutes with an honest wait and route to care, a plan for every brief on Create and chat, the steering check-in over your own chapter, pace and one reminder in Settings, Get help now and safety notes, the proactive opener from the plans, the monthly recap as the journey story, Next for you. Version dialog with 402px previews; Admin → v10 before / after; shipped report shows "UI on staging (v10)". Scores unchanged (buyer agents read production v3).

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Approved features, model side; scores read what shipped (U260, J349)

Admin and data only, staging; no consumer screen changed (design v10 is part 2). The seven approved What's next features are pure, tested modules: chapter plans for stress, anxiety and low mood; brief → StateFlip matching by meaning; a safety screen with helpline routes and an AI-labelled contraindication list; the three-question first chapter with a ready-made fallback per StateFlip; a cited single-item check-in that steers; pacing modes and one reminder a day; proactive chat recommending plan chapters with champions; the monthly recap. `SHIPPED` in `productGoals.ts` drives simulation quality (66 → 74), readiness (thinking 67 → 69, design maturity 49 → 52, production 2 unchanged), predictions and the iteration log. One loop Met, six Not met with reasons. Admin: Dashboard and What's next shipped report, Chapters plans panel, Wellness simulator safety screen demo.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — One .md file per request, `docs/requests/` (U259, J348)

Docs plus one test; no app change. New standing rule from the product owner: every request or change has its own `.md` file. `docs/requests/README.md` (convention and template), `INDEX.md` (newest first), `J###-<slug>.md` for every journal entry (J300 to J347 detailed from the logs and git, J001 to J299 generated stubs), and `src/guides/records.test.ts` fails when a journal id from J300 on has no file or is not in the index. Rule added to CLAUDE.md, AI-KNOWLEDGE, HANDOFF §2 and §4 and HANDOFF-AI-2026-12-10 §2.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Handoff snapshot and approved features (U258, J347)

Docs plus a small data change, staging only for the app part. New `docs/HANDOFF-AI-2026-12-10.md` (supersedes the 9 Dec snapshot) so another AI can continue cold; the business owner's approval of the recommended features (A99, O59): `LoopStatus` gains `'approved'` ("Approved, next to build") on the seven What's next features and `AppFeature.approved` on the Feature review v2 top seven, with the tag on both pages. Reached: `web_app`, `admin_cms`. Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Weekly delivery report PDF (U257, J346)

Docs only: `docs/reports/2026-12-10-weekly-delivery.pdf` (11 pages) for the business owner on the 7 items promised this week, built by `scripts/report/build-weekly-delivery.mjs` with fresh screenshots in `docs/reports/weekly-2026-12-10/`. Reached: `web_app`, `admin_cms`. Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Roadmap export: PDF report and CSV (U256, J345)

Admin → Overview → Roadmap, staging only (`RELEASES.roadmap`): Export PDF opens `/admin/roadmap/print`, an A4 report with no admin chrome (cover, summary, the Gantt with the Aurelia Pro lane, gates and worst-case branches on a landscape page, two pages per phase, Aurelia Pro, marketing, risks and branches, milestones, targets, decisions, assumptions); Download CSV on Milestones and Metrics; static PDF `docs/reports/2026-12-10-roadmap.pdf` (30 pages) from `scripts/report/roadmap-pdf.mjs`. The Gantt is now a shared component. Reached: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-12-10 — Roadmap v3: Aurelia Pro, corporate wellness track (U255, J344)

Admin → Overview → Roadmap, staging only: Aurelia Pro is a planned fifth workstream with its own gate per phase on the desktop Gantt and the phone timeline; per phase the offer (team plans, aggregate anonymous HR dashboard, SSO, HR report, burnout and stress StateFlips, manager resources, privacy guarantees, EAP handoff), buyer and company size, price ranges against Headspace for Work, Calm Business, Modern Health, Spring Health and Unmind, the sales motion, gate KPIs, dependencies, team and budget; B2B go-to-market, three Pro worst cases, Pro targets per phase and an HR dashboard mock plan. Four B2B goals in productGoals. Proposal §7, A35 partial. Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Feature review v2: simulated impact, mockups, PDF (U254, J343)

Admin → Overview → Feature review, staging only: 21 consumer app features in depth (screens, versions v5–v9, problem, persona reasons, spec, effort, dependencies), each with a simulated impact on its product goal (median and P10–P90 from 2,000 draws, effect size, chance of target, agents served, confidence, sensitivity), charts, phone wireframes for the top 7 and a printable A4 report (`/admin/feature-review/print`, Export PDF). Static PDF in `docs/reports/`. Reached: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-12-10 — AI speed and quality appendix and Champions (U253, J342)

The business owner's A32 and A50, staging only. Admin → Integrations → AI speed and quality (`RELEASES.aiSpeedQuality`): the generation pipeline per session with the latency budget per step against 30–60 s, parallel steps and the critical path, suppliers per step from the API Hub with latency and cost, caching (pre-generated beds, streamed first segment, cache by AKP combination), streaming-level quality bars, voice rubric, QA checklist and the fallback; model `src/admin/data/aiSpeedQuality.ts` (Fast config P95 33.7 s, first audio 3.7 s, $0.21 a session). Champions (`RELEASES.champions`): `src/admin/data/champions.ts` computes the AKP tournament's winner per StateFlip slot (500 champions, 57% effectiveness, simulated), shown on Admin → AI brain → Champions, as badges in the Wellness simulator and as a Dashboard tile. Research `docs/research/ai-speed-quality.md`; goals in productGoals.ts.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Chapter repetition model (U252, J341)

The business owner's A76: training's repetition mechanics in the chapter model. `src/admin/data/chapterRepetition.ts` (pure, tested): dose (minutes and reps), frequency (practice days a week), progressive overload, spaced revisits at growing intervals, deload chapters, skill stages as belts with time in grade, minimum effective dose, plateau detection and streak tolerance, over the one model's uplift. Linear vs repetition like for like: sleep at 15 min × 6 days 71 vs 75 days, 56% vs 54% chance. Admin → Chapters → Repetition (heatmap, stage ladder, calendar, sliders, comparison, goals, mechanics), Wellness simulator repeat markers, the Coach Planner forecast, `CHAPTER_REPETITION_GOAL` in productGoals. Research: `docs/research/chapter-repetition-model.md` (the draft, renamed and rewritten). Staging only (`RELEASES.chapterRepetition`).

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — Predictions: forecasts, feature chances, per-1,000 lens (U251, J340)

Admin → Overview → Predictions, staging only (`RELEASES.brainPredict`), for the business owner's asks A51, A1, A5 and A59. Product, Wellness and Business core metrics forecast over the roadmap phases as ranges with drivers and the chance of each target (targets from `productGoals.ts`); every feature ranked against the targets with a pick-features selector; cost, StateFlips won and value per 1,000 sessions, won StateFlips and sign-ups, also as a Dashboard strip. All simulated.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-10 — v9: changes beside each preview, shift tiles, chapter block chart (U250, J339)

Design v9 only (explicit mobile change; v1–v8 unchanged). The v8 → v9 "What changes" dialog shows each screen's own 2–4 bullets next to a smaller screenshot instead of a caption and a grouped list below. v9 Progress: "Your shifts" is a 2-column grid of tiles with a progress ring, the full label and a weekly delta pill; the line chart is replaced by one rounded block per chapter (done solid, now highlighted, forecast hatched up to the goal line), each opening a bottom sheet on a phone or a popover on desktop with that chapter's day, score and change, check-in, what was played, minutes, and for forecast chapters the likely range and what to do. Example labelling kept.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Product goals: North Star, metric tree, feature loop (U249, J338)

One canonical set of product metric goals (`src/admin/data/productGoals.ts`): a North Star (weekly better-feeling listeners per 1,000 sign-ups, target 90) and 19 goals in six groups with targets per roadmap phase, guardrails, owner roles and sources. The Business funnel, roadmap, AI brain MVP targets, What's next and the feature review read their targets from it, tested. Admin → Overview → Product goals; a Feature improvement report and iteration log on What's next; a Goals strip on the Dashboard (staging, `RELEASES.productGoals`). Report `docs/research/product-metric-goals.md`.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — What's next: research, competitors, feature specs and draft scripts (U248, J337)

Admin → Overview → What's next (staging, `RELEASES.whatsNext`): internal findings read live from readiness, simulation quality, the feature review and the chapter model; a 12-competitor parity heatmap (cards on phones) with sources; whitespace; seven Now/Next/Later features with full specs in drawers; nine draft scripts built from the wellness simulator's AKP 3.0 picks and media, with Copy. Report `docs/research/whats-next-2026-12.md`.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Before/after screenshots in the version dialog (U247, J336)

The "What changes in Version N" dialog (StagingBar picker) shows a swipeable before/after carousel under the intro when a version has previews: screen name, caption, a Before / After toggle on phones and both side by side on desktop, lazy images, keyboard and screen-reader support, and Cancel / Switch kept in view. "Before" is the version you are switching from when it was captured, otherwise the previous version. v8 and v9 have previews; other versions show the dialog as before. New 402px WebP shots in `public/versions/v7–v9/`, not precached.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Wellness simulator v2: media and sound script (U246, J335)

Admin → Wellness simulator gains a Media and sound script section: per chapter the voice, music (BPM, key, instrumentation), ambience and image, a four-lane timeline, and a timestamped draft template script personalised by the criteria and the safety flags, with a bundled reference sound and Copy / Download .txt. Pure tested module `src/admin/data/wellnessSimMedia.ts`.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Daily check-in after the first message; v9 Create community back; v9 Progress analytics (U245, J334)

Every version with the daily check-in: the sheet no longer opens right after sign-in; it opens after the first message sent in the chat that day, at most once a day. Design v9 (staging only): Create has Recent and "For you, from the community" back, exactly as v8; Progress adds analytics under the journey card (a headline with a weekly change, the state shifts with bars, how you feel by chapter with a forecast and its likely range, and What helped), read from the AI brain's model and labelled Example until there are check-ins.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Design v9: simplicity (U244, J333; A93)

New design version v9 = v8 + simplicity (`RELEASES.uiV9`, staging only): onboarding in three questions, no coins, one Progress view with Plan and Data sources behind More, sharing only from the journey story, Create as one field, Discover as stories and one shelf, and about two thirds fewer words on the main screens (678 → 224 at 402px). v1–v8 unchanged. Admin → v9 before / after; copy log in `docs/research/v9-simplicity.md`.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Proactive chat mock (U243, J332; A94)

Design v8+ (`RELEASES.proactiveChat`, staging only): the chat opens with Aurelia speaking first — what the connected Data sources noticed (example readings, chips with sparklines and source marks), one sentence of meaning, two or three sessions to play from the sleep StateFlip's AKPs with why and minutes, and quick replies. States: no sources, one, several, dismissed. `GET /me/proactive` described in API contract v2 Apps.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — AKP 3.0 visual redesign (U242, J331)

Admin → AKP 3.0 gets a hero with the thesis and four headline figures, one colour and icon per function, tier, severity and status, a tier donut and stacked bars, before/after cards with deltas, concern cards with a fixed/partly pill, a severity-coloured red-team list and a coloured knowledge tree. Long text moved into a drawer and disclosures; nothing removed. Version chip v4.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — Design system catalogue lists CollectibleCardV8 (U241, J330)

`catalogue.test.ts` was red on `web_app`: `wellness/CollectibleCardV8.tsx` had no catalogue entry. Added it beside JourneyV8. No behaviour change.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-09 — AKP 3.0 JSON export, orphans mapped by meaning, clusters matched by meaning (U240, J329)

The AKP 3.0 records ship as a JSON export with a JSON Schema (`npm run build:akp-export` writes `public/data/akp3.json` and `akp3.schema.json`; a test checks them against a fresh build), with Download JSON / Schema links on AKP 3.0 and the Dashboard. The 383 orphans are compared by meaning with every StateFlip and sub-branch: 119 are mapped (score kept, labelled similarity), 264 retired as dormant. Simulation quality matches fallback persona clusters by meaning too (31 agents; still 66). AKP backend readiness 84 → 95, model thinking readiness 65 → 67. The AKP 3.0 fingerprint moved from 3b4c9367 to c75bfc19 because 119 rows changed tier; no id or name changed.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — Simulation quality on the Dashboard; AKP 3.0 "What is better than before" (U239, J328)

The AI brain Dashboard gets a third headline number, simulation quality (66): how satisfied 1,000 simulated persona agents are with their recommended StateFlip and chapters, on fit to the need, effort, safety, perceived progress and would-continue, with a breakdown per persona type, the weakest types and what would raise it. Labelled simulated, not real users, and counted in neither readiness number. AKP 3.0 opens with a like-for-like comparison against 2.1, the backend score of 84, the business owner's earlier concerns with what 3.0 changes, and what is still open.
### 2026-12-09 — Wellness simulator (U238, J327)

New admin page Wellness model → Wellness simulator (staging only, `RELEASES.wellnessSim`): criteria or a persona v5 preset in, StateFlips, AKP 3.0 picks, chapter plan, journey with a v8 phone preview, simulated outcome range and safety notes out. Pure model `src/admin/data/wellnessSim.ts` with tests.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — Feature review page; v8 before / after hidden from the menu (U237, J326)

New admin page Overview → Feature review (staging only): a simulated, two-round review of the consumer app's features by six personas from persona set v5 with the AI brain's models, a feature × persona heatmap, the features needed and why (priority, evidence, funnel target, effort, backend dependency) and improve / build / remove. The v8 before / after page is no longer in the menu; its address still works.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — Cold-start handoff snapshot (U236, J325)

Docs only. New `docs/HANDOFF-AI-2026-12-09.md`, a self-contained snapshot another AI can read cold: orientation, standing rules, workflow, release flags, design versions and the production mapping, the admin today, consumer v8, the business owner's requests ledger, open work (including three paused local WIP branches that must be redone from their descriptions), traps, verification recipes and file paths. HANDOFF §4 is rewritten current through U235 and AI-KNOWLEDGE is brought up to date.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (docs only).

### 2026-12-09 — Denser admin, two readiness numbers, two-level menu (U235, J324)

The admin is tighter everywhere through the shared reading primitives (smaller section gaps and card padding, headings over a rule). The AI brain Dashboard is a dense multi-column view with two headline numbers: model thinking readiness 65 and production readiness 2, which share no part. The admin menu is two levels, with an icon on every page.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — Roadmap v2: six views, phone-first (U234, J323)

Roadmap v2 at /admin/roadmap (staging, RELEASES.roadmap): six views behind a sticky, horizontally scrolling switcher remembered in ?view= (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). Timeline = desktop Gantt with the critical path outlined and arrowed, a vertical timeline below lg (phases stacked, gates as markers, branches as indented forks). Added budget ranges and hiring by role and week per phase, gate KPIs with the branch-below line, what we will not do, RACI-lite per workstream, 20 dependencies and the critical path, a go-to-market plan per phase (positioning, channel plan with budgets, pricing experiments, content themes, launch moments, partnerships, brand/PR), a worst-case decision tree (trigger, early warning, contingency, time and cost impact, owner role, next fork), a month-by-month table with blocked-by, and targets per phase. Says the Backend API Plan v2 PDF has not been read. Tables stack as cards on a phone; nothing under 13px; no page overflow at 402 (measured). Version chip v2.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — AKP readiness is now readiness for the backend team (U233, J322)

AKP readiness on the AI brain Dashboard no longer counts expert review or evidence. It now asks whether the backend team can load and use the AKP knowledge base: ten checks on the records (schema, unique ids, naming, orphans, taxonomy, duplicates, StateFlip coverage, a JSON contract, a version fingerprint, chapter data). The score is 84; what to do next is add a JSON export with its schema, write chapter plans beyond sleep and map the 383 orphans. Review, evidence, a safety list and chapter content input sit in a collapsed validation checklist that does not count, and a small block says what AKP covers. The overall real readiness moves from 4 to 14 (design 49). Dashboard v3.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — Roadmap proposal in the admin (U232, J321)

Asked for by the product owner for the business owner: a roadmap proposal at Admin → AI brain → Roadmap (staging only, `RELEASES.roadmap`), with the same text in `docs/research/aurelia-roadmap-proposal.md`. It covers where we are (real 4 / design 49), four phases with week ranges, team assumptions, exit criteria tied to the funnel targets and readiness, and go / no-go gates. A swimlane timeline (product and backend, AI brain, content and suppliers, marketing and growth) has a worst-case branch forking from each gate. It also has marketing per phase with personas, risks and assumptions, seven decisions and the next two weeks.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — Admin typography, API Hub 4-up, Dictionary cards, AKP readiness (U231, J320)

The admin keeps Source Sans 3 and gets a real type scale: 32/40 page titles, 22–24 section titles, 18 card titles, 16/1.6 body, 14 secondary, 12px only for small-caps labels, tabular figures, and nothing readable under 13px (text-11/12 now render 13px in the admin). Sidebar and header are crisper (15/14px rows, AA muted ink, 48px header). Drawers open with an icon beside the title. API Hub tiles are exactly 4 a row on desktop with wrapping titles and a vendor initial on every supplier row. The Dictionary is cards with topic chips in a sticky search bar, a drawer with where it is used and related words, and the AKP 3.0 words. The Dashboard says what the real number counts, explains how 4 is reached, and shows AKP readiness after the hero (real 13 / design 65, the Knowledge base score, counted once).

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

### 2026-12-09 — v8 "For you" as a real card stack (U230, J319)

The v8 "For you" deck now shows up to three real collectible cards behind the top one, each offset down and right, tilted 3-4deg, scaled 0.96/0.92/0.88 and dimmer, with their gold ribbons and a soft shadow between layers; when the top card is swiped the next one moves forward, and reduced motion keeps the static fan. Branches: `web_app`, `admin_cms` (staging only, v8). Not `web_prod`, not `mobile_app`.

### 2026-12-09 — v8 cards in Aurelia's own story style (U229, J318)

The v8 collectible cards, "For you" deck and "Your journey" story keep their interaction but drop the Wrapped look: a gold-foil top ribbon with the Aurelia mark and the phase colour instead of the iridescent side band, dawn-to-night gold/espresso skies with a soft light leak and the constellation motif instead of rainbow bands and grain, Mulish with calm weight contrast, brand-gradient Play and a cream Share pill. v8 only. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (v8 is a web staging experiment).

### 2026-12-08 — v8 For you as collectible flip cards, Wrapped-style story (U228, J317)

"For you" is a fanned deck of collectible flip cards (iridescent "AURELIA · FOR YOU · #N" band, circular cover, heavy title, small-caps stats; back with why, facts, power and top track) on a dark grain panel with a white Play pill; "Your journey" gets grain gradient backgrounds per card, huge numbers, back/sound on top, Next ↓ and Share this story. v8 only. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (v8 is a web staging experiment).

### 2026-12-08 — AI brain Dashboard: real-market readiness (U226, J315)

New Admin → AI brain → Dashboard (`/admin/brain-dashboard`, first in the group, staging only via `RELEASES.brainDashboard`). Readiness model in `src/admin/data/brainReadiness.ts`: real 4 / 100, design 49 / 100, Prototype; ten dimension tiles with drawers, blockers by impact, overview of everything, trend. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (admin only).

### 2026-12-08 — API Hub v6: the middle ground (U227, J316)

Compact task tiles (32px icon, 16px title, 24px count, what the task does, the default with its cost per chapter, status counts; ~241 × 166 at 1280), an "All suppliers" table grouped by task (rows open the supplier drawer), and the matrix and tournament cards with one sentence and key values each. Every field still reachable (tested). Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (admin only).

### 2026-12-08 — API Hub v5: tiles and one drawer (U225, J314)

Title, one line and seven task tiles (icon, colour, supplier count, planned default); suppliers, the full supplier card, the function matrix and the tournament simulation in one drawer; notes behind an "i" pop-over; nothing removed (tested). Words above the fold 160 → 58 at 402px. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (admin only).

### 2026-12-08 — Admin reading pass: API Hub, Dictionary, Personas (U224, J313)

Reading primitives in `src/admin/components/read/`; the three pages lead with key facts and one sentence, then rows that open drawers; nothing removed (tested). Roast and next pages in `docs/research/admin-reading-roast.md`. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (admin only).

### 2026-12-05 — StateFlip depth: slider dynamics for every StateFlip, cost per chapter, metric lines by week (U217, J304)

Staging only (`RELEASES.stateFlipDepth`): a trajectory chart with sliders for any of the 125 StateFlips (StateFlips → Any StateFlip and each drawer), each chapter's cost and predicted uplift with today vs the repetitions proposal, and the Cost report's three metric lines by chapter or calendar week. Views only; the live model's numbers are unchanged and pinned by a snapshot test.
### 2026-12-08 — Design v8: the app as cards, simple copy, wired to MVP targets (U222, J311)

Staging only (`RELEASES.uiV8`): Progress → Journey opens a Spotify-Wrapped-style “Your journey” story (chapters in, sleep score 25 → 32, 11% of the way, what helped most as a flip card, Next up with Play, Share) and a For you deck of swipe cards (next chapter, a technique, related StateFlips). Plan and Data sources keep their functions with far fewer words. Each feature names its Product metric, an assumed uplift and the AI brain’s target, in the version dialog and on Admin → v8 before / after. v1–v7 unchanged; not on production.

Branches: `web_app`, `admin_cms`.
### 2026-12-08 — AKP 3.0 after a red team, on staging (U223, J312)

A red-team roast of AKP proposal 2.1 (`docs/research/akp-red-team.md`, 14 findings) and AKP 3.0, its final structure, as a view over the live catalogue: Admin → AI brain → AKP 3.0 (`/admin/akp-3`). Core 1,549 / extended 1,415 / dormant 1,094; naming v2 adopted; evidence and review fields; Business in 16 dimensions; Marketing inside Brand; Phase. With `RELEASES.akp3` (staging only) the old proposals leave the menu and redirect, and AKPs, Explorer, Insights and Big picture show 3.0 ids and names. The AKP data is unchanged.

Branches: `web_app`, `admin_cms`. Not `web_prod`, not `mobile_app` (admin only).

### 2026-12-05 — AKP Explorer on staging (U218, J305)

Admin → AI brain → AKP Explorer: the whole AKP catalogue as a filterable graph (media, layer, function, source, StateFlips served, connection type) with stat tiles, minimap and saved snapshots; an AKP Health Monitor; and the catalogue's version history with a version diff and per-AKP ids. Staging only (`RELEASES.akpExplorer`); /admin/akps unchanged.

Branches: `web_app`, `admin_cms`.

### 2026-12-05 — Next steps for the AI brain and Admin; report rebuilt (U216, J301)

Docs only: research on the next steps toward MVP market-fit validation (12-week, 3-phase plan to a real pilot) and the AKP 2.1 report rebuilt from the latest data with an AI-suppliers page and a closing section on what comes next (24 pages). Nothing in the app changes.

Branches: `web_app`, `admin_cms`.

### 2026-12-05 — Brand analysis in the API Hub (U215, J300)

Brand × Analysis and Embeddings filled; Business analysis adds CAC/LTV.

Branches: `web_app`, `admin_cms`.

### 2026-12-04 — Handoff made complete and current (J292)

Docs only: HANDOFF gets a "Start here for a new agent" checklist and a rewritten §4 (branches, what is live, every RELEASES flag, admin page inventory, open work, waiting on whom); AI-KNOWLEDGE rewritten around the standing rules, people, vocabulary, key numbers and traps. Branch lines below corrected to what reached `web_prod`.

Branches: `web_app`, `admin_cms`.
### 2026-12-05 — AKP 2.1 report for the business owner (U214, J299)
Docs only: a 20-page PDF (and its HTML) explaining AKP 2.1 and everything the business owner asked before, with colour charts, built by a generator in `scripts/report/` from numbers computed out of the data modules. The app does not change.
Branches: `web_app`, `admin_cms`.

### 2026-12-05 — AKP Insights on staging (U213, J298)
Admin → AI brain → AKP Insights (staging only): for sleep, what it takes one person (from the model), which AKPs drive the uplift and by how much (modelled attribution), AKPs per chapter across the five media, the AKP journey by phase, the causal network as chapters move, and how the AI Judge picks and finds synergies. Live pages unchanged.
Branches: `web_app`, `admin_cms`.

### 2026-12-05 — v6 Data sources: real brand logos (U209, J293)
Design v6 (staging only): Apple Watch and Google Calendar show their real logos (Simple Icons, CC0); Oura Ring and Whoop, not in Simple Icons, keep a glyph on a black tile. v1–v5 unchanged.
Branches: `web_app`, `admin_cms`.
### 2026-12-05 — Prepared for approval: feature analysis on 2.1 and buyer agent v3 (U212, J296)
Two more hidden packages at /admin/next: the minimum viable feature set and AKP readiness redone under AKP 2.1 with buyer agent v2 evidence (same set; 458 AKPs needed against 339), and buyer agent v3 prepared on persona set v5 (29% vs v2's 30%, $70). Live pages and data unchanged.
Branches: `web_app`, `admin_cms`.

### 2026-12-05 — Prepared for approval: naming v2 and the chapter model (U211, J295)
A hidden admin hub at /admin/next (no menu entry) with two packages ready for the business owner's yes: universal naming v2 (2.1 ids and fixed names for every AKP, computed beside the live catalogue, which stays unchanged) and the chapter model explained, with the repetitions proposal beside today's model.
Branches: `web_app`, `admin_cms`.
### 2026-12-05 — /simulator: how Aurelia works, for clients and investors (U210, J294)
An unlinked page, reachable by URL only (behind the site lock, noindex): four cases built from the model step through what the person sees and what Aurelia processes, with the end state and the whole system. On both sites through `RELEASES.simulator`.
Branches: `web_app`, `admin_cms`.

### 2026-12-04 — No internal notes on reader pages (U208, J291)

Proposal 2.1 no longer shows the "Message to send" draft.

Branches: `web_app`, `admin_cms`. Not `web_prod` yet (on request).

### 2026-12-04 — Persona set v5, made from the Audience CNN clusters (U206, J289)

1,000 people generated from the business owner's 195 clusters (allocated by segment share and his Entropy Gain / Utility Index, 4–7 each), with onboarding answers that place each back in its type, his or drafted states, two StateFlips, a buyer side and his/ours/computed per field. /admin/personas gets a v4 ↔ v5 switch (v5 default on staging) and "What changed from v4". Set v4 untouched. Staging only (`RELEASES.personasV5`).

Branches: `web_app`, `admin_cms` (staging only, `RELEASES.personasV5`; not `web_prod`).

### 2026-12-04 — AKP proposal 2.1: titles answer his five questions, colour and icons (U207, J290)
Section titles are the answers (Business 18 dimensions; Script 1,147 AKPs in 4 layers; inside Music, Image, Video and Voice; 9 prompt slots; script and video build for sleep chapter 7). One colour per function, layer, diff mark and script phase; Lucide icons per section, function, media and build step; long text behind More. Before → after unchanged.

Branches: `web_app`, `admin_cms`. Not `web_prod` yet (on request).

### 2026-12-04 — Admin audit: nothing that has no meaning or confuses (U204, J283)

31 issues across the admin, 22 fixed: no internal ids or file names in reader text, stale "staging only" lines, counts that disagreed (Wellness 2,180/2,338, reviewed 1/0), Competitors in the Reports rail, sample-data note in the operations Help. Report: `docs/research/admin-audit-2026-12-04.md`.

Branches: `web_app`, `admin_cms`, `web_prod` (J285; live on production after the Vercel redeploy, J287).

### 2026-12-04 — AKP proposal 2.1: like-for-like before → after (U205, J284)

Q&A block removed. Before → after now uses 2.0's frame on both sides: 4 levels, 26 dimensions → 4 levels + sub-branches, 39 dimensions (26 − 5 + 18), + Sub-branch in the level chain, the four trees + Analysis marked deeper / changed / unchanged. Build and Defaults sit below as reference.

Branches: `web_app`, `admin_cms`, `web_prod` (J285; live on production after the Vercel redeploy, J287).

### 2026-12-04 — API Hub status wording (U203, J282)

"In use (model default)" → "Planned default · not connected".

Branches: `web_app`, `admin_cms`, `web_prod` (J285; live on production after the Vercel redeploy, J287).

### 2026-12-04 — AKP proposal 2.1 reads on a phone; example script (U201, J278)

The AFTER · 2.1 card shows Wellness, Business, the build flow and the defaults inline; BEFORE folds to one line on a phone. New example script for sleep chapter 7 (`exampleScript.ts`), also on How a session is built.

Branches: `web_app`, `admin_cms`, `web_prod` (J280).

### 2026-12-04 — Build time in the admin header (U202, J279)

The "Updated" chip shows date and time.

Branches: `web_app`, `admin_cms`, `web_prod` (J280).

### 2026-12-04 — Admin work released to production (U200, J276)

Help drawer, Big picture, AKP Tree/Pipeline, proposal 2.1, Chapters and Coach Planner (admin), personas with Audience CNN, version tags, Competitors, API Hub, buyer agent v2, Command Center: on for production. v6/v7 (mobile) stay staging.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-04 — Buyer agent v2 with versioning (U197, J270)

/admin/reports/buyer-agent gets a v1 ↔ v2 switch. v2 simulates 975 buyers (195 Audience CNN clusters × 5 v4 personas) with a problem StateFlip, time to flip, a buyer emotional state and a competitor-anchored price; it answers buy/price, offer (B2C, B2B seat, B2B2C), objection and margin, and ranks clusters and segments by margin × likelihood. "What changed from v1" panel; v1 unchanged. `RELEASES.buyerAgentV2`.

Branches: `web_app`, `admin_cms`, `web_prod` (flag on since U200, J276).
### 2026-12-04 — AKP proposal 2.1 (U199, J275)

/admin/akp-proposal-2-1: the business owner's four questions answered (Wellness third level, 18 drafted Business dimensions, how a session is built, defaults, WhatsApp message). Reached `web_app` and `admin_cms`; `web_prod` with the flag on since U200 (J276); not `mobile_app` (admin only).

### 2026-12-04 — Command Center (U198, J271)

Admin → AI brain → Command Center: MVP targets, the minimum viable feature set chosen over the AKP-backed features with budget and weight sliders, AKP readiness and launch blockers. Simulated. `RELEASES.commandCenter`.

Branches: `web_app`, `admin_cms`, `web_prod` (flag on since U200, J276).
### 2026-12-04 — API Hub and AI-model tournament (U196, J269)
Admin → AI brain → API Hub: every AI model supplier per task (list price with source, pipeline step, status, integration checklist, per-function usage), then the AI-model tournament as a labelled simulation with a quality vs cost slider and its effect on cost per chapter and per StateFlip. Staging only, `RELEASES.apiHub`.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).

### 2026-12-04 — Competitors report and Google Analytics research (U195, J265)

Admin → Reports → Competitors: Calm, Headspace and Waking Up against Aurelia (summary, table, cards, what it means), with a Google Analytics note; research docs in `docs/research/`. No analytics tag added. Staging only, `RELEASES.competitorsReport`.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).

### 2026-12-04 — Audience CNN on Personas, version tags (U194, J264)

/admin/personas opens with the business owner's Audience CNN workbook (5 segments, 195 persona clusters, 139 behavioural states, 15 onboarding questions, 11 script examples) as a node tree, cluster list and drawers; our mapping to dimensions, identity traits, business segments, v4 situations and StateFlips is marked "ours, to review". Admin page headers get a version chip (VersionTag) with history from `elementVersions.ts`. Staging only, `RELEASES.audienceCnn` and `RELEASES.elementVersions`.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).

### 2026-12-04 — Big picture level labels, chapter, DOJO, term map (U193, J262)

/admin/big-picture: every tree names its levels (column heads on desktop, small caps on mobile) and groups siblings on tinted bands; new trees for one chapter and for DOJO (the business owner's knowledge workbook → SF-PHY-01 steps → lead AKPs); a term map of 12 more words linked to their admin pages. Staging only, `RELEASES.bigPicture`.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).

### 2026-12-04 — Big picture node trees (U192, J260)

/admin/big-picture gains node-and-branch trees: the whole system, one StateFlip (stages → chapters → driver AKPs) and Dimension. Staging only, `RELEASES.bigPicture`.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).

### 2026-12-04 — Admin Big picture page (U191, J259)

New /admin/big-picture: the vocabulary as diagrams (chain, word cards, score bar, layer, dimension, whole system). Staging only, `RELEASES.bigPicture`.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).


### 2026-12-04 — /admin/akps fixes (U190, J253)

StateFlip picker split into group then StateFlip; panning the AKP graph no longer crashes the page; the rail lights only Brand AKPs or only AKPs depending on `?family=brand`. Bug fixes, no flag.

Branches: `web_app`, `admin_cms`, `web_prod` (J276, U200).


### 2026-12-04 — Admin Help drawer (U189, J252)

Help button in the admin header opens a per-page explanation drawer (staging only, `RELEASES.adminHelp`).

Branches: `web_app`, `admin_cms`, `web_prod` (flag on since U200, J276).


### 2026-12-04 — Approval and decision sections hidden (U188, J249)

Proposal 1.0/2.0 and v6/v7 before/after pages no longer show "Ready for your approval" or "Your decisions" (`RELEASES.approvalSections` = false).

Branches: `web_app`, `admin_cms`, `web_prod` (J250).


### 2026-12-04 — Latest update date in the admin header (U187, J248)

Admin header shows "Updated <date>" from the build time, also on phones.

Branches: `web_app`, `admin_cms`, `web_prod`.


### 2026-12-04 — Media frameworks on production (U186, J247)

`RELEASES.mediaFrameworks` switched on for production, on request.

Branches: `web_app`, `admin_cms`, `web_prod`.


### 2026-12-04 — Media production frameworks (U185, J246)

/admin/session-builder (staging only): Voice → Music → Image → Video → Assembly after Script, a Production Brief per chapter (sleep ch7), supplier fan-out, assembly timeline, Wellness/Brand toggle; FOR-BACKEND §1.11 contract draft.

Branches: `web_app`, `admin_cms`.


### 2026-12-04 — AKP work on production (J245)

Production now carries U182–U184 AKP data: 4,058 AKPs (PathAtlas + Brand workbook), canonical 2.0 tree with B2C/B2B inside Business, fixed proposal 2.0 with the approval block. UI views (Tree/Pipeline, v6, v7, Chapters) stay off on production.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-04 — AKP proposal 2.0 fixed, Business dimensions, AKP data on production (U184, J244)

Proposal 2.0's BEFORE is now exactly proposal 1.0's AFTER (same components, the 1.0 snapshot of 3,106). The 2.0 knowledge tree the business owner liked is the structure everywhere, every branch with a count; inside each Business branch sits B2C / B2B / B2B2C / Shared. A "Ready for your approval" audit tops the 2.0 page. The imported AKPs (PathAtlas, Brand workbook) move to their own flag `akpImportData`, on for production; the Tree / Media pipeline views stay staging only. Branches: `web_app`, `admin_cms`; reaches production with the next `web_prod` fast-forward (parent's push). `mobile_app` not affected.

### 2026-12-03 — Chapter time model and the Coach Planner, design v7 (U182, J243)

Chapters get time: AI-made minutes, listens per chapter (mood 1, habit 2, skill 2–3), listening minutes and days to flip, on Admin → Chapters (Time) and as Minutes · Listens · Days on the StateFlips list (all 125, model estimates). New staging-only design v7 (= v6 +): Progress → Plan, the Coach Planner with up to 3 StateFlips in parallel, game plans from the model, a two-week calendar, a daily check-in and a re-plan from predicted vs actual. Admin → v7 before / after. v1–v6 unchanged; v7 not offered on production. Mobile (Flutter) not changed.

Branches: `web_app`, `admin_cms`.

### 2026-12-03 — AKP update: PathAtlas, Brand workbook, knowledge tree, media pipelines (U183, J242)

Staging only (`RELEASES.akpUpdate`): 952 imported AKPs (PathAtlas 737 under Wellness, Brand workbook 215), 34 drafted Brand AKPs marked superseded, /admin/akps Tree and Media pipeline views, Path steps 5–7 restated. Branches: `web_app`, `admin_cms`. Not `web_prod` (stays at 500b2f6); `mobile_app` not affected (admin only).

### 2026-12-03 — Universal AKP naming on production (J241)

Production now carries U181: every AKP has a universal id, function, dimension and layer; /admin/akps uses them.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-03 — Universal AKP naming (U181, J240)

Every AKP now carries the universal naming beside its old fields: uId (like WL-MET-012), function, dimension, layer, media and its old id. /admin/akps, the graph, the sleep chapter, Chapters, the AI brain overview, the Dictionary and the CSV/xlsx export use the universal names; old names stay one click away. Nothing renamed or removed.

Branches: `web_app`, `admin_cms` (production push by the parent session on request).

### 2026-12-03 — AKP proposal 2.0 on production (U180, J239)

/admin/akp-proposal-2 is live on production for the business owner to review.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-03 — Design v6: Data sources and Progress analytics (U178, J237)

New staging-only design version v6 (= v5 +): Data sources as one compact list with a connect sheet, a synced summary (example readings) and an in-chat permission card pattern; Progress analytics read from the AI brain's sleep StateFlip plan, labelled as an example until the first check-ins. Admin → Reports → v6 before / after for sign-off. v1–v5 unchanged; v6 not offered on production.

Branches: `web_app`, `admin_cms` (not `web_prod`: it stays at ee734c5).

### 2026-12-03 — AKP proposal 2.0 (U179, J238)

New /admin/akp-proposal-2: proposal 1.0 before → 2.0 after, with the business owner's feedback (universal naming Function → Dimension → Layer → AKP, a knowledge tree per function, Brand media for marketing, before/after rule) and decisions D1–D11. Proposal 1.0 unchanged.

Branches: `web_app`, `admin_cms` (not `web_prod`: it stays at ee734c5 until the next requested push).

### 2026-12-02 — Production release (J236)

Production now carries U177: the simpler before/after AKP proposal page.

Branches: `web_prod`.

### 2026-12-02 — AKP proposal made simpler (U177, J235)

/admin/akp-proposal now shows Before → After at a glance (structure, build steps, one AKP), what stays, and D1–D7; the detail sits in one collapsed Details.

Branches: `web_app`, `admin_cms` (not `web_prod`: it stays at b23b48a until the next requested push).

### 2026-12-02 — AKP proposal on production (U176, J234)

/admin/akp-proposal is live on production for the business owner to review.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-02 — Landing v4 on production (U175, J233)

/landing4 is live on production.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-02 — AKP proposal page (U174, J232)

Admin → AI brain → AKP proposal: the business owner's simplification ask as a proposal (4 functions + Analysis, one AKP shape, 16 steps → 8). Existing AKP system unchanged. Staging only (`RELEASES.akpProposal`).

Branches: `web_app`, `admin_cms`.

### 2026-12-02 — Retreat landing v4: Aurelia brand + Justine (U173, J231)

/landing4: v1's Night to Dawn with the Aurelia palette, mark, gradient CTA and an app glimpse, plus Justine's real photo (Meet Justine section, guide chip). Staging only (`RELEASES.retreatLandingV4`); v1–v3 unchanged.

Branches: `web_app`, `admin_cms`.

### 2026-12-01 — Production release (J230)

Production now carries U172: meditation photos on /landing1–3.

Branches: `web_prod`.

### 2026-12-01 — Landings: meditation-led photographs, own set per page (U172, J229)

17 new AI-generated photos on /landing1–3: each page its own set, Justine's three slots hold labelled stand-ins ("Illustrative · not Justine · real portrait to come"), stronger wash under v1's Apply. Staging only.

Branches: `web_app`, `admin_cms`.

### 2026-12-01 — Production release (J228)

Production now carries U169–U171: Recreate above the tab bar, challenges hidden, landing photos. Chapters stays staging only.

Branches: `web_prod`.

### 2026-12-01 — Retreat landings with AI-generated photographs (U171, J227)

/landing1–3 use 20 AI-generated images (`public/landing`, illustrative): v1 night-to-dawn photo backdrop following the scroll, week-card photos, thirty mats, morning tea; v2 black-and-white plates; v3 photo bands, card photos, journal thumbnails, coast behind the waitlist. Justine stays a placeholder. Photos are runtime-cached, not precached. Production stays at U168 until asked.

Branches: `web_app`, `admin_cms`.

### 2026-12-01 — Chapters in the admin (U170, J226)

Admin → AI brain → Chapters (`/admin/chapters`): the chapter as the one unit (progress, learning, cost, habit). Shared contract `chapters.ts` (five layers with AKPs and cost, draft prompt, check-in) and the Coach Planner (`gamePlan`, `replan`); journey, anatomy, cost and simulator visuals; contract in FOR-BACKEND §1.10. Staging only (`RELEASES.chapters`).

Branches: `web_app`, `admin_cms`.

### 2026-12-01 — Recreate above the tab bar; challenges hidden for the MVP (U169, J225)

Session details' Recreate bar sits above the v4/v5 tab bar on phones (safe area included). Challenges are off for the MVP behind `RELEASES.challenges` (Explore card and challenge notifications hidden in every version; routes and admin stay). Staging only.

Branches: `web_app`, `admin_cms`.

### 2026-12-01 — Retreat landing on production (U168, J224)

/landing1–3 now on production too.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-12-01 — Retreat landing wireframes (U167, J223)

Three lo-fi landing directions for the free 8-week retreat at /landing1, /landing2, /landing3, staging only behind `RELEASES.retreatLanding`.

Branches: `web_app`, `admin_cms`.

### 2026-12-01 — Desktop alignment fixes (U166, J222)

Explore's title, headings, live map and See All share one 960px column; chat chips align with the composer; the session card's play glyph is centred. Desktop (lg) only. Production fast-forwarded on request, which also carries U164 (flagged off there) and U165.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-29 — Every sleep chapter and its AKPs (U165, J221)

StateFlips → Sleep lists chapters 1–42: score, uplift, way to 85 and the five AKPs behind each.

Branches: `web_app`, `admin_cms`.

### 2026-11-29 — Buyer test list (U164, J220)

The Buyer agent report lists every test with a drawer of what it was made of and what changed.

Branches: `web_app`, `admin_cms`.

### 2026-11-29 — Production release (J219)

Production now carries U155–U163: rail, dark mode, visual AI brain, one model, Foundation 1,000, Dictionary.

Branches: `web_prod`.

### 2026-11-29 — Dictionary (U163, J217)

AI brain opens with a dictionary of its words, with icons and examples.

Branches: `web_app`, `admin_cms`.

### 2026-11-29 — Foundation P0 fixes (U162, J216)

Every page reads chance, chapters and cost from one model; Foundation 1,000 defined; delivery sheet rewritten.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Dark mode, page wording, visual AI brain (U161, J216)

Every admin and wiki text passes contrast in light and dark; AI brain pages open on a headline and a diagram.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Operations sections in the rail (U160, J216)

The four operations groups are rail sections of their own under a sample-data divider.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — AKPs page (U159, J215)

AKPs have their own page under AI brain.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Back office (U158, J213)

The eighteen sample-data modules moved from the rail to one Back office page grouped by job.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Rail icons (U157, J212)

Every page in the admin rail has its own icon.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Rail hierarchy (U155, J211)

Section headings and their pages now read as two levels; no page shares its section's name.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Wellness Map rename; production release (U154, J210)

Healing Map is now Wellness Map and How Aurelia heals is How Aurelia works. Production now carries U150–U154.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-28 — Remaining UX fixes (U153, J209)

Clearer cost labels, a table of contents on StateFlips, a searchable StateFlip picker and better AKP search.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — UX recheck (U152, J209)

The admin confirms every AKP change, finds pages by what they hold, and opens with a reading order for first visits.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Every report readable (U151, J208)

Every report and analysis page opens on what it is for, its conclusion and its sources.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — AKP v2 and buyer test 9 (U150, J208)

The AKP catalogue grows to 3,106 across all five brain functions and can be downloaded as xlsx or CSV; buyer test 9 shows each person their first chapter.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Editable AKPs and graph map (U149, J207)

Admins can add, edit, link and revert AKPs, with the changes shared across the deployment; the AKP graph zooms, pans and follows a StateFlip's path.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-28 — AI brain, buyer test 8, Your asks (U147, J206)

AI brain shows the five functions with their chance to reach the MVP targets and a ranked feature list; buyer test 8 offers each person a journey for their own StateFlip; Start here lists every ask.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — Session builder and therapeutic funnel (U148, J206)

AI brain gains How a session is built and the Therapeutic funnel; the wiki gains the assumptions ledger and claims policy.

Branches: `web_app`, `admin_cms`.

### 2026-11-28 — AKP graph and cost per StateFlip (U145, J206)

StateFlips each have their own steps and people; the AKP catalogue has an interactive relationship graph; the Cost report lists cost per StateFlip.

Branches: `web_app`, `admin_cms`.

### 2026-11-27 — Report sources and API healing model (U146, J206)

Every report ends with its data sources; the buyer summary is short; the API contract describes StateFlips and AKPs; metric lines and the business owner's thesis page added.

Branches: `web_app`, `admin_cms`.

### 2026-11-27 — Released to production (U144, J205)

Therapeutic map, Healing Map, Report metrics, StateFlips and the new admin menu are now on production too.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-27 — Tidy admin sidebar (U143, J204)

On staging the admin rail is shorter and calmer: four sections, only the current one open, one style for every row.

Branches: `web_app`, `admin_cms`.

### 2026-11-27 — Admin nav v2 and Summary | Detail (U142, J203)

On staging the admin menu is regrouped around the AI brain and 13 pages open on a one-screen summary with the full detail a tab away.

Branches: `web_app`, `admin_cms`.

### 2026-11-27 — 125 StateFlips and draft AKPs (U141, J203)

StateFlips lists 125 bad-to-good goals and a draft catalogue of 1,046 AKPs; personas gain a wellness identity.

Branches: `web_app`, `admin_cms`.

### 2026-11-27 — StateFlips and How Aurelia heals (U140, J202)

Product lab gains StateFlips (staging only): the sleep StateFlip, transparent formulas and a cohort graph; the wiki gains How Aurelia heals.

Branches: `web_app`, `admin_cms`.

### 2026-11-27 — Reading font for wiki and admin (U139, J191)

Wiki and admin use Source Sans 3 with darker secondary text; the app keeps Mulish.

Branches: `web_app`, `admin_cms`.

### 2026-11-26 — Persona current condition (U138, J190)

Persona set v4 carries a five-dimension current condition, readiness and support, shared by the buyer agent and the cost model.

Branches: `web_app`, `admin_cms`.

### 2026-11-26 — What changed and why (U137, J189)

Buyer agent results explain every headline change between runs: offer, panel and rules effects, with the personas that flipped.

Branches: `web_app`, `admin_cms`.

### 2026-11-26 — Retreat AI cost $3.12 (U136, J188)

The spec offer's AI cost per buyer is $3.12 (24 × $0.13) in the retreat model and the wiki; Report metrics has no mismatch left.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Report metrics (U135, J186)

Reports gain Report metrics (staging only): every headline number recomputed from its data, with trend and quality.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Persona set v4 (U134, J185)

Admin Personas default to set v4: 1,000 realistic people with age, mental-state scenarios and wellness condition. Sets v1/v2 unchanged.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — B2B2C diagrams (U133, J184)

The B2B2C report and wiki show how the channels work as diagrams.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Buyer visuals, therapeutic and healing maps, B2B2C round 2 (U130–U132, J183)

The buyer agent report is now charts. Product lab gains the Therapeutic map and the Healing Map (staging only). B2B2C round 2 adds the feature list and a report.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Reports overview and drawers (U129, J182)

One page shows how sources feed tests, decisions and versions. Every report states its goal, and details open in a drawer. UX feedback moves into Reports.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Lighter funnel; reports in plain language (U127, U128, J180, J181)

The Business funnel shows less text. The reports read for someone with no background: plain headlines, a glossary on hover, no internal codes.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Reports summary-first (U126, J179)

Each report opens with its answer, its KPIs and the next step; the details sit below.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Buyer agent v5–v7 (U124, J178)

Three more runs, with more persona variables each time, and in the Buyer agent report.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Sidebar search; Insight Timer round 3 (U123, U125, J178)

The admin menu is searchable, icons sit on the groups only, Product lab now holds the feedback groups, and wiki Research opens on round 3.

Branches: `web_app`, `admin_cms`.

### 2026-11-25 — Buyer agent report by inputs (U122, J177)

Each buyer report version shows the personas, product version, PRD, documents and price it used.

Branches: `web_app`, `admin_cms`.

### 2026-11-24 — API contract in three pages; levelled combination graph (U120, U121, J175, J176)

The wiki's API contract opens on General, with Apps, Admin and v1 as their own pages. The Combination report's graph now shows its four levels and what each is made of.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-24 — API contract v2 (U119, J174)

The wiki's API contract opens on v2: the Pilot slice, a draft for the feature lock. It ships with OpenAPI.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-24 — Production updated; reports live (U118, J173)

Production now matches staging. It includes the retreat funnel, the wiki sidebar and the three reports.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-24 — Price tested; Cost report (U117, J172)

The buyer agent report says which price each iteration tested. A new Cost report gives supplier prices with pros and cons, cost presets, and a connected bad-to-good graph in which the user's condition is a variable. Staging only.

Branches: `web_app`, `admin_cms`.

### 2026-11-24 — Reports (U116, J167)

Admin gains Reports: a buyer agent report and a combination report, each showing its sources as a graph and a list. Staging only.

Branches: `web_app`, `admin_cms`.

### 2026-11-24 — Wiki sidebar (U115, J165)

On desktop the wiki's documents and contents sit in one left sidebar instead of a top tab bar. Phones are unchanged.

Branches: `web_app`, `admin_cms`.

### 2026-11-24 — Creator retreat funnel; no names on shared surfaces (U113, U114, J159)

Business funnel gains a Creator retreat (B2B2C) view: the approved redesign
of Retreat-in-a-Box against the spec, with pilot gates, money per cohort and
editable assumptions. Shared pages and admin texts no longer name the
business owner. Eugene's full context kept in `docs/briefs/EUGENE-CONTEXT.md`.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-24 — Headline in Motion on phones (U112, J158)

The moving headline now shows on phones too, in every version, on request.
Staging and production.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-24 — Headline in Motion (U111, J157)

Home's headline on desktop: "Create the peace / mind / energy / state you
imagine.", the word changing every 2.6 s with a 500ms ease-in-out. Every
design version on desktop; mobile unchanged. Staging and production.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-24 — B2B2C research in the wiki (U110, J154)

New wiki tab B2B2C: a summary of a five-track deep research, with a coverage
table linking nine detail pages (ideation, creators, employers, partners,
unit economics, regulation, plan, roast, full report). On both sites.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-23 — Business funnel: Fix next (U109, J153)

After a roast: a Fix next panel (the biggest gap, why agents leave, the
proposed change), a proposed change for staying, the metrics still waiting on
a backend per stage, and the feedback group marked as sample data.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-23 — Business funnel, and every staging-only feature released (U108, J153)

Admin → Product lab → Business funnel: entry, aha, the usage cap, Plus and
staying, each with targets, the buyer agents' prediction beside the feedback
group, the biggest gap, and a decision log. The buyer re-run walks the free
limit and Upgrade. Journey tags, the folding sidebar rail, personas, buyer
agent results and the funnel are now on production, on request.

Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-11-20 — Buyer agent results as a dashboard (U107, J146)

Results and charts first (verdicts, A against B, objections, a heat table by
segment, price, the changes that moved people), findings as a bold lead with
detail, and the method folded away. Staging only.

Branches: `web_app`, `admin_cms`.

### 2026-11-19 — Recover from a stale build (U106, J145)

A page left open across a deploy reloads into the new build instead of
showing "Something went wrong". On staging, the error screen names the route
and the error.

Branches: `web_app`, `admin_cms`.

### 2026-11-19 — User journey that works, with a guide (U105, J144)

On staging, screens follow the moments' Product surface tags, every surface
has a real screenshot, and each moment shows how many personas have it. A
guided overlay explains the page on the first visit.

Branches: `web_app`, `admin_cms`.

### 2026-11-19 — Buyer agent re-run on production v1–v3 (U104, J139)

Buyer agent results has a "By production version" view: nine reports (three
agent rule sets × three versions), each with a summary, the ten market-fit
metrics and every persona's walk through the screens.

Branches: `web_app`, `admin_cms`.

### 2026-11-19 — Persona generator 2; buyer agent v3 (U103, J135)

Personas now come from a fixed generator, with a coherence check (0 of 300
broken). Buyer agent v3 is an A/B run: today's offer against a proposal built
from Eugene's documents, with the agent's sources listed.

Branches: `web_app`, `admin_cms`.

### 2026-11-19 — Buyer agent v2, criteria and versions (U102, J134)

Buyer agent results shows each run as a version with its criteria. Persona
names open the profile. Run v2 covers 36 personas across every region and age
band, with local prices and wellness.

Branches: `web_app`, `admin_cms`.

### 2026-11-19 — Buyer agent results (U101, J133)

Admin → Product lab gets a Buyer agent results page, with a first demo run on
ten personas. Staging only (`RELEASES.buyerAgent`).

Branches: `web_app`, `admin_cms`.

### 2026-11-18 — Personas as test cases; admin selects (U100, J132)

All admin selects share one style. Persona rows open the profile drawer, and
each persona carries buying data and three When / Does / Expect test cases.

Branches: `web_app`, `admin_cms`.

### 2026-11-18 — Personas as profiles; dark dropdowns (U099, J131)

Personas carry a full profile and show as one. Admin dropdowns and other
native controls follow the dark theme.

Branches: `web_app`, `admin_cms`.

### 2026-11-18 — Research round 2 (U098, J130)

The wiki's Research tab opens on round 2 of the Insight Timer research
(behaviour, 11 journey flow charts, what to adopt after a roast); round 1 is
v1. Flow charts render with Mermaid, loaded only when needed.

Branches: `web_app`, `admin_cms`. Production on request (J076).

### 2026-11-18 — AI-KNOWLEDGE.md (U097, J129)

`docs/AI-KNOWLEDGE.md` holds the agent's working knowledge for other AIs and
is updated on every request; a test fails when it falls behind.

Branches: `web_app`, `admin_cms`.

### 2026-11-18 — Product lab and Personas (U096, J128)

The admin group Product is now Product lab. New Personas module: 300 seeded
synthetic personas with role-play prompts and balanced research panels, for
AI-run research (staging only).

Branches: `web_app`, `admin_cms`.

### 2026-11-18 — User journey: screens serve moments (U095, J126)

A screen in the admin user journey links to the moments it serves and to
where it lives; a moment lists its screens or shows "No screen yet".

Branches: `web_app`, `admin_cms`.

### 2026-11-18 — Sidebar sizes consistent (U094, J121)

Desktop sidebar: one 20px icon size, 56px rail tiles with the same label,
a 72px rail. The phone drawer is unchanged.

Branches: `web_app`, `admin_cms` (staging only).

### 2026-11-18 — Sidebar rail by default (U093, J120)

On desktop the sidebar starts folded to the icon rail; expanded it is
tighter (232px, 44px rows). The phone drawer is unchanged.

Branches: `web_app`, `admin_cms` (staging only, `RELEASES.sidebarRail`).

### 2026-11-18 — Sidebar rail; a simpler user journey (U091, U092, J119)

The desktop sidebar folds to an icon rail and expands again (staging only).
The admin user journey is one page: Journey tags became its tabs, the map
fits the page, and one side panel edits a moment's details, tags and review.

Branches: `web_app`, `admin_cms`. The user journey rework is not flagged and
reaches production with the next push there; the rail and tags stay off.

### 2026-11-18 — Admin sidebar (U090, J118)

The admin menu folds by group (the current one open, choices remembered),
is tighter and sticky. The admin's menu button on phones, hidden in design
v4/v5 by the consumer hamburger rule, is back.

Branches: `web_app`, `admin_cms`. Production on request.

### 2026-11-18 — Admin: Journey tags (U089, J116)

New admin module Product → Journey tags: eight tag groups for every
user-journey moment, a proposed first tagging with review status and notes,
coverage gaps and an editable taxonomy. Staging only until released.

Branches: `web_app`, `admin_cms`. On `web_prod` the code arrives with the
next documents push but stays off (`RELEASES.journeyTags`).

### 2026-11-18 — Admin: User journey (U088, J115)

New admin module Product → User journey: the journey map in four stages
(Reflect, Create, Experience, Share) with moments, potential features and
product screens. Editable in the browser, with export and import.

Branches: `web_app`, `admin_cms`, **`web_prod`** (asked for both sites).

### 2026-11-17 — Knowledge-base export (U087, J114)

`scripts/knowledge/export.py` exports the wiki as Markdown for the separate
knowledge-base repository, to be pushed only on request. Not pushed yet: no
access to that repository from this session.

Branches: `web_app`, `admin_cms`.

### 2026-11-17 — API contract as a team document (U086, J113)

The API contract opens with an info table and a plain overview; internal
review codes and commit hashes are gone from the body, and design versions
are named v4/v5. Empty table headers are hidden in the wiki.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-17 — Wiki: Backend (old) and Artefact (U085, J112)

Two new wiki tabs from the three 2025 backend documents: Backend (old), what
we can reuse (taxonomy, data shapes, prompts, rubric), and Artefact, eleven
lessons for the new backend. The open tab scrolls into view on phones.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-17 — HANDOFF.md holds every request and change (U084, J109)

`docs/HANDOFF.md` §17 lists every request (J001–J109) and code change
(U001–U084); a test fails the check when one is missing. Also: §4 brought up
to date, and Appendix B.12, the gaps and reusable parts of the three 2025
backend sources.

Branches: `web_app`, `admin_cms`.

### 2026-11-17 — Docs become the Wiki (U083, J108)

The team documents live at `/wiki` and are called Wiki everywhere. The design
system is its sixth tab. `/guide/*` and `/designsystem` redirect, query and
section kept.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-16 — /guide typography (U082, J107)

The documents were retuned for reading:
- no faked bold (the font only has weights up to 600);
- larger body text, more line height and a 68-character line;
- one spacing rhythm and calmer headings;
- clearer links, lists and tables.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-16 — /designsystem: every component by pattern (U081, J106)

`/designsystem` now catalogues all 71 components in 10 patterns. Each comes with guidance, states, live demos for 28 of them, and props read from the code. A test keeps the catalogue complete.

Branches: `web_app`, `admin_cms`, **`web_prod`**.

### 2026-11-16 — /designsystem; Insight Timer screenshots and competitors (U080, J104)

- **New page `/designsystem`:** the design system read live from `figma-export.json` and the app's own components. It is a draft for review, not yet combined into the documents.
- **Research (Insight Timer):**
  - a screenshot gallery: 10 App Store screens and 9 website captures;
  - a competition section: price ladder, established apps, AI apps that generate sessions, and what is crowded vs open.

Branches: `web_app`, `admin_cms`, **`web_prod`**.

### 2026-11-16 — Admin guideline versions (U079, J102)

The admin guideline in /guide has a version switcher:
- **v1 Original:** every module in full. Still the default.
- **v2 Task guide:** organised by what you want to do.
- **v3 Quick start:** one page.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-16 — Playbook v2/v3 for a junior PM (U078, J098)

Playbook versions 2 and 3 in /guide were rewritten so a new junior PM can follow them without help. They now explain what Aurelia is and who's who, give the questionnaires in plain words, and add a worked example, what to say when, a glossary and the first week on the job.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-15 — Playbook versions in /guide (U077, J096–J097)

The feedback-group playbook has a version switcher:
- **v1 Original:** the existing playbook, still the default.
- **v2 Mission guide:** the same goal and numbers in plain, upbeat words.
- **v3 Quick start:** one page.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076).

### 2026-11-15 — Research tab in /guide (U076, J095)

/guide has a fifth document, **Research**, holding the Insight Timer deep research rewritten to be easy to read.

Branches: `web_app`, `admin_cms`, **`web_prod`** (J076: documents identical on both sites).

### 2026-11-15 — Insight Timer deep research (J094)

Research only, no app change. Added `docs/research/` (notes and the report in Markdown, HTML and PDF).

Branches: `web_app`, `admin_cms`.

### 2026-11-14 — Founder test of production v1–v3 (J091)

Research only, no app change: `docs/reviews/founder-test-prod-versions-2026-11-14.html`, plus its evidence in `docs/reviews/founder-2026-11-14/`. The evidence covers the board memos, 100 simulated buyers' answers, the screen captures and the scripts.

Branches: `web_app`, `admin_cms`.

### 2026-11-13 — Insight Timer replica study (J089)

Research only, no app change: `docs/reviews/insight-timer-replica-2026-11-13.html`, plus its evidence (2,000 App Store reviews, the ranking and build scripts) in the folder of the same name.

Branches: `web_app`, `admin_cms`.

### 2026-11-13 — Production's three versions (U075, J087)

Production now offers three versions:
- v1 = staging v3;
- v2 = staging v4;
- v3 = staging v5, which opens by default.

The Journal wrapping fixes (U073–U074) went with it.

Branches: `web_app`, `admin_cms`, **`web_prod`**.

### 2026-11-13 — Long notes wrap in the Journal (U073, J085)

A long note without spaces now wraps inside its Journal card.

Branches: `web_app`, `admin_cms`. `web_prod` waits on confirmation.

### 2026-11-13 — Journal on About; everything on in production (U072, J083)

The Journal is a tab of the session's About page in every version, as in Figma, and no longer in Progress.

The Chapter card and Personal journeys are now on in production. v5's analytics are unchanged.

Branches: `web_app`, `admin_cms`, **`web_prod`**.

### 2026-11-13 — Analytics redesign (U071, J082)

The analysis page that My Wellness → Analytics opens:
- the chart uses mood faces;
- "What helped me?" is a list with Show more;
- the Next chapter section is gone.

v1–v4.

Branches: `web_app`, `admin_cms`, **`web_prod`** (with U070).

### 2026-11-13 — Daily check-ins easy to find (U070, J081)

After a check-in the sheet says "Saved to your Journal", with Open Journal. The Journal tab is on Progress in every version, and v5's journal lists the check-ins.

Branches: `web_app`, `admin_cms`; `web_prod` with U071.

### 2026-11-13 — Simplified player (U069, J080)

The player is now back, share, play/pause, the guidance line and the progress bar. The coin, the 15-second skips and the details sheet are gone. Every version.

Branches: `web_app`, `admin_cms`, **`web_prod`** (on request).

### 2026-11-13 — Daily check-in and Journal (U068, J079)

After each sign-in a Daily check-in sheet asks:
- how the person feels today;
- whether yesterday's session helped;
- for an optional note.

A Journal tab shows and edits each day's answers. Every version.

Branches: `web_app`, `admin_cms`, **`web_prod`** (on request).

### 2026-11-12 — Documents without names (J078)

The shared documents (PRD overview, API contract, admin guideline, playbook and its protocol) no longer name people or cite internal ids, and their wording is plainer.

Branches: `web_app`, `admin_cms`, `web_prod` (for `/guide`).

### 2026-11-12 — Chapter card, Personal journeys (U066, U067, J076)

The chat proposal is now one Chapter card with a Review sheet, replacing the fanned deck of three cards.

Explore gains Personal Journeys: story cards, a See All page, and a story page that ends on its session.

Both run in every design version on staging and are switched off on production (`src/versions/releases.ts`).

`/guide` is identical on both sites again.

Branches: `web_app`, `admin_cms`. `web_prod` received only the documents (the code is present but off).

### 2026-11-11 — Branded HTML files to send (J074)

`docs/share/` has one self-contained, Aurelia-branded HTML file for each document: playbook, admin guideline, product requirements and API contract.

The playbook's glow no longer overflows on a phone.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-11 — Branded documents, plainer /guide front page (U065, J073)

Every document has Aurelia's logo, its orange-to-gold gradient, the soft glow from Home and the network artwork. The playbook has the strongest treatment.

The `/guide` front page now explains each document plainly, and names no one.

Branches: `web_app`, `admin_cms`, **`web_prod`** (on request).

### 2026-11-11 — Playbook first in /guide; production promoted (U064, J071)

`/guide` lists the feedback group playbook first.

Production was fast-forwarded on request. It now has:
- the playbook, with the protocol appendix;
- Version 2 → Milestones;
- the coaching log.

Branches: `web_app`, `admin_cms`, **`web_prod`**.

### 2026-11-11 — The playbook as one HTML file (J070)

`docs/share/Aurelia-Feedback-Group-Playbook.html` is the playbook with the protocol appendix in one self-contained file (screenshots embedded), to send instead of the PDF. It is generated by `scripts/guides/pm_playbook.py`.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-11 — The study protocol inside the playbook (U063, J069)

The PM playbook now ends with the full study protocol as an appendix (P1–P11, with screenshots), in HTML, PDF and `/guide/playbook`.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-11 — PM playbook, Milestones and the coaching log (U062, J067)

For the project manager of the feedback group:
- a playbook PDF in `docs/reviews/`, also shown at `/guide/playbook`;
- admin Experimentation v2 gains a Milestones tab, with gates computed from the data;
- every participant page gains a coaching log for the daily contact.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-11 — Team documents at /guide; production promoted (U061, J065)

`/guide` in the app holds three documents behind the site password:
- the admin guideline;
- a new whole-product PRD (`docs/PRD-OVERVIEW.md`);
- the API contract.

The admin sidebar links to it.

Production was fast-forwarded on request. It now carries:
- U056: chat box, Discover header, Well-being outcomes;
- U057: the v5 Why? fix;
- U058–U060: admin Experimentation v1 and v2;
- U061: `/guide`.

Branches: `web_app`, `admin_cms`, **`web_prod`**.

### 2026-11-11 — Experimentation reopened, version 2 added (U060); admin guideline (J064)

The admin Experimentation section is visible on staging again, with two menu items:
- Feedback group · v1, unchanged;
- Feedback group · v2: Wins, This week and Engagement.

Added `docs/guidelines/admin-guideline.html`, an interactive guide to every admin module, with screenshots.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-10 — Experimentation section hidden (U059)

The new admin section is switched off until the client's pricing arrives. The code is kept and can be switched back on.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-10 — Admin Experimentation: feedback-group study (U058)

Admin on staging has a new section, Experimentation → Feedback group study. It tracks a 30-person, 8-week study of therapeutic outcomes:
- the success criteria;
- the participants;
- the data to collect;
- data quality and safety;
- a page per participant.

It runs on sample data. The study protocol PDF is in `docs/reviews/`, and the API contract gained the study endpoints.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-10 — API contract plan (J061)

Added `docs/api/API-CONTRACT.md` and `docs/api/openapi.yaml`, the API contract for the production version (prod v1 = staging v4, prod v2 = staging v5).

It covers:
- conventions and the data model;
- every consumer and admin endpoint;
- the AI system (routes, model settings, safety, evals, cost);
- phasing and the decisions still needed.

Docs only.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-01 — Handoff: full rulebook and research compendium (J060)

`docs/HANDOFF.md` now includes:
- Appendix A, every working rule with its source;
- Appendix B, every research result: logic review, simplification, retention simulation, interviews, v5 model, WHO-5 proposal.

Docs only.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-11-01 — Handoff document (J059)

`docs/HANDOFF.md` is the complete context and technical handoff for another person or model. `CLAUDE.md` points to it, and `FOR-AI-AGENT.md` is marked superseded for current state. Docs only.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-30 — v5 Why? text fix; What's New PDF for users (U057)

- v5: a suggestion's "Why?" now reads "Based on: your goal (“Sleep better”) …". Before, it read "your goal and “Sleep better”".
- Added `docs/user-updates/Aurelia-Whats-New-v5.pdf`, the user-facing summary of v5 with marked screenshots.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-30 — Taller chat box, sticky Explore header, admin well-being outcomes (U056)

Staging, every version:
- The chat box is 16px taller.
- The Explore/Discover header stays at the top while scrolling.

Admin has a new Well-being outcomes page (WHO-5, check-ins, heart rate per user) and the same panel on each user's page. Its data is sample data.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-29 — Production lists two versions of its own (U055)

The production picker now offers two versions, numbered for production:
- v1 is staging v4, and is still the default.
- v2 is staging v5.

Staging still lists v1–v5.

Branches: `web_app`, `admin_cms`, `web_prod` (fast-forwarded from `3c85118`).

### 2026-10-28 — Version picker on production (U054)

Production now has the design-version bar at the top, like staging.

- Visitors still see v4 unless they pick another version.
- v1–v5 are selectable, including v5 from U053.
- The choice is kept in that browser only.
- Temporary, to be cleaned up later.

Branches: `web_app`, `admin_cms`, `web_prod` (fast-forwarded from `c58a67a`).

### 2026-10-27 — Staging v5 from three user interviews (U053)

Staging has a new design version, v5, built on v4 from the first three real user interviews (J049).

What v5 adds:
- Progress in words from the user's own check-ins, a report every two weeks, detail on demand; no analytics on the player.
- A Why? on every suggested change, and the check-in says what the next chapter changes.
- Onboarding asks which wearable you use; only that source starts on (readings are example data).
- An optional journal.
- Session cards describe the session; tags without #; the challenge has no ranks; Publish says what stays private; a plainer visitor Home.

v1–v4 unchanged. Production stays on v4.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-27 — Production moves to v4 (U052)

The public site now shows design v4, the same app staging shows in v4.

What is now live:
- Onboarding.
- The first-session fixes and the chapter check-in with a calendar reminder.
- The four-tab app.
- Offline support and the 404 for forced addresses.
- The engineering foundation.

The build badge moved to the bottom of Me on phones. Production keeps its own password.

Branches: `web_app`, `admin_cms`, `web_prod` (fast-forwarded from `1fa7d83`).

### 2026-10-26 — v4: simplified into four tabs (U051)

Staging v4 now has Eugene's simplification (J038, D1–D7).

**Navigation:**
- Four tabs at the bottom (Create, Discover, Progress, Me) replace the menu. The desktop sidebar names the same four.
- Create is ask, your next chapter, recent conversations and one community shelf.
- Discover is the community: creators, live sessions and the challenge.
- Progress is your goals and data sources.
- Me holds Library (created / played), Credits & plan, notifications, invite, settings and help.

**Simpler screens:**
- The coin balance only shows in Me and where coins are earned.
- The Insights page is folded into Session details and Analysis.
- Someone else's session in the player has one Recreate button.
- The chat has one list of changes, with one score each.
- Notification filters are gone, and session settings is called "Edit session".

v1–v3 and production (v2) are unchanged: 88 before/after screenshots are pixel-identical. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-26 — v4: first-time fixes from the retention simulation (U050)

Staging v4 now does what J039 recommended for a first-time user.

**Starting:**
- What they typed on Home fills in onboarding and becomes their first message. One button builds their first session.
- Every path opens a conversation of their own, never the sample one, with changes proposed for their goal.
- The free limit only starts after the first build.

**After listening:**
- The player asks "How do you feel now?" instead of showing invented progress.
- It offers "Remind me at 22:30" for the next chapter, as a calendar file.
- Home leads with "Sleep better — Chapter 2" and drops the sign-up pitch for signed-in users.

**Also:** Quick Start Play plays straight away, and data sources start switched off.

v1–v3 and production are unchanged. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-25 — First-time-user retention simulation (J039, docs only)

New `docs/reviews/Aurelia-Retention-Simulation-2026-10-25.pdf`, with its HTML source, screenshots, three drafts and the simulation scripts.

Six simulated people with different wellness needs used staging v4 from their first tap and answered a questionnaire sequenced like a real user test. The report predicts day-1/7/30 retention today (12% / 3.8% / 1.5%) and with ten suggested fixes (23% / 9.9% / 5.4%), and shows what each fix contributes.

It also records nine problems found on the way. The biggest: five of six entry paths open the sample conversation, and the player shows progress before the first listen.

No code changed; waiting on decisions D1–D5 (O17). Branches: `web_app`, `admin_cms`.

### 2026-10-25 — Simplification plan (J038, docs only)

New `docs/reviews/Aurelia-Simplification-Plan-2026-10-25.pdf`, with its HTML source and images. It is a screen-by-screen study of staging v4, with marked screenshots and draft screens. It proposes organising the app as four tabs (Create, Discover, Progress, Me) matching the four core features, and closing duplicate entry points, without removing a core feature. No code changed; waiting on decisions D1–D7. Branches: `web_app`, `admin_cms`.

### 2026-10-25 — Works offline; 404 for locked pages opened directly (U049)

After one visit the app opens and every screen works without internet, including the session audio. A pill says "You're offline — saved screens still work", then "Back online". Covers already seen stay; others show their gradient. A new deploy is offered with "A new version of Aurelia is ready · Reload" instead of reloading on its own. Opening a page that needs an account directly while signed out shows the 404 page with a Sign in button that returns there; links inside the app still go to sign-in. All versions. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-23 — Production-grade foundation (U048)

No visible change; 32 before/after screenshots are pixel-identical. Under the hood:
- **Caching:** TanStack Query handles server data (caching, retries, cancellation, polling).
- **Validation:** every API response and stored value is checked with Zod.
- **Requests and storage:** one HTTP client with timeouts, and safe browser storage.
- **Errors:** central reporting, ready for Sentry, plus a per-screen error boundary.
- **Server:** shared server-side KV code; a malformed request is now a 400, not a 500.
- **Lint and tests:** 0 lint warnings (was 41), enforced; 55 unit tests (Vitest).
- **CI and bundle:** GitHub Actions CI, vendor chunking and dependency updates.

A full route check of a staging build was clean. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-22 — Prompt for reusing click insights + review pins (J034)

New `docs/prompts/tracking-and-review-pins.md`: a paste-ready prompt for an AI coding agent to rebuild click insights (tracking, heatmap, review page) and the floating review-pin button in another project. Docs only. Branches: `web_app`, `admin_cms`.

### 2026-10-22 — Design v4: first-run onboarding (U047)

New staging design **Version 4** (v3 plus onboarding). The first sign-in on a device opens a short, skippable setup: welcome, your goal, how you feel today, how sessions should sound, and an editable summary that shows your first message to Aurelia word for word. It ends in a fresh chat building your first session, named after your goal and measured against it. Skip keeps your answers and takes you where you were going. Settings has Replay onboarding. Answers stay on the device (no accounts yet). Production is unchanged (pinned to v2). **mobile_app does not have this.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-21 — Production promoted again (U046)

`web_prod` fast-forwarded from `2a2a376` to `web_app`, carrying U045 (the filter in the "+" sheet) to production. Branches: `web_prod` = `web_app` = `admin_cms`. `mobile_app` unchanged.

### 2026-10-21 — Change filter moved into the "+" sheet (U045)

Team feedback: the All / Visual / Sound / Movement / Selected filter now sits at the top of the "+" sheet, above "Improve based on diagnosis", instead of above the recommendation cards in the chat. It filters both sections. The line under it shows the largest expected gain rather than adding percentages together. v2 and v3. **mobile_app does not have this.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-21 — Production promoted to staging v2 (U044)

`web_prod` fast-forwarded from `4140e59` to `web_app`, carrying U030–U043 to production. Production stays pinned to v2, so the v3-only changes remain on staging. Click insights is on by default and now records production visits (labels and positions only); turn it off from production's `/__demo` if consent is not settled. Branches: `web_prod` (now equal to `web_app`, `admin_cms`). `mobile_app` unchanged.

### 2026-10-21 — Session settings fills wider phones (U043)

Session settings no longer sits as a 402px strip on screens between 403 and 1023px; it fills the width like its header. The Add buttons on the style cards line up at the bottom of each card. 402 and desktop are unchanged. All versions. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-21 — Session settings: current styles read-only (U042)

In v2 and v3, the "Current style" cards on Settings › Visual and Sound no longer have the red Remove (−). A style already on a session changes through a new build, not by deleting it here. v1 unchanged. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-21 — Player progress drawer, Feedback, Settings rename (U041)

On v2 and v3, playing a session you have an analysis for opens the drawer on your progress, per Figma 16886:1623. It shows the status and ring, metrics, the chapter chart, Go to Analytics / Ask Aurelia, a **Feedback** block (free text plus a five-face scale, each with its own thank-you), About this session, and Next chapter with Create Chapter N. Other sessions keep the old drawer. Session settings (Figma 16883:13096) is retitled "Settings", uses the frame's chips, and puts a **Session Title** card on Script whose pencil renames the session (the version number is kept), with the script in its own card. Also fixed: a question sent from the player to a session's chat was lost. v1 unchanged. **mobile_app does not have this.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-21 — Analysis: balanced type in metrics and chart (U040)

The Analysis chart no longer scales its text with the screen. It draws at its real width with 12px labels, so the labels sit under the 14px metric list instead of outgrowing it on desktop. Each metric row uses one weight, and its % column is aligned. v2+ only. **mobile_app does not have the Analysis page.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-21 — Wellness Analytics: session analysis + Analysis page (U039)

My Wellness › Analytics (v2 and v3) shows one card per session: a progress ring, a status and the change since yesterday. Each card opens a new Analysis page (`/wellness/analysis/:id`) per Figma 16885:1622, with the hero ring, a generated summary, metrics, a 3-chapter chart, what helped, the next-chapter prediction and proposals. **Create Chapter N** builds the next version in the cockpit; **Go to Session** opens the player. Figma's drawing inconsistencies were resolved from the data rather than copied: ring arcs, a duplicate helper, the 0–400 axis, and placeholder links. Also fixed: a cockpit race that dropped style changes passed in from another screen. v1 unchanged. **mobile_app does not have this.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-20 — Work journal for every request (J021)

New `docs/WORK-JOURNAL.md`: one entry per request, including those that changed no code (questions, analyses, proposals, Eugene discussion, beta hide-list, Figma pairing), plus an **Open items** table of pending decisions. Backfilled J001–J020. Rule added to `CLAUDE.md`. Docs only. Branches: `web_app`, `admin_cms`.

### 2026-10-20 — Connect per Figma, full-width sheets, design v3 (U038)

My Wellness › Connect: request sheet styled to the frame and the "Your recommendation has been sent!" dialog added. All bottom sheets fill phones wider than 402. New staging design **Version 3** (cumulative over v2): the "+" sheet becomes a list with a pre-apply summary, and every build stays in the thread as its own result. Production unchanged (pinned v2). **mobile_app does not have these.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-18 — Lineage, version history, publish date, player Close + logic review (U037)

Recommendation cards share one height; the parked/floating player has a Close (×); Lineage Tree rows say which parent version they were built on and See All opens the full tree (also from Progress); session Details show Published / Last updated / Live version and, on your own sessions, a version timeline (Live, You are here). A future lineage date (2026.12.10) fixed. Logic review PDF in `docs/reviews/`. **mobile_app does not have these.** Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-15 — Feelings, reply, Play rule, limit copy, sign-in width (U036)

Home gets "start from how you feel" chips (write an editable sentence; "Not sure" gets nameable states back via a new `unsure-feeling` reply rule). Chat gets reply-to-message (swipe / hover / tap → quoted reply; Aurelia scopes the edit to that line). The header Play shows only once something exists to play. The free-limit notice now says the pause is per session and New Session is free. Sign-in fills windows narrower than 640 (was a 402 strip at 540). Sticky player: options proposed, nothing built. **mobile_app does not have these yet** and now lags the shared reply rules by one. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-15 — Home network artwork in Three.js, behind a switch (U035)

The figure-among-orange-nodes artwork at the bottom of Home is rebuilt as a Three.js scene measured from the PNG (positions, colours, line opacities; the figure uses the PNG's own pixels on a relief), so it can be animated. **Off by default** — Home still shows the PNG; `/__demo` → "3D network" turns it on, with a Motion sub-switch. three.js loads lazily only when on. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-15 — Click insights: element-level detail (U034)

Each tap now records the element's kind, section, a selector, where on the element it landed, its state, time since the screen opened, scroll depth, rage/dead flags and what followed (navigated / changed / no response). `/__demo/insights` gains an Elements table with per-element drill-down, a Problem taps list, and `?heatmap=elements&el=…` outlines elements on the real screen. Web only. Branches: `web_app`, `admin_cms`. Not `web_prod` yet.

### 2026-10-15 — Explore: Monthly Challenge 320px tall on desktop (U033)

The challenge card was following its mobile aspect ratio up to ~605px tall on desktop; at ≥1024px it is now a 320px banner. Mobile and tablet unchanged. All versions. Branches: `web_app`, `admin_cms`. Not `web_prod` yet.

### 2026-10-15 — Click insights tool (U032)

New `/__demo/insights`: records screen views and taps (label + position, never typed values) to `/api/clicks` (Upstash, scoped per deployment; localStorage fallback), shows screens, top taps, paths and recent sessions, exports CSV/JSON, and draws a heatmap on any screen with `?heatmap`. Flag `clickInsights`, on by default. Web only — the Flutter app has no equivalent yet. Branches: `web_app`, `admin_cms`. Not `web_prod` yet.

### 2026-10-15 — v2 desktop: Live Sessions as a full-width banner (U031)

In v2 on desktop (≥1024px) the Ongoing Live Sessions map card spans the content column (600px tall, map cropped to cover, stats along the foot) instead of a 600px-wide centred box. v1, tablet and mobile unchanged. Branches: `web_app`, `admin_cms`. Not `web_prod` yet.

### 2026-10-15 — Fix: Quick Start cards squashed on desktop in v2 (U030)

Quick Start cards got `lg:min-h-[160px]`. In v2 the section sits alone, so the desktop `lg:h-auto` collapsed them to 56px and their content overlapped. v1 and mobile unchanged. Branches: `web_app`, `admin_cms`. Not `web_prod` yet.

### 2026-10-14 — `web_prod` fast-forwarded to `web_app` (U029)

On request, production moved from `803d15f` to this commit, carrying U021–U028 (favicon, SVG icon set, sidebar logo and notification bell, Google-Maps-style player sheet, animated generating card by default, Home vector logo). Production renders v2 (pinned), no picker, password `AURELIA2.0`, version 0.1.0. Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-10-14 — Invite and Help nav icons are SVG (U028)

The last two nav rows now use the supplied `user-add` and `message-question` SVGs (`UserAddIcon`, `MessageQuestionIcon`); the two PNGs and the `NavIcon` helper are removed — every drawer/sidebar icon is now SVG. All versions. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-14 — Home logo is the supplied vector (U027)

The Home hero mark uses `src/assets/logo-homepage.svg` at 64px instead of the 48px PNG scaled up (which looked blurry). Layout unchanged (title spacing compensated `mt-20` → `mt-26`). Other logo placements still use the PNG. All versions. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-14 — Animated generating card is the default (U026)

The chat's "building your session" state always uses `SessionProgressCardV2` (animated mark + rotating status); the `chat.generatingV2` demo flag and the old static-card branch are removed, so every device gets the same card without publishing a flag. All versions. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-14 — v2: Google-Maps-style player sheet (U025)

Version 2, staging only. The player details sheet can be dragged from anywhere (not just the grabber), has three rests (peek with title, half, full), follows flicks, opens to half on tap, and keeps the play controls visible above it at half by shrinking the player area. Fixes the reported weak touch target. v1 unchanged. See `docs/UPDATE-LOG.md` U025. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-13 — Sidebar logo + notification bell SVGs (U024)

Drawer/sidebar header uses the supplied `aurelia-sidebar-logo.svg`; the bell uses the supplied plain/active SVGs (`NotificationIcon`, `NotificationActiveIcon`). New local unread model (`src/lib/notificationsSeen.ts`): active while today's notifications are unopened in this browser, plain after visiting Notifications — replaces the always-on red dot. Staging only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-13 — Nav icons: PNGs replaced with Aurelia SVGs (U023)

Drawer/sidebar rows Sign In, Explore, Sessions and My wellness now use the supplied SVGs (`UserIcon`, `NoteIcon`, `PlaylistIcon`, `ChartMediumIcon` in `AureliaIcons.tsx`), coloured by the `icon-default` token; four nav PNGs removed. Invite and Help remain PNG. All versions. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-13 — Icons: PNGs replaced with Aurelia SVGs (U022)

Five supplied SVGs (`src/assets/icons/`) become `currentColor` components in `src/components/ui/AureliaIcons.tsx` and replace the Insights/Chapters PNGs and the Play/Unpublish lucide glyphs in the chat header menu and Progress tabs. Three PNGs removed; Settings stays PNG. Applies to all versions. New shared component file (needs Storybook stories). Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-12 — Favicon matches the brand mark (U021)

`public/favicon.svg` redrawn from the real Aurelia mark (gold-to-orange tile, white sweep and dot) instead of the old traced swirl; added `favicon-32.png`, `apple-touch-icon.png` (180), `icon-192/512.png` and `site.webmanifest`, linked from `index.html`. Not version-gated. Branches: `web_app`, `admin_cms`. Not `web_prod` yet.

### 2026-10-12 — Production uses design v2 (U020)

On request, production now always renders Version 2 (`PRODUCTION_VERSION = 2` in `src/versions/versions.ts`); still no picker or staging bar there, and stored choices are ignored. Review pins on production show regardless of version. Staging still defaults to v1 with the switcher. Verified on a local production-mode build. `web_prod` fast-forwarded from `d5c9747`. Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-10-12 — v2 dialog recap (U018); `web_prod` fast-forwarded to `web_app` (U019)

The v2 "What changes" dialog now recaps every v2 change grouped by screen. Then, on request, `web_prod` moved from `f738209` to this commit. Production stays on v1 (no version picker, no v2 behaviour) and keeps password `AURELIA2.0`; version stays 0.1.0. Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-10-12 — v2: richer recommendation filter (U017)

Version 2 only. The chat's opened-recommendations filter gets icon chips with count badges, a sliding active highlight, a live "N of M selected · ↑ X% combined" line, staggered card re-deal on filter change, and an empty state with Show all. Same component and props as U014 (`RecommendationFilter`). v1 unaffected. See `docs/UPDATE-LOG.md` U017. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-12 — v2: share sheet on the player (U016)

Version 2 only. The player's Share button opens a phone-style bottom sheet: WhatsApp, X, Facebook, Telegram, LinkedIn, Email (each opening that service's own share link with title + URL prefilled), More for the system share sheet where available, and the link with a Copy button. New shared component `ShareSheet` (needs a Storybook story). Replaces U012's direct share/copy. v1 player pixel-identical. See `docs/UPDATE-LOG.md` U016. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-12 — v2: player sheet rests at the title only (U015)

Corrects U014: in Version 2 the player's details sheet now rests at 112px, showing only the author and title; the description and everything below it fade in when the sheet is pulled fully open. U014 had raised the rest to 268px, which showed the description — the opposite of the request. v1 player pixel-identical. Details and revert steps in `docs/UPDATE-LOG.md` U015. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-11 — v2: player sheet shows the description; recommendation filter; update log

Version 2 only. Player: the details sheet rests at 268px instead of 169px so the description under the title is readable at rest. Chat: opened recommendations get filter chips (All / Visual / Sound / Movement / Selected, with counts) — categories are an assumption, see `docs/UPDATE-LOG.md` U014. v1 player and chat pixel-identical at 402px. Also new: `docs/UPDATE-LOG.md` plus `docs/update-log/patches/` (U001–U014 backfilled from the version-switcher work onward) with commit, push time, request, assumptions, before/after and per-update revert steps. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-11 — Staging site password is now AURELIA3.0

`src/demo/siteLock.ts`: the default password now depends on the build: staging and local use `AURELIA3.0`, production keeps `AURELIA2.0`. Browsers that unlocked staging with the old password are asked again (the stored unlock is the password). `VITE_SITE_PASSWORD`, if set on a Vercel project, still overrides the default. `docs/FOR-AI-AGENT.md` updated. Branches: `web_app`, `admin_cms`. Not `web_prod`; production's password is unchanged either way, since its default stays `AURELIA2.0`.

### 2026-10-09 — v2: review-pin fixes (sign-in, Home order, Share)

Version 2 only, from staging review pins. (1) Sign-in: "Welcome to Aurelia." is centred. (2) Home: Quick Start moves directly under the Ask field. (3) Home: Ongoing Live Sessions moves below the promo banner, above Recreate from Community (desktop caps it at 600px wide). Both sections are now built once (`liveSection`, `quickStartSection`) and placed by version; v1 keeps the original pair. (4) Player: the Share button works — `navigator.share` where available, otherwise the link is copied with a "Link copied" toast. v1 `/home`, `/login`, `/explore`, `/sessions` pixel-identical at 402/820/1440. Listed in the v2 pop-up. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — Review annotations know the design version

Pins now record the design version they were dropped in (`ui` on `Annotation`). Each version shows only its own pins, so a v2 note never appears on v1 and vice versa; the Notes list (titled `Notes · vN`), the count on the menu and Delete all are per version (delete-all leaves other versions' notes). Existing pins have no version and read as v1. Save .txt still exports everything, each note with a `design: vN` line, and import reads it back (missing = v1). `api/annotations.ts` accepts the optional field. Verified: one v1 and one v2 pin on `/home` each show only in their own version. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — v2: promo banner light follows the cursor

Version 2 only. Home's dark promo banner tracks the pointer (mouse or finger): a soft warm light trails it with a 700ms ease, the two roaming glows lean the opposite way for depth, and the light fades out when the pointer leaves. Pointer position is written to CSS variables on the section, so moving never re-renders React. v1 Home pixel-identical at 402/820/1440. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — v2: stronger promo glow, coin-flip profile picture

Version 2 only. (1) Home promo banner: the two `u-glow-drift` glows switch to `v2-glow-roam` — they now travel across the banner, grow to 1.25x and brighten by up to +0.35 opacity, instead of a barely visible pulse. (2) `/profile`: the 88px avatar is wrapped in `CoinFlip` — it spins in like a tossed coin on arrival and flips to a gold coin face and back on tap or hover (guarded so a flip can't retrigger itself). In v1 `CoinFlip` renders the picture alone; `/profile` and Home v1 pixel-identical apart from the commit hash. Listed in the v2 pop-up. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — v2: typing placeholder and pulsing live map on Home

Version 2 only. (12) Home's Ask field types out four example prompts, holds, erases and cycles; it stops and shows "Ask Aurelia.." while focused or filled, and under reduced motion (`useTypewriterPlaceholder`). (13) The Live Sessions map pulses a soft orange ring out of 17 of the live dots baked into the art (positions measured from the PNG). v1 Home pixel-identical at 402/820/1440. Listed in the v2 pop-up. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — v2: moving soft background on the new-chat screen

`EmptyThread`: in Version 2 three blurred warm blobs drift slowly (18–26s loops) behind the orb, edges masked so nothing reads as a box; the orb breathes and its inner lights drift; the greeting rises in after it. Hooks (`v2-empty`, `v2-ambient`, `v2-orb`, `v2-greeting`) are inert in v1 — `/chat` empty state pixel-identical at 402px. Listed in the v2 pop-up. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — v2: Total Credits counts up

`/credits`: in Version 2 the Total Credits figure counts up to its value (same `CountUp` as `CoinPill`). v1 unchanged. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — v2 "What changes" pop-up rewritten

The Version 2 dialog now summarises v2 in five groups (Motion, Interactions, Player, Tablet, Unchanged) instead of one flat list; `UiVersion.changes` is grouped and the list scrolls inside the dialog on short screens. Staging only. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — Version 2 round 2 (staging only)

All behind the design switcher (`v2`); v1 is unchanged — `/home`, `/explore`, `/sessions`, `/login` pixel-identical at 402, 820 and 1440px.

1. **Feature-card icon micro-animations removed** (reverted `2d7e96d`; `FeatureCard` back to its old props).
2. **Voice input:** the black button is pause/resume, so in v2 it shows Pause / Play instead of MicOff (`VoiceRecorder.tsx`).
3. **Player on every screen:** while a session is loaded, its MiniPlayer floats at the bottom of every AppLayout screen except `/chat` (which already shows it); page bottom bars move up above it (`V2Shell.FloatingPlayer`).
4. **Page transitions:** forward navigation slides in from the right, back from the left, with a soft blur (`data-nav` on `.u-page`).
5. **Bottom sheets:** grab handle, follow the finger, rubber-band upward, close when flicked or dragged past a third (via their backdrop's own close), otherwise spring back (`V2Shell.useSheetDrag`).
6. **Pull to refresh** at the top of any AppLayout page: resistance, spinner, then the screen remounts (no tab reload, which would sign you out).
7. **Coin counter:** `CoinPill` counts up to its balance.
8. **Tablet (640–1023px):** Home splits Live Sessions / Quick Start, Sessions is two columns, promo cards and Explore hero are resized, sign-in is a centred card. Done with `data-tablet` hooks + v2-scoped media queries; phones and `lg:` untouched.

Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — Staging bar: version switcher on every page

The design-version picker moved out of `BuildBadge` into `src/versions/StagingBar.tsx`: a 28px dark bar fixed to the top of every route (consumer app, `/login`, `/admin`, `/__demo`), showing environment, version · commit and the `Design v1 ▾` picker. It takes real space — `data-staging-bar` on <html> pads the body and shortens `h-dvh`/`h-screen`/`min-h-*` layouts and sticky tops by 28px (`versions.css`), checked for no overflow at 402 and 1440 on `/home`, `/chat`, `/login`, `/admin`, `/__demo`. Renders nothing on production, so production layout is unchanged; on staging every page sits 28px lower, on request. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — Version 2: feature-card icon micro-animations

Home's six feature cards get one looping micro-animation per icon (rise, wave, beat, breeze, flip, gather), staggered so they never move together, plus a tilt-and-glow on desktop hover. Version 2 only (`versions.css`); `FeatureCard` gains an optional `motion` prop and a `u-feature-icon` hook. v1 `/home` at 402px pixel-identical. Listed in the v2 "What changes" dialog. Branches: `web_app`, `admin_cms`. Not `web_prod`.

### 2026-10-09 — Staging version switcher, and Version 2 (more motion)

- **Version switcher** (`src/versions/`): a `v1 ▾` picker beside the build badge (drawer foot, admin sidebar, `/__demo`). Choosing a version opens a "What changes in Version N" dialog first; Switch applies it and saves it in this browser (`aurelia.ui.version`). Renders nothing on production, which is pinned to v1 regardless of storage.
- **Version 2** (`src/styles/versions.css`, all rules under `:root[data-ui-version='2']`): blur-and-rise page entrances, scroll-driven reveals for sections/cards/list rows on every page, slow zoom on card photos (+hover zoom on desktop), springier press and hover lift, springier drawer/sheet/dialog. Reduced motion still disables all of it.
- Version 1 is the app unchanged: `/home`, `/explore`, `/sessions`, `/login` at 402px pixel-identical. The one visible addition on v1 is the picker itself next to the staging badge.
- Branches: `web_app`, `admin_cms`. **Not** `web_prod` (on request: no production updates).

### 2026-10-09 — `web_prod` fast-forwarded to `web_app`

On request, production moved from `d135f24` to this commit: everything on staging, including the desktop-only Home, sign-in and wellness changes and the staging/production label fix. Version left at 0.1.0. Branches: `web_app`, `admin_cms`, `web_prod`.

### 2026-10-08 — Sign-in desktop: one centred card

`SignInPage.tsx`, `lg:` only: the split screen is now a single centred card (max 1040x640, thin `border-black/8`, soft shadow, `rounded-24`, 12px inner padding) holding a 440px inset photo with the headline and the form beside it. Mobile untouched (402px pixel-identical). Branches: `web_app`, `admin_cms`.

### 2026-10-08 — Staging no longer labelled Production

Staging is a separate Vercel project that deploys `web_app` as *its* production branch, so `VERCEL_ENV=production` there and the build badge said **Production**. `vite.config.ts` now reports production only when the branch is `web_prod`; `api/config.ts` and `api/annotations.ts` apply the same rule, so staging stops writing the bare `aurelia:demo:config` / `aurelia:demo:annotations` keys (production's) and uses `…:web_app`. Staging's published flags therefore start from whatever is under the `:web_app` key — re-publish once on staging. Branches: `web_app`, `admin_cms`.

### 2026-10-08 — Sign-in desktop: smaller inset photo with headline

`SignInPage.tsx`, `lg:` only: the photo is no longer ~75% of the window — it is an inset rounded panel (`rounded-24`, 16px page margin, 44% wide, max 720px) carrying a new headline, "Wellness, shaped around how you feel.", and a one-line subtitle over a bottom scrim. Back button and logo move onto the panel; the form centres in the remaining width at max 400px. Mobile untouched (402px pixel-identical). Branches: `web_app`, `admin_cms`.

### 2026-10-08 — Home promo banner contained on desktop

`HomePage.tsx`: at `lg:` the dark "Generative Wellness Care" banner is no longer full-bleed — it sits in the content column (912px max, `rounded-[20px]`, 48px padding, `mt-40`) like every other section, since it was the only edge-to-edge block on the page. Mobile untouched (402px pixel-identical). Branches: `web_app`, `admin_cms`.

### 2026-10-08 — Promo banner folds into one row on desktop (902px to 412px tall)

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request) / `mobile_app` (desktop only) /
`storybook` (page section).

The dark "Generative Wellness Care" banner stacked three blocks on desktop
(headline, a 494px-tall card pair, then copy and CTA), 902px in all. At
`lg:` it is now a two-column grid: badge, headline, copy and Start your
Journey on the left, the rotated card pair on the right at a smaller
`--promo-card` (170px) with `overflow-visible` so the 30° corners are not
clipped by the narrower column. 412px tall at 1440px. `--promo-card` moved
from the inline style into classes so it can change at the breakpoint; the
new grid wrapper has no classes below `lg:`. Mobile banner compared
pixel-for-pixel before and after: identical.

---

### 2026-10-08 — Wellness goal card: progress and Alignment Score side by side on desktop

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request) / `mobile_app` (desktop only) /
`storybook` (worth a refresh of `WellnessObjectiveCard`'s expanded story).

At `lg:` the expanded "Learn more" panel puts "What's helping me progress"
and the Alignment Score panel in two equal-height columns instead of two
full-width stacked boxes, where the gauge sat alone in a wide grey box with
the state lists pushed to opposite edges. The two action buttons below now
line up under each column. `AlignmentPanel` itself is untouched (the Player
check-in shares it). Mobile card compared pixel-for-pixel: identical.

---

### 2026-10-07 — Home's closing CTA becomes a left/right banner on desktop

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request) / `mobile_app` (desktop only) /
`storybook` (page section, not a shared component).

At `lg:` the "Casual Intelligence for Global Community" card lays out as a
banner: headline and subline left-aligned on the left, Get Started on the
right, gradient turned 90° so espresso sits behind the words and orange
behind the button. The gradient moved from an inline style to Tailwind
classes so it can change at the breakpoint. Mobile card compared
pixel-for-pixel before and after: identical.

---

### 2026-10-07 — Sign-in gets a real desktop layout; mobile frozen by rule

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request) / `mobile_app` (desktop only) /
`storybook` (page, not a shared component).

`/login` at desktop width was the 402px phone screen floating in the middle
of an empty window. At `lg:` it is now a split screen: the photo fills the
left side full height, the form sits in a 480px panel on the right, logo
centred over the photo. Every change is `lg:`-scoped; the 402px screen was
compared pixel-for-pixel before and after and is identical. `CLAUDE.md` now
records the product owner's standing rule that mobile web is frozen unless a
change is explicitly asked for.

---

### 2026-10-07 — Desktop taste-skill review: Home spacing regression, feature grid

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request) / `mobile_app` (desktop only) /
`storybook` (no story affected).

First review run through `design-taste-frontend` (Redesign - Preserve, desktop
`lg:` only) over the skill's in-scope surfaces: Home below the hero, Upgrade,
Invite. Upgrade and Invite already read well at 1440px; two fixes on Home:

- **The live-sessions/Quick Start row sat flush under the prompt box.** A
  regression from the side-by-side change: both sections dropped their `mt-40`
  at `lg:` and nothing replaced it. The wrapper now carries `lg:mt-40`;
  measured gap is 51px on desktop, identical to mobile.
- **The six Adaptive Wellness feature cards ran 2 x 3 at desktop width**,
  each card mostly empty space. `lg:grid-cols-3` makes it 3 x 2. Mobile stays
  2 columns.

Mobile re-measured at 402px: gap and grid unchanged.

---

## Entry format

```
### <date> — <short name of the change>
**Lands on:** <branch(es) the commit actually reached>
**Not on:** <branch(es) that could plausibly want it but do not have it yet, and why>

<1-3 sentences: what changed and why, not a re-explanation of the commit body.>
```

Newest first. A branch left off "Not on" entirely means the change does not
apply there (a Flutter-only fix has nothing to say about `web_prod`).

---

### 2026-10-07 — taste-skill installed as a project skill, with Aurelia overrides

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request; tooling only, nothing ships) /
`mobile_app` (the skill puts native mobile out of scope) / `storybook`.

Vendored upstream `design-taste-frontend` (taste-skill `b482f7a`, MIT) into
`.claude/skills/design-taste-frontend/`, unedited except for an overrides
block at the top: Figma tokens, Mulish, Lucide, light-only, Unsplash covers,
the 1px spacing scale and existing copy win over the skill's defaults, and
it applies to new or pitch-like surfaces, not the cockpit, player or admin.

### 2026-10-07 — Promo banner's card pair drifted from the text column on wide desktop

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (no desktop width there) /
`storybook` (no story affected).

The dark "Generative Wellness Care" banner's rotated card pair bleeds past
both edges of its row on purpose — Figma's own "content SPACE_BETWEEN,"
drawn for the 402px mobile frame it reads as dramatic on. On a wide desktop
window that row has no cap, so it centers on the *window* while the text
above and below it centers on its own 960px column; both share a centre
point mathematically, but the text's left edge sits well left of where the
(much wider) row's own content starts, which reads as the cards drifting
away from the text rather than sitting with it. Measured before fixing:
at 2560px the cards' row spanned the full 2300px of available width while
the text stayed capped at 960. Capped and centered the row with
`lg:mx-auto lg:max-w-[960px]`, same column as the text; below `lg:` it still
bleeds exactly as before (verified: 0–402px at a 402-wide viewport,
unchanged).

---

### 2026-10-07 — Desktop sweep: a dead hamburger on Chat/Help, Sessions' single column

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (nothing here applies — no
desktop sidebar or `lg:` concept on Flutter) / `storybook` (no story
affected).

A broader desktop-mode pass (no `/design` skill exists on this account —
checked — so this was a manual sweep: screenshot every main authenticated
page at 1440px, compare against mobile, fix what's actually broken). Three
real findings, all `lg:`-scoped, mobile re-verified pixel-identical at 402px
on every page touched:

- **`ChatHeader`'s "Open menu" button had no `lg:hidden`.** Every other
  page's own hamburger does (`HomePage`, `ExplorePage`, `SessionsPage`,
  `ProfilePage`, `WellnessPage`, `InvitePage`, `RecreatePage` — checked all
  eight `openDrawer` call sites). On desktop the mobile drawer it opens is
  itself `lg:hidden`, so the button did nothing and sat there redundant next
  to the already-visible sidebar. Hidden it, plus the same `<span
  className="hidden lg:block" />` spacer those other headers use — without
  it, `justify-between` with only one remaining child snaps that child to
  the start instead of keeping the coin pill / more-menu pinned right.
- **`HelpPage` had the identical gap** — found by the same audit, fixed the
  same way (its title sits in the same flex group as the button, so no
  spacer was needed there).
- **`SessionsPage`'s list was a single column inside its own 960px-capped
  container** — every row at full container width, so ~24 sessions made the
  page nearly 3200px tall with the right half of the screen empty the whole
  way down. `lg:grid lg:grid-cols-2` on the list; the empty-state message
  gets `lg:col-span-2` so it isn't shoved into one narrow column.

Checked and left alone: `PlayerPage` and `ProfilePage` already read fine at
960/640px caps; `WellnessPage`'s single-column goal cards aren't a long
enough list to need a second column the way Sessions did.

---

### 2026-10-07 — Desktop only: a narrower sidebar, and Home's map/Quick Start side by side

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (nothing here applies —
Flutter has no desktop sidebar or `lg:` breakpoint concept) / `storybook`
(no story affected).

Both changes are `lg:`-scoped; nothing here touches the mobile layout —
checked against a 402-wide viewport before and after, pixel-identical.

- **The desktop sidebar was the mobile drawer's own width.** `AppLayout`'s
  persistent `<aside>` carried the same `313px` as the Figma "Menu" frame —
  right for a slide-out panel, oversized for a column that sits beside the
  page at all times. Narrowed to `260px`. Two other places hardcode an
  offset to sit a fixed bottom bar beside that sidebar rather than under it
  (`SessionDetailPage` and `SessionSettingsPage`, both `lg:left-[313px]`) —
  updated both to `lg:left-[260px]` in the same change, or the bars would
  have landed under a 53px gap. The mobile drawer itself is a separate
  element with its own width and was never touched (confirmed at 313px,
  unchanged).
- **Home's "Ongoing Live Sessions" map and "Quick Start" were stacked on
  desktop the same way they are on mobile**, despite the extra width going
  unused. Wrapped both sections in an `lg:grid lg:grid-cols-2` row. The map
  keeps its own aspect ratio (its gradient margin can't be cropped without
  losing the design, so it was never a candidate for a forced height) and
  becomes the taller column at this width; Quick Start's section stretches
  to match via the grid's default `items-stretch`, and its card row (now
  `flex-1`, cards `lg:h-auto`) fills that height rather than leaving blank
  space under a short 160px row. Measured live: both sections render at
  identically 432px on a 1440px-wide screen.

---

### 2026-10-07 — Chat header dropdown: real Insights/Settings icons

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth the same swap if
the Flutter cockpit has an equivalent menu) / `storybook` (worth a story
refresh for `ChatHeader`).

Replaced `ChatHeader`'s "More options" dropdown — lucide's `TrendingUp` and
`SlidersHorizontal` stand-ins — with the real exported icons
(`icon-menu-insights.png`, `icon-menu-settings.png`), same treatment as
Progress's Chapters/Insights tabs: a small `ComponentType<{ size,
className }>` wrapper per icon so the existing `<Icon size={19} .../>` call
site didn't need to change shape.

---

### 2026-10-07 — Chat header's Publish button: 16px text, should be 14px

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth checking the
Flutter equivalent for the same size) / `storybook` (no story for
`ChatHeader` yet).

The dropdown's "Publish" button carried `text-style-body` (16px) instead of
`text-style-body-small` (14px) — a one-class fix in `ChatHeader.tsx`.

---

### 2026-10-07 — Chat's "ready" result gets a collapsible "Reasoning"

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth the same addition if
the cockpit's generating/ready flow gets built there) / `storybook` (worth a
story for `SessionReasoningCard`).

A new reference showed the chat cockpit's "ready" result sitting under a
"Here it is:" label with a collapsible "Reasoning" chip — closed by default,
opening onto a short paragraph explaining what was built, before the result
card itself. Added `SessionReasoningCard`
(`src/components/chat/SessionReasoningCard.tsx`) and swapped it in for
`SessionProgressCard` specifically in `ChatPage`'s `sessionState === 'ready'`
branch — the `generating` branch (`SessionProgressCard`/`SessionProgressCardV2`,
the percentage-climbing state) is untouched. Confirmed with the user this
should show for any round that reaches "ready," not just a brand-new thread,
since `sessionState` already reaches `'ready'` the same way on a first build
and on every later "Apply new changes." The reasoning text itself is a
placeholder string for now — there's no brief/changes history yet to compose
a real explanation from, and the user asked for placeholder copy "close
enough to fit" rather than wiring it up today.

---

### 2026-10-07 — A soft ambient drift on the promo banner's glow

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth the same touch if
the promo banner gets built there) / `storybook` (not worth its own story —
the motion is the whole point and a static catalogue frame can't show it).

Home's dark "Generative Wellness Care" banner has two blurred orange
ellipses behind its content (Figma's own "Ellipse 6/7") that were flat and
static. Added `.u-glow-drift` to `motion.css` — a slow opacity-and-scale
breathe, 10s and 13s on the two blobs with a negative delay on the second so
they drift out of phase rather than pulsing in unison, which is what keeps
it reading as ambient instead of a visible beat. Parameterised on a
`--glow-opacity` custom property since the two ellipses keep their own
different resting opacity (0.5 and 0.35) and one keyframe rule needed to
serve both without either jumping on its first frame. Picked up by the
existing `prefers-reduced-motion` blanket rule in the same file, same as
every other animation here — nothing extra needed for that.

---

### 2026-10-07 — Live-sessions stats count up instead of sitting pre-filled

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth the same treatment
on the Flutter equivalent) / `storybook` (worth a story for `CountUp`).

The "Ongoing Live Sessions" card's three numbers (87k People, 20k Today, 50
Now) were static text on both `HomePage` and `ExplorePage` — each page held
its own copy of the same hardcoded array. Added
`src/components/ui/CountUp.tsx`: ticks a number up from 0 to its target over
1.2s on mount, eased the same decelerating curve as everything else in this
app, with a `formatCompactCount` helper for the "87k" shorthand. Both pages
now hold the stats as numbers and animate them the same way instead of
printing the formatted string outright. `prefers-reduced-motion` is checked
by hand here — there's no CSS transition to tween formatted text like "87k",
so `motion.css`'s blanket rule has nothing to catch; reduced motion skips
straight to the final value.

---

### 2026-10-07 — Player's post-session check-in: Alignment Score, unified into the sheet, and shared with Session Detail's Lineage Tree

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (this whole flow is worth
porting — the Flutter player had neither the old floating check-in nor this
one) / `storybook` (worth stories for `AlignmentPanel` and `LineageTreeCard`
now that both are shared components).

A new reference for `PlayerPage`'s post-session state, compared against what
was actually in the code. Four confirmed gaps, each checked with the user
before building rather than guessed:

- **The mood check-in was a `fixed` card floating over the sheet, with its
  own "Skip."** The reference shows it flowing as the first block inside the
  same scrollable sheet content, pushing the session's own info down rather
  than sitting on top of it — once it is part of the scroll, scrolling past
  it *is* skipping it, so "Skip" is gone. `SessionCheckInCard` is now
  `SessionCheckIn`, a normal block rendered inside the scroller.
- **No Alignment Score.** The reference shows the same score-gauge-plus-
  Previous/Current-state panel `WellnessObjectiveCard` draws on `/wellness`,
  under the check-in's mood-or-text step, in both states. Extracted that
  panel into `src/components/wellness/AlignmentPanel.tsx` (gauge + the two
  state-tag columns) so `WellnessObjectiveCard` and `PlayerPage` draw it
  from one place instead of each growing their own copy — the same mistake
  `TagRow` made once already. The score and before/after tags are mock
  constants (65%, `anxious/scattered/overwhelmed` → `aligned/grounded/
  peaceful`) — there is no backend to compute a real one.
- **Two new action chips, "Elaborate on my experience" and "Suggest my
  morning boost,"** sit after the tags, visible whether or not the session
  has finished. Same hand-off Wellness's own "Analyze my state" chips use:
  `navigate('/chat', { state: { ask: '…' } })`, landing in the cockpit with
  the question already asked.
- **"Details" showed "Creator's intent / In the mix / Set for you"; the
  reference shows the Lineage Tree** `SessionDetailPage` already draws.
  Extracted `LineageRow` and its wrapping card into
  `src/components/ui/LineageTreeCard.tsx`, shared by both pages now.
  `SessionDetailPage`'s own Details section switched to the same shared
  component in the same change — one fewer place for the two pages to drift
  apart from. `session.intent`/`.layers`/`.personalization` are no longer
  read on this page; nothing else used them.

"Recreate your own version" was the one section the reference didn't show at
all in any of its three states — confirmed with the user it stays, same
position, rather than assuming the omission meant delete it.

---

### 2026-10-07 — PlayerPage had its own divergent tag chip; "TagRow is still wrong" was actually two different pages

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth checking whether the
Flutter player has the same divergence) / `storybook` (no story change needed,
`TagRow` already has one).

Several rounds of "the tag colour is still wrong" after `TagRow.tsx` had
already been fixed turned out to be two separate, visually near-identical
pages: `/session/:slug` (`SessionDetailPage`, uses `TagRow`, was correct) and
`/play/:slug` (`PlayerPage`), which had its own hardcoded solid-`#FF881B`
pill, added under a comment citing a different Figma frame (`16760:1688`) as
justification for not sharing `TagRow`. Every fix to `TagRow` was correct and
simply never touched the page being screenshotted. Found by asking for the
rendered `<span>`'s literal `class` attribute from devtools, which didn't
match `TagRow` at all — a faster path than the cache/build/deploy checks that
preceded it (browser cache, Vercel build cache via a diagnostic colour push,
CSS bundle filename, all ruled out first). `PlayerPage` now renders
`<TagRow tags={tags} />` like every other page; its own `SHOWN_TAGS`/`overflow`
locals are gone. Lesson for next time one component's fix "isn't showing up":
confirm the exact route in the URL bar before re-checking the component, since
two pages can render the same session data in two different hand-rolled
markups.

---

### 2026-10-07 — Recently Played cards needed their own text scrim; Session Detail's style cards were a size and an icon off

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (both gaps are worth
checking for on the Flutter equivalents) / `storybook` (worth a story
refresh if `RecentCard` or `StylePresetCard` ever gets pulled out as its
own component).

Two separate reference comparisons in one round:

- **Explore's "Recently Played" shelf (`RecentCard`)** painted its title/
  author/time text directly over `CoverImage`'s scrim with no extra
  backdrop, unlike `SessionGridCard`'s frosted panel. A bright photo (the
  cyan half of the reference's own example) left the text low-contrast.
  Added the same tapered `backdrop-blur-sm` panel behind just the text
  block, masked so it fades in rather than cutting off sharply.
- **Session Detail's style-preset cards** (`StylePresetCard`, the
  "Recreate your own version" shelf) had a 48px orb in a 164px card and a
  full-width `Repeat2` button. The reference shows the same 73px-orb,
  173px-card proportions as `PlayerPage`'s own recreate shelf, and a
  pill-shaped button sized to its content, with `Shuffle` for the icon —
  not `Repeat2`. Matched both. The page's other `Shuffle`-less button, the
  sticky bottom "Recreate" CTA, had the same icon mismatch (its
  `bg-[#331B04]` colour was already correct) and is now `Shuffle` too.
  `StylePresetCard` stays its own component rather than merging into
  `RecommendationCard` — it forks a style brief, not a session preview,
  and the two have different navigation targets.

---

### 2026-10-07 — Player's "Recreate your own version" orbs were missing their play glyph

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (worth checking whether the
Flutter player's equivalent cards have the same gap) / `storybook` (worth a
story refresh for `RecommendationCard`'s `recreate` variant).

`RecommendationCard`'s 73px orb carried a comment stating the screen's own
card deliberately has no play glyph over it, citing a different frame
elsewhere in the same file that does. The reference for `PlayerPage`'s own
"Recreate your own version" shelf (`recreate` variant) shows a translucent
white circle with a play triangle centred on the orb — the comment's
distinction didn't hold for this variant specifically. Added that glyph, same
visual language as `HomePage`'s `PlayGlyph`, scaled down for the 73px orb;
the cockpit's `toggle` cards (used from `ChatMessageItem`) are unaffected and
still render the plain orb, which matches their own reference.

---

### 2026-10-07 — Style cards: the sharp top-right corner was a misread, reverted; they need an orange border

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (the border fix applies
there too) / `storybook` (worth a story refresh for `StylePresetCard`).

- **The previous round's `rounded-tr-4` was wrong.** It was read off a
  hand-drawn circle annotating a screenshot, interpreted as "the
  top-right corner is sharper than the others." A clean, unannotated
  reference this round shows all four corners equally rounded — zoomed
  in, there's no asymmetry at all. Reverted to plain `rounded-16`. The
  annotation was pointing at something else on that card (most likely
  the missing border below), not the corner geometry; worth remembering
  that a circled region doesn't always mean "this exact edge is wrong,"
  especially near a corner where a border and a radius both live.
- **What the card actually needs: a visible border**, not the near-
  invisible `border-border-subtle` it had — pixel-sampled the new
  reference at `#F2A54B`, an orange that doesn't match an existing
  token, so it's an explicit value like the session's other off-token
  colours.
- Confirmed live: corners uniform, border visibly orange, matching the
  reference card-for-card.

### 2026-10-07 — Session Detail: tag colour/size, and one corner of the style cards

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (both fixes apply there
too) / `storybook` (`TagRow` is a shared component — worth a story
refresh).

- **`TagRow`** (the `#hashtag` pills on Session Detail, shared with My
  Wellness) was `bg-gold-100 text-warning-700` at `text-style-caption`
  (10px) — a pale yellow chip with dark amber text, nowhere close to the
  reference's warm peach chip with vivid orange text. Pixel-sampled the
  reference screenshot rather than guess: background `#FDF3E9`, text
  `#EF8B39` — neither matches an existing token, so both are explicit
  values, same treatment as the other off-token colours already logged
  in `DESIGN-SYSTEM-HISTORY.md`. Bumped the type from caption to
  `text-style-body-small` (14px) and the padding from `px-10 py-4` to
  `px-12 py-6` to match the chunkier pill in the reference — confirmed
  against a live screenshot, not just the computed styles.
- **`StylePresetCard`** (the "Increase Yellow" / "Less movement" cards
  under "Recreate your own version") was a uniform `rounded-16` on all
  four corners; the reference has a visibly tighter top-right corner —
  close to square, not just a smaller round. Added `rounded-tr-4` on top
  of the existing `rounded-16`.

### 2026-10-07 — "New session" radius corrected; Player Beta removed entirely

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (the Flutter app never
had Player Beta, so nothing to remove there; the radius fix doesn't
apply, it's web-only chrome) / `storybook` (if the drawer's "New
session" button or the plain player have a story, refresh the radius
there too).

- **Drawer's "New session" button** was `rounded-[60px]`; Figma's own
  value for this frame is 16px. The code comment citing "radius 60" was
  wrong, not aspirational — corrected both.
- **Player Beta removed, not just left off.** It was a deliberate,
  documented feature (`/__demo`'s `player.beta` flag, default off,
  described at length in `CLAUDE.md` and `PRD.md`) — explicitly asked to
  be taken out this round rather than kept dormant: *"that screen
  shouldn't exist anymore, we should be using the previous default."*
  Removed the whole surface rather than just disabling it:
  - Deleted `src/pages/PlayerBetaPage.tsx` and `src/lib/playerBeta.ts`
    (the `playerHref()` URL-rewrite helper).
  - Removed the `/player-beta/:slug` route and its lazy import from
    `App.tsx`.
  - `PlayerPage.tsx` no longer checks the flag or redirects to the beta
    page — `/play/:slug` is now the only player, unconditionally.
  - `MiniPlayer.tsx` and `AttachedSession.tsx` link straight to
    `/play/:slug` again instead of rewriting the href through
    `playerHref()`.
  - Removed the `beta` feature from the `player` module in
    `src/demo/modules.ts` — the `/__demo` console no longer offers a
    switch for a screen that doesn't exist.
  - Removed the "Player Beta" section from `PRD.md` (and the
    `PlayerBeta` node from its site-map diagram) and the long `/__demo`
    explainer paragraph from `CLAUDE.md` — both described current
    behavior, and the behavior is gone.
  - Verified: `tsc -b` and a production build are clean with no
    `PlayerBetaPage` chunk in the output, and `/play/:slug` no longer
    redirects anywhere.

### 2026-10-07 — Real icons for the drawer's Invite a Friend / Help rows

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same two icons apply
there too) / `storybook` (worth a story update alongside the other four
nav icons from the previous round).

- Same treatment as the previous round's four nav rows: `UserPlus` and
  `HelpCircle` (lucide stand-ins) replaced with the real exported icons
  (`src/assets/icon-nav-invite.png`, `icon-nav-help.png`) through the
  same `NavIcon` wrapper already in `AppLayout.tsx`. `UserPlus` stays in
  use on `/admin/users` — a different, unrelated placement — so only
  this file's two call sites changed.

### 2026-10-06 — Real icons for the drawer's four nav rows

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same four icons apply
there too) / `storybook` (worth a story update for the new assets).

- The drawer's "Sign In" / "Explore" / "Sessions" / "My wellness" rows
  were lucide stand-ins (`User`, `Compass`, `ListMusic`, `Waves`) — none
  a real match for the Figma reference's own glyphs. Replaced all four
  with the actual exported icons (`src/assets/icon-nav-*.png`), rendered
  through a small `NavIcon` wrapper in `AppLayout.tsx` rather than
  lucide components, since `NavItem`'s `text-icon-default` colour
  wrapper has nothing to tint on a flat PNG — the colour is baked into
  each file already.
- Caught and fixed one mistake before pushing: Explore's and My
  wellness's files were swapped on the first pass (the wave/chart icon
  is My wellness's, the stacked-cards icon is Explore's) — a live
  screenshot comparison against the reference caught it immediately.
- Note for later: the Sign In icon's stroke renders at `#171717`
  (near-black); the other three are `#331B04`, the same off-token brown
  already logged in `DESIGN-SYSTEM-HISTORY.md`'s open-colours table.
  Left as supplied rather than recoloured — these are the user's own
  exported assets, not ours to repaint without being asked — but it may
  be worth a matching re-export later if the slight mismatch is visible
  side by side.

### 2026-10-06 — The generating-V2 build card: a missing shadow, an oversized icon

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same two fixes apply
if/when this option ships there) / `storybook` (`SessionProgressCardV2`
and `GeneratingShape` already have an entry there per the round that
introduced them — worth a refresh).

- `SessionProgressCardV2` (`/__demo` `chat.generatingV2`, the "building
  your session" card with the morphing-squares mark and rotating status
  line) had no shadow at all — `rounded-24 bg-surface-default p-16`,
  nothing else — unlike the Figma reference. Added `CARD_SHADOW`.
- `GeneratingShape` was rendered at 54px, the same height as the regular
  `SessionProgressCard`'s circular photo thumbnail. The two don't read
  the same at that size: a photo at 54px is just a photo, but a flat
  2×2 grid of saturated gold squares at the same pixel height reads
  noticeably larger next to two lines of 14px/10px text. Reduced to
  40px (both the one call site and the component's own default).
- Verified by actually driving the build flow in a live browser rather
  than guessing from the component in isolation — the `generatingV2`
  demo flag only takes effect from a fresh page load (`FeatureFlags`
  reads it once on mount; a same-tab `localStorage` write mid-session
  doesn't trigger a re-read, only a `storage` event from *another* tab
  does), so it has to be set before the first navigation, not toggled
  partway through a running session.

### 2026-10-06 — The inverse logo gap is closed, and a better live-sessions map asset

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (both assets apply
there too) / `storybook` (`AureliaLogo`'s rendering changed again — worth
a story refresh, same as the last logo round).

- **`AureliaLogo`'s `inverse` variant** — the white mark used over Sign
  In's and Sign Up's photo header — was still the hand-traced SVG cutout
  noted as a gap in the last logo round ("no white export of the new
  mark exists yet"). Got the real export this round
  (`src/assets/aurelia-mark-inverse.png`): one flat image with the mark
  *and* the wordmark already white, not a mark to recolour and a
  separately-styled word next to it. `AureliaLogo` renders it as a single
  image for `inverse` now instead of composing mark + text, which also
  means `markOnly` has no effect combined with `inverse` — there's no
  placement that needs that combination yet, and no mark-only crop of
  this asset to serve it from if there were.
- **`live-sessions-map.png` replaced outright** with a better-composed
  source image (same 362:320 aspect ratio as the card, so `bg-cover`
  still shows it at zero crop) — the dot-map sits much closer to the top
  of its own canvas than the old asset did. No CSS changes needed on
  either `HomePage.tsx` or `ExplorePage.tsx`; both read the same file.

### 2026-10-06 — Self-hosted Mulish: the sidebar font wasn't actually different, it was a race

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (nothing to port — the
Flutter app bundles its own font asset rather than linking a webfont) /
`storybook` (should pick up the same self-hosted file so its catalogue
doesn't race the same way).

- **The drawer's font looked different signed out vs signed in** — same
  component (`AppLayout.tsx`'s `SidebarContent`, one copy for both
  states), same `text-style-body` class either way, so nothing in the
  code actually branches on sign-in state here. The real cause: Mulish
  was linked from `fonts.googleapis.com` with `display=swap`, which
  means the browser paints with a fallback system font first and swaps
  in Mulish only once it's fetched. Opening the drawer signed out (right
  after the page loads) and opening it again signed in (after several
  more seconds of clicking through the sign-in flow) are two different
  points in that race — same font, same file, different odds of having
  already won the swap.
- Fixed by removing the external dependency rather than tuning the
  timing: downloaded the actual font file
  (`fonts.gstatic.com/s/mulish/v18/1Ptvg83HX_SGhgqk3wot.woff2` — the
  same **one** variable-font binary Google's own CSS points all four
  requested weights at; it isn't four separate files) to
  `public/fonts/mulish-variable.woff2`, added the matching four
  `@font-face` blocks (300/400/500/600) to `src/index.css`, and replaced
  `index.html`'s Google Fonts `<link rel="stylesheet">` with
  `<link rel="preload" as="font">` pointed at the local file. That
  removes the "fetch a stylesheet, parse it, discover the font URL,
  *then* fetch the font" waterfall entirely — the browser starts
  fetching the one file it actually needs immediately, from the same
  origin as everything else.
- Confirmed live: `document.fonts.status` reads `"loaded"` on first
  check now (previously timing-dependent), and the drawer's rendered
  glyphs are pixel-identical signed out vs signed in.

### 2026-10-06 — Sign In's hero photo: real asset, no more Unsplash+ watermark

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same asset should
replace the equivalent there) / `storybook` (not a shared component).

- `src/assets/auth-hero.png` — the meditation photo behind Sign In, and
  reused by `AuthShell` for Sign Up and Forgot Password — was a licensed
  Unsplash+ preview, watermarked. Replaced with the real supplied photo
  (same scene, same crop, exactly 2x the old file's pixel dimensions).
  One file, so all three screens picked it up with no code change.

### 2026-10-06 — The "Back" button sweep missed two buttons entirely, not just their radius

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same fix applies there)
/ `storybook` (not a shared component).

- The earlier radius sweep changed every back button's corner from
  `rounded-full` to `rounded-12`, but two of them — `SessionSettingsPage`
  and `ProfilePage`'s own (viewing someone else) — had no
  `bg-surface-default` at all, so they rendered as a bare floating arrow
  with no card behind it rather than a wrong-radius card. A side-by-side
  the user sent this round made the gap obvious. Added the background
  (and `shadow-sm`) to both.
- While fixing those two, standardized every back button to the exact
  same recipe — `size-44`, `bg-surface-default`, a shadow
  (`shadow-sm` or `CARD_SHADOW`, whichever the file already used
  elsewhere) — rather than leaving `ChallengeDetailPage` and
  `SeeAllPage` at `size-40` or `SessionDetailPage`/`PlayerPage` without a
  shadow. The photo-overlay back buttons (`Sign In`, `AuthShell`) are
  untouched on purpose — `bg-black/30 backdrop-blur-sm` over a photo is a
  deliberately different treatment, not a missed case.

### 2026-10-06 — The real logo, replacing the hand-traced approximation

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (the Flutter app should
get the same asset — `docs/FOR-MOBILE.md` says the vectors are shared,
not re-traced) / `storybook` (the shared `AureliaLogo` component
deserves a story refresh since its rendering changed).

- `AureliaLogo.tsx`'s own doc comment already said what to do here: *"If
  the original vector exists... drop it in and replace the shapes
  below."* Got the real export this round (`src/assets/aurelia-mark.png`,
  48×48) after two failed attempts earlier in the session — one arrived
  as a 1×1 placeholder, one came through as a live chat interjection that
  never saved to a readable file. A proper message attachment finally
  worked.
- Swapped the hand-traced SVG (a rounded tile with a sweep and a dot,
  approximating the real mark) for an `<img>` of the actual asset, in the
  one file every placement reads from — hero, drawer, admin sidebar,
  sign-in, site lock all update together. The `inverse` variant (plain
  white tile for photo overlays, used on Sign In / Sign Up) is unchanged
  — there's no white export of the new mark yet, so it still falls back
  to the hand-traced cutout version for that one context.

### 2026-10-06 — My Wellness's Analytics/Connect chips were still rounded-full

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same fix applies there)
/ `storybook` (not a shared component).

- `WellnessTabButton` (the two standalone pills above the tab content,
  not the shared `SegmentedControl`) was `rounded-full`. Missed in the
  earlier hamburger/back/Recreate sweeps because it's its own
  one-off component. Now `rounded-12`.

### 2026-10-06 — Progress page: real icons for Chapters and Insights, not lucide stand-ins

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same two icons apply
there too) / `storybook` (worth a story update for the new icon assets).

- The "Chapters" tab icon (lucide `Library`, a book-stack glyph) and the
  "Insights" tab/card icon (lucide `Sparkles`) were always approximations
  — a comment on the insight card already flagged this: *"Outline in the
  frame (`vuesax/outline/star`), not a filled glyph"*. Replaced both with
  the actual exported PNGs (`src/assets/icon-chapters.png`,
  `src/assets/icon-insight.png`), rendered through two small wrapper
  components (`ChaptersIcon`, `InsightIcon`) that accept the same
  `size`/`className` shape the lucide icons did, so the `Tab` component
  and the `TABS` array needed no restructuring beyond widening the icon
  prop's type from `typeof Library` to `ComponentType<{ size?; className?
  }>`.
- Icon files came in as flat PNG (16×16 and 20×20) rather than SVG — SVG
  attachments aren't accepted by the chat's upload path (it expects a
  rendered raster image, and SVG is markup that needs a render step
  first, which is also commonly blocked as a script-injection vector).
  PNG at icon size is the right call here regardless: these are small,
  flat, single-use glyphs, not art that benefits from being scalable.

### 2026-10-06 — Live-sessions map: reverted the "140% crop," the gradient margin was the design all along

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same revert applies
there) / `storybook` (not a shared component).

- **The `backgroundSize: '140% auto'` / `backgroundPosition: 'center
  bottom'` crop from two rounds ago was wrong.** It was built on the
  assumption that the source asset's own top gradient band (no dots,
  ~28% of its height) was slack to crop out. A side-by-side the user
  sent this round, normalized to the same scale, showed the opposite:
  the correct look (their "yang seharusnya") has visible gradient padding
  on *both* top and bottom of the card, not dots filling it edge to edge.
  Re-measuring the source PNG confirms it: dots span 28.1%–77.5% of the
  image's height, a bottom margin as real as the top one, previously
  unmeasured. Since the card's aspect ratio exactly matches the image's,
  plain `bg-cover bg-center` — what both pages had *before* the "fix" —
  shows the whole image at exactly zero crop, reproducing that margin on
  every edge. Reverted both `HomePage.tsx` and `ExplorePage.tsx` to it.
- Confirmed by normalizing the user's two screenshots to the same width
  and comparing directly (not by eye at different scales, which is what
  made the "too much top space" read as a real bug two rounds ago), and
  again live after reverting: the rendered card now matches their
  reference almost exactly.

### 2026-10-06 — Explore's top gradient and live-sessions map were never fixed (only Home's copy was); hamburger and back buttons standardized sitewide

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (all fixes here apply
there too, including the duplicate-component lesson below) / `storybook`
(not shared components, except the icon-button radius — worth a story
update there too).

- **Explore's "Ongoing Live Sessions" map card was still `bg-cover
  bg-center`.** A previous round fixed the empty-top-space problem on
  Home's copy of this card (`backgroundSize: '140% auto'` +
  `backgroundPosition: 'center bottom'`) and reported it done — but
  `ExplorePage.tsx` has its own, separate copy of the exact same card
  (same `liveSessionsMap` asset, same markup), never touched. That's why
  the complaint kept coming back after being marked fixed: the two pages
  render two different instances of this "component." Applied the same
  fix here. There is no shared `LiveSessionsMapCard` component — that's
  worth doing if this duplication bites again.
- **Explore's top header gradient** didn't match its Figma frame
  (`16744:9604`, "Top Header"): Figma's is a 122px band fading from
  `rgba(255,230,130,0.6)` to fully transparent, laid over the page's own
  background; the code had an opaque `#FFE682` fading to opaque
  `#FFFFFF`, sized only to its (shorter) content instead of the full
  122px. Now matches both the color stops and the height.
- **The hamburger "Open menu" button was a different component on nearly
  every page** — `rounded-full` at size 40 or 44, `text-icon-strong`,
  inconsistent icon sizes, one page (`InvitePage`) even hand-rolling its
  own three-bar icon instead of lucide's `Menu`. `ProfilePage`'s own
  button (`rounded-12`, size 44, `text-icon-default`, `Menu` at 20) was
  already the odd one out in the *correct* direction — Figma's actual
  spec. Standardized every page's hamburger to match it: `Home`,
  `Explore`, `Sessions`, `Wellness`, `Invite`, `Help`.
- **The "Back" button had the same problem** — `rounded-full` on every
  page except two (`SessionDetailPage`, `ChallengeDetailPage`, already
  `rounded-12` from an earlier round). Standardized the rest to
  `rounded-12` too: `Home`'s drawer aside, `Player`, `Session Settings`,
  `Progress`, `Account Settings` (this round's ss5), `Credits`,
  `Notifications`, `Player Beta`, `Profile`'s own (viewing someone else),
  `See All`, and the photo-overlay back buttons on `Sign In` and the
  shared `AuthShell` (Sign Up / Forgot Password).
- **Explore's filter button, next to the coin pill, doesn't exist in
  Figma** — removed. The category chips row and its "All Categories"
  sheet (opened from the chip itself) still work exactly as before; only
  the redundant header shortcut to the same sheet is gone.

**Not changed — needs the actual asset:** the Settings "Credit
Redemption" row icon. The current code (`CircleDollarSign` from lucide)
doesn't match the diamond/sparkle shape in the screenshot sent this
round, but that screenshot is of the row itself, not the icon file — so
there's nothing to extract the real shape from. Asked for the actual
icon export rather than guessing at a lucide substitute.

### 2026-10-06 — Explore hero radius and Trusted Creators type size; two other flagged items already matched spec

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (both real fixes apply
there too) / `storybook` (not shared components).

- **Explore's hero banner radius** was `rounded-24`; Figma's own Layout
  panel for this frame gives `Radius 20px`, not a value on Tailwind's
  closed scale (0/2/4/8/12/16/24/32/full), so it's `rounded-[20px]` as a
  deliberate raw value — same treatment as `radius/20` and `radius/48`
  elsewhere in this codebase (see `CLAUDE.md`). Height was already correct
  (`aspect-[362/244]`, matching Figma's `Height Fixed 244px`).
- **"Trusted Creators" names** were `text-style-caption` (10px); changed to
  `text-style-body` (16px) as asked. Confirmed live via `getComputedStyle`
  (scoped to the `/profile/:slug` avatar links — a plain text match on a
  creator's name also catches that same person's author credit elsewhere
  on the page, rendered at a different size).

**Not changed — already matched the request when checked:** the Monthly
Challenge card's subtitle (`ExplorePage.tsx`, `challenge.summary`) is
already `text-style-body-small`, 14px, confirmed via live
`getComputedStyle`. The "Picked for You" / "Biggest Impact" shelf cards'
Recreate pill is already `rounded-12`, confirmed the same way (12px) —
this is the same `SessionGridCard` component fixed in the previous round;
the flagged screenshot likely predates that fix reaching the screen it
was taken from.

### 2026-10-06 — Last three Recreate/Join radii, and the live-sessions map's real top-space problem

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (all four fixes apply
there too) / `storybook` (not shared components).

- **Three more "Recreate"/"Join" buttons were still `rounded-full`**,
  missed in earlier rounds because each lives in a different file:
  `SessionGridCard`'s Recreate pill (grid/shelf cards), `RecommendationCard`'s
  Recreate link (chat cockpit), `SessionDetailPage`'s mini style-card
  Recreate button, and Challenge Detail's "Join Challenge" / "View Winners"
  sticky CTA. All four now `rounded-12`, confirmed live via
  `getComputedStyle`.
- **Home's "Ongoing Live Sessions" map card had real empty space at its
  top, not a CSS margin problem.** The previous round checked the section's
  own `mt-*` spacing against Figma and found it already correct, and said
  so. A clearer side-by-side from the user prompted a second look: the
  source asset `src/assets/live-sessions-map.png` (1086×960) has the exact
  same aspect ratio as the card (362/320), so `bg-cover`/`bg-center` was
  applying zero crop — meaning the top ~27% of the image, which is pure
  gradient with no map dots, was rendering as-is. Fixed without touching
  the asset: `backgroundSize: '140% auto'` + `backgroundPosition: 'center
  bottom'` scales the image up and crops the overflow from the top,
  anchoring the visible crop to the bottom where the dots and stats row
  are. Confirmed live with a screenshot — map content now fills the card
  edge to edge.

### 2026-10-06 — Two more "less rounded" fixes; a third item traced to the Player Beta flag, not a bug

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (both radius fixes apply
there too) / `storybook` (not shared components).

- **Home's closing CTA — "Get Started"** was `rounded-[40px]`; the
  reference calls for `rounded-12`.
- **Challenge Detail's Rewards pill** was still `rounded-full` — the color
  and position were corrected in an earlier round, but its radius was
  missed. Now `rounded-12`.

**Not changed:** the third item ("playing a podium/ranked-list cover opens
a card, not the full-screen player"). Traced it to `player.beta` — the
`/__demo` flag documented in `PRD.md`'s "Player Beta" section, default
off (`unreleased: true` in `src/demo/modules.ts`). When it's on, *every*
`/play/:slug` link redirects to the card-style beta player, by design —
"a direct link is not a way around the flag." Verified live: with the
flag off (a clean browser), the same podium link opens the plain
full-screen player correctly. The screenshot's "Sleep Meditation / Adam
Nilson" card is the app's own default demo track, which points at this
being session/flag state in the browser that reported it, not a code
path specific to Challenge Detail's podium or ranked list. Asked the
user to confirm via `/__demo` → Player → Player Beta before changing
anything, since bypassing the flag for one entry point would contradict
how it's built everywhere else.

### 2026-10-06 — Home: menu button shadow, composer buttons less rounded

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same header and composer) /
`storybook` (not shared components).

Two confirmed fixes from this round:

- **The "Open menu" hamburger button had no background and no shadow** —
  transparent lines floating directly on the hero gradient, unlike its own
  row-mate (Sign in / the coin pill), which already carries
  `bg-surface-default shadow-sm`. Matched it to that sibling exactly.
- **The Ask Aurelia composer's mic and send buttons were `rounded-full`**;
  the reference calls for `rounded-12`, consistent with every other
  "less rounded" chip/button fix already made across the app this round.

Two items from the same feedback batch are not done:

- **A replacement Aurelia logo** was attached but arrived as a 16×16
  placeholder with no usable image data (same failure mode as an earlier
  round's icon attachment) — asked the user to resend it as the actual
  file or pasted SVG markup.
- **"Reduce space at the top" of the Ongoing Live Sessions card** does not
  reproduce on the current build: measured live, the gaps are exactly
  `mt-40` (composer → heading) and `mt-16` (heading → card), which
  `DESIGN-SYSTEM-HISTORY.md`-adjacent prose in this very document already
  records as fact-checked against the frame in an earlier pass ("40, 40,
  16, 24, 48, 24, checked in the browser"). Flagged back to the user rather
  than undone on the strength of one screenshot that may be a stale build.

### 2026-10-05 — Player header: dropped the extra sound-switch button

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same header) /
`storybook` (not a shared component).

The frame draws three controls in this header — back, coin, share. A fourth,
a mute toggle, had been added between the coin and share; the component's
own comment already flagged it as "a fourth control in a row the frame drew
with three," and this round's screenshot asked for it to come out. Removed
the button and reverted the row's gap from 12 back to the frame's own 16,
which the comment said was only tightened to fit the fourth control.
`MiniPlayer` carries its own mute toggle already and is unaffected —
`muted`/`toggleMuted` stay in `AudioPlayerContext`, only this page's own
unused destructuring of them (and the now-unused `Volume2`/`VolumeX`
imports) came out.

### 2026-10-04 — Explore page matched to Figma's annotated "Issue 1" frame (16810:8673)

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (every item here applies
there too) / `storybook` (not shared components beyond `CoinMark`, already
covered).

Read the referenced node directly rather than going by the screenshot's five
callouts alone — the node data settled exactly what two of them meant:

- **Hero banner height.** `aspect-[362/200]` → `aspect-[362/244]`, matching
  the frame's own fixed 362×244 content box.
- **"Trusted Guides" heading.** This was a `FlipWord` cycling through
  Creators/Guides/Storytellers/Voices — the screenshot simply caught it
  mid-cycle. The frame's own text node is a single static string, "Trusted
  Creators", with no sign the heading was ever meant to rotate; switched to
  that plain string and dropped the now-unused `FlipWord` import and the
  `ReactNode` title type it required.
- **The Monthly Challenge section rendered every entry in `CHALLENGES`** as a
  horizontal shelf, with the heading pluralizing past one. Every other
  section's Figma frame has a `carousel` child; this one has a single `card`
  — confirmed by reading the node tree, not inferred from the screenshot. Cut
  to `CHALLENGES[0]` and a permanently singular "Monthly Challenge!".
- **The "Join" pill** was `rounded-full`; the frame's own button
  (`Frame 16`) is `cornerRadius: 12`.
- **The points/joined/days stat chips** were `rounded-full`; the frame's
  `statistic` chips are `cornerRadius: 8`. The points chip's icon was
  lucide's generic `Coins` glyph — the frame calls it `icon-token`, the same
  asset `CoinPill` already draws its balance beside everywhere else, so it's
  now `CoinMark` instead.

### 2026-10-04 — Chat cockpit matched to Figma's "Chat" frame (16809:4944), and Recreate's colour fixed sitewide

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (every item here applies
there too) / `storybook` (`CoinPill`, `RecommendationCard` and
`SessionGridCard` are shared components and should get a story update).

Read the referenced Figma node directly (`figma_get_component_for_development`,
`figma_get_file_data`) rather than guessing from the screenshot alone, since
several of these are precise colour/radius corrections:

- **`ChatHeader`'s four icon buttons and `CoinPill`** (shared by 13 screens)
  were `rounded-full` with no shadow; the frame specifies `rounded-12` with
  the same `0 5px 24px 4px rgba(0,0,0,0.05)` drop shadow already used on
  other floating controls in this app (`UpgradePage`, `FeatureCard`).
- **Aurelia's own chat bubble carried an avatar, a "Aurelia" label and a
  timestamp.** The frame runs it as plain paragraph text, flush with the
  page's own left gutter — no sender chrome on that side at all. Removed
  `AureliaLogo`, the label, and the per-run timestamp; `endsRun` (the prop
  that existed only to gate that timestamp) is gone from
  `ChatMessageItem` and its caller along with it.
- **The user's own bubble was a flat `brand-default` fill with a uniform
  `rounded-16` and its own timestamp underneath.** The frame's bubble
  (16809:4985) is a diagonal gradient (`#FFE270` → `#FF993B`) with a
  sent-message tail — the corner nearest the sender, bottom-right, comes to
  a point (`rectangleCornerRadii: [16,16,0,16]`). Timestamp removed to
  match; the read-receipt ticks went with it; the data field itself is
  unchanged.
- **`RecommendationCard` read its asymmetric `[48,20,20,20]` radius off a
  different, older Figma frame** (`16523:9513`, cited in the component's own
  comment). This screen's own card (`16809:4992`) is a uniform `20`,
  confirmed by reading the node directly — switched to match, and the
  border gradient corrected to the established `#FF881B → #FFE682` pair
  (the frame's own paint style resolves to `#FF8514 → #FFE270`;
  `DESIGN-SYSTEM-HISTORY.md` already records that difference as
  deliberately left alone). The play glyph drawn over the orb on every card
  is gone — this screen's own two visible cards carry no such overlay in
  the source file; the `Link` still plays on tap.
- **The suggestion-chip row (`Apply new changes` + the plain suggestions)
  was `rounded-full`.** Figma's own chips are `rounded-12`, and the "Apply
  new changes" chip specifically carries the same brand-gradient hairline
  as the recommendation cards — added via the same border-image technique,
  rather than a plain grey border like the other chips.
- **Every "Recreate" control site-wide used `text-text-primary` (`#3C2405`)
  or, on `SessionDetailPage`'s filled CTA, `bg-icon-strong` (pure black).**
  `#331B04` is already logged in `DESIGN-SYSTEM-HISTORY.md`'s open-colours
  table as the distinct brown this exact control uses in Figma — applied
  as a literal across all four instances (`SessionGridCard`,
  `RecommendationCard`'s recreate variant, and both of
  `SessionDetailPage`'s).

### 2026-10-04 — Session settings tabs: wrong active style and radius, not just rounding

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same tab treatment) /
`storybook` (not a shared component).

The Script/Visual/Sound tabs (and the trailing gear button) on Session
settings had two things wrong, not one: `rounded-full` instead of the
closed-corner `rounded-12` already corrected on Progress's own tab row, and
— the bigger miss — an active state styled as a light pill with a dark
outline (`border-icon-strong bg-surface-default text-text-primary`) where
the reference is a solid dark fill with inverse text, the same treatment
Progress's `Tab` component already uses. Matched both rows to that same
pattern: active is `border-text-primary bg-text-primary text-text-inverse`,
inactive is `border-[#d6d6d6] bg-transparent text-text-primary`. Confirmed
live — the screenshot's thick black bar under "Hold for four counts" is a
device text-selection handle in the user's own screenshot, not anything
this app renders; no code change follows from it.

### 2026-10-04 — Challenge Detail: Rewards pill sat too far from the sheet

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` / `storybook` (not a
shared component).

The previous pass moved this pill off the seam and gave it generous
clearance from the sheet — a reasonable read of that round's Figma crop,
but this round's screenshot showed the reference sits much closer, 8–12px
above the sheet rather than the ~56px it landed at. `bottom-56` → `bottom-34`,
measured live to a 10px gap between the pill and the sheet's visual top.

### 2026-10-04 — Progress page: Insights/Chapters/Social Impact tabs less rounded

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same tab shape) /
`storybook` (not a shared component).

`Tab`'s own comment claimed "radius 40," which for a 35-tall chip is just
`rounded-full` with extra headroom — a full stadium pill either way. The
screenshot comparison showed the actual reference uses a closed rounded
corner, not a pill. Changed to `rounded-12`, matching the radius this
session's other over-rounded chips (`Chip.tsx` and others) were already
corrected to. The same round also flagged the per-row icon in the Insights
list (`vuesax/outline/star`, currently standing in as lucide's `Sparkles`)
as the wrong shape, with the correct glyph supplied as a file attachment —
but what reached this session was a 16×16, 425-byte placeholder with no
usable artwork in it, so that swap is not done; asked the user to resend
the actual SVG markup or a larger export.

### 2026-10-04 — Challenge Detail: Rewards pill restyled off the seam, and the excess gap above the CTA removed

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (both are shape-of-the-page
decisions the Flutter screen should match) / `storybook` (not a shared
component).

Two more fixes on this page, same round of feedback:

- **The gap between Created Session and the sticky CTA bar was much larger
  than it needed to be.** `pb-140` on the content column was added as a
  manual reserve so the last row of cards would never sit under the sticky
  footer — but the footer is `position: sticky`, not `fixed`: it already
  occupies its own slot in normal flow at the true end of the page, so
  nothing above it needs to reserve room by hand. The 140px reserve was
  solving a problem `position: sticky` already solves on its own, and the
  cost was a wall of empty space the screenshot called out directly.
  Replaced with `pb-32`, matching the `mt-32` already set above the Created
  Session section, and reverted the sheet's `pt-40` (added last round to
  clear the Rewards pill, see below) back to `pt-24` now that the pill no
  longer sits in that flow.
- **The Rewards pill had the wrong style and the wrong position.** Last
  round's fix gave it more clearance from the row below by pushing the
  sheet's content down — a reasonable surface read of a 2px gap, but the
  side-by-side Figma comparison in this round showed the real issue was
  upstream: the pill isn't meant to sit on the hero/sheet seam at all. The
  reference floats it well inside the photo, dark and translucent
  (`bg-black/45 backdrop-blur-sm`, `text-text-inverse`) like every other
  control that sits directly over a cover photo — the Play glyphs on
  `SessionGridCard` and `CoverDisc` use the same pairing — rather than the
  solid light pill this had. Moved it from the sheet container into the
  hero container itself (`bottom-56` inside the now-bled hero), restyled to
  match, and left the small gold dot at the pill's edge in the reference
  unaddressed — no way to tell what value or state it represents from a
  screenshot, same reasoning as the podium gradient left open earlier in
  this file.

### 2026-10-04 — Challenge Detail: status-bar gap, Rewards collision, and a missing safe-area inset

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (the session-card blur mask
and the safe-area pattern both apply to the Flutter screens too) /
`storybook` (not a shared component beyond `SessionGridCard`, see below).

Four fixes from the same round of feedback:

- **`SessionGridCard`'s frosted caption panel reads as a seam, not a
  gradient.** `backdrop-blur-sm` has no fade of its own — the rectangle it's
  painted on cuts blur intensity off instantly at its own edge, visible
  against a sharp photo above it even though the *background colour* fades
  via the existing gradient. Added a `mask-image` (and its `-webkit-` form)
  on the same element so the blur itself tapers out over the top ~40% of
  the panel instead of stopping hard.
- **`ChallengeDetailPage`'s hero never bled into AppLayout's status-bar
  clearance.** Every other full-bleed hero (`SessionDetailPage`,
  `ExplorePage`'s header band) counters the `pt-[30px]` AppLayout adds below
  `lg` with its own `-mt-[30px]` plus 30 extra pixels of height, so the
  photo reaches the true top of the viewport instead of stopping where the
  status-bar clearance starts. This page's hero was never given that
  treatment, so `bg-background-default` showed through as a flat strip
  above the back/coin/share row — confirmed via `getBoundingClientRect()`
  (hero top was `y: 30`, not `0`) before the fix and a live screenshot
  after. `aspect-[402/300]` doesn't combine with a `+30px` offset the way a
  fixed height does, so the fix is `h-[calc(100vw*300/402+30px)]`, with
  `lg:h-auto` handing sizing back to the aspect ratio once AppLayout's own
  clearance resets to 0.
- **The Rewards pill nearly touched the "joined/ends" row under it.**
  Measured live: the button (`-top-22`, `h-44`) left only a 2px gap above
  content that starts at the sheet's `pt-24` — close enough to read as a
  collision, which is what the screenshot showed next to the correct Figma
  spacing. Changed the sheet's top padding to `pt-40`, which doesn't move
  the button (still floating on the seam, unaffected by padding) but gives
  the row below it an 18px gap instead of 2.
- **The sticky "Join Challenge" bar had no safe-area-inset-bottom.** Every
  other bottom-pinned control in this codebase that needs one
  (`PlayerPage`'s transport) adds `env(safe-area-inset-bottom)` to its own
  bottom padding; this bar never had it, so on a real phone with a home
  indicator the button's bottom edge sits under that bar instead of clear
  of it — read from the screenshot as "the CTA is hit by an overlay."
  `pb-12` is now `pb-[calc(12px+env(safe-area-inset-bottom))]`, matching
  PlayerPage's own pattern. `env()` resolves to `0` outside a real device,
  so this doesn't change anything in a desktop browser or this sandbox —
  only on the hardware the bug actually shows on.

### 2026-10-04 — Adaptive Wellness eyebrow chip: 10px to the 12px every other chip uses

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same text-style swap
needed there) / `storybook` (not a shared component).

The eyebrow's border/fill was already fixed to match the shared `Chip`
look in an earlier pass, but its text style wasn't checked at the same
time: `text-style-caption` is 10px, where `Chip.tsx` itself (and the Figma
reference) both read 12px. Swapped to `text-style-label-regular` — 12px at
the lighter weight the eyebrow actually uses, as opposed to `text-style-
label`'s medium weight on the interactive filter chips. Confirmed via
computed style (`font-size: 12px`) and a live screenshot.

### 2026-10-04 — Home's closing CTA padding, and three Challenge Detail fixes

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (all four fixes below need
filing for the Flutter equivalents) / `storybook` (no shared component
changed — `HomePage.tsx`'s own CTA block and `ChallengeDetailPage.tsx` are
both page-local).

**Home's closing CTA.** The "Casual Intelligence for Global Community"
card's own code comment already documented the intended line break ("the
frame breaks after 'for'") and added `text-balance` specifically to hit
it — but `px-20` left the text column wide enough that balancing still
landed on "Casual Intelligence for Global / Community" instead. Tested
`px-32` (no change) and `px-48` (correct break) directly against the
reference before picking it — `text-balance`'s break point is sensitive to
exactly how much width is left for the headline, not a linear function of
the padding value, so the middle guess didn't move it at all.

**Challenge Detail**, four Figma-flagged fixes, one a real functional gap
rather than styling: the back/share buttons went from `rounded-full` to
`rounded-12`, matching the squircle treatment applied elsewhere this
session. **The podium's and the ranked list's "play" discs had no click
handler at all** — tapping a track did nothing, where the design means it
to open the full player; both now link to `/play/:slug` the same way
`SessionGridCard` already does elsewhere, verified live (clicking rank 1's
disc now lands on `/play/dolphins-frequency`). The "Created Session" cards
were rendering at a 2:3 ratio (`aspect-[234/351]`) — markedly more
elongated than the 4:5 ratio `SessionGridCard` itself defaults to and the
Home/Explore community shelf uses — tall enough to crowd the page's sticky
"Join Challenge" bar; now `aspect-[4/5]`, matching the component's own
default and giving the sticky footer more breathing room. The podium's
background gradient was also flagged as not matching Figma — left
unchanged pending exact values, since this is a color-matching call and the
screenshot alone didn't give enough confidence to guess at it correctly.

### 2026-10-04 — Adaptive Wellness feature-grid icons: rounded squares, not circles

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only) / `mobile_app` (same badge shape needs
filing there) / `storybook` (`FeatureCard` should get a story refreshed).

`FeatureCard`'s gradient icon badge was `rounded-full` — a perfect circle —
where the Figma reference draws a rounded square, the same "squircle" ratio
the app's own icon tile already uses (`AureliaLogo.tsx`'s `rx="17"` on a
60px tile ≈ 28%, which maps to `rounded-12` on this component's 40px
badge). Only used on Home's Adaptive Wellness grid, so no other screen was
affected.

### 2026-10-04 — Filter chips less rounded sitewide, a frosted card caption, a mismatched eyebrow fixed

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — staging-only per the supplied Figma references) /
`mobile_app` (the Flutter chip/card equivalents need the same three changes,
not filed yet) / `storybook` (`Chip` and `SessionGridCard` should get their
stories refreshed there to match).

Three more Figma corrections, this time to shared components rather than
one page: `Chip.tsx` — the filter-pill component every category row on
Home, Explore and Notifications shares — went from `rounded-full` to
`rounded-12`, fixing all three screens' filter rows in one place rather than
three separate ones. `SessionGridCard` (used on Home, Explore, See All,
Profile and the challenge shelf) gained a `backdrop-blur-sm` frosted panel
behind just its title/stats block — not a blur over the whole card, which
would have also softened the Play/Recreate buttons above it; the panel
needed its own `z-20` stacking context so its `-z-10` backdrop couldn't
escape and render behind the photo instead of behind the text, confirmed via
computed style (`backdrop-filter: blur(8px)`, text still painting on top).
Home's "Adaptive Wellness" eyebrow chip, which used a different one-off
style (`rounded-full bg-background-elevated`, a solid fill) rather than the
shared `Chip` look, now matches it: `rounded-12`, a `border-[#D6D6D6]`
outline, transparent background.

### 2026-10-04 — Home's Generative Wellness banner: less rounding, gapped cards

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request — per three supplied Figma reference screenshots, this
batch is staging-only for now) / `mobile_app` (the banner's own Flutter
build needs the same three changes, not filed yet) / `storybook` (not an
extracted component).

Three Figma-flagged corrections to Home's dark "Generative Wellness Care"
banner (`HomePage.tsx`'s promo section): the badge went from `rounded-full`
to `rounded-12` and the "Start your Journey" button from `rounded-full` to
`rounded-16` — both were full pills where the frame draws a noticeably
flatter corner. The rotated photo-card pair (`Frame 25`, 16698:4451) kept
its existing -30° tilt but the flex gap between them went from `gap-16` to
`gap-48` — at `gap-16` the two cards' rotated corners visually touched
despite the normal-flow gap between their (unrotated) bounding boxes, since
rotation doesn't shift the box the gap is measured from. Verified against
all three reference screenshots at both a 420px mobile width and 1440px
desktop.

### 2026-10-04 — Site lock default password changed to AURELIA2.0

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no site lock on mobile) / `storybook`
(not a component).

`SITE_PASSWORD`'s fallback in `src/demo/siteLock.ts` changed from
`aurelia-preview` to `AURELIA2.0`, by request. Still the documented
courtesy-lock, not security — `VITE_SITE_PASSWORD` overrides it per
deployment without touching git history, same as before. Updated the one
other literal reference to the old password, in `docs/FOR-AI-AGENT.md`'s
Playwright unlock snippet. Verified live: the old password no longer
unlocks the site, the new one does.

### 2026-10-02 — A risk register for AI + backend integration, scoped to the main site only

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (web-FE-specific, though several risks —
the reply contract, error taxonomy, pagination — apply in spirit) /
`storybook` (not a component).

Added Part III to `docs/FOR-FRONTEND-READINESS.md`: eleven risks for the
moment real AI and a real backend replace the mock cockpit and catalogue,
explicitly scoped to the consumer site (not `/admin`) and written for where
this project actually is — no developer seated yet, still finalizing scope
with the client — so every risk ends in something to *decide or specify
now* rather than a coding task. Highlights: the reply contract needs to stay
structured (`proposes`/`changes`/`prompts`) or the UI loses the ability to
tell "talked about it" from "did it," exactly the failure `replies.ts`'s own
comments already guard against; nothing today ever holds a reply back for a
safety check even though the admin side already models that a real model
will need one; the mock data shapes documented as "a decision to revisit" in
`docs/FOR-BACKEND.md` need freezing before a developer builds against either
side's guess; and this project's whole verification history assumes
deterministic replies, which a real model will not give it. Closes with a
five-item "put this in front of the client now" shortlist — the risks that
are pure decisions, free to settle on paper during finalization.

### 2026-10-02 — FOR-FRONTEND-READINESS.md restructured around the end user, not the engineering plumbing

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (web-FE-specific) / `storybook` (not a
component).

The first version of this doc led with data-fetching layers and bundle
splitting — real, but an answer to "what does an engineer need," not "what
does the person using the app hit." Restructured into two parts: Part I is
what a real end user actually experiences first — every screen's blank-slate
day-one state (not just Home, which was the only one PRD's own table named),
the cockpit's real generation latency with no wait-state UI, real audio
delivery (including iOS Safari's autoplay-needs-a-direct-tap trap, untested
by this project's Chromium-only verification history), getting signed out
on every reload, a payment flow that's a page and not a flow, consent
toggles that don't connect or disconnect anything real, account deletion
that deletes nothing, "live" numbers that need to become true once real
users exist, and error copy that needs the product's own voice. Part II
keeps the original engineering-infrastructure content as the supporting
work underneath Part I, not the headline. The "where to start" list is
reordered accordingly — real session persistence now leads, since it's the
single most retention-costing gap and the one most invisible in any
walkthrough.

### 2026-10-02 — Admin's 18 pages are code-split now, not shipped in one bundle

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no equivalent bundle) / `storybook` (not a
component).

First concrete item off `docs/FOR-FRONTEND-READINESS.md`'s "start now" list.
Every admin page was imported eagerly in `src/App.tsx`, so opening the
Dashboard downloaded all 18 modules' code regardless of which one an admin
actually wanted — the same mistake the 22 consumer pages solved with
`lazy()` and a shared `<Suspense>` boundary. `AdminLayout` now wraps its own
`<Outlet />` in exactly that pattern, and every admin page is `lazy()`
alongside the consumer ones. No behavior change — confirmed every admin
route still loads correctly — only a lighter bundle for the common case.

### 2026-10-02 — A fifth `FOR-*` doc: what the frontend needs before this is a real product

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (web-FE-specific, though the testing and
observability sections apply in spirit) / `storybook` (not a component).

Added `docs/FOR-FRONTEND-READINESS.md` — a forward-looking audit of what has
no code path today because nothing in the app can currently fail, take time,
or arrive asynchronously: no data-fetching layer (every screen reads a
`const` or a context seeded from one), no loading/error/empty states
anywhere, `/admin` still has no auth even though three of its modules now
mutate real data, zero automated tests, no image pipeline beyond hotlinking
Unsplash, admin's 18 pages are not code-split the way the 22 consumer pages
already are, and no observability of any kind. Ends with a priority-ordered
"start here" list rather than a flat gap list, since the request was to
begin addressing it, not just name it. CLAUDE.md's documents table updated
to list it as the fifth `FOR-*` file.

### 2026-10-02 — Admin gets two modules on Aurelia's actual mechanics, not generic SaaS admin

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (admin is web-only) / `storybook` (not a
shared component).

A product-owner review of the admin panel so far (Users, Sessions,
Challenges, Payments, Revenue, …) found it was all generic SaaS-operator
boilerplate — nothing in it was distinctly *Aurelia*. Two new modules close
that: **Cockpit Rules** (`/admin/cockpit-rules`) is the admin's window onto
`src/lib/replies.ts`'s keyword-matched reply engine — today's entire "AI" —
listing all ~20 rules with their trigger pattern (shown, not editable: a
typo there would silently break matching) and letting an operator tune the
reply text and whether it proposes a brief or produces a new cut.
**Signal Sources** (`/admin/signal-sources`) manages the six My Wellness
integrations from `src/lib/signals.ts`, including `reads` — the literal
consent sentence a member agrees to, which makes this screen a compliance
surface and not just copy. Both import the real arrays the consumer app
runs rather than a parallel admin-scale mock, unlike every other admin
module (deliberately — see `docs/FOR-BACKEND.md` §4.2 for why that split is
intentional, not an inconsistency to fix).

### 2026-10-02 — Admin's mock data is cross-linked, shares one data layer, and users get a detail page

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (admin is web-only) / `storybook` (not a
shared component).

Two gaps from the admin work above, both raised by the product owner in the
same breath — "make sure this is easy to wire to a real backend later" and
"clicking into another user should show that user's own mock data" — turned
out to be the same fix. `ContentSession`, `CoinTx` and `AuditEntry` used to
carry a free-text author/user/actor name generated independently of the
`USERS` table, so two mock rows could share a name without being the same
account; they now carry the real id (`authorId`, `userId`, `actorId`)
alongside it, generated by actually picking a `USERS` row rather than a
fresh random name. That made a real `/admin/users/:id` page possible:
clicking a user now opens their own profile — sessions they authored, their
coin ledger, their audit history — instead of a name with nothing behind
it. Separately, Users/Sessions/Challenges each held their own local
`useState` copy of the same mock array, so a role change on Users was
invisible from the new user-detail page reading "the same" data; all three
now read and write through one `AdminDataProvider` (`src/admin/data/
AdminDataContext.tsx`) wrapping the admin shell, with one named function per
mutation (`setUserRole`, `toggleSessionStatus`, `saveChallenge`, …). That
context is also the intended seam for a real backend: swapping a mutator's
body for an API call needs no page to change. `docs/FOR-BACKEND.md` §4 now
documents the shapes, the id-based linkage decision, and the endpoints these
three screens imply.

### 2026-10-02 — Admin gets a Challenges module, and Sessions/Users get real controls

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (admin is web-only) / `storybook` (not a
shared component).

The one genuinely missing admin capability — challenge setup and editing —
is now a 16th module (`/admin/challenges`): create, edit and delete a
challenge's copy, pacing and three reward tiers, reusing the same
`ChallengeRecord` shape the consumer app reads so nothing can drift between
them. Leaderboards and session entries stay read-only, since those are
earned by play, not written by an admin. Sessions gained an actual
Edit sheet and a one-click Publish/Unpublish, and Users gained a working
"Invite user" and per-row Suspend/Reactivate and role change — all three
were previously read-only tables whose copy promised controls that weren't
wired up. Users, Sessions and Logs (Audit) were otherwise already adequate
for what was asked; Audit stays intentionally read-only (append-only by
design). Added two shared primitives other admin pages can now reuse:
`Button` (primary/secondary/danger/ghost) and `Modal`, plus shared form-field
styles — replacing one-off button and dialog markup with the same chrome
everywhere. Like the rest of `src/admin/`, edits are in-memory only and
reset on reload; there is still no backend.

### 2026-10-02 — Review annotations show up to 700px wide, not just 499px

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no equivalent tool) / `storybook` (not a
component).

Raised `MOBILE_WEB_BREAKPOINT` (`src/demo/modules.ts`) from 500 to 700. The
annotation pen button and its pins now render on any window narrower than
700px, not just true phone widths — the single constant also drives the
`/__demo` console's own description text, so that copy updated with it.

### 2026-10-01 — Fixed a race that could wipe shared annotations on first open

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no equivalent tool) / `storybook` (not a
component).

A real bug in the server sync added just above: opening the tool in a
browser with no local cache starts `annotations` at `[]` before the first
GET has even come back. The push effect only skipped data it recognized as
freshly arrived from the server (by reference) — it had no way to know
`[]` was "haven't checked yet" rather than "someone cleared every note" —
so if that GET took longer than the 700ms push debounce, the empty state
reached the server first and overwrote every real annotation other people
had already placed. Reported as: open it on a second browser and the whole
set reads as 0, even though the first browser still shows them. Added a
ref that only flips true once the first fetch has resolved (configured or
not) and gates the push effect on it, so nothing pushes before the tool
has actually seen what the server holds. Verified with a deliberately
slowed mock server: zero pushes before the slow GET resolves, the existing
annotation survives.

### 2026-10-01 — Review annotations sync through a server, not just localStorage

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no equivalent tool) / `storybook` (not a
component).

Annotations lived only in the browser's own `localStorage`, so a pin dropped
on one phone or browser was invisible everywhere else — the only way to move
notes between people was the `.txt` export. Added `api/annotations.ts`, the
same KV-backed pattern `api/config.ts` already uses for flags (Upstash Redis
over its REST API, scoped per deployment by `VERCEL_ENV` so staging and
production don't share pins, `configured: false` when `KV_REST_API_URL`/
`KV_REST_API_TOKEN` aren't set). Unlike flags there's no draft/publish
split — every local change (add, edit, drag, delete, import, clear-all)
debounces to one POST, and an open tab polls every 15s, so a pin another
person drops shows up without a reload. `localStorage` stays as the offline
cache and the fallback when KV isn't configured, so the tool still works
exactly as before in that case. The menu's bottom line reports which mode
it's actually in (`Synced…` / `Local only…` / `Sync error…`) plus the KV
key, the same transparency `/__demo` already gives its own sync state.
Last-write-wins, no merge — same simplification `api/config.ts` already
makes for flags, and an accepted gap for a low-traffic internal tool.

### 2026-10-01 — Challenge podium: rank 1's headroom, and a solid Rewards pill

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (not a shared component).

`ChallengeDetailPage.tsx`'s podium: rank 1's number sat right against the
card's `pt-16`, since its column alone carries no extra top margin (it's
the tallest of the three) — bumped the shared padding to `pt-24` so it
reads with the same headroom as 2nd and 3rd, which was the comparison
against Figma. The "Rewards" pill was `bg-surface-default/20` with white
(`text-inverse`) text and a blur — translucent, so it read as whatever the
cover photo underneath happened to be rather than its own control, unlike
every other floating button over a cover photo in the app (the back/share
buttons on `SessionDetailPage`'s own cover are solid `bg-surface-default`
with a dark icon). Made it solid and dark-on-light to match both Figma and
that convention.

### 2026-10-01 — "Delete all notes" in the review annotation menu

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no equivalent tool) / `storybook` (not a
component).

Deleting a batch of test pins one at a time (open, Delete, repeat) was the
only way to clear them — relevant now that the scroll-anchoring fix above
means old pins placed before it have to be dropped and re-placed rather
than migrated. The menu's "Delete all notes" clears every annotation on
every page (same scope the existing "All notes" list already covers), with
a native confirm naming the count before it does anything irreversible.

### 2026-10-01 — Session cover bleeds under the status band, not a color patch

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no mobile-status-bar concern there) /
`storybook` (not a component).

The flat strip added earlier to close the seam above `SessionDetailPage`'s
cover (under the mobile status-bar padding) painted the session's own
gradient over its own 30px box, independently of the cover below it — two
renders of the same gradient at two different heights, meeting at a visible
seam rather than one continuous color, which read as a bug of its own.
`CoverImage` fills whatever box it's given (`object-cover`, gradient and
scrim all `inset-0`), so instead the cover box itself now grows 30px taller
and bleeds upward (`-mt-[30px] h-[calc(100vw*0.8+30px)]`, reset on `lg:`):
the real photo extends under the status band, same principle as Sign In's
hero image, rather than a separate patch trying to match it.

### 2026-10-01 — Review annotation pins anchored to the page, not the viewport

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no equivalent tool) / `storybook` (not a
component).

A pin dropped on a scrolled screen stayed glued to that screen position as
you kept scrolling, instead of staying over the content it was marking —
because the whole overlay, pins included, was `position: fixed`, so none
of it ever scrolled with the page. `x`/`y` were (and still are) a percent
of the viewport, which carries no scroll information, so a `fixed` pin
rendered at the same spot on screen regardless of where the page was
scrolled to. Pins now render in a separate, non-fixed layer anchored at
the document's own (0, 0) — ordinary `position: absolute`, so they scroll
with the content like anything else on the page — and a new `scrollY`
field on each annotation (the scroll position at the moment it was placed
or last dragged) resolves `y` into one fixed spot in the full document:
`scrollY + (y / 100) * vh`. That spot holds across a scroll and across a
reload. The tool's own chrome (FAB, menu, note editor, toast) stays
genuinely viewport-fixed, which is what it needs. `NoteCard` now takes a
`scrollY` too, to project a pin's document position back to a screen
position when the editor opens. The `.txt` export gained a `scroll:` line;
older exports without one default it to 0.

### 2026-10-01 — Explore's Quick Start card: horizontal, with its own Play action

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (not a shared component —
each page's Quick Start rail is local markup).

`ExplorePage.tsx`'s Quick Start card was a 160×160 square with only a
"Create" label — not a real second action, since the whole card was one
`<Link to="/chat">`. Figma specs a 236×160 horizontal card with two
independent actions: a Play button and a Create pill, the same shape
`HomePage.tsx`'s own Quick Start rail already has. Rebuilt the card to
match that shape, and wired Play to something real: `standInFor()` in
`src/lib/quickStart.ts` — a helper that already existed, matched to each
card's catalogue stand-in, but was never called from anywhere — now opens
`/play/:slug` as a preview of that kind of session, while Create still
opens the cockpit. `HomePage.tsx`'s own Play button is unchanged and still
just opens chat (same as Create there); not touched here since the user
flagged Explore specifically.

### 2026-10-01 — Settings row height to match Figma 16523:13934

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (not a shared component).

`AccountSettingsPage.tsx`'s `Row` (Credit Redemption, Account Deletion, Log
Out) was `h-56`; Figma specs it at 64px. One-line fix.

### 2026-10-01 — Stop iOS rubber-band bounce from exposing the root background

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no WebView bounce concern there) /
`storybook` (not a component).

Added `overscroll-behavior-y: none` on `html` in `src/index.css`. A real
iPhone screenshot taken inside WhatsApp's in-app browser showed a flat
`#FAFAFA` band above Sign In's hero photo — pixel-sampling confirmed it is
an exact match for `--color-background-default`, i.e. our own root
background, not a layout bug in the page. iOS WebKit's rubber-band bounce
at the document edge briefly reveals whatever sits behind the viewport-
filling app shell; `overscroll-behavior-y: none` is the standard fix and
applies globally rather than to Sign In alone, since any page is equally
exposed to the same bounce. Can't be reproduced or verified in this
sandbox (Chromium automation has no touch-bounce physics) — needs
re-checking on the real device that showed the bug.

### 2026-10-01 — Two unlisted layout probes: /__about and /__about/gallery

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (web-only scratch pages, not
a component or a Flutter screen).

Two new pages, `src/pages/dev/AboutLayoutPage.tsx` and
`GalleryLayoutPage.tsx`, registered at `/__about` and `/__about/gallery` —
top-level routes outside `AppLayout`, not linked from anywhere in the app,
same as `/__demo`. Purpose-built for judging an About/Gallery *layout*
without Aurelia's own content doing the work of making it look good: the
business ("Fathom Studio," an architecture and interiors studio), the
copy, the team, and the nine gallery projects are all invented and have
nothing to do with this product. Styled with the app's existing tokens and
components so what's on trial is the structure, not a second design
system. No new entry in `robots.txt` — the file already disallows the
whole site.

### 2026-10-01 — Review annotations, switched from `/__demo`

**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (moves on request) / `mobile_app` (a web review tool;
the Flutter client has no `/__demo`) / `storybook` (a presenter tool, not a
shared component).

New `annotations` flag with its own card under the site lock in `/__demo`,
default off and untouched by Enable/Disable all. When on — and only below
500px wide, never on `/__demo` — a draggable 40px pen button lets a reviewer
pin numbered, draggable notes on any screen, save them to a `.txt` and open
one back, with each note in the list jumping to its screen. Notes live in
the reviewer's localStorage; the `.txt` is how they travel.

### 2026-09-30 — Make Sign In's form the guaranteed-visible element, not just reachable

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level only).

Revises the previous entry's fix. Making the button/legal-text block
scrollable meant it was no longer *invisible* on a short phone, but it still
needed a scroll to see — the ask was for the form to always be on screen
with no action required, on any device. Swapped which element gives way:
the photo is now `flex-1 min-h-0` (crops via `object-cover` down to however
much space is left, all the way to nothing) and the form block is
`shrink-0` (always renders at its full natural size, never compressed).
Verified with Playwright that the "Create an account" link's own bounding
box sits fully inside the viewport — not just reachable by scrolling — at
896, 667, 568, and a deliberately extreme 480px viewport height, with
screenshots confirming the photo crops cleanly rather than distorting at
any of them.

### 2026-09-30 — Fix Sign In's content getting clipped on short mobile viewports

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level only).

Asked to make Sign In, Sign Up, and Forgot Password's height responsive on
mobile. Sign Up and Forgot Password were already correct — both scroll their
form under a fixed 200px photo header via `min-h-0 flex-1 overflow-y-auto`.
Sign In was the one page without it: its photo is `shrink-0` at a fixed
402/661 ratio (~661px tall on a 402-wide phone), and its button/legal-text
block below had no `min-h-0` or scroll of its own, so on anything shorter
than ~880px — measured, that's the Google/Apple buttons and the "Create an
account" / "Forgot password?" links entirely — the flex item refused to
shrink below its content size and the excess was clipped by the card's
`overflow-hidden`, not scrollable. Confirmed with Playwright at 896/667/568px
viewport heights: at 667 and 568 the sign-up link rendered at y=863,
unreachably below the visible card. Brought Sign In in line with the other
two screens' already-correct pattern.

### 2026-09-30 — Fix PlayerPage's sheet typography against Figma; found a bigger gap underneath it

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level only).

The user pointed at Figma 16760:2848 ("Player" x2) expecting the sheet
below the transport to end up looking like it. Pulled all 120 of its text
nodes; the content that has a direct match in `PlayerPage.tsx` — author,
stats, tags — was one type-scale step off exactly like SessionDetail's own
pass, and is fixed the same way: stat values to Title Large Regular
(24/Regular, was Title/20/Medium), their labels to Label Regular (12, was
Body Small/14), the author name to Body (16, was Body Small Medium/14).
The `#hashtag` chips don't go through the shared `TagRow` here — this page
has its own inline chip markup — so they could be changed outright to the
frame's solid `#FF881B` pill at Body Small Light, no variant-prop decision
needed the way SessionDetail's did.

**The bigger finding:** that Figma frame is not just this page with
different type sizes. It has an "Alignment Score" card (the same
Challenging/Aligned gauge and Previous/Current State chips built for
`WellnessObjectiveCard` earlier this session), a "scale" section, and a
comparison-toggle block that don't exist anywhere in `PlayerPage.tsx` today
— real missing sections, not a font mismatch. Left unbuilt pending a
decision on scope; the title, description, tag, and Details/Lineage-Tree
content that *is* already on the page matches this Figma frame's own copy
almost verbatim, so the frame reads as "add these sections to the existing
sheet," not "rebuild the sheet."

### 2026-09-30 — Close SessionDetail's cover seam; fix ten type-scale mismatches against Figma

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level only).

**Cover seam:** the previous entry's fix for Home/Explore's status-band seam
doesn't apply here — this cover is sized by `aspect-[375/300]`, and the same
negative-margin-plus-padding bleed would grow the box past its intended
ratio. Added a flat 30px strip above it in the session's own gradient
instead, closing the seam without a second image fetch or fighting the
aspect-ratio math.

**Typography:** pulled every text node under Figma 16744:9649 with its style
name and diffed against the page. Ten mismatches, all a size or weight off
rather than a totally different scale: the session title was Title Large
(24/SemiBold) where the frame draws Title (20/Medium — Title Large is for
the sticky page header, not a content heading); the summary and its "Read
More" control, the two stat values and their labels, the "Recreate your own
version"/"Details" headings, "Lineage Tree" and its rows, "See All", the
style-preset cards' body and reason text, and the footer's Recreate button
(also `h-52 rounded-full` → the frame's `h-56 rounded-16`, and a
`font-semibold` the frame doesn't draw) were each one step off the scale
Figma actually specifies.

**Not fixed — needs a decision:** the `#hashtag` chips use the shared
`TagRow` component (`bg-gold-100`/`text-warning-700`, Caption 10px), but
this frame draws them as solid `#FF881B` pills at Body Small Light (14px) —
a different chip design, not just a font size. `TagRow` has no variant
prop and is also used by `WellnessObjectiveCard`, whose own Figma reference
matches the pale style already there, so this isn't a case of one page being
wrong; the two screens want different chips. Left alone pending a decision
on whether to add a `tone` prop or give SessionDetail its own chip markup.

### 2026-09-30 — Bleed Home/Explore's header gradients under the status band; fix SessionDetail's floating controls

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level only).

Closes the seam the previous entry flagged as a known gap, and fixes three
more mismatches found comparing the live app against Figma 16744:6839
(Explore) and 16744:9649 (Session Detail).

**Home and Explore:** both paint their own gradient on their root div, which
sat *inside* `AppLayout`'s new status-bar padding — so the padding showed
the layout's flat `#FAFAFA` instead of the page's own color. Fixed with the
standard bleed pair (`-mt-[30px] pt-[30px] lg:mt-0 lg:pt-0`) on each page's
own background container, which pulls the background up to the true top of
the viewport while an equal padding keeps the content where it already was.
Explore's fix is more than a seam patch: its gradient was a `#ffffff →
#fff6e6 → #ffffff` wash carried down the *entire* page, where Figma's
`Top Header` draws `#FFE682 → #FFFFFF` confined to just the 122px status-bar
+ header band — the header row is now wrapped in its own gradient container
instead of the gradient living on the page root.

**Session Detail's floating controls:** the back and share buttons were a
40px circle at the page's `left/right-16`; the frame draws a 44px
radius-12 squircle at `left/right-20` (the app's usual 20px gutter). The
play button was a 56px circle sitting 16px off the bottom edge; the frame
is 44px and sits well clear of it, so it moved to `bottom-40`. The author
row's avatar was 40px with a 12px gap and an 18px chevron on Body Small
Medium; the frame draws a 24px avatar, an 8px gap, a 12px chevron, and Body
Regular (no medium override) — all now match.

**Also checked, no change:** the profile tab's active underline was reported
as not spanning the full tab width, but a live render + `getBoundingClientRect`
measurement shows it already does (each tab is a `flex-1` button with its
own full-width `border-b-2`) — likely a stale build on the report side.

**Known gap, not yet fixed:** Session Detail's cover image has the same
seam as Home/Explore had, but its container is sized by `aspect-[375/300]`
rather than fixed padding — the same bleed pair would fight the aspect
ratio and grow the box taller than intended, so it needs a different
technique (extending the image layer itself, not the container) rather
than the one used here.

### 2026-09-30 — Bring back mobile status-bar clearance in AppLayout

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (Flutter draws its own real status bar, not
a web simulation of one) / `storybook` (no component affected).

Ahead of a mobile-focused pass: added `pt-[30px] lg:pt-0` to the single
`<Outlet />` wrapper in `AppLayout.tsx`, so every consumer route below the
`lg` breakpoint clears space for the device's own status bar without a
per-page change — the same reasoning that already centralizes the
sticky-header behaviour in one `.u-sticky-top` class. This reintroduces, in
smaller form, a "simulated phone status bar" band the code's own comments
say used to sit above the page and was deliberately removed when the product
went web-first; the removal stands for `lg` and up.

**Known gap, not yet fixed:** pages that paint a full-bleed background or
photo from their own root (`HomePage` and likely `ExplorePage`,
`SessionDetailPage`, `ChallengeDetailPage`, `PlayerPage`) draw that
background on a div *inside* the padded wrapper, so the new 30px sits above
it in the wrapper's own `--color-background-default` (`#FAFAFA`) rather than
the page's own color — a faint seam, confirmed on Home. Plain-background
pages (Settings, Profile, the sign-in gate) show no seam. Fixing the
hero-style pages means extending each one's own background into that band
individually, which is a further, separate change.

### 2026-09-30 — Slice AccountSettingsPage's account row and delete dialog to Figma

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level, no shared
component contract changed).

Pulled Figma 16744:6630 (Settings) and 16744:6819 (the delete-account toast)
via the Desktop Bridge and diffed both against `AccountSettingsPage.tsx`.
The connected-account row's name/email were on Body/Body Small (16/14) where
the frame draws Body Small/Caption (14/10) — the 10px difference is exactly
what showed up as a 76px-tall row in devtools against Figma's 66px. "Add
another Google account" was a full pill with no border where the frame draws
a radius-12 chip with a `#D6D6D6` stroke, and its label was a raw
`text-[14px]` instead of a token. The delete-account dialog collapsed three
different gaps (8 between title/description, 24 icon-to-copy, 32
copy-to-buttons) into one flat `gap-16`, used lucide-sized `h-47`/`rounded-full`
buttons where the frame draws `h-56`/`radius-16`, ran the description on Body
Small where the frame specifies Body Small *Light*, and drew its icon at 48px
in a pale `danger-300` where the frame is 64px in a saturated red — switched
to `fill-feedback-error`, the same token already backing the Delete button,
rather than adding a new unbound red to match Figma's un-tokenized `#EF2B2B`
exactly. `SwitchAccountDialog` shares the same button/gap shape and wasn't
touched — no Figma reference for it was checked in this pass.

### 2026-09-29 — Fix the gap between ProfilePage's stats and its tab bar

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level only).

The tab bar had no margin-top at all — what read as spacing was only the tab
button's own `py-12` tap-target padding. Figma 16744:6367 puts a real 32px
gap between the stats row and the tab bar; added `mt-32` to the tab
container rather than growing the padding, since that padding is a
different concern (the button's own hit area) that happened to be doing
double duty.

### 2026-09-29 — Match ProfilePage's header and stats to Figma 16744:6367

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (page-level, no shared
component contract changed).

Pulled the full node tree for the "Profile" frame straight from Figma via the
Desktop Bridge plugin and diffed it against `ProfilePage.tsx` property by
property. Fixed what was specific to this page: the header title is Title
Large *Regular* (24/400), not the Title Large SemiBold used for other page
headings; the menu/share/settings buttons are a radius-12 squircle, not a
full circle, with 20px icons throughout (was 24/18/18); the name and each
stat value read at Body (16/Regular) with the label at Label Regular
(12/Regular), not Title/Label's larger Medium pairing; the tab bar is Body
Small (14/Regular) with 20px icons, not Label (12/Medium) with 16px icons.
Left two things alone even though the frame disagrees with them: `CoinPill`
and `SessionGridCard` are shared across 4-5 other pages, and changing their
shape or type scale from one page's Figma reference risks second-guessing
frames I haven't checked. Also left the old stale `Figma 16698:4947` code
comment's node reference updated to the one actually used here.

### 2026-09-29 — Fix a dead typography class on the Player Beta card title

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (Flutter and the catalogue
never had this typo).

`PlayerBetaPage.tsx`'s card title used `text-style-title-lg`, which is not one
of the 16 generated `text-style-*` classes (the real one is
`text-style-title-large`) — Tailwind silently dropped it, so the heading
rendered with no typography styling at all. Found while auditing the web app
against a Figma sweep that put every text layer in `Aurelia AI - Daniel` onto
the same 16 `Aurelia/*` text styles: the token definitions on both sides
already matched, but this is a real place the app's own code wasn't using
them. A second pass is still open — ~76 places in the app use raw
`text-[Npx]` sizes instead of a `text-style-*` class, several matching the
scale exactly (redundant, not broken) and a handful (13px, 22px, 26px, 8px)
outside it — not yet triaged for whether each is intentional.

### 2026-09-29 — The Alignment Score needle animates

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` (no component contract
change — `AlignmentGauge`'s props are the same, just no longer static).

The gauge needle on a wellness goal's Alignment Score used to snap straight
to its final position. It now mounts pointed at "Challenging" (0) and
sweeps to the real score on the next frame — since `AlignmentGauge` mounts
fresh every time a goal card is expanded, it replays on every expand, not
just once per page load. Done as a CSS `transform: rotate()` transition on
the needle's `<g>` rather than recomputing its triangle on every animation
frame: the shape is drawn once, the browser interpolates the angle.
`transition-duration` collapses to 1ms under `prefers-reduced-motion` via
the existing blanket rule in `motion.css` — nothing extra needed for that.

---

### 2026-09-29 — My Wellness gets an Analytics tab

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (not built there yet — the Figma reference
was web-first) / `storybook` (new shared pieces — `TagRow`'s new home,
`AlignmentGauge`, `WellnessObjectiveCard` — worth a story once this settles).

My Wellness now opens on a tab switcher: **Analytics**, new, showing a
person's wellness goals as expandable cards (XP progress toward the goal,
"what's helping me progress," a semicircle "Alignment Score" gauge running
from Challenging to Aligned, and before/after state tags) — and **Connect**,
which is the screen exactly as it already existed (signal sources by
group, the toggles), now just living behind a tab instead of being the
whole page. Both action buttons on a goal card ("Analyze my state" and its
topic-specific pair) hand off into the cockpit through the same `ask`
route-state Home's own prompt box uses, rather than going nowhere.

Mock data (`lib/wellnessGoals.ts`) is invented and deliberately specific,
same convention as the rest of `lib/` — not derived from a session's own
`tags`, which describe its topic for the catalogue rather than why it's
working for the person looking at this screen.

Pulled `TagRow` (the "+N overflow" hashtag row) out of `SessionDetailPage`
into `components/ui/TagRow.tsx` so this screen's tag list and that one
share it instead of a second copy — the exact kind of duplication flagged,
not yet occurring, in the last code-quality pass.

### 2026-09-29 — Code-quality pass: split the god files, kill the duplication

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (a web-specific refactor — no Dart
equivalent of any of these files) / `storybook` (no component contract
changed, nothing new to catalogue).

A second senior-level pass, this one on structure rather than security/SEO —
scalability, duplication, and whether the code explains itself. UI, mock data
and demo state are explicitly untouched; every fix below is internal.

- **`ChatPage.tsx` was 956 lines.** Most of that is legitimate — eight
  distinct, heavily-commented "door" effects for the cockpit's entry points,
  which is inherent complexity, not sloppiness. But the ~150-line per-message
  rendering block (run-grouping, prompts, attachments, the recommendation
  deck) was a separable concern with a clean prop boundary. Extracted to
  `components/chat/ChatMessageItem.tsx`; `ChatPage.tsx` is now 858 lines and
  its render body reads as "what happens," not "and here's how one bubble
  draws." Verified behaviorally identical end-to-end (send, build, publish,
  free-limit trip) in a real browser before and after.
- **`src/lib/sessions.ts` was 1,607 lines** — 1,400 of them the 26-record
  mock catalogue, the rest the dozen functions that read and mutate it. Split
  into `lib/sessions/data.ts` (the shapes and the records) and
  `lib/sessions/queries.ts` (`findSession`, `sessionsOnShelf`, publish/
  unpublish, ...), re-exported through `lib/sessions/index.ts` so all 22
  existing `from '../lib/sessions'` imports keep resolving unchanged — zero
  consumer files touched. This *is* the seam `docs/FOR-BACKEND.md` describes
  as the one a real API replaces; it was buried after 1,400 lines of records
  before this.
- **`CARD_SHADOW` was copy-pasted, identical down to its comment, into four
  page files** (`Progress`, `Wellness`, `Sessions`, `Credits`). One of them
  would have drifted the next time this shadow changes. Consolidated into
  `lib/shadows.ts`, with a note on why it's a hand-written constant rather
  than a generated design token (effects aren't in the Figma export yet).
- **`README.md` was describing a version of this app that no longer exists**
  — its "Structure" section listed four files from an early Figma-sync
  proof of concept, and claimed session photography was "a placeholder, no
  image assets exported yet," when cover art has been hotlinked from
  Unsplash by a documented, deliberate architecture for most of this
  project's life. Rewritten to describe the app as it actually is today:
  real folder structure, the four state-management contexts and why each
  one exists, the routing/guard layers, error handling, metadata — with the
  token-pipeline section (which was accurate) kept intact.
- Found, and flagged rather than silently fixed: the "Open menu" drawer
  button is reimplemented per-page in nine places, with sizes, colors and
  press-state classes that have already drifted from each other (`size-40`
  vs `size-44`, some missing `u-press`, Home's has no background at all).
  Not touched here — unifying it means picking one appearance, which is a
  design call, not a refactor, and the instruction for this pass was
  explicitly to leave the UI alone.

---

### 2026-09-29 — Production-readiness pass: SEO, security headers, error handling

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (a web-specific pass — `strict` TS, Vercel
headers, `<title>` hoisting and `robots.txt` have no Flutter equivalent) /
`storybook` (no component-level change).

A senior-level pass ahead of the backend engineer joining, covering code
structure, security and SEO/metadata — with the mock-data reality (see
`docs/FOR-BACKEND.md`) deliberately left untouched. Findings and fixes:

- **TypeScript `strict` was off** in all three tsconfigs. Turning it on
  surfaced zero errors — the code was already disciplined — but the setting
  itself matters once real, possibly-`null` API responses replace the mock
  constants. `api/config.ts`, the one serverless function in the repo, was
  not covered by *any* tsconfig project and so was never actually
  typechecked by `npm run typecheck`; it now has its own
  (`tsconfig.api.json`), and passes strict mode cleanly too.
- **No `ErrorBoundary` anywhere.** A render crash unmounted React entirely to
  a blank white page. Added one (`src/components/ErrorBoundary.tsx`) around
  the whole app, with an on-brand fallback and a `console.error` seam marked
  for a real error-reporting service later.
- **No catch-all route.** An unmatched path rendered nothing, and
  `vercel.json`'s SPA rewrite still answered 200 — a dead link looked like a
  blank page that loaded fine. Added `NotFoundPage` on `*`, `noindex`d.
- **No per-page `<title>` or meta description**, anywhere — every route
  showed the same static "Aurelia" tab title, and social/search previews
  would too. Added `PageMeta` (uses React 19's native `<title>`/`<meta>`
  hoisting, no library) and wired it into every consumer page.
- **No security headers, no CSP.** Added `X-Content-Type-Options`,
  `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` (camera,
  microphone and geolocation all denied — nothing in the web client calls
  any of them yet; the voice recorder's waveform is `Math.random()`, not a
  real mic, unlike the Flutter client's), `Strict-Transport-Security`, and a
  `Content-Security-Policy` scoped to the domains the app actually loads
  from. Verified against a simulated CSP in a real browser: zero violations.
- **`api/config.ts` hardening**, within its documented unauthenticated-by-
  design shape: capped the flag count and key length an unauthenticated POST
  can write (a storage-cost knob otherwise open-ended), and stopped
  returning raw upstream error text to the caller (logged server-side
  instead).
- **`robots.txt` added, `noindex, nofollow` set globally.** The site is a
  password-gated private preview on invented data — nothing here should be
  indexed yet. Both are commented with exactly what to change when that
  stops being true.
- **A real bug**: `INVITE_LINK` was defined twice with two different
  domains — `lib/credits.ts` had a typo'd `aurellia.ai`, `InvitePage.tsx`
  had its own locally-declared, correctly-spelled copy. Depending on which
  screen a user copied their referral link from, they got a different URL.
  Consolidated to the one in `lib/credits.ts` (typo fixed), `InvitePage`
  now imports it — same fix applied to the duplicated `500`-coin reward
  constant.
- Deleted `PlaceholderPage.tsx` — confirmed unreferenced anywhere in the
  tree (superseded by `ModuleGuard`'s inline "not part of this walkthrough"
  state).

**Deliberately not changed**, because it needs a decision or a backend, not
a cleanup pass: `/admin` and `/api/config` remain unauthenticated (both
already documented P0/known-limitations in `docs/PRD.md` and
`docs/FOR-BACKEND.md` — a demo-flag toggle is not auth, and bolting on a
fake client-side login would be worse than the honest gap); no test
framework added (none exists today, and choosing one is worth the
incoming backend engineer's input); the site lock and mock data are
untouched, as asked.

---

### 2026-09-29 — `GeneratingShape` now traces the actual reference sequence

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no `/__demo` concept there yet) /
`storybook` (still behind an unreleased flag, no story yet).

The first pass at the `chat.generatingV2` morphing mark used an arbitrary
on/off pattern across four cells, not Figma's actual "Squares, Spinner
squares-6" reference. Traced the reference frame by frame (pixel-sampled
each frame's slot-aligned grid position and corner colors, not eyeballed):
a single lit cell walks clockwise TL→TR→BR→BL, leaving a pale trail as it
grows into a full square over the first four steps, then walks the same
four corners again erasing the cell two steps behind it, shrinking back to
one corner before the loop restarts. `GeneratingShape.tsx` rewritten to
that exact walk/present-set logic, with the lit cell's gradient and the
settled cells' fill color matched to the reference's sampled hex values.
Still off by default behind `chat.generatingV2`.

---

### 2026-09-29 — Profile header matched to Figma: bigger avatar, stats beside it

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (its own profile screen, not audited here) /
`storybook` (page-level layout, not a cataloged component).

Checked against the Figma "Profile" frame (16698:4914) and found three real
drifts, on both the signed-in profile and anyone else's: the avatar was 72px
where the frame draws 88; the stats row (Posts/Played/Recreated) was a
separate full-width block below the name instead of living in the same text
column beside the avatar, so its numbers sat flush with the page edge rather
than lining up under the name; and its labels had no color class, so they
inherited body's ink brown (`text-primary`) instead of the frame's muted
gray (`text-secondary`). All three fixed in `ProfilePage.tsx`; verified at
both mobile and desktop widths.

---

### 2026-09-28 — A second, dark "generating" treatment behind a demo flag

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no `/__demo` concept there yet) /
`storybook` (the two new pieces — `GeneratingShape`, `RotatingStatus` — are
shared components once this settles; add stories once it does).

Chat's "building your session" message now has a second look, `chat.generatingV2`
in `/__demo`, off by default: a small morphing-squares mark
(`GeneratingShape`) next to a status line that cycles through what the build
is doing (`RotatingStatus`), combined in `SessionProgressCardV2`. It only
covers the generating phase — once a build finishes, the thread falls back to
the existing `SessionProgressCard` for the ready state regardless of which
option drew the loading, since there is no reference yet for a "finished"
option 2. With the flag off, Chat is pixel-for-pixel what it was before.

---

### 2026-09-28 — A wider, more deliberate desktop content column

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (no desktop concept) / `storybook` (no
component story depends on page-level width).

Every consumer page's content column was capped at 720px (a few at 900px)
on desktop — narrow enough, next to the 313px sidebar, to leave a
noticeably lopsided strip of empty page on anything wider than a small
laptop. Feed and detail pages (Home, Explore, Profile, Sessions, Session
Detail, Challenge Detail, Notifications, Help, Credits, Wellness, Session
Settings, Account Settings, Progress, See All, Recreate) now cap at 960px.
Chat's own thread column goes to 800px rather than the full 960 — wide
message bubbles read worse, not better. The Player and Invite/Upgrade
pages, whose content is a single focused card rather than a feed, land at
640px — same direction, sized to what they actually hold. `PageSkeleton`
matches the new 960px so a lazy-loaded route's loading state doesn't jump
in width once the real page arrives.

One thing widening the column surfaced on its own: Profile's session grid
(`grid-cols-2`, cards locked to a fixed aspect ratio) turned into two
oversized tiles at 960px, since the aspect ratio scales card height right
along with the wider column. Gave it `lg:grid-cols-4`, the same move
`SeeAllPage` already made for its own card grid — proportioned cards, not
a redesign. Left `Sign In` / `Sign Up` / `Forgot Password` / `Reset
Password` deliberately alone: their fixed-width "card floating on an
elevated background" look is an intentional, previously Figma-matched
pattern distinct from the main app's content layout, and `Sign In`
specifically ties its width to a hand-tuned photo crop via a locked aspect
ratio — widening it isn't a plain number change. Flagging it rather than
touching it blind.

### 2026-09-28 — The real coin artwork, everywhere the coin appears

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (worth carrying over so the two clients'
currencies keep matching) / `storybook` (add a story for `CoinMark` when
convenient).

`CoinMark` drew the coin as a CSS gradient disc with a ring punched out of
the middle — a stand-in until real artwork existed. It now renders the
supplied icon (`src/assets/coin-icon.png`, 80x80, so every size this app
actually uses is scaled down from a real source rather than up from one) at
whatever size the caller asks for, same as before. Also caught and fixed
one hand-rolled coin the earlier "thirteen places" cleanup had missed —
Invite's own "+500" badge was still drawing a `Coins` glyph in the old
gradient circle by hand; it goes through `CoinMark` now too.

### 2026-09-28 — A closed challenge stops offering to join it

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Challenge Detail and
Explore are web-specific.

Once `endsInDays <= 0`, Challenge Detail's stat pill reads "Ended" instead
of "Ends in 0 days," and the sticky footer button becomes "View Winners" —
scrolling to the podium instead of navigating to `/chat` to join something
that is already over. Explore's own challenge card gets the same swap on
its "Join" pill. The `focus-sprint` sample challenge (added last commit to
demo the last-day state) now demonstrates this one instead — `endsInDays:
0`, `yourDay: 7` (finished), and every leaderboard trend arrow cleared to
`null`, since a closed board has no more movement left to show.

### 2026-09-28 — Drop the simulated phone status bar; this is web-first now

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (Flutter has its own real OS chrome, never
this) / `storybook` — no component story depended on it.

`MobileStatusBar` (the "9:41" clock plus signal/wifi/battery icons drawn at
the top of every screen) is deleted, along with every place that rendered
it — `AppLayout`, `AuthShell`, `PlayerPage`, `PlayerBetaPage`. The product
is being built for web first, so simulating a phone's own status bar no
longer makes sense at the top of it. Removing it left a real gap to close,
not just a component to delete: `.u-sticky-top`'s `top: 54px` (clearing the
status band on mobile widths) is now `top: 0` everywhere, and the eleven
pages that sized their root to `calc(100vh-54px)` with an `lg:min-h-screen`
override now just use `min-h-screen` (or `h-screen` for Chat) at every
width — the same height the status bar used to eat is now available to the
page everywhere, not only on desktop. The drawer's top padding, which used
to reserve 54px so its own content lined up below the status band, drops to
the same 24 it already used on desktop.

### 2026-09-28 — A working Rewards sheet, and a challenge on its last day

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Challenge Detail is a
web-specific screen.

The "Rewards" pill on Challenge Detail did nothing when tapped; it now opens
a real bottom sheet ("Rewards for Winners!") listing the top-3 prizes —
coins and a premium-plan length per rank — built the same portal/backdrop/
Escape way every other sheet in this app is. `ChallengeRecord` gained a
`rewards` field for it, populated on all three challenges. The pill itself
also gets a translucent background and a chevron instead of a solid fill
and a straight arrow, matching Figma. A third sample challenge, "7-Day
Focus Sprint," was added specifically to show the screen on a challenge's
last day (`endsInDays: 1`, a near-complete progress line, a full and still-
moving leaderboard) — the other two only covered mid-run and day-one. Adding
it surfaced a real pluralization bug ("Ends in 1 days") that no existing
data had ever triggered; fixed alongside it.

### 2026-09-28 — Trusted Creators drops its session count; a real ranking icon

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Explore, Challenge Detail
and Notifications are web-specific screens.

Explore's "Trusted Creators" row no longer shows a "N sessions" caption
under each name, matching the Figma frame — the count was added earlier
this session for a genuine reason (dead-end taps on zero-session creators),
but `trustedCreators()` already sorts by session count first, so the
caption was redundant with what the sort order already guarantees. The
Figma design's podium-with-a-star ranking icon was a trophy cup everywhere
it appeared in code (Challenge Detail's "Rewards" pill, the challenge-added
row in Notifications) — swapped to lucide's `Podium` icon, the closest
match the library has (not a pixel copy of Figma's custom glyph). Explore's
own Monthly Challenge card was also missing that badge in the top-left
corner entirely — Figma has it, the card never rendered any icon there —
now added.

### 2026-09-28 — Skeleton states for slow photos and route chunks

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (own loading-state work, if any) /
`storybook` (add a story for `Skeleton`/`PageSkeleton` when convenient) — a
new shared `.u-shimmer` animation in `motion.css`, a `Skeleton` primitive,
and a `PageSkeleton` fallback. `CoverImage` shows the shimmer over its
gradient floor while a session's Unsplash photo is still loading, fading
the photo in on load rather than popping it in; the gradient-on-failure
behavior is unchanged. Every consumer page under `AppLayout` is now its own
lazy chunk (`React.lazy` + `Suspense`), with `PageSkeleton` as the fallback
— the drawer, status band and page shell stay mounted throughout, so only
the content area shows the skeleton, and only the first time a route's
chunk is fetched in a session. `/play` and `/player-beta` get the same
treatment with their own `Suspense`, being outside `AppLayout`.

### 2026-09-27 — Settings' row rhythm, Profile's dividers and tab styling

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Settings' row list and
Profile's tab switcher are web-specific.

- **Settings' "Connected Accounts" toggle** had no explicit height, so it
  hugged its own content while every `Row` below it is a fixed `h-56` —
  visibly shorter, breaking the list's row rhythm. Given the same `h-56`.
- **Profile's stats row** lost its `divide-x` dividers in an earlier redesign
  pass working from a different reference; a supplied comparison shows them
  back, so they're restored (`divide-x divide-border-subtle`).
- **Profile's tab switcher**: "Sessions" is "My Sessions" in the reference,
  with a rounded-badge icon (`Sticker`, replacing `Music2`) rather than a
  music note, and the active tab's underline is the brand orange
  (`#ff881b`, the one CLAUDE.md already documents as tokenless) rather than
  `text-primary` black.

---

### 2026-09-27 — Only one connected account is ever signed in; Account Deletion loses its red

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Settings' account list is
web-specific.

Two problems in the dummy "Add another Google account" flow shipped
earlier today:

- Every connected account showed a tick, including a freshly-added one that
  had never been switched to — not a state a real multi-account switcher
  can be in. Rows now share one `activeEmail`, only the active one gets a
  tick, and tapping any other one opens a confirmation
  (`SwitchAccountDialog`, "Aurelia will switch to showing {name}'s credits,
  sessions and history instead") rather than switching silently — switching
  changes what the rest of the app shows, so it gets the same "ask before
  doing it" treatment Account Deletion already has.
- Reported back that the row list should read as one color throughout.
  Account Deletion's `tone="danger"` red (verified correct against Figma in
  the previous entry) is removed at the user's explicit request — `Row` no
  longer takes a `tone` prop at all, since nothing else used it.

---

### 2026-09-27 — Profile's cards reverted to the full-bleed style; a dummy second Google account

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Flutter's Profile screen
and Settings have their own implementations.

- **Profile's session cards** (Figma 16685:23193) go back to the full-bleed
  photo-with-overlay style `SessionGridCard` already uses on the community
  grid and the challenge shelf — image-top / white-panel-below, from an
  earlier redesign pass, was matching a different reference than this one.
  `SessionGridCard` gained two props to serve both callers: `showAuthor`
  (off on your own profile, which already says whose sessions these are
  once in its header) and `playOrigin` (so the player's byline still points
  back to 'own' from here, not 'community'). Profile's own card markup —
  and the `SessionCard`/`toCard` mapping type it needed — is gone in favor
  of passing real `SessionRecord`s straight through, which also moves its
  Recreate action onto the same shared `useRecreateTarget` every other
  Recreate button already uses instead of a fourth hand-rolled copy.
- **"Add another Google account"** had no `onClick` at all — the same gap
  this session has found repeatedly elsewhere. It now appends one of two
  plausible dummy accounts per press (no OAuth to hand this to, same as
  Sign Up "creating" an account with no backend behind it), and hides
  itself once both are added.
- Checked against a supplied reference and found already correct, so left
  alone: Account Deletion's red (`tone="danger"` on `Row` already colors
  both the icon and the label), and the Mulish heading font on Profile's
  own title and name — a serif render in one of the supplied comparison
  screenshots turned out to be from a different tool, not this codebase.

---

### 2026-09-25 — Home's card pair: measured the rotation instead of eyeballing it

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Home's promo section is
web-specific.

The previous pass at this section (below) guessed the two cards were fanned
in *opposite* directions at a shallow ~9°, based on eyeballing a render.
Reported back as still not matching. Fitted a rotated bounding box to each
card's own pixels in the supplied reference (`cv2.minAreaRect`, independent
per card) instead of guessing again: both cards come back at the *same*
~30° rotation with a true aspect of 289:458 — parallel, not mirrored, and
three times steeper than either the previous 9° or the original 10–12°.
That aspect ratio (0.631) is close enough to this file's original 180:286
(0.629) to confirm the size and ratio were already right; only the rotation
was too shallow and the cards too small relative to the frame. Re-verified
by fitting the same measurement to a screenshot of the rebuilt section —
both cards land within a few hundredths of a degree of 30°.

---

### 2026-09-25 — Real Home artwork, a real login photo, and a genuine fan instead of a stack

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Home's promo section and the
login photo are web-specific; Flutter's own Home and Sign In are unaffected.

Three fixes from supplied reference images and files, all against Figma
16698:2103 (Home) and 16698:15285 (Sign In), reported back as still not
matching after the last pass:

- **The Home promo's two-card pair** (`16698:4451`) was rotating both cards
  the *same* direction (`-10deg`/`-12deg`) at roughly half Figma's card
  width, which read as one tight, slightly-skewed stack rather than a fan.
  Figma's own cards are 298.88×337.68 (aspect ≈0.885, not the 180×286 this
  was built against) and rotate in *opposite* directions with daylight
  between them at the top, converging lower down. Rebuilt at the right
  aspect ratio, `±9deg`, and a real `gap-24` in place of the 7px the two
  cards used to sit almost flush across.
- **The closing CTA's figure-in-a-network** was a hand-drawn SVG
  approximation (`CommunityNetwork.tsx`) standing in for artwork nobody had
  on hand yet. Replaced with the real export, supplied directly as
  `aurelia-network.png`; the SVG had no other callers and was deleted rather
  than left as dead code.
- **Sign In's background photo** was hotlinked from Unsplash
  (`photo="affirmations"`), which is a flat gradient in any sandbox without
  network access to it — including this one, which is exactly why the first
  two passes at this screen could only be checked against the gradient
  floor, never the real composition. The actual export was supplied
  (`auth-hero.png`, 402×661) and is now bundled directly; Sign Up and Forgot
  Password's shared `AuthPhotoHeader` moved to the same file. Sign In was
  rendering it stretched to cover the full card height at first — a 661-tall
  image forced to cover a taller viewport zooms in hard — fixed by sizing the
  image at its own native aspect ratio and positioning the fade against
  *its* height (59.6%→95.9%) rather than the full page's.

---

### 2026-09-25 — Fixed the login page's proportions; matched Sign Up and Forgot Password to it

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Flutter's auth screens keep
their own forms for now.

The first pass at the new Sign In (yesterday's entry below) put the photo in
its own `54vh` box with a flat white panel under it — reported back as still
not matching Figma. It didn't: Figma's photo runs the *full* 874px frame, and
only the bottom 480 ("Body") carries a panel that is itself a gradient,
transparent at its own top and solid by its own midpoint — 45%/55%, not
54%/46%, and the photo never actually stops behind the panel, it fades under
it. Rebuilt with the photo full-bleed behind everything and the panel sized
to the frame's real 480/874, so "Welcome to Aurelia." now lands where the
fade actually resolves instead of a fixed vh guess.

Sign Up and Forgot Password had no Figma redesign of their own, but were
asked to match: both now open with the same photo band (`AuthPhotoHeader`,
new shared export in `AuthShell.tsx` — shorter and un-pinned to Sign In's
exact ratio, since a name/email/password form needs room to scroll under it
that two buttons and a line of legal text didn't). Their own forms and logic
are unchanged; only the chrome around them moved off the old centered-logo
`AuthShell` layout. `AuthTabs` (the Sign In/Sign Up pill switcher) has no
callers left after this and was removed rather than left dead. The
still-untouched `AuthShell` component keeps `ResetPasswordPage` working —
that screen wasn't part of this request.

Also fixed a second real bug found while checking all three: the mark's
full-width centering wrapper sat over the back button (both pinned at
`top-16`) and silently ate its clicks in Playwright — `pointer-events-none`
on that wrapper in both `SignInPage` and `AuthPhotoHeader`, since the mark
itself was never meant to be a target.

---

### 2026-09-25 — A mood check-in once a session finishes playing

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Flutter's Player screen has
no equivalent yet.

Per Figma 16698:12236 / 16698:12300 / 16698:15499: finishing a session now
surfaces a card over the player — "How does listening to this make you
feel?" with five moods, then one optional "What's going on?" free-text
follow-up. Nothing is sent anywhere; there is no backend yet to hold a mood
log, so answering (or the small "Skip") just closes the card.

The bed audio element loops (`AudioPlayerContext`), so it never fires a real
`ended` event — the clock just wraps back to 0 and keeps going. "Finished"
is detected as a wrap: the clock was within half a second of the end and is
now near zero, which a manual scrub or the ±15s skip landing near 0 on its
own does not produce. Fires once per playthrough of a given session.

Building it surfaced a real CSS trap: `.u-tap` sets `position: relative` on
whatever it's given, which — in a later cascade layer than Tailwind's own —
beat `absolute` on the same "Skip" button and left it sitting top-left in
normal flow instead of top-right where it was told to go. Fixed by moving
the positioning to a wrapping element and keeping `.u-tap` on the button
alone; noted in `CLAUDE.md` next to the rest of what `.u-tap` does.

---

### 2026-09-25 — Login screen becomes a social-only welcome gate

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` (Flutter's sign-in screen keeps its own
form for now) / `storybook`.

`SignInPage` no longer shares `AuthShell` with Sign Up/Forgot/Reset — it now
has its own full-bleed layout (Figma 16698:15285): a photo (`affirmations`,
same fallback gradient it already had elsewhere) fading to white, "Welcome to
Aurelia.", and two full-width "Continue with Google/Apple" buttons in place of
the email/password form. Nothing about sign-in itself changed underneath —
there is no backend to check credentials against, so both buttons call the
same mock `complete()` the form's submit used to. `/signup` and
`/forgot-password` had no other link into them anywhere in the app, so both
stay reachable from a small line under the legal text even though the
reference doesn't show either.

Added an `inverse` prop to `AureliaLogo` for the wordmark over a photo instead
of the light background it otherwise assumes — the tile turns solid white and
its cutouts turn transparent (via an SVG mask) rather than white-on-orange, so
the same single source of truth for the mark now covers both cases.

---

### 2026-09-25 — Session Detail: lineage arrow opens the player

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Session Detail's own Lineage
Tree exists only on web.

Per Figma 16698:8196: tapping a Lineage Tree row's arrow went back to the
session's own detail page regardless of which step was tapped, since a
lineage step doesn't carry its own catalogue entry (only title/author/note
are modelled). It now opens the player for the session whose lineage is being
looked at — the one thing every row can actually do. The bottom Recreate
button already routed to chat correctly (`recreate.screen` is off by
default), so it needed no change.

---

### 2026-09-25 — Account Deletion confirmation, and a real Log Out bug it surfaced

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Settings has no Flutter
screen with an Account Deletion row yet.

`AccountSettingsPage`'s "Account Deletion" row had no `onClick`, same gap as
"Join Challenge" yesterday. It now opens a centered "Are you sure?" dialog
(`DeleteAccountDialog`, portalled, matching the frame: a solid coral warning
badge, Cancel + a red "Delete Account") — confirming ends the session, since
there is no backend to delete an account from and "you won't be able to sign
in again" has to mean at least that much.

Building it surfaced a real, pre-existing bug in **Log Out**, on the same
screen: `signOut()` then `navigate('/home')`, called together, let `signOut`'s
re-render land while the route was still `/settings` — `RequireAuth` saw a
signed-out user on a guarded page and threw the departure to `/login` out from
under the navigate call. Traced with a navigation-event log: the arrival at
`/home` was visible, then overwritten by `/login` about 20ms later. Fixed for
both doors with one `endSession()` (navigate first, `signOut` deferred by a
tick) — Log Out was not a one-off case invented for this change, it had been
silently doing this since the screen shipped.

---

### 2026-09-24 — "Join Challenge" opens a thread instead of doing nothing

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — Challenge Detail has no
Flutter equivalent screen yet, so there is nothing there to be missing this.

`ChallengeDetailPage`'s "Join Challenge" button had no `onClick` at all —
pressing it did nothing, silently. It now navigates to `/chat` with a
`challenge: { title }` route state; a new effect in `ChatPage` (same shape as
Quick Start and Recreate — clears the thread first, keyed on `location.key`
so joining twice opens twice) seeds the opening exchange: the user's line
stating which challenge, and Aurelia's welcome back, matching the Figma
reference exactly (`Hi Aurelia AI, I'm joining the {title} Challenge!` /
`Hi Adam, welcome to the challenge!` + the two follow-on lines).

---

### 2026-09-24 — Home's white-to-cream gradient, and Profile's tabs

**Lands on:** `web_app`
**Not on:** `admin_cms` (propagate on the next `--ff-only` merge) / `web_prod`
(moves on request) / `mobile_app` / `storybook` — the gradient fix is
markup-only (no shared component changed), and Profile's redesign is
web-specific until the Flutter client is asked to follow it.

- **Home's Adaptive Wellness section** sat on flat white instead of easing
  into the frame's cream — the previous implementation split white/cream
  across two hand-placed divs at a guessed boundary (after Quick Start),
  which put the whole cream stop behind the dark CTA banner where Figma's own
  page (`16653:14937`) says it should still be 23% away. Replaced with one
  percentage-stop gradient (`linear-gradient(180deg, #FFFFFF 77%, #FFF1DB
  100%)`) on the page's outer wrapper, matching Figma's own gradient exactly
  and surviving real content reflow the way two fixed divs could not.
- **`FeatureCard`** (the six tiles in that section): card fill was
  `bg-background-elevated` (`#F2F1EF`, an off-white grey) where Figma's fill
  is pure white bound to a variable, and the card had no shadow at all where
  Figma draws `0 5px 24px 4px rgba(0,0,0,0.05)`. The icon circle's gradient
  had the right two colors (`#FFF1DB` → `#FFE682`) but the wrong angle (160°,
  down-right) against Figma's actual handle positions (225°, down-left).
  Fixed all three against `16659:38933`.
- **Profile page redesign**, per updated Figma flow: avatar and name/location
  are now a left-aligned row instead of a centered column; the stats row
  dropped its dividers; and a **Sessions / Recreated** tab switcher sits
  between the stats and the grid — Sessions shows everything this person has
  published, Recreated narrows that to the ones that are themselves a fork
  (the same `isRecreated` / `lineage.length > 2` test the session row's own
  marker already uses, so the tab never disagrees with a card's own badge).
  The card itself changed from a full-bleed image with text overlaid on top
  to an image-top / white-content-below layout — title, description and the
  played/recreated counts now sit in a plain white area under the art rather
  than painted over it in inverse text.

---

### 2026-09-24 — Flutter: three real bugs and one inert-data pattern, twice

**Lands on:** `mobile_app`
**Not on:** `web_app` / `admin_cms` / `web_prod` / `storybook` — Flutter-only
fixes; none of these three bugs exist on web, and the pattern the fourth item
found (mock rows with no `onTap`) was already fixed there.

- Home's "Ask Aurelia" field sent on Enter (`textInputAction: send` +
  `onSubmitted`); it is a composer, not a one-line search box, so Enter now
  inserts a newline (`TextInputType.multiline` / `TextInputAction.newline`,
  `minLines: 1, maxLines: 5`) and only the arrow button sends.
- The drawer's signed-in-only "Latest" section named three sessions that did
  not exist and had no `onTap` at all — the same "three inert divs" bug the
  web sidebar already had fixed. Now built from the same three real slugs
  web's `RECENT_SLUGS` uses, and each row opens that session's thread.
- The Player screen's sheet can be dragged by hand (it rides the page's own
  scroll), but `_sheetUp` only ever changed when the grabber was tapped — drag
  it up, tap the grabber to bring it down, and it snapped back up because the
  app still thought it was resting at the bottom. A scroll listener now keeps
  the flag in step with wherever a drag actually left it.
- Same inert-row pattern found again, unprompted, in Explore's "Trusted
  Creators" rail: four hardcoded names, two of which had no matching person
  in the catalogue at all — tapping one would have silently opened *your own*
  profile (`findPerson(slug) ?? findPerson(null)!`), not an error. Replaced
  with a new `trustedCreators()` in `core/data/people.dart`, mirroring web's
  `trustedCreators()` in `src/lib/people.ts` exactly (real people, sorted by
  published-session count), with each avatar now opening that person's
  profile.

---

### 2026-09-23 — `@figma/code-connect` added as a dev dependency

**Lands on:** `web_app`
**Not on:** `admin_cms` / `web_prod` / `mobile_app` / `storybook` — dev
tooling only, no source changed; propagate to `admin_cms` the normal way
(`--ff-only` merge) whenever this is next merged, no urgency on its own.

Installed via `npm install --save-dev @figma/code-connect` (resolved
`^2.0.1`) while investigating Figma Code Connect for design/code parity.
Nothing wired up yet — no `figma.config.json` or `.figma.tsx` files —
because this file's Figma components are unpublished, plain frames with
generic layer names ("Frame 43", not "Title"), which Code Connect's prop
mapping needs to be worth doing, and publishing/scaffolding needs a Figma
personal access token this environment doesn't have. Revisit once both are
in place.

---

### 2026-09-22 — `storybook` branch: a component catalogue

**Lands on:** `storybook` (new branch, cut from `web_app`)
**Not on:** `web_app` / `admin_cms` / `web_prod` / `mobile_app` — this is
tooling for the React component library specifically; nothing in `src/`
itself changed, and mobile has no equivalent component set to catalogue.

A `*.stories.tsx` file beside every one of the 32 files in
`src/components/` (`ui/` and `chat/`, plus `SiteLock`) — Storybook 10 on
the Vite/React builder, with a global decorator (`.storybook/preview.tsx`)
that wraps every story in the same Router/Auth/AudioPlayer/ChatSession/
FeatureFlags stack `main.tsx` uses, so a component that calls `useAuth()`
or renders a `<Link>` just works instead of throwing. `BuildBadge`/
`BuildStamp` needed `__BUILD_ID__` etc. stubbed in `main.ts`'s `viteFinal`,
since Storybook runs its own Vite instance and never sees `web_app`'s
`vite.config.ts` `define` block. See `docs/STORYBOOK.md` for the whole
convention, including how this branch stays in step with `web_app` going
forward — it is not a one-time snapshot.

### 2026-09-22 — Analytics, and a security review

**Lands on:** `mobile_app`
**Not on:** `web_app` / `admin_cms` / `web_prod` — requested for the Flutter
client specifically; the web app has no equivalent instrumentation and this
pass did not add one.

Two asks in one pass: add analytics, and review the app's structure and code
for security, fixing what was found.

**Analytics** is a new seam, `core/analytics/`, on the same pattern as the
audio engine and voice capture: an `AnalyticsService` interface, a
console-only default (`ConsoleAnalytics` — nothing leaves the device, because
there is still no backend to send it to), and fakes for tests
(`NoopAnalytics`, `RecordingAnalytics`). `AnalyticsRouteObserver` logs a
screen view on every navigation, push or walk-back, for all 19 screens for
free. Business events are logged from the controllers that already own the
actions rather than from each screen: sign-up/login/logout, session play,
a message sent (never its words), recommendations applied, publish /
unpublish / revert, a fork started, a voice memo started or thrown away.
12 new tests (`test/analytics_test.dart` plus one in `widget_test.dart`)
assert the wiring rather than the debug-console output.

**The security review** found no secret in the repo and no network call this
app makes that has anything to leak — the real finding was gaps waiting for
the day something real is added. Fixed: `.gitignore` now explicitly excludes
a release keystore, `key.properties`, and the SSO config files
`docs/SSO.md` already said don't belong in git, none of which existed before
this pass either — the rule is what keeps that true once one shows up, not a
sign one already had. `android/app/build.gradle.kts` gained a signing-config
seam that reads a real keystore from `key.properties` when one exists and
falls back to the debug key exactly as before when it does not — release
still ships debug-signed today, unchanged, until a real keystore is dropped
in. And a real bug: cancelling a voice memo mid-recording (not from the
review screen) skipped the capture's own `cancel()`, leaving the mic open
and the partial file on disk until dispose() eventually caught up — both
cancel paths now go through the same cleanup, `cancel()` deletes its own
file rather than trusting the plugin to have done it, and a new
`clearStaleRecordings()` sweeps orphaned recordings left from a previous run
on every launch. See "Before this ships to a store" in `CLAUDE.md` for the
one item this pass could not fix here — release still needs a real signing
keystore and a verified build on a real device before it ships, neither of
which a sandbox with no device and an older pinned Flutter than this
project's own can responsibly do.

### 2026-09-22 — Session Detail redrawn against Figma
**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (staging-only per standing instruction, awaiting a
promotion ask); `mobile_app` (no Flutter equivalent built).

Session Detail was checked against the current Figma frame end to end and
turned out to have drifted a long way: the seven-section accordion
(Overview, Session structure, Sound layers, Personalization, What people
changed, Lineage, Safety & licensing) is gone from this screen, replaced
with what the frame actually shows — a full-bleed cover with Back/Share/Play
floating on it instead of a separate header bar, the author row, title,
a collapsing description ("Read More"), hashtag chips, two Played/Recreated
stat boxes, a "Recreate your own version" row of preset cards (reusing the
same enhancement catalogue Session settings and the chat Add sheet already
draw from — Increase yellow, Less movement, 432 Hz, Male voice over — each
one forking straight into chat with that change already stated), and a
"Details → Lineage Tree" card built from the exact same row Progress's own
Lineage Tree already draws (`16523:19712`), down to reusing its dates. The
deeper data (layers, chapters, personalization, safety) isn't shown here
any more but is not gone from the app — Session settings already covers the
editable half of it, and nothing else on this page read it.

Two things added to the data model to support it: `SessionRecord.tags`
(hashtags, authored per session, not derived) and `lineageDate()` in
`sessions.ts` — Progress's own lineage dates were already fixed/reused
regardless of session, so this pulls that fact into one shared function
instead of leaving it duplicated the next time a screen needs a lineage
row.

Also fixed, caught while building this: the same `.u-page`-transform
containing-block trap documented above for the Apply changes button, this
time on the new sticky Recreate bar — plus a second bug the first fix
hadn't hit yet, since neither screen had been checked at desktop width
before now. A portalled `fixed inset-x-0` bar centers on the *whole*
window, sidebar included, once escaped to `document.body` — wrong on the
desktop layout's persistent 313px sidebar, where the bar needs to center on
the content column beside it instead. Both this page's bar and Session
settings' Apply changes button now carry `lg:left-[313px]`.

### 2026-09-22 — Session settings: queue style changes, then Apply
**Lands on:** `web_app` / `admin_cms`
**Not on:** `web_prod` (staging-only per explicit request, awaiting a
promotion ask); `mobile_app` (no Flutter equivalent built).

Session settings' Visual and Sound tabs gained a real Add/Remove state:
tapping "Add" on an explore card highlights it and flips the button to
"Remove," a floating "Apply changes" button appears with a running count
across both tabs, and tapping it hands the composed sentence (e.g. "Add
Tibetan singing bowls, Aulos (Greek flute)") to Chat's existing
`applyChanges` mechanic — posted as the user's own message, which then
generates a new version, same as typing a change directly in the thread.
Also fixed in the same commit: the floating button initially rendered
through the routed page's own box rather than the viewport, the same
`.u-page` transform trap documented above for sheets and modals — now
portalled to `document.body`.

### 2026-09-22 — Chat text size, adjustable from Settings
**Lands on:** `mobile_app` (`a6c37c9`)
**Not on:** `web_app` / `admin_cms` / `web_prod` — the complaint that prompted
this ("14px feels small next to ChatGPT") was specific to a phone; the web
chat bubble stays fixed at `bodySm`.

Settings gained a real "Chat text size" control (Small/Medium/Large, i.e.
bodySm/bodyLg/bodyLarge) with a live preview, replacing the earlier
hard-coded `bodyLg` experiment on the same two bubbles. In-memory only, like
everything else in the app except mute on web — resets to Small on a fresh
launch.

### 2026-09-22 — PRD.md re-synced onto `mobile_app`
**Lands on:** `mobile_app` (`3621307`)
**Not on:** n/a — this entry is the fix, not a gap.

`mobile_app`'s copy of `docs/PRD.md` had drifted behind `web_app` by two
whole sections (Player Beta, the staging/production split) from earlier in
this same run. Caught while adding the entry above; ported verbatim from
`web_app@fb6b1fc`. If this file (`CHANGE-LOG.md`) had existed then, that gap
would have been visible immediately instead of found by diffing.

### 2026-09-21 — Player Beta: the disc-and-sleeve card
**Lands on:** `web_app` / `admin_cms` (`8cec627`)
**Not on:** `web_prod` (staging-only feature, not asked to ship);
`mobile_app` (web-only per the feature's own PRD entry).

The swipeable version card redrawn as a record behind its own cover
sleeve — matching a reference clip's composition, but with this app's own
brand gradient on the label rather than the clip's photography.

### 2026-09-21 — Player Beta: moved from Settings into `/__demo`
**Lands on:** `web_app` / `admin_cms` (`bf1226b`, plus the redirect fix in
`9eeeabb`)
**Not on:** `web_prod`, `mobile_app` — same reasons as above.

Reversed the earlier call (below): the switch is `player.beta`, a flag
under the Player module in `/__demo`'s registry, not a Settings preference.
`/play/...` itself now also redirects to the beta page when the flag is on
— not only the mini player and the attached-session card — with an escape
hatch (`skipBeta` router state) so the beta page's own "open full player"
link does not bounce straight back.

### 2026-09-21 — Player Beta, first cut: a Settings preference
**Lands on:** `web_app` / `admin_cms` (`ec2da39`) — **superseded same day**,
see the entry above. Left in the log because the log is a record of what
happened, not just of what stuck.

The first version of the swipeable session-and-earlier-cuts card, gated by
a toggle in `AccountSettingsPage` rather than `/__demo`. Replaced hours
later at the product owner's request.

### 2026-09-21 — Upgrade's third bullet; Explore's flip word
**Lands on:** `web_app` / `admin_cms` (`368726a`)
**Not on:** `web_prod` (routine content/UI change, not asked to ship yet);
no mobile equivalent requested.

Added "Priority placement in Explore" as the third value bullet on the
Upgrade page (feedback from Daniel). "Trusted Creators" now cycles the
second word (Creators/Guides/Storytellers/Voices) via a new `FlipWord`
component.

### 2026-09-21 — The build says which site it is, everywhere
**Lands on:** `web_app` / `admin_cms` (`a629a12`)
**Not on:** `web_prod` — this is infrastructure for telling staging and
production apart, so it is deliberately live on staging first and folded
into the same eventual promotion as everything else above; no mobile
equivalent (mobile has no deployment-environment concept yet).

`BuildBadge` — `Staging · 0.1.0 · d135f24` — added to the consumer drawer,
the admin sidebar and the `/__demo` header, reading `src/lib/build.ts`.
Deliberately does not link to `/__demo` (that console sits outside the
password on purpose).

### 2026-09-21 — `web_prod` created; staging and production split
**Lands on:** `web_app` / `admin_cms` / **`web_prod`** (`d135f24` — the
branch's own seed commit)
**Not on:** `mobile_app` — no deployment concept there yet, see above.

The event this log exists to make legible going forward. `web_prod` now
carries the production cut and only fast-forwards from `web_app` on
request (never committed to directly). `api/config.ts`'s KV key is now
scoped by `VERCEL_ENV`: production keeps the bare key
(`aurelia:demo:config`), every other deployment appends its branch
(`aurelia:demo:config:web_app`) — so the two flag sets do not sync, on
purpose. `/__demo`'s **This build** panel gained an Environment row.

**`web_prod` has not moved since this seed.** Everything above this entry
except the two rows that name it explicitly is on `web_app`/`admin_cms`
only — production is currently 8 commits behind staging, and stays that
way until asked.

---

## Standing note on `mobile_app`'s role

As of the entry above, mobile is where active work happens the same way
`web_app` does — try things, adjust, revert if they do not land. There is no
`mobile_prod` and none has been asked for; if that changes, it gets the same
treatment `web_prod` got and an entry here saying so.
