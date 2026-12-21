# App exploration: readiness list (J449; status J457)

**Status after J457 / U350: 8 of 10 done** (items 1–7 and 10; 9 partly, 8 open). Built in
`docs/simulation/board/series-b/lib/app/` (world, policy, runner, gate, run, panel) and `lib/metrics/app/`; the board's
phone switches between the real app and the chat for an app-exploration run (`/admin/simulation?app=app-dry`). The dry
iteration (*dry run, not the 9th*) is in `docs/reports/app-explore/app-dry/`.

| # | Status | Where |
| --- | --- | --- |
| 1 Model runner | done | `lib/app/world.mjs` (map index, BFS distances), `runner.mjs` (worker pool, deterministic per seed, 1/4 workers identical) |
| 2 Persona policies | done | `lib/app/policy.mjs`: J448 Big Five + AI profile → explore, finish, fragile, social, accept; J456's natural-use files (`natural-use/<id>.json`, A-use) for reading, deciding, scrolling, back, mis-taps, abandoning, notification opens, returns and the usual window (formulas in the manifest) |
| 3 Multi-day | done | `runner.mjs`: sessions per day from the chat's own days, reminder opens, habit opens, after-the-end visits, day-state per day |
| 4 Join with the chat | done | `src/sim/app/merged.ts` (one timeline, app first at the same minute; bridge test: app off = the thread); typed turns handed to the chat (no new words) |
| 5 Metrics | done | `lib/metrics/app/` (9 modules, formulas in `manifest.json`) |
| 6 Calibration | done (targets DRAFT) | `CALIBRATION.md`, `lib/app/panel.mjs`; dry-run panel: routes 1.00 (met), taps by name 0.49 (not met), screens Δ −1.33 (not met) |
| 7 Real-app panel runner | done (small) | `panel.mjs`: N people × D days on one browser, screenshots in the run folder |
| 8 Map coverage | open | the model reports `edgeOnly` edges (held notes); `/chat`'s Play link exists only for the map's demo state (panel misses) |
| 9 Held-notes channel | partly | `held-notes.json` per run; not yet on the board |
| 10 `map.mjs --check` in the pipeline | done | `run.mjs` step `mapcheck` (app configs only; a drift must show on two reads) |

**Before the 9th (open):** J456's U5 (a perfect path in > 80% of a person's sessions) has 7 findings on the dry run's
4 seeds: short sessions of careful people have no hesitation in the model; the panel's taps-by-name (0.49) and screens Δ
(−1.33) miss their draft targets because the map's `/chat` and Home names come from its demo state (item 8).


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
**37 s** of wall time on one core; `map.mjs` about **8 min**; `dry-run.mjs --check` the same 37 s.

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
