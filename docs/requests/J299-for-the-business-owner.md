# J299 · , for the business owner

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code (docs + report generator) |
| **Journal** | J299 in `docs/WORK-JOURNAL.md` |
| **Update** | U214 (`e370612`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner, for the business owner: a PDF on the newest AKP and everything he asked before.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP 2.1 report generator (J299), docs only, nothing in the app changes: `scripts/report/build-akp-2-1-report.mjs` + `charts.mjs` (inline-SVG helpers: bars, stacked bars, before/after pairs, donut, lines, grouped bars) build an A4 HTML report with embedded Mulish and the Aurelia logo from `scripts/report/akp-2-1-data.json` and print it to PDF with Playwright's chromium (`--png DIR` also writes one PNG per page for checking; a built-in check flags anything past the footer or the right edge). The JSON was computed by temporary vitest extractors (deleted) from `akpProposal21`, `akpProposal2`, `namingV2`, `chapterModel`, `featuresV21`, `buyerAgentV3`/`buyerAgentV2`, `akpInsights`, `simulator/cases`, `personasV5`, `audienceCnn`, `mediaFrameworks`, `exampleScript`; the generator types no figure in. Output `docs/reports/2026-12-05-akp-2-1-report.pdf` (20 pages) + `.html`. Palette: brand gold/espresso, function colours (Wellness red, Product blue, Business amber, Brand green, Analysis gold), media and Phase colours as on the admin pages (categorical set checked with the dataviz validator).

Journal record:

Built `docs/reports/2026-12-05-akp-2-1-report.pdf` (20 pages, A4, colour charts) with its HTML source, from a generator in `scripts/report/` (U214) that reads a JSON computed from the data modules (proposal 2.1, naming v2, chapter model, features and buyers on 2.1, AKP Insights, simulator, persona sets v4/v5, media frameworks, example script). Sections: cover; executive summary with a question-to-page index; 2.0 → 2.1 like-for-like (26 → 39 dimensions) and the knowledge tree; Wellness depth (Script 1,147 by layer, 16 sub-branches); Business 18 (draft, 304 AKPs by B2C/B2B/B2B2C/Shared); naming v2 (2,642 ids, 2,601 names, by rule and function, 10 examples, id format); chapter 7 anatomised, Phases with score ranges and uplift per chapter; repetitions 65 vs 79 days and six StateFlips; session build (6 steps, 9 slots, chapter 7 brief $0.2276) and the example script; AKP Insights (outcome vs his example, top drivers, points by media, journey heat strip, network 20/58, AI Judge loop, 3 synergy pairs); personas v4 vs v5; buyer agent v2 vs v3 as shares; features on 2.1 (same 7, readiness 339 → 458, Bahasa evidence); the four simulator cases with score-over-chapter charts; what got better; modelled vs measured; 13 decisions with our defaults. No U/J ids, file paths or the site-lock password in the PDF; every page checked as PNG. Waiting on: the product owner to send it; his answers to the decisions page.

## Files and pages touched

`scripts/report/build-akp-2-1-report.mjs`, `scripts/report/charts.mjs`, `scripts/report/akp-2-1-data.json`, `docs/reports/2026-12-05-akp-2-1-report.pdf`, `.html`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** no report → a 20-page PDF for the business owner

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `e370612` 2026-12-05 code / content commit recorded in the update log (U214)
- `17a5c02` 2026-12-05 Logs U214/J299: AKP 2.1 report PDF for the business owner

Revert: `git revert --no-commit e370612 && git checkout HEAD -- docs/` (or delete `scripts/report/` and `docs/reports/2026-12-05-akp-2-1-report.*`)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — AKP 2.1 report for the business owner (U214, J299)"
- `docs/reports/2026-12-05-akp-2-1-report.pdf`
- `docs/update-log/patches/U214-e370612.patch`
