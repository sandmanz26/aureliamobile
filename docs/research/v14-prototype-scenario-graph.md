# v14 journey prototype: the scenario graph (U290, J387)

**Status:** staging only, design v14. Simulated responses, no backend. Everything here is our design and our assumptions unless it says it comes from the AI brain.

## 1. The problem, as the business owner put it

People stop after the first chapter. The chat waits to be spoken to, and nothing carries a person from chapter 1 to the StateFlip, which the plans put around chapter 40 ("how the planes land"). There is no backend, so the product owner asked for v14 to become an interactive, realistic-feeling prototype of the whole journey: a predefined scenario graph with set outcomes and choice pop-ups, clearly labelled as a prototype.

## 2. User-centred reasoning

- **The drop is a moment, not a feature.** The steepest loss is the morning after chapter 1. So the graph gives that morning its own moments (`day2_return`, `day2_no_return`, `drop_day2`) instead of treating day 2 as any other day.
- **Aurelia speaks first.** Five coach messages carry the journey: a morning message, a before-tonight reminder (worded by the brain's `reminderFor`), an after-a-miss message ("No catching up needed", the pacing rule that a missed day never doubles the next one), a streak message, and a "when it stalls" message that swaps the practice (the brain's `steer`).
- **Progress is felt, not counted.** Milestones are moments people recognise: first calm night, three in a row, halfway, it feels easier, flipped, kept four weeks. Each is a short, warm full-screen moment, never a score.
- **A hard week is not a failure.** Two low check-ins open a rough week with gentler chapters, a talk, a pause, or "It's more than a heavy week", which asks directly whether they are safe and opens the route to care with helplines (the brain's `helpRoute`). No streak, no nudges while paused.
- **Honest labelling.** A persistent tag ("Prototype · simulated responses, no backend"), an intro sheet that says so, Reset and Exit. Nothing leaves the browser; the person's own journey is set aside and restored on exit.

## 3. The graph

`src/v14/proto/scenarioGraph.ts` is the single source of truth (pure, typed, tested). 49 moments in nine stages, 107 choices, 6 drop-offs, 6 milestones, 4 routers (moments that decide from the journey).

| Stage | Moments |
| --- | --- |
| First visit | First open, Looks around |
| Chapter 1 | The brief, Two more questions, Chapter 1 made, First chapter waiting, Chapter 1 played, How did that feel? |
| Coming back | Overnight (router), The morning after, No return |
| Chapters 2 to N | Tonight's chapter (router: deload, repeat or new), A new chapter, A repeat, A lighter chapter, Chapter played, Check-in, After the check-in (router), A missed day (router), Talk it through, Looks at Progress, Your first month (recap) |
| Coach outreach | Morning message, Before tonight, After a missed day, On a streak, When it stalls |
| Milestones | First calm night, Three in a row, Halfway, It feels easier, Flipped |
| Rough week and safety | A rough week, Are you safe?, Route to care, After the route to care, Paused |
| StateFlip and beyond | StateFlip reached, Keeping it, Kept four weeks, Journey complete |
| Drop-off and win-back | Left on the first visit, Stopped after chapter 1, Three quiet days, Turned messages off, Stopped while stalled, Stopped at the StateFlip, Win-back, Path ended |

Each moment has the screen it opens (Create, Discover, chat, player, check-in, Progress, a notification, a milestone, the safety sheet), Aurelia's action in system language, the words the person reads, 2–4 choices each with a set outcome, the next moment and an assumed weight, and the product and wellness metric it touches (ids from `productGoals.ts`).

**From the AI brain, unchanged:** chapters to the StateFlip, their days, minutes and deloads (the repetition schedule, `chapterRepetition.ts`; standard pacing for the plans beyond sleep): 40 chapters, about 71 days, deloads at 7, 14, 21, 28 and 35; the plan's own length (`flipChapterPlan`, 42), so the StateFlip must land in 40–42; the lead practice of each chapter; learnt at 9 (belt Yellow), halfway at 16, it feels easier at 22 (belt Green), flipped at 40 (belt Blue), kept four weeks later (belt Black). What a check-in changes is `steer` (dose-down, swap, pace-up, keep, referral).

**Ours:** the moments, the words, the choices and their weights.

## 4. The prototype in the app

Design v14 → "Try the journey" (Create, Me) → the intro. The runner (`ProtoRunnerV14`, lazy) walks the graph over the real screens: coach cards on Create and Progress, Aurelia first in the chat with the choices as quick replies, the real player, the check-in as a pop-up, a notification banner, milestone moments. It writes a simulated `aurelia.journey`, so the real Progress sentence, tonight's chapter, the line and the Next chapter card follow the journey. The tag opens the controls: Skip to tonight, Next day, Jump to chapter (presets 2, 7, halfway, easier, StateFlip), a rough week, the safety route, the journey log, Back one step, Reset and Exit. The journey log is the ping-pong the business owner asked for: every action, the app's screen and Aurelia's reply in system language, with time on screen, to copy or export as text.

## 5. How it feeds the simulation

- `public/proto/scenario-graph.json` (npm run build:proto-graph; a test fails when it is behind) carries every moment, choice, route condition, effect, metric and each StateFlip's chapter facts.
- `src/v14/proto/engine.ts` is pure and seeded: `start`, `choose`, the routes, time skips and `walk(policy)`. The simulation can port it as is and swap the assumed weights for persona v5 behaviour per agent.
- Admin → Overview → Journey graph draws the graph (stages, choices as lines, drop-offs red, milestones gold), a sample path (to the StateFlip and kept, a rough week, the route to care, lost after chapter 1) and the conversion pathway of 1,000 seeded walks. With our weights, sleep: 77.5% say how they feel, 61% hear chapter 1, 52.5% come back for chapter 2, 36.7% reach chapter 7, 19.2% halfway, 3.8% the StateFlip, 2.4% keep it four weeks. Simulated, not measured.

## 6. Limits

No real generation, no account, no notifications leave the browser. Weights are assumptions. Only four StateFlips (sleep, stress, anxiety, low mood) have plans in the prototype's brief.
