# J399 · Simulation Board: app-like phone, autoplay, show all

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging only) |
| **Journal** | J399 in `docs/WORK-JOURNAL.md` |
| **Update** | U293 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (in Indonesian): already good, but on the phone/device the simulation is not clear enough. It would be better with autoplay to show it, and a way to see everything at once. The replies and the actions can also be improved.

## Interpretation and assumptions

- "Clear" = the phone should read like the real Aurelia chat, and each kind of action should look different and name itself.
- "Autoplay" = play the chapter with realistic typing, then go on to the next chapter by itself after a short countdown, to the end of the persona's journey; the 40-step timeline follows. Any manual pick pauses it.
- "See everything" = Show all in Per chapter; in All chapters, every chapter's thread fully expanded in one continuous chat.
- The simulation data and every number stay unchanged.

## What was built

- **Phone:** Aurelia orb header with the chapter and day; Aurelia's text as the app renders it; the person's reply as the app's gold-gradient bubble; "Maya didn't answer" as a quiet line with an icon.
- **Action label** above each Aurelia message (Asks, Asks · typed, Confirms, Check-in, Says, Up next, Offers a tweak, Insight, StateFlip), plus Plays chapter, Safety, Adjusts the plan.
- **Per action:** chips where the chosen one fills; a typed reply appears in a composer, then is sent; Ready / Not now with a pressed state; a 0–10 scale with before (outlined) and after (filled); insight and data cards; the player card with lead practice, minutes and a progress bar that fills; reminders as a notification banner sliding in from the top with the day; the safety steer as a calm card with Get help; an end card (journey complete, paused for safety, journey ended).
- **Autoplay:** on by default in Per chapter (off under reduced motion, where Play reveals at once); Play/Pause, Replay, previous/next chapter, 1×/2×/4×, Autoplay switch, Show all; a 3-second countdown with the next chapter's label and Go now. Pure reducer in `src/admin/data/simulation/autoplay.ts`.
- **All chapters:** one tall phone with the whole history and sticky chapter dividers; a divider opens that chapter in Per chapter.
- **Behind the scenes:** scrolls with the replay so the active item stays in view; clicking an item jumps the replay there (paused); below `lg` it is a drawer showing only the current item until opened.
- **Mobile (402px):** the phone fits the width, phone text at least 13px, the controls a compact sticky bar.

## Files and pages touched

`src/admin/pages/SimulationBoardPage.tsx` and its test; `src/admin/data/simulation/autoplay.ts` and its test. Docs: the logs listed in CLAUDE.md.

## Staging location

`/admin/simulation` on staging. Not on production (`RELEASES.simulationBoard` is off there).

## Done when

Autoplay advances, pauses on interaction, honours speed and stops at the end of the journey (tested with fake timers); the screens are checked at 1440 and 402 with no horizontal scroll. Met.

## Open items

O69 updated.
