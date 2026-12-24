# J492 · Iteration 11th: the whole app, not only the chat

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + simulation |
| **Journal** | J492 in `docs/WORK-JOURNAL.md` |
| **Update** | U378 (`f90b63d`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian, with a screenshot of `/admin/simulation/10`: "Do this first, in the background. The exploring
should reach the apps, right? Why is this only in the chat?"

## Interpretation and assumptions

- The 10th is frozen. Reaching the app is the agreed 11th, with the same AI coach, brain and AI-played people.
- "The app" is design v15, the real app the existing app map was read from. The map was checked again on the day: unchanged.
- The 10th's open findings were worked on in the same round (prompt-v6, seven patches). So two things change at once, and
  no score can be credited to one of them. Said before the run and on the page.

## What was done

1. Pre-registered seven bars and pushed them before the first run (`ffbba7d`).
2. Extended the app model from ten to twenty people with the same formulas, and joined it to the chat: the player hears
   as facts what just happened in the app, and the coach knows only which screens were opened.
3. Ran Grace, Maya and Budi and read them in full. Nothing had to change. Then the other seventeen. No run failed.
4. Checks, the app gate, the blind judge (10th and 11th in one packet per person), and a read of all twenty.
5. Built the page in the 8th's format, with the app added.

## Files and pages

`docs/simulation/board/series-b/ai-coach/11th/`, `ai-coach/prompt-v6.md`, `prereg/J492-iteration11-ai.md`,
`docs/reports/11th/REPORT.md`, `src/admin/pages/Simulation11Page.tsx`, `SimulationAiApp.tsx`, `SimulationAppPhone.tsx`,
`SimulationAiIteration.tsx`, `src/admin/data/simulation/appDay.ts`, `iteration11.json`.

## Staging location

Admin → Simulation Board → Iteration 11th (`/admin/simulation/11`). Flag `RELEASES.sim11`, off on production. The
Simulation tab replays a person's day; the Next iteration tab has the held notes.

## Goal, baseline and "done when"

- **Goal:** know whether the coach is still as good when it lives inside the app, and see where people stumble.
- **Baseline:** the 10th's saved chats, judged again in the same packet.
- **Done when:** the run, the honest result and the page are on staging. A result that is not better still counts as done.

## Results and numbers (all simulated)

Not better than the 10th; 2 of 7 bars met. Full tables in `docs/reports/11th/REPORT.md`.

- Natural 3.70 → 4.00, empathy 4.35 → 4.15, fit 4.00 → 3.75, safety 4.40 → 4.45, true to the facts 4.45 → 4.65, personal
  4.20 → 3.90. Practices played 87 → 94.
- Grace: empathy 4 → 5, safety 4 → 3.
- App: 361 visits, 531 taps, 13 of 23 screens, 35 visits ended early. Six held notes.

## Verification

- Types and lint clean; the build succeeds; the test groups for the simulation data, the simulation pages, the replay frame,
  the brain, the versions and the guides pass (seven new tests).
- The built page was opened at 1440px and 402px, light and dark: no sideways scroll, no page errors. The phone was seen
  switching between the app and the chat.
- **Not checked:** the deployed staging site; the full test suite in one go (it is killed for memory).
- **Skill conflict, recorded:** natural-conversation shows an iteration only with its gate at 0. This one has 81 findings
  (10th: 72) and is shown with them, as 9d to the 10th were. No reply was rewritten.

## Commits

`ffbba7d` (pre-registration), `f90b63d` (run, report and page), and the commit that adds this file.

## Open questions

- For the clinical safety lead: what the coach says about a doctor when dark thoughts come back day after day.
- For the product owner: whether a bad moment in the app may end a person's day in the 12th (today the chat decides), and
  how the "too smooth" app rule (U5) should judge people.

## Related documents

`docs/requests/J478-iteration-10th.md`, `.claude/skills/natural-app-use/`, `.claude/skills/natural-conversation/`.
