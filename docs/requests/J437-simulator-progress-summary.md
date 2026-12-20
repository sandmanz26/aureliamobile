# J437 · Simulation Board: one header button for a progress summary

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J437 in `docs/WORK-JOURNAL.md` |
| **Update** | U330 (`20cc9f6`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U330-20cc9f6.patch` |

## Original request

The product owner (translated): "Then add one button in the header to see a progress summary." On the admin Simulation
Board (`/admin/simulation`), after the header trend (J433).

## Interpretation and assumptions

Read as head of product: one clearly labelled button in the board's header that opens a summary answering, at a glance,
"where are we in the iteration series, and what has it taught us?".

- **The button** sits in the page header's action row, after the iteration picker and the Simulated chip, so it adds no
  height (measured: 103.6px with and without it at 1440; 192.7px at 375). Icon and "Progress summary" from `sm`; icon
  only below, with the same accessible name. The brand gold gradient marks it as the one entry point.
- **The summary** is a portalled sheet (the admin `Drawer`: `role="dialog"`, `aria-modal`, focus kept inside, Escape
  closes, focus goes back to the button), 720px wide at `lg`, full height and width below. It opens from the URL too
  (`?summary=1`) so it can be shared; a Copy link button sits in its footer.
- **Five parts, few words, details behind ⓘ:** (1) the series at a glance, (2) what we learned, (3) what the chat engine
  still needs and UI/UX notes held, (4) open decisions, (5) next.
- **Nothing typed by hand in the component.** Rows come from the registry (`ITERATIONS`) and the header trend
  (`TREND`, rebuilt from the runs by `trend.test.ts`); a 7th iteration appears once its run is added there.
- **Post hoc stays post hoc.** The rule v3 reading of 5th and 6th is shown as "Post hoc, for information", never as the
  verdict (5th: Not better by rule v2; post hoc rule v3 would say Better).
- **UI/UX feedback is on hold** (the product owner), so UI issues are listed as "Held as notes", not as work.
- **Findings are sentences with numbers**, so each is built from the data and lists the facts it cites; the test
  recomputes every cited fact from the raw files and fails if any number in a sentence is not one of them.

## What was done

1. `src/admin/data/simulation/progressSummary.ts` (new): `seriesRows` (one row per iteration: what it changed, the
   registry model line up to its first full stop; date; vs which iteration; verdict and the rule it was judged by,
   `ruleVersionFor`; the trend's mood and chapters-played points; the post-hoc line; underpowered from its own mechanism
   power check), `glance`, `findings` (five, with `cites`), `needsDigest` (the newest run's feature needs to build and
   UI needs, the cards the Next tab puts on top, at most five each), `OPEN_DECISIONS` (O81, O79, O82, O78),
   `PREREGISTERED`, `nextDigest` (the iteration after the newest, its status, its rule, the Next tab's plan).
2. `seriesB-summary.json` (new): the post-hoc rule v3 judgements of 5th and 6th, rebuilt from the runs by the test
   (`SUMMARY_WRITE=1 npx vitest run progressSummary`), so the header does not load two 0.9 MB runs.
3. `progressSummary.test.ts` (new, 8 tests): snapshot equals the runs; one row per registry iteration and every trend
   step with its own verdict; post hoc only for 5th and 6th; 6th underpowered; each change line from the registry, no
   dashes; the glance; every number of every finding cited and every cited fact recomputed from the runs, the power and
   learner files; the needs equal the Next tab's top cards; each open decision still open in the journal's Open items;
   the pre-registration list equals the `prereg/` folder.
4. `src/admin/pages/SimulationSummary.tsx` (new): `SummaryButton` and `ProgressSummarySheet`. Three glance tiles
   (iterations, Better of steps, next and its rule); a row per iteration with the verdict pill (`VERDICT_PILL`), "rule
   v2", an Underpowered chip with ⓘ, two small bars (mood, retention) from a middle line with the change, green for a
   clear move, and screen-reader sentences; five findings with Lucide icons; needs with status and priority level; UI
   notes "Held as notes"; open decisions with owner roles; Next with "Not planned yet", "judged by rule v3",
   Underpowered (adopted 200) and the plan. The needs load the newest run only when the sheet opens, with a skeleton.
5. `src/admin/components/Drawer.tsx`: an optional `wide` prop (720px at `lg`); every other drawer is unchanged.
6. `SimulationBoardPage.tsx`: the button in the header actions, the sheet, `?summary=1`. Nothing else on the board.
7. Page test (2 new) and the page probe (30 new checks) for the button and the sheet.

## Files and pages touched

- New: `src/admin/data/simulation/progressSummary.ts`, `progressSummary.test.ts`, `seriesB-summary.json`;
  `src/admin/pages/SimulationSummary.tsx`.
- Changed: `src/admin/pages/SimulationBoardPage.tsx`, `SimulationBoardPage.test.tsx`; `src/admin/components/Drawer.tsx`;
  `docs/simulation/board/series-b/audit/page-probe.mjs`.
- Page: Admin → Wellness model → Simulation Board (`/admin/simulation`, `/admin/simulation?summary=1`).

## Staging location

`/admin/simulation` on staging (`web_app` = `admin_cms`), behind `RELEASES.simulationBoard` like the rest of the board.
Admin only; not on `web_prod`, `mobile_app` or `storybook`.

## Goal, baseline and "done when"

- **Goal:** one place that says where the series is and what it taught, readable in under a minute.
- **Baseline:** the state was spread over the trend, each iteration's Results, the Next tab and the journal's Open items.
- **Done when:** one header button (no added height at 1440 and 375) opens an accessible sheet whose every row and number
  is derived from the data and checked against it, at 1440 and 375 with no overflow. Met.

## Results and numbers

Read from the data on 20 Dec 2026 (simulated, 20 seeds a step, paired by seed):

| Iteration | Changed | Verdict (rule) | Mood per person | Retention (chapters played) | Note |
| --- | --- | --- | --- | --- | --- |
| 1st | First run with data sources | Baseline | | | |
| 2nd | Every new insight on a card | Same (v2) | ±0.000 | ±0.00 | |
| 3rd | Five changes at once | Not better (v2) | −0.015 | +7.80 | |
| 4th | Far more AKPs to choose from | Not better (v2) | −0.030 | −5.20 | |
| 5th | A way back after missed days | Not better (v2) | −0.002 | +8.05 (clear) | post hoc rule v3: Better |
| 6th | A known life event stays in view | Not better (v2) | −0.000 | +0.40 | underpowered; post hoc: Not better |

Findings as shown: 5th raised chapters played (more in 13 of 20 seeds, +8.05 chapters a run); no step has lifted mood
per person yet (0 of 5); Better under its own rule 0 of 5, post hoc rule v3 would call 5th Better (for information
only); rule v3 holds back retention gains (a 5th-like gain passes in 73% at 20 seeds but only 8% at 60, because safety
pauses are counted); picking practices is short of information (a practice planted 1 point better chosen in 26% of
later picks against 13% by chance, 100 seeds; far more to choose from, 4th, was not better). Needs from Iteration 6th:
5 of 10 features to build (top: price chat turns in the cost model, High), 1 of 2 UI notes held. Next: Iteration 7th,
not planned yet, judged by rule v3 (underpowered, adopted 200).

## Verification

- `npm run check` (typecheck, lint, 223 test files, 1,575 passed, 1 skipped) and `npm run build`: pass.
- Page probe against the dev server: 286 of 286 page numbers match the data (was 256; 30 new for the button and sheet:
  rows, verdicts, post hoc, mood and retention changes recomputed from each run, needs, Escape, focus, `?summary=1`).
- Browser (Chromium, Playwright): 1440×900 and 375×812. Header height unchanged by the button at both widths; scroll
  width equals the viewport; nothing in the sheet wider than the screen; focus on Close when it opens, back on the
  button after Escape; the URL carries `summary=1` while open. Screenshots (header, and the sheet scrolled through:
  3 at 1440, 5 at 375) kept outside the repository.

## Commits

- `20cc9f6` the button, the sheet, the data and tests, the probe.
- The records commit that follows (this file, journal, update log, change log, HANDOFF, AI-KNOWLEDGE, patch).

## Open questions

- None new. The sheet lists the decisions the series waits on: O81 (safety pauses as a count or a rate), O79, O82, O78.

## Related

- `docs/requests/J433-simulator-header-trend.md` (the trend the rows reuse), `J434-verdict-rule-v3-mood-retention.md`
  (rule v3, post hoc), `J428` (Next iteration's features and UI cards); `src/admin/data/simulation/progressSummary.ts`.
