# J458 · App readiness closed (10 of 10): U5 at the model, the map's real state, held notes on the board, the dry run again

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J458 in `docs/WORK-JOURNAL.md` |
| **Update** | U351 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "Close the remaining readiness" ("Tutup sisa kesiapan"), before the 9th iteration. The
9th is not run.

## Interpretation and assumptions

Close what J457 left open in `docs/simulation/app-explore/READINESS.md`: (1) J456's U5 (a perfect path in more than 80%
of a person's sessions) at the model, from NATURAL-USE.md's rules and each person's own parameters, never by changing
U5 or its threshold; if a one-tap habit session is genuinely natural for someone, record it as an open decision; (2)
item 8, the map's coverage, so the model walks the state a real person sees (not the map's demo state) and goes through
/start's two questions; (3) item 9, the run's held notes on the board (admin, staging); (4) the dry run again through
`run.mjs` (*dry run, not the 9th*), with READINESS, the README, timings, the 9th's estimate and the draft
pre-registration updated. Standing rules kept: no consumer UI change, mobile layout frozen, `web_prod` not moved, past
runs byte-identical, gate thresholds unchanged, no words written by the app layer.

On typed answers: /start's two questions are taps (four goals, three lengths); its only typed path ("Something else?
Tell Aurelia") opens the chat, whose words are the iteration's reviewed thread. So no new typed line was needed and none
was written; the naturalness gate still runs on every seed.

## What was done

1. **U5 at the model** (`series-b/lib/app/runner.mjs`). J456's `backTapPerScreen` is a per-screen rate (NATURAL-USE.md
   §2, rule 5), but J457 rolled it only on a screen that was neither the first nor the goal, so a one- or two-screen
   session could never have one. Now each screen a person arrives on (not the player) rolls it once: with a screen
   behind them they go back ("a look back"); on the first screen they open one thing that does not lead to the goal and
   come back ("a look, then back"), also on the screen they leave from. No new rate or parameter. Two fixes found on the
   way: `tried` now counts only taps that did not navigate (graph.mjs's own rule; J457's count blocked the right path on
   a return later the same day), and a tap's reason is `goal` whenever it leads closer (a below-the-fold penalty had
   labelled some goal taps "browsing").
2. **Map coverage** (`app-explore/map.mjs` pass 2b, READINESS item 8). A fresh sign-in, the welcome skipped, Home before a
   plan (`/home#new`), /start's two questions as their own steps (`/start` → `/start#time` → `/start#plan` → Begin), then
   the next evening (the page clock a day on): Home with the coach card ("Play tonight") and the person's own chat. Every
   tap in that state starts from the same restored storage and a fresh sign-in, so a chat chip or Play tonight does not
   change what the next tap sees. Pass 3 (the demo state) skips those four routes. The runner answers /start from the
   person's own need (the chat's flip: sleep, stress, worry, low mood) and length; reaches the chapter only by the plan's
   own buttons ("Begin chapter #", "Play tonight"), not by a catalogue "Play …" link; opens on `/home#new` until a plan is
   begun. The panel replays a person's days on one page with the page clock on each day (J457 opened a fresh sandbox per
   day), counts view steps only (J457 also counted the open and "Goes back" steps of the same screen), and the replay
   driver matches a map name with `#` against the live name with its digits in.
3. **Held notes on the board** (READINESS item 9): `run.mjs` writes `held-notes.json` into the board's sample
   (`heldNotes`); the Simulation Board shows it under the app run's label (`src/admin/pages/SimulationHeldNotes.tsx`:
   dead taps by screen, map coverage taps, screens nobody reached), admin and staging only.
4. **The dry run again** through `run.mjs app-dry` (part 1 to `app`, which stops on U5 as it must; part 2 the remaining
   steps), READINESS 10/10, README, CALIBRATION (the two measurement fixes, said before the numbers), the 9th's
   estimate and the draft pre-registration (still a draft).

## Files and pages touched

`docs/simulation/app-explore/{map.mjs,app-map.json,READINESS.md,CALIBRATION.md}`,
`docs/simulation/board/series-b/lib/app/{runner,world,panel,run}.mjs`, `docs/simulation/board/LIBRARY.md`,
`docs/simulation/board/series-b/prereg/drafts/J457-9th-app-draft.md`, `src/sim/app/{merged.ts,ReplayDriver.tsx,samples/app-dry.json}`,
`src/admin/pages/{SimulationHeldNotes.tsx,SimulationBoardPage.tsx,appExploration.ts}`,
`src/admin/data/appExplore/appExplore.test.ts`, `docs/reports/app-explore/app-dry/` (regenerated, two new logs),
`docs/reports/app-explore/board-held-notes-{1440,375}.png`, `docs/reports/app-explore/board-{1440,375}-{app,chat}.png`.
No consumer file (the replay driver runs only inside the board's `/__sim/app.html` frame).

## Staging location

Admin → Simulation Board, `/admin/simulation?tab=simulation&app=app-dry` (held notes under the run's label); Admin →
App exploration · prep (readiness 10/10). Staging only (`RELEASES.simulationBoard`); not on `web_prod`.

## Goal, baseline and "done when"

Baseline (J457): READINESS 8/10; U5 7 findings; panel taps by name 0.49, screens Δ −1.33; `edgeOnly` taps 220. Done
when items 8 and 9 are built, U5 is fixed at the model or the remainder is an honest open decision, the panel is
re-run, the dry run passes everything else.

## Results and numbers

See `docs/reports/app-explore/app-dry/README.md` for the full table. Before → after: READINESS 8/10 → **10/10**; U5
**7 → 2** findings (all other U and A checks 0); `edgeOnly` taps 220 → **0**; panel taps by name 0.49 → **0.83**
(≥ 0.80 met), screens per person-day Δ −1.33 → **0.00** (±1 met; see CALIBRATION.md: 0 by construction while routes
agree), route agreement 1.00 → **1.00**; chapter reach 1.00 → 1.00. Perfect sessions over all person-seeds: 64.8% →
58.0% of 317 sessions.

## Verification

`npm run check` and `npm run build`; `lib/app/run.mjs app-dry --check` identical with 0 and 2 workers; app-log gate
A1–A7 0 on every seed; U1–U8 0 except U5 (2); naturalness gate 0 on every seed; report, audit, oracle identical; page
probe; replay probe; `map.mjs --check` matched on the second read; board screenshots of the held notes at 1440 and 375
(no horizontal scroll).

## Commits

`3acefcf` (U351) and the records commit.

## Open questions and follow-ups

- **U5, a product-owner decision (not a model gap):** 2 person-seeds stay above 80% perfect: Sofia (devapp1, 7 of 8)
  and Tomás (devapp2, 10 of 11). They have the lowest back-tap rates of the ten (0.039, 0.036 a screen) and few mis-taps,
  and their sessions are the plan's habit (Home, Play tonight, listen, check-in); by their own parameters a three-screen
  session is perfect about 9 times in 10. Options for the 9th's pre-registration: keep U5 as is (the 9th cannot be shown
  while such a person is in the panel), judge U5 only where a person's own rates can produce a detour often enough (a
  rule written before the run), or another reading. Not decided here; U5's threshold is unchanged. The strict reading
  (a "Back" button on the way to the goal not counted as a detour) has 5 such person-seeds.
- The calibration's screens-per-person-day measure is 0 by construction while routes agree; a stronger one (distinct
  screens read from the frame) is proposed for the 9th's final pre-registration.
- The map reads one flip's state (sleep): flip-specific names ("Next: First calm night") miss for other people in the
  panel. A held note.
- `map.mjs --check` can catch a chat chip's sheet before it opens on the first read (seen once); the pipeline reads twice.

## Related research, reports and patches

`docs/reports/app-explore/app-dry/README.md`, `docs/simulation/app-explore/{READINESS,CALIBRATION,NATURAL-USE}.md`,
`docs/simulation/board/LIBRARY.md`, J457, J456, `docs/update-log/patches/U351-3acefcf.patch`.
