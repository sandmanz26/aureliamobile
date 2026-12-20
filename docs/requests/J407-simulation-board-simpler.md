# J407 · Simulation Board: simpler, Series A deleted, smaller phone

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin Simulation Board, staging) |
| **Journal** | J407 in `docs/WORK-JOURNAL.md` |
| **Update** | U301 in `docs/UPDATE-LOG.md` |
| **Open item** | O69 (updated) |

## Original request

(In Indonesian, paraphrased.) Delete the old iterations so they do not confuse anyone. The text is far too heavy: simplify it and use simpler language. I like the ⓘ icon for seeing more detail. The device is too big, so I have to scroll, which is uncomfortable.

## Interpretation and assumptions

- "Delete the old iterations" = Series A (iterations 1 and 2) leaves the app: the picker, the registry, the app's JSON copies, the comparison code and their tests. The generators and their outputs under `docs/simulation/board/` stay as the record (harmless, not built); they now read Series A iteration 1 from `docs/simulation/board/v4/sim.json`.
- "Simpler text" = each summary card is a big number plus a few plain words; every longer sentence moves behind ⓘ, nothing is dropped and no number changes.
- "Device too big" = the phone (the real Aurelia chat in a 402px iframe) is drawn at 0.7 of its size, so the controls bar and the whole device fit a 1440×900 laptop screen.

## What was built

See U301. Intro: "10 made-up people use Aurelia, chapter by chapter. Tap anyone to see their chat." Run line: "First run with data sources (watch, calendar, to-dos)." ⓘ. What we learnt: "0 of 10 · outcomes changed by data", "5 of 44 · insights the person saw", "3 of 10 · people shared no data", each with ⓘ; "Next: show every new insight on a card." ⓘ. Summary row: Typed answers 31%, Brain decisions 107 (per type with icons and ⓘ), Data-source effect 0 of 10 (ⓘ with the without/with counts and chapters played). Behind the scenes: title and one short line per row; the reason, rolls and derivations in the expand or ⓘ.

## Verified

Full vitest, typecheck, lint, build; both generators' `--check`; Playwright at 1440×900 (summary, ⓘ open, phone with controls inside the viewport, no horizontal scroll).
