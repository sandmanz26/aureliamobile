# J433 · Simulation Board: a trend in the header, each step vs the one before

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J433 in `docs/WORK-JOURNAL.md` |
| **Update** | U326 in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U326-897f316.patch` |

## Original request

The product owner (Indonesian): "bagian header saya mau ada modifikasi sedikit yang menggambarkan bagaimana
pergerakannya apakah ke arah yang bagus atau tidak, gunakan graph chart untuk mempermudah" (a small change to the header
that shows how things are moving, in a good direction or not; use a chart to make it easy).

## Interpretation and assumptions

- **"The header"** = the Simulation Board's page header (`/admin/simulation`): title, picker, Simulated chip and the
  one-line change summary. A small card under it, not a new tab.
- **"How it is moving"** = iterations 1st to 6th, each step against the one before, judged as the board judges it.
- **Not one line through levels.** Each run has its own 20 seeds (2nd and 3rd iter1 + 19; then fresh it4r-, it5-, it6-),
  3rd added life events, 4th is judged under A-resp and 5th is compared with 3rd. A line through the iterations' own
  means would draw seed luck as a move: chapters played was 125.75 for 5th's new arm and 118.5 for 6th's control, the
  same product on other seeds. So each point is the step's **paired mean change** (new − previous) over that run's
  20 seeds, in the reality its verdict reads.
- **Good or not**: above the zero line = better for the measure (fewer stopped and lower cost plot up). Colour is the
  chips' mark (more seeds one way and a sign test p < 0.05), never the raw sign; the pill under each column is the rule
  v2 verdict. A step can raise chapters played and still be Not better; the card says so in one line.
- **Measures**: mood per person (the rule's primary, drawn large), end outcome and chapters played (the rule's guards),
  goal reached, stopped and cost a chapter (chapter builds only): shown, not judged.
- No new simulation numbers: everything is read from the committed runs with the board's own functions.

## What was done

1. `src/admin/data/simulation/trend.ts`: `TREND_METRICS`, `trendStep` (the verdict's reality and pairs, `tally`,
   `markOf`, `judge`), formatters and screen-reader sentences; `TREND` reads the small snapshot `seriesB-trend.json` so
   the header does not load five 0.9 MB runs.
2. `trend.test.ts`: rebuilds the snapshot from the five runs and fails on any difference; the verdict row equals
   `iterationVerdict` for every iteration; every tally equals the rule's checks and every mark the chips'.
   `TREND_WRITE=1 npx vitest run trend` regenerates it.
3. `src/admin/pages/SimulationTrend.tsx` (`HeaderTrend`): one column per iteration (1st = base); the mood lollipops with
   the verdict pills; a column is a button that opens its iteration (`?it=`), the selected one highlighted; five small
   multiples, behind "5 more trends" below `lg`. SVG with title and description, each column labelled for screen readers,
   tabular numbers, ⓘ for what each line is, the seeds and why levels are not joined. "Simulated · means of 20 seeds" on
   the card.
4. The verdict pill classes moved to `simulationUi.ts` (`VERDICT_PILL`) and are shared with the verdict.
5. Page probe (`docs/simulation/board/series-b/audit/page-probe.mjs`) checks the trend's verdict, marks and changes on
   every iteration.

## Files and pages touched

- New: `src/admin/data/simulation/trend.ts`, `trend.test.ts`, `seriesB-trend.json`; `src/admin/pages/SimulationTrend.tsx`.
- Changed: `src/admin/pages/SimulationBoardPage.tsx`, `SimulationBoardPage.test.tsx`, `SimulationVerdict.tsx`,
  `simulationUi.ts`; `docs/simulation/board/series-b/audit/page-probe.mjs`.
- Pages: Admin → Simulation Board (`/admin/simulation`).

## Staging location

`/admin/simulation` on staging (`web_app` = `admin_cms`). Admin only; not on `web_prod`, `mobile_app` or `storybook`.

## Goal, baseline and "done when"

- **Goal:** see at a glance, from the header, whether the iterations move the right way.
- **Baseline:** the header had no trend; the direction was only in each iteration's own verdict on Results.
- **Done when:** a compact chart in the header agrees with every official verdict and with the board's numbers, at 1440
  and 375 with no page overflow. Met.

## Results and numbers

Paired mean change, new − previous, over each run's 20 seeds (verdict's reality). Colour mark in brackets: up = clearly
better, down = clearly worse, flat = no clear change, same = nothing moved.

| Step | Reality | Verdict | Mood per person | End outcome | Chapters played | Goal reached | Stopped | Cost a chapter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2nd vs 1st | as our rules are | Same | 0.655 → 0.655, ±0 (same) | ±0 (same) | ±0 (same) | ±0 (same) | ±0 (same) | ±0 (same) |
| 3rd vs 2nd | our rules + life events | Not better | 0.644 → 0.629, −0.015 (flat) | +1.70 (up) | +7.80 (flat) | +0.70 (flat) | +0.30 (flat) | −$0.009 (up) |
| 4th vs 3rd | + A-resp | Not better | 0.743 → 0.713, −0.030 (flat) | −0.55 (flat) | −5.20 (flat) | −0.30 (flat) | +0.05 (flat) | −$0.002 (flat) |
| 5th vs 3rd | our rules (3rd's reality) | Not better | 0.638 → 0.636, −0.002 (flat) | +0.30 (flat) | +8.05 (up) | +0.45 (up) | −0.60 (up) | +$0.010 (down) |
| 6th vs 5th | our rules (3rd's reality) | Not better | 0.623 → 0.623, −0.000 (flat) | +0.05 (flat) | +0.40 (flat) | ±0 (same) | +0.05 (flat) | −$0.006 (up) |

Read: mood per person, the measure that decides, has not moved clearly at any step; nothing has been Better yet. 5th
is the clearest move (more played, more reached the goal, fewer stopped, cost a chapter up in every seed), still Not
better because mood decides.

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 221 files, 1,554 passed, 1 skipped
  (new: `trend.test.ts`, 6 tests; a page test for the trend). `npm run build`: pass.
- Page probe against the dev server: 200 of 200 page numbers match the data (was 135; 65 trend checks added).
- Browser: 1440 and 375, light and dark; scroll width equals the viewport at both; a column click opens that iteration
  and moves `?it=`. Screenshots (before, after, 5th selected, 1st selected, 4th clicked) kept outside the repository.

## Commits

- `897f316` the trend (code, tests, probe).
- The records commit that follows (this file, journal, update log, change log, HANDOFF, AI-KNOWLEDGE, patch).

## Open questions

- Should a later version add a level chart once iterations share seeds and a reality (for example a re-run of 1st to
  6th on one seed set)? Not done: today it would show seed luck.

## Related

- `docs/requests/J430-iteration4-perfected.md` (rule v2), `J431-iteration5-way-back.md`,
  `J432-iteration6-life-event-in-view.md`; `src/admin/data/simulation/verdict.ts`.
