# J445 · A simple PDF report of Simulation iterations 1st to 8th for the business owner (v1 and v2)

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | The product owner |
| **Kind** | Docs (a PDF report and its source) |
| **Journal** | J445 in `docs/WORK-JOURNAL.md` |
| **Update** | none of its own: the v2 build script and the export it reads are part of U338 (J444) |

## Original request

The product owner (translated): "make a PDF of it, I want a simpler explanation that is easy to understand; not too much
long text." Then: "English is enough." Then: "the report must have the detail, e.g. what differs between iterations 1
to 8, for example AKP coverage in percent, persona coverage in percent, so the business owner knows what iteration 1
was about." Then: "the data source must be the same, so there is no bias."

## Interpretation and assumptions

- **English**, because its reader is the business owner.
- **Few words, tables and charts.** Every row is compared with **its own baseline on the same seeds** (the verdict's
  reality, paired by seed), never with the row above it by level: levels differ by seed luck between runs (J433).
- **One data source.** Version 2 is built only from the simulation library's one export,
  `src/admin/data/simulation/seriesB-report.json` (J444), the same file the board's Coverage, Why and Headroom and the
  progress summary read. A number the export does not hold is not printed.

## What was done

- **Version 1** (made by the lead in the session, from `seriesB-trend.json` including the owner blocks): seven pages,
  cover, how to read, the kept path, the numbers per step, why per step, charts, takeaways. Committed as it was sent:
  `docs/reports/simulation-iterations/aurelia-simulation-iterations-1-8.pdf`, its source in `v1/` (`report.html`,
  `render.cjs`; the font path made relative).
- **Version 2** (this request's follow-ups): `docs/reports/simulation-iterations/build.mjs` builds `report.html` from
  the export and renders `aurelia-simulation-iterations-1-8-v2.pdf` (A4 landscape, nine pages, Mulish). New pages:
  **What each iteration covered** right after "How to read" (one row per run, 1st to 8th with 5th·2: what is different
  from the one before, personas of 10 and of the 1,000-person library, goal areas and StateFlips of 125, practices
  offered and leading as % of the 943 wellness strategies and of the 3,106 catalogue, coach behaviours on of 18,
  data sources used of 5, life events and % of person-weeks, runs and world), **Headroom** after the numbers (each step
  against the simulation's own ceiling, labelled as such) and **Why** as one computed sentence per step. The cover,
  path, numbers, charts and takeaways read the export too (v1's typed figures such as "−30%" became the export's own
  values, "2.65 → 1.85").
- **Tested** (`src/admin/data/simulation/library.test.ts`): the committed HTML is exactly what the export builds, and
  every number printed in it is a value of the export (or a page number, the date, the ten people).

## Files and pages touched

`docs/reports/simulation-iterations/` (`aurelia-simulation-iterations-1-8.pdf`, `v1/report.html`, `v1/render.cjs`,
`build.mjs`, `report.css`, `report.html`, `aurelia-simulation-iterations-1-8-v2.pdf`). No app page.

## Staging location

Not in the app; the files are in the repository. The same numbers are on Admin → Simulation Board (Results → Why,
coverage and headroom; the Progress summary).

## Goal, baseline and done when

Goal: the business owner can read in a few minutes what each iteration covered, how it differs from the one before and
why each step landed where it did. Baseline: the board (dense) and the chat summary of J442. Done when: the PDF exists,
reads only the export, and the test holds.

## Results

| Step | Different from the one before | Practices offered (of 943) | Coach on (of 18) | Runs · world | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1st | Baseline | 24 · 2.5% | 5 | board seed | Baseline |
| 2nd | Insight on a card | 24 · 2.5% | 6 | 20 · our rules | Same |
| 3rd | Check-in formats + app-like replies + insight once + Insight agent | 24 · 2.5% | 10 | 20 · our rules | Not better |
| 4th | Lead practice from the catalogue | 152 · 16% | 11 | 20 · A-resp | Not better |
| 5th | Way back after two missed days | 25 · 2.7% | 11 | 20 · our rules | Not better |
| 5th·2 | Way back + pace by routine + one chapter a day | 25 · 2.7% | 13 | 20 · our rules | Better |
| 6th | A told life event kept in view | 25 · 2.7% | 12 | 20 · our rules | Not better |
| 7th | Learner L-v3 | 25 · 2.7% | 13 | 100 + 100 · A-resp | Better |
| 8th | Population prior | 25 · 2.7% | 14 | 30 + 30 · A-resp, A-cohort | Better |

Personas 10/10 (1.0% of the 1,000-person library), goal areas 4/4 and StateFlips 4/125 (3.2%) and data sources 4/5 in
every run.

## Verification

`npx vitest run src/admin/data/simulation/library.test.ts` (the PDF HTML rebuilt from the export, every printed number
in the export); the nine pages read as images at A4 landscape.

## Commits

See `git log -- docs/reports/simulation-iterations` (the records commit of J444 / J445).

## Open questions

None.

## Related documents

`docs/requests/J444-simulation-library.md`, `docs/requests/J442-iterations-1-to-8-against-the-metrics.md`,
`docs/simulation/board/LIBRARY.md`.
