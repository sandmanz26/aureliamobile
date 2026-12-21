### 4.8 Simulation Board: full state (J412 / U306, 18 Dec 2026)

Written so another agent can take the board over with nothing missed. Everything here is **simulated** (10 made-up people, seeded rolls), never real users.

**Purpose.** Admin → Wellness model → Simulation Board (`/admin/simulation`) is where the product owner and the business owner read a simulation iteration: 10 personas use Aurelia chapter by chapter from chapter 1 to their StateFlip, safety referral, or stopping; the board replays each chat on a phone and shows what the AI brain did behind it, what it predicted, and how the run compares with our product goals.

**Where everything lives.**

| What | Where |
| --- | --- |
| Page | `src/admin/pages/SimulationBoardPage.tsx` (tabs, persona list, phone, behind the scenes, autoplay), `src/admin/pages/SimulationTabs.tsx` (InfoTip, Results parts, real-time log, agent graph, Data used) |
| Route / menu / flag | `/admin/simulation`, menu "Simulation Board" in `src/admin/AdminLayout.tsx`, `RELEASES.simulationBoard` (staging only) |
| Tabs | `?tab=results` (default) / `?tab=simulation` / `?tab=data` |
| Phone | iframe `/__sim/chat.html` (`src/sim/protocol.ts`), 402px frame drawn at 0.7 (`PHONE_SCALE`); needs `X-Frame-Options: SAMEORIGIN` (CLAUDE.md) |
| Iteration registry and types | `src/admin/data/simulation/simulation.ts` (`ITERATIONS`: one entry, `series-b-iteration-1`) |
| Iteration data | `src/admin/data/simulation/seriesB-iteration1.json` (lazy `?raw`), copy of `docs/simulation/board/series-b/iteration1/sim.json` |
| Generator | `docs/simulation/board/series-b/iteration1/simulate.mjs` (+ `sources.mjs` sources per persona, `voices.mjs` persona voice); reads `docs/simulation/board/v4/brain.json`, `bo-actions.json` (the business owner's 100 actions) and the brain modules via Vite SSR |
| Summary selectors | `src/admin/data/simulation/seriesB.ts` (findings, decision tally, change-sheet tally, data effect, typed rate) |
| Prediction loop | `src/brain/analysis.ts` (pure, generic), `src/admin/data/simulation/predictionLoop.ts` (adapter, goals mapping, agent flow) |
| Replay | `toThread.ts`, `timeline.ts` (routine and clock times), `autoplay.ts` |
| Signals | `personaSignals.ts` (seeded series), `src/admin/data/signalRules.ts` (`decideFromSignals`), `src/admin/data/dataConsent.ts` |
| Tests | `simulation.test.ts`, `seriesB.test.ts`, `personaVoice.test.ts`, `predictionLoop.test.ts` (+ snapshot), `src/brain/analysis.test.ts`, `SimulationBoardPage.test.tsx` |
| Docs | `docs/simulation/board/README.md` (board, tabs, persona voice rule), `docs/simulation/board/series-b/iteration1/README.md` (the run, change sheet, prediction loop) |

**How an iteration is generated and checked.** `node docs/simulation/board/series-b/iteration1/simulate.mjs` writes `sim.json`, `control.json` and the src copy; `--check` reruns and must be byte-identical. On every run it also asserts: the engine reproduces Series A iteration 1 exactly, the no-data control equals Series A iteration 2-control exactly, and all 100 business-owner actions are planned for every plan shape (100/100). The prediction loop runs at view time from the JSON, so it never changes the file.

**Series history.** Series A (iterations 1 and 2, `docs/simulation/board/v4/`, `iteration2/`) was deleted from the app in U301 (J407); the generators and outputs stay under `docs/` as the record. **Series B · Iteration 1** (U300, J406; seed "iter1") is the current and only run: the original playbook (a baseline), one brain plan per persona's bad state (`planForBadState`), data sources per persona (assumed, `sources.mjs`), `decideFromSignals` before each chapter (insight, dose-down, reminder time, missing-data ask, "I'm already ok"), the change sheet per change offer (U302, J408: diagnosis = brain tweaks, experiments = AKPs for the StateFlip not yet in the chapter, no %), persona voice per persona (U305, J411), and now the prediction loop and the three tabs (U306, J412).

**What each tab shows.** Results: outcome bar, three findings, the next step, goals vs simulated (6 bullet bars), what the brain predicted (4 KPI tiles, calibration, "does it learn?" per 5 chapters, right calls per moment, best and hardest agent), data-source summary. Simulation: persona list, phone and behind the scenes with autoplay, real-time log (each prediction → actual, ✓/✗, one-line why, ⓘ with the playbook rationale and the basis of the guess), agent graph per chapter following the log (harness marked "later"), How this was built. Data used: 6 KPI tiles, persona table (bad state, voice ⓘ, traits, sources linked to `/admin/source-impact/:id`), source cards (Impact →), brain plans, 100-action coverage grid, AKPs per dimension, rules and assumptions.

**The prediction loop (Analysis).** Before each engagement (play, typed answer, chip answer, check-in, adds a suggested change; mood change on answered check-ins) the brain predicts from a population prior (ASSUMPTION: play 75%, typed 50%, chip 70%, check-in 70%, adds a change 40%, mood +1) and this person's own past of that kind (Beta–Bernoulli, prior weight 4; mood a shrunk mean, prior weight 2). Then it scores (Brier, hit at 50%, mood absolute error) and updates. Reality is only the persona's own traits and seeded rolls (tested: changing traits/rolls changes no prediction; a later actual never changes an earlier prediction). The loop feeds no decision; a variant where it steers would be a separate, clearly labelled iteration with the difference reported.

**Standing rules for iterations.** Honesty first (simulated, labelled; no false precision); no skipped chapters, every persona runs to StateFlip, referral or stop; all 100 business-owner actions planned for every plan; persona voice rule (neutral, like a real person, §2 rule 16); no tuning to look good (a worse number is reported, e.g. the mood guess); every assumption labelled; one hypothesis per iteration; reality never from the brain's prediction; outcomes identical unless the iteration's hypothesis changes them; text on the board short with details behind ⓘ (the product owner's style).

**Current numbers (Series B · Iteration 1).**
- Outcomes: 2 reached the StateFlip (Tomás ch 18, Arjun ch 16), 4 paused for safety (Maya ch 29, Siti, Ken, Sofia), 4 stopped (Lina, Budi, Grace, Hana). Data sources changed 0 of 10 outcomes against the no-data control.
- Brain decisions from data: 107 (insight 44, reminder moved 50, dose-down 1, missing-data ask 3, "I'm already ok" 9); 5 of 44 insights were seen (only on the playbook's insight cards); 3 of 10 people shared no data.
- Typed questions answered 31%; change sheet 20 of 120 suggestions added (diagnosis 17/82, experiments 3/38).
- Prediction loop: 391 predictions; with the loop Brier 0.197, 70% right, mood off by 0.74; static prior 0.201, 68%, 0.71. Per moment (loop vs static right calls): typed 52% vs 31%, play 71% vs 72%, chips 73% vs 73%, check-in 80% vs 82%, adds a change 43% vs 43%. Calibration: predicted 32/50/71/86% → happened 30/56/71/81%. Best agent Flip Evaluator (Brier 0.147); hardest AKP & Lego (0.286; the change sheet).
- Against our goals (targets from `productGoals.ts`; mapping ours): hears a session on the first visit 50% (target 70%), feels better after a session 59% (60%), reaches StateFlip 20% (54%), back after a week 70% (15%), still using after a month 30% (5%), chapters a week 2.7 (3). 2 of 6 met.
- Interactions per StateFlip (asked by the business owner): about 105–120 (Arjun 104 messages + 1 reminder, 63 asked a reply; Tomás 117 + 4, 73 asked).

**Known gaps and caveats.**
- Garmin is in the registry but no persona has it, so the Garmin-only rules (stress level, low energy) never fire.
- Bedtime artefact: `personaSignals.ts` uses the routine's play time as bedtime, so Tomás's "sleep onset" sits near his 16:00 chapter and his reminder moves to about 15:40. Shown as is.
- Typed answers are chosen by the persona's mood after the last chapter, not by the question asked.
- The change sheet does not affect outcomes: no rule links what is in a build to playing it.
- Data sources · impact's rule table is hand-copied from `signalRules.ts` (keep them in step); source features marked "to verify" are unconfirmed.
- The prediction loop is measurement only; the priors are guesses; per-person numbers for Budi and Grace rest on 2 to 4 predictions.
- The harness (running the real agents on the graph) is not built. Safety & Scope never speaks in this run's logs.
- Every threshold in `signalRules.ts` is an assumption (`needsReview`); "I feel ok" = last after-score ≥ 7 is ours.

**Data sources · impact pages.** `/admin/source-impact` (U303, J409; `RELEASES.sourceImpact`, model `src/admin/data/sourceImpact.ts`): per source what it can do (signals → rules), what it changes in a chapter (AKP), the wellness area, and what it did in Series B · Iteration 1. `/admin/source-impact/:sourceId` (U304, J410; `src/admin/data/sourceFeatures.ts`): the source's real features, each chain feature → signal → rule → AKP change → wellness area, "Not used yet" where we do not read it (Apple Health: 13 features, 3 used, 2 read without a rule, 8 not used; Apple HRV is SDNN so not used). The board's Data used tab links to these.

**Open decisions awaiting the business owner.** O69 (the simulation plan, ongoing); whether the prediction loop may steer decisions (a labelled variant) and with which priors; the metric mapping for goals the simulation stands in for; which sources each persona should have (assumed today); whether to add Garmin to a persona; the harness scope and timing.

**Next proposed step: Series B · Iteration 2 (proposal, not run).** Show every new insight on a card (today 5 of 44 insights are seen because only the playbook's insight-card chapters show them). One hypothesis, same 10 personas, same seed, compare against Iteration 1 and the control, report the prediction loop next to it. Also candidates for later: let the loop's per-person estimate pick reminder timing or question type (as a labelled variant), fix the bedtime artefact, give one persona Garmin.

