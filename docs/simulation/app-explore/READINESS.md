# App exploration: readiness list (J449; status J458)

**Status after J458 / U351: 10 of 10 done.** Built in `docs/simulation/board/series-b/lib/app/` (world, policy,
runner, gate, run, panel) and `lib/metrics/app/`; the board's phone switches between the real app and the chat for an
app-exploration run (`/admin/simulation?app=app-dry`), with the run's held notes under its label. The dry iteration
(*dry run, not the 9th*) is in `docs/reports/app-explore/app-dry/`.

| # | Status | Where |
| --- | --- | --- |
| 1 Model runner | done | `lib/app/world.mjs` (map index, BFS distances), `runner.mjs` (worker pool, deterministic per seed, 0/2 workers identical) |
| 2 Persona policies | done | `lib/app/policy.mjs`: J448 Big Five + AI profile; J456's natural-use files for reading, deciding, scrolling, back, mis-taps, abandoning, notification opens, returns and the usual window (formulas in the manifest). J458: the back rate rolled on every screen, /start answered from the person's own need and length |
| 3 Multi-day | done | `runner.mjs`: sessions per day from the chat's own days; J458: Home before a plan (`/home#new`) until the plan is begun, the coach card after |
| 4 Join with the chat | done | `src/sim/app/merged.ts` (one timeline, app first at the same minute; app off = the thread) |
| 5 Metrics | done | `lib/metrics/app/` (9 modules, formulas in `manifest.json`) |
| 6 Calibration | done (targets DRAFT) | `CALIBRATION.md`, `lib/app/panel.mjs`; J458 panel: routes 1.00, taps by name 0.83, screens Δ 0.00 (all three met) |
| 7 Real-app panel runner | done | `panel.mjs`: a person's days on one page, the page clock on each day (J458) |
| 8 Map coverage | done (J458) | `map.mjs` pass 2b reads the real state: `/home#new`, `/start` → `/start#time` → `/start#plan` → Begin, the next evening's Home (coach card "Play tonight") and the person's own `/chat`; every tap from one restored state. `edgeOnly` taps 0 (was 220) |
| 9 Held-notes channel | done (J458) | `held-notes.json` per run, in the board's sample (`heldNotes`), shown on the board (`SimulationHeldNotes.tsx`, admin, staging) |
| 10 `map.mjs --check` in the pipeline | done | `run.mjs` step `mapcheck` (app configs only; a drift must show on two reads) |

**Before the 9th (open, a product-owner decision, not a model gap):** J456's U5 (a perfect path in more than 80% of a
person's sessions) has 2 findings on the dry run's 4 seeds (was 7): Sofia on devapp1 (7 of 8 sessions) and Tomás on
devapp2 (10 of 11). Both have the lowest back-tap rates of the ten (J456: 0.039 and 0.036 a screen) and mis-tap little,
and most of their sessions are the habit of the plan: Home, "Play tonight", listen, the check-in. By their own
parameters a three-screen session has no detour about 9 times in 10, so the finding is the person, not a missing
detour. Not redefined here and the threshold is unchanged: the product owner decides whether U5 should judge such a
person (see J458's open questions).

What is needed before the **first** iteration that simulates people exploring the app, ranked: the top items block
the run, the lower ones make it better. Approach: the hybrid in `DESIGN.md` §1 (model for the population, the real
app for a calibration panel and screenshots).

| # | Item | Why it blocks | Size |
| --- | --- | --- | --- |
| 1 | **Model runner on `app-map.json`** (`graph.mjs` walks the map instead of the browser: same `chooseAction`, same seeds, edges as transitions, element lists as screens) | the population cannot run on the real app (14 h for 100 people × 14 days) | 1 day |
| 2 | **Persona policies per trait** from the J448 persona files (`series-b/lib/world/persona-psychology.json`): Big Five → policy weights (DESIGN §3), the AI-interaction profile → types first vs taps chips, trust, patience with a streamed reply; each person's `answers` for onboarding, `/start` and the check-in sheet from their need and severity | today one fictional persona carries hand-set traits | 1 day, after J448 lands |
| 3 | **Multi-day timeline**: sessions per day from A-day / A-pace (when they open, from what: reminder, notification, habit), leave and return, a new `sid` per session, localStorage kept across days (the app's own state: journey, check-ins, milestones) | return days and drop-off over days are the business owner's question | 1 day |
| 4 | **Join with the chat simulation**: when the person lands on the chat, a check-in sheet, a coach moment or the ask dock, hand the turn to the existing persona voice and coach; typed text only from the voice banks, through the words step and the naturalness gate | "chat is one surface among many"; without it the app walk and the chat are two simulations | 1–2 days |
| 5 | **Metrics modules** (time to first play, screens per session, dead and rage taps, drop-off screen, feature discovery, return days) reading the click-insights log; one export section; the funnel report | an iteration needs measures before it can be pre-registered | 1 day |
| 6 | **Calibration targets** (pre-registered before the first run): the model and the real-app panel agree on the path for ≥ 9 of 10 panel people, screens per session within ±1, the same dead ends; and the panel against real click insights when there are any (`/__demo/insights` on staging) | without them the model's numbers have nothing to be checked against | ½ day + the panel run |
| 7 | **Real-app panel runner**: N personas × D days on workers (one browser per worker), the panel's screenshots into `docs/reports/app-explore/<run>/` | the calibration and the pictures | ½ day |
| 8 | **Map coverage**: today `map.mjs` taps up to 30 buttons a screen and does not open sheets' contents, the player's check-in, `/chat/:slug`, `/profile/:person`, `/journeys`; add sheet contents and the remaining dynamic routes | a model cannot walk an edge the map does not have | ½ day |
| 9 | **Held-notes channel**: UI findings from the panel (dead taps, covered targets, screens never reached, answered-twice questions) written as held notes, never as app changes (standing rule) | keeps the "no UI changes in iterations" rule visible | ¼ day |
| 10 | **`map.mjs --check` in the run pipeline** (before a run, like the words step): a UI change since the last map stops the run until the map is regenerated | the model must not walk an old app | ¼ day |

## Time budget

Measured: the dry run (one persona, one evening, 18 taps, 19 screens, 10 virtual minutes of listening) takes about
**37 s** of wall time on one core; `map.mjs` about **8 min** (J458: **about 10 min** with the real-state pass, each of
its taps from a restored state and a fresh sign-in); `dry-run.mjs --check` the same 37 s.

| Population | Real app only (b), 1 core | Real app, 4 workers | Hybrid (c): model + panel of 10 × 3 days |
| --- | --- | --- | --- |
| 10 people × 1 day | ≈ 6 min | ≈ 2 min | < 1 s + ≈ 20 min panel |
| 10 people × 14 days | ≈ 1.4 h | ≈ 25 min | < 1 s + ≈ 20 min |
| 100 people × 14 days | ≈ 14 h | ≈ 3.5 h | ≈ 1 s + ≈ 20 min |
| 100 people × 14 days × 20 seeds | ≈ 11 days | ≈ 3 days | ≈ 20 s + ≈ 20 min |

Later days are shorter than a first evening (no onboarding), so the real-app figures are an upper bound. The model
figures are estimates from the policy's cost per step (microseconds) and are confirmed by item 1.

## Not needed

- No change to the consumer app, the board, the series-B library or any existing run (standing rule; this folder is
  read by nothing yet).
- No backend: the map, the logs and the screenshots are files in the repo.
