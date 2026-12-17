# J398 · Admin Simulation Board

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging only) |
| **Journal** | J398 in `docs/WORK-JOURNAL.md` |
| **Update** | U292 in `docs/UPDATE-LOG.md` |

## Original request

The product owner: the cards on the board waste space, use icons to make it easier; the UI simulation should be more interactive, for example an option to see all chapters or one chapter and its simulation; if that is hard, build it in the admin as a "simulation board", which is more flexible.

## Interpretation and assumptions

Build it in the admin as the main place to read iterations; keep the artifact as a shareable snapshot. Use iteration 1's output as it is (no re-run, no number changed). Design for a newcomer: icons first, a line of text where needed, details behind a toggle. The 1–3 word reasons come from each persona's end rule and traits. "Played, few replies" means fewer than half of the chapter's questions answered. The app's chat components are tied to the live chat state, so the phone uses lightweight equivalents built from the same tokens (the user bubble keeps the app's gold-to-orange gradient).

## What was done

`/admin/simulation`, Admin → Wellness model → Simulation Board, staging only (`RELEASES.simulationBoard`):

- **Header:** iteration picker (Iteration 1) and a "Simulated · not real users" tag; one-line description.
- **Outcome:** a 10-segment bar (one per person, tap to open) and three plain names with an ⓘ definition each: Reached the goal 2, Paused for safety 4, Stopped using the app 4.
- **What we learnt:** 36% of typed questions answered (14/39); 4 of 10 paused by the safety rule; 31 chapters played only after a reminder. Each with cites that jump to the persona and chapter; then "Next: iteration 2".
- **Personas:** one row each: goal icon, name, a 1–3 word reason, a bar to chapter n of 40, outcome icon; filters by outcome and goal.
- **Persona detail:** compact header (age, job, goal, start, traits, outcome with the full rule behind ⓘ, AKPs received); a 40-step timeline with Mood 1–9, Habit 10–22 and Skill 23–40 bands (played, few replies, not played, StateFlip); Per chapter (prev/next, arrow keys) or All chapters (collapsible).
- **Chapter:** one line with lead practice, minutes, kind, day, stage, the business owner's chapter and an AKP summary per dimension (expands to ids; "not in AI brain data yet" where a chapter has no AKP graph).
- **Phone:** the chapter's messages, replies or "no reply", chips with the chosen one highlighted, the player card, rating, insight and data cards, reminders, the safety message and the end. Play replays it message by message with typing dots; Pause, Replay and Show all; reduced motion shows everything at once.
- **Behind the scenes:** numbered to match the phone; agent icon and name, action id and rationale; details: action, UI element, AKPs used, swap, system line, rule and roll; plus the play attempts and the brain's steer.
- **How this was built** (collapsed): real / simulated / assumed, the 20 → 40 mapping with its strip, coverage of actions 001–100, the AI brain sources.

## Files and pages touched

`src/admin/pages/SimulationBoardPage.tsx` and its test; `src/admin/data/simulation/simulation.ts`, `iteration1.json` and the selectors' test; `src/App.tsx`; `src/admin/AdminLayout.tsx`; `src/versions/releases.ts`; `.oxlintrc.json` (ignore `docs/`, whose board template JS failed lint). Docs: the logs listed in CLAUDE.md.

## Staging location

`/admin/simulation` on staging. Not on production (`RELEASES.simulationBoard` is off there).

## Goal, baseline and "done when"

Goal: one interactive place in the admin to read each iteration, easy for a newcomer. Baseline: artifact board version 8 (J397). Done when the route is live on staging with the summary, the list, the timeline, the replay and the all-chapters view working at 1440 and 402, the numbers match the data, and the tests pass. Met.

## Results and numbers

Same as iteration 1: 2 / 4 / 4 outcomes; typed answered 14/39 = 36%; 4 safety pauses; 31 reminder rescues. Computed on the page from the data, checked in `simulation.test.ts`.

## Open items

O69 updated: the admin page is the main place; iteration 2 drops in as one more entry in `ITERATIONS`.
