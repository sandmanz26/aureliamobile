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
