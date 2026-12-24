# Design v16: what the simulations found, and what changed

*J483 / U371, 24 December 2026. Staging only (`RELEASES.uiV16`). Code in `src/v16/`.*

Version 16 is Version 15 plus six changes. Each one starts from a finding in a simulation. The findings come from
**simulated people, not real users**: they say where to look, not what is true of customers.

Sources:

- **App run**: the app-exploration dry run, ten people for fourteen days (`src/sim/app/samples/app-dry.json`, held notes).
- **App map**: the real v15 app measured at 402px (`docs/simulation/app-explore/app-map.json`).
- **AI-coach runs**: Iterations 9th and 10th, twenty people (`docs/reports/9th/REPORT.md`, `docs/reports/10th/REPORT.md`).

| # | Finding | Evidence | Change in v16 | Where |
| --- | --- | --- | --- | --- |
| S1 | The way into a first plan looked like a banner | App run: "New here? Start with two questions" passed over as a banner; Create had the most unmet expectations (46) | Before a plan, Create shows the first question as a list of four. A tap answers it and opens the second question. The feeling chips step aside | `StartChoicesV16`, `HomePage`, `KickstartV15` |
| S2 | Play was out of thumb reach | App run: 89 hard-reach taps on "Play tonight" at the top of Create | On a phone, Play is docked above the tabs with the chapter number. The card keeps its words | `PlayDockV16`, `.u-play-dock` |
| S3 | Skip was out of reach and easy to miss | App run: Welcome "Skip" 27 hard reaches and 13 slips; Start "Not now" 4 | "Skip for now" and "Not now" sit at the bottom on a phone, 48px tall | `OnboardingPage`, `KickstartV15` |
| S4 | A typed health question goes unanswered | AI-coach runs: three of twenty never answered it (10th, R13); the 8th's note "typed questions where a tap would do" | After the first chapter, one card with four taps, "None of these" and "Rather not say". Asked once. Saved as the health notes Settings already has | `HealthCardV16`, `src/v16/store.ts` |
| S5 | Targets were too small | App map: 66 targets under 44px on Create, 63 on Discover, 26 on Sessions | Chips are 44px tall; small round buttons keep their look and get a 44px hit area | `motion.css` (v16 block) |
| S6 | Words without their object | App map: "Created" and "Played" ambiguous; 10th, R12: "chapter" used with people never told what it is | Sessions says "Made by me" and "Played by me"; the plan says what a chapter is | `SessionsPage`, `KickstartV15` |

## Measured before and after

Counted in the built app at 402px, signed in (targets whose box or hit area is under 44px on the smaller side):

| Screen | v15 | v16 |
| --- | ---: | ---: |
| Create | 64 | 0 |
| Discover | 99 | 0 |
| Sessions | 14 | 0 |

The app map counted 66, 63 and 26 with its own method; the direction is the same.

## Not changed, and why

- **Chat "Back" is hard to reach** (28 hard reaches): a bottom Back would sit on the composer. Held.
- **"Summary" in chat is ambiguous**: needs a decision on what it should be called. Held.
- **Screens nobody reached** (Help, Credits, Invite, Upgrade, Session settings, Challenge): a question of what the product
  wants found, not of layout. Held.
- **How often the help card shows, and a plan pause that reads as a penalty** (10th, R11 and R14): coach behaviour and
  clinical wording, not interface. They wait for the clinical safety lead.
- **A health question before chapter 1**: an earlier decision says it is never asked before chapter 1, so the card comes after.

## What would show it worked

In the next app run on v16: fewer hard-reach taps on Play and Skip, no "passed over as a banner" on Create, and the
health card answered more often than the typed question was. None of this is measured yet.
