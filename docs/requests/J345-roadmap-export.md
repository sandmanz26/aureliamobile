# J345 · Roadmap export: PDF report and CSV

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J345 in `docs/WORK-JOURNAL.md` |
| **Update** | U256 (`c06d035`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: an Export PDF on the Roadmap (A4 print view, no admin chrome, `window.print()`) with cover, summary, timeline on a landscape page, a page per phase, Aurelia Pro, marketing, risks and branches, milestones, metrics and decisions in about 20–30 pages; Download CSV for milestones and metrics; a static PDF from Playwright; tests.

## Interpretation and assumptions

copy the Feature review's approach (portal outside AdminLayout, `body:has(.frp) #root` hidden, `.frp-page` break rules) and add a `rmp` layer in `admin.css`: a named landscape page for the timeline (Chromium lays every page out at the first page's width, so the landscape page sets its own 285mm width) and a 12mm portrait page. The Gantt moves out of `RoadmapPage.tsx` into `components/roadmap/Gantt.tsx` (clicks optional) with the shared formatters in `format.ts`, so the page and the report draw one timeline; the Gantt's last gate label now flips left when it would run off the chart. CSV in `data/roadmapExport.ts`: quoted fields, CRLF, a UTF-8 byte-order mark; milestones = every item plus a row per gate (BARS + PHASES rows), the phase is the one the item ends in; metrics = 6 consumer + 4 Pro rows. Everything is read from `data/roadmap.ts`.

## What was done

Roadmap export: Export PDF report, CSV downloads and a static PDF, staging only (`RELEASES.roadmap`) (J345).

Journal record:

Product owner: an export of the Roadmap so it can be handed to the business owner. Done as U256 (staging, `RELEASES.roadmap`), copying the Feature review's approach. An Export PDF button on /admin/roadmap opens /admin/roadmap/print, an A4 report with no admin chrome that calls `window.print()`: cover, executive summary (where we are today, the four phases at a glance, the critical path), the timeline on a landscape page (Gantt with the Aurelia Pro lane, gates and worst-case branches), two pages per phase (goal, deliverables by workstream, team, budget, hiring, gate, gate KPIs, exit criteria, what we will not do), Aurelia Pro (overview, competitors and one page per phase), marketing per phase and for Pro, risks and branches, milestones, targets, decisions, next two weeks, assumptions and owners. Download CSV on Milestones (month, workstream, item, blocked by, phase) and on Metrics (consumer and Pro targets per phase), Excel-friendly. Static PDF `docs/reports/2026-12-10-roadmap.pdf`, 30 pages, from `scripts/report/roadmap-pdf.mjs`. The page carries no internal ids and no site-lock password. Nothing sent to the business owner yet: the product owner decides.

## Files and pages touched

`src/admin/pages/RoadmapPrintPage.tsx` (+ test), `src/admin/components/roadmap/Gantt.tsx`, `format.ts`, `src/admin/data/roadmapExport.ts`, `RoadmapPage.tsx` (Export PDF in the header, Download CSV in Milestones and Metrics), `App.tsx` (route behind `RELEASES.roadmap`), `admin.css`, `elementVersions.ts` (Roadmap v4), `pageHelp.ts`, `scripts/report/roadmap-pdf.mjs`, `docs/reports/2026-12-10-roadmap.pdf`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.roadmap`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

typecheck, lint and all 944 tests; the PDF read page by page as PNG; the button at 1280 and 402px with no horizontal overflow.

the print route renders every section, the Gantt with 4 gates, 7 branches, 4 Pro gates and all bars, and no internal ids; the milestones CSV has the five-column header and BARS + PHASES rows; the metrics CSV has 10 rows.

## Commits

- `c06d035` 2026-12-10 code / content commit recorded in the update log (U256)
- `94f9be3` 2026-12-10 Logs U256 / J345: Roadmap export (PDF report, CSV, static PDF)

Revert: `git revert --no-commit c06d035` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U256-c06d035.patch`.

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — Roadmap export: PDF report and CSV (U256, J345)"
- `docs/reports/2026-12-10-roadmap.pdf`
- `docs/update-log/patches/U256-c06d035.patch`
