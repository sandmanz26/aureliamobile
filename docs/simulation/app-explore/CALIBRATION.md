# App exploration: calibration targets (J457, DRAFT pre-registration)

**Status: draft, written before the first panel ran (J457 / U350). Not final, not a verdict rule.** The 9th's
pre-registration makes these final (or changes them, with the reason) before the 9th runs.

The hybrid (DESIGN.md §1): the app **model** (`series-b/lib/app/`) runs the population; a small **real-app panel**
(`series-b/lib/app/panel.mjs`) replays the model's own paths in the real v15 app (`/__sim/app.html`) to check that the
model walks the app that ships.

| Target | Draft value | Read from |
| --- | --- | --- |
| Route agreement: share of the model's screen steps the real app reaches | ≥ 0.90 | `panel.json` `summary.routeAgreement` |
| Taps found by name: share of the model's taps whose element the real app shows under the same accessible name | ≥ 0.80 | `summary.tapFoundByName` |
| Screens per person-day, model minus real | within ±1 | `summary.screensPerPersonDayDelta` |
| Dead ends: every screen the model gives up on is one the real app also cannot leave towards the goal | all | `misses` |
| Against real click insights (`/__demo/insights` on staging), when there are any | the same three, on the panel's paths | later |

**Panel:** 3 people × their first 3 active days on the board's app seed (dry run: maya, tomas, siti). For the 9th: the
same three plus two chosen by the pre-registration, 3 days each.

**If a target is missed:** the miss is a finding about the model or the map (a map coverage gap, READINESS item 8), never
a reason to change the app (standing rule) and never a reason to loosen the target after seeing the number. Each miss is
listed in `panel.json` `misses`.

## J458: two measurement fixes, said before the numbers are read

- **The panel replays a person's days on one page** with the page clock set to each day's first event, so the app's own
  state (the plan begun on day 1, chapters played) carries over as it does in the model. J457 opened a fresh sandbox
  per day, so every day after the first started as a first visit.
- **Screens per person-day counts view steps only.** The model counts `view` events; J457's real side also counted the
  `open` step and the "Goes back" step, each of which is the same screen as the view next to it (about one extra per
  session). With route agreement at 1.00 this measure is now 0 by construction: it can only move when a route
  disagrees. A stronger version (distinct screens the real app showed, read from the frame, not from the steps) is a
  follow-up for the 9th's pre-registration; the target is not changed.
- The replay driver matches a map name with `#` (digits normalised: `# min`, `#h ago`) against the live name with its
  digits in (`ReplayDriver.tsx`), since the map stores names that way.

J458 panel (maya, tomas, siti × 3 days): route agreement **1.00** (≥ 0.90, met), taps found by name **0.83** (≥ 0.80,
met; J457 0.49), screens Δ **0.00** (±1, met; J457 −1.33). The misses left are in `panel.json`: a mis-tap the replay
can only play as a real tap (Siti, day 2, which then leaves the model's path), and a chat that offers "Play tonight" in
the model's state but not in the sandbox's on day 6.
