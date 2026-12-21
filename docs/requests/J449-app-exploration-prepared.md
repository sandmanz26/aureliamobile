# J449 · Simulation: personas that explore the app, prepared (design, app map, a dry run, readiness), nothing wired

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The business owner, relayed by the product owner |
| **Kind** | Code (docs and tooling only; no consumer, admin or run change) |
| **Journal** | J449 in `docs/WORK-JOURNAL.md` |
| **Update** | U342 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "This is also preparation for the next iteration: the business owner wants the
simulation not only in the chat but really exploring the app. I want you to prepare it first, without breaking what
exists now."

## Interpretation and assumptions

- "Exploring the app" = a persona opens screens, taps, navigates, goes through onboarding, the player, Progress, Me,
  Data sources and settings, and comes back on later days; the chat is one surface among many.
- "Prepare only" = a design, an app map generated from the real app, a thin dry run and a readiness list, all in a new
  folder (`docs/simulation/app-explore/`); nothing read by an iteration, the board, the series-B library or the
  consumer app; no existing run touched.
- Standing rule (J444): iterations change the coach's brain only, so the explorer measures the **existing v15 UI as it
  is**; a UI finding becomes a held note.
- Persona psychology (Big Five, AI-interaction profile) is being added in parallel (J448); the dry run uses one
  fictional persona with hand-set traits named the same way, and the readiness list says how J448's fields map in.

## What was done

- **Design** (`DESIGN.md`): three approaches compared (a screen/action graph model, the real app headless per persona,
  a hybrid); **recommended: the hybrid**, the model for the population on a map generated from the real app, a small
  real-app panel for calibration and screenshots. Covers what a persona sees (the accessibility view: role, name, state,
  position), how it decides (a seeded score per element: goal, its own answers, need, openness, patience,
  conscientiousness, memory), the action vocabulary, a day timeline joined with the chat simulation, naturalness (typed
  text only from the voice banks through the gate), metrics in the click-insights schema, determinism, cost, and how it
  plugs into the library (a world module, the coach unchanged, metrics, a report).
- **App map** (`app-map.json`, from `map.mjs`): the v15 consumer app on a local dev server at 402 × 874, signed out
  (typed addresses), first sign-in, and signed in (every route reached in-app, every button tapped once, sign-out and
  erase taps excluded). `map.mjs --check` regenerates it and lists the drift.
- **Dry run** (`dry-run.mjs`, `dry-run.config.mjs`): one fictional persona (sleep, low patience), one seed, one evening,
  the real app headless: open → Sign in → onboarding (answered as her) → Build my first session → the plan's Start →
  `/start` → Begin chapter 1 → player (10 virtual minutes) → Progress → Me → Data sources. Every tap chosen by the
  policy from what is on screen, a finger tap at the element's centre, a fixed clock, no network, a virtual clock for
  reading and listening. Log in the click-insights schema plus the reason for each tap; six screenshots.
- **Readiness list** (`READINESS.md`): ten items ranked, with a time budget at 10 and 100 personas.
- **Fast test** `src/admin/data/appExplore/appExplore.test.ts`: the route table, determinism of the seeded policy, the
  goal / disabled / tried rules, reading time bounds, the map's shape, and every logged event against `clickEvent`.

## Files and pages touched

- New: `docs/simulation/app-explore/` (`DESIGN.md`, `READINESS.md`, `browser.mjs`, `graph.mjs`, `map.mjs`,
  `app-map.json`, `dry-run.mjs`, `dry-run.config.mjs`), `docs/reports/app-explore/dry-run/` (`events.json`, six PNG),
  `src/admin/data/appExplore/appExplore.test.ts`.
- No page changed. No file of the consumer app, the admin, the board, the series-B library or the personas changed.

## Staging location

None (no app change). The files are in the repo on `web_app` and `admin_cms`.

## Goal, baseline and "done when"

- Goal: the next iterations can add app exploration as one world module without a rewrite.
- Baseline: the simulation covers the chat only; the buyer sim walks whole steps, not screens.
- Done when: a recommended approach, a generated app map with a drift check, a deterministic dry run on the real app with
  a schema-valid log and screenshots, a ranked readiness list; `npm run check` and the build pass; no existing output
  changes.

## Results and numbers

- **App map:** 27 routes, 50 screen records (22 signed in, 1 first sign-in, 27 signed out of which 20 are the 404 a
  typed signed-in address gets), **654 interactive elements** (473 signed in), **351 edges** (266 links, 77 taps,
  5 sheets, 3 redirects). Signed in, every one of the 24 non-sign-in routes is mapped (`/` and `/recreate/:slug`
  redirect, to `/home` and `/chat`). The only signed-in screen with no fixed way out is the player (its Close and
  Minimise go back in history). About 8 to 13 minutes to build.
- **Dry run:** all 8 steps reached; 18 taps, 19 views, 8 screens, 0 dead taps, one 4 s wait for the chat's plan;
  **time to first play 142 s** (virtual), 14 virtual minutes in all; 37 s of wall time; `--check` identical on rerun.
- **Held notes (UI, not acted on):** the plan's Start after onboarding opens `/start`, which asks the goal and the
  minutes again (answered twice before chapter 1); the chat after onboarding shows a skeleton for about four seconds.
- **Time budget:** real app only ≈ 1.4 h for 10 people × 14 days and ≈ 14 h for 100 (one core); hybrid: the model in
  seconds plus a 10 × 3-day real-app panel (≈ 20 min).

## Verification

- `npm run check` and `npm run build`.
- `node docs/simulation/app-explore/dry-run.mjs --check` (identical), `node docs/simulation/app-explore/map.mjs --check`.
- Existing simulation outputs unchanged: no file under `docs/simulation/board/`, `src/admin/data/simulation/` or the
  consumer app is in the diff; series-B checks run (see the update log).

## Commits

See `docs/UPDATE-LOG.md` U342.

## Open questions and follow-ups

- Map coverage (READINESS 8): sheets' contents, the player's check-in sheet, `/chat/:slug`, `/profile/:person`, more
  than 30 buttons a screen (Home and Discover have about 100 elements).
- Persona policies from J448's fields (READINESS 2), multi-day, the join with the chat, metrics modules, calibration
  targets (READINESS 3 to 6).

## Related research, reports and patches

- `docs/simulation/app-explore/DESIGN.md`, `READINESS.md`; `docs/simulation/board/LIBRARY.md`; `src/admin/data/buyerSim.ts`;
  `src/api/clicks.ts`; J444 (library), J447 (records as files), J448 (persona psychology, parallel).
- `docs/update-log/patches/U342-<commit>.patch`.
