# J313 · Admin reading pass: less text, easier to read

| | |
| --- | --- |
| **Date** | 2026-12-08 |
| **Requested by** | Product owner, as head of design |
| **Kind** | Code + review |
| **Journal** | J313 in `docs/WORK-JOURNAL.md` |
| **Update** | U224 (`1479523`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner, as head of design: admin pages too text-heavy ("reading so much data, hard to understand", "text too close together"); simplify with no detail removed, start with API Hub, Dictionary, Personas, then roast.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin reading pass (J313), head of design: "admin pages too text-heavy, text too close together". New reading primitives in `src/admin/components/read/`: `READ` type scale (H1 24 / H2 20 / H3 16 / body `text-15` at 1.6 line-height, max 68ch / caption / 0.08em eyebrow; class compositions, no token value changed), `ReadPage` (max 1120px), `ReadHeader`, `Section` (eyebrow + title + one-line summary), `KeyFacts`/`KeyFact`, `ScanList` (lead, title, line, chips, chevron → drawer), `DetailDrawer` + `DetailList` (reuses Drawer), `Disclosure` (`<details>`, content stays in the page), `Chip`, `Lead`. API Hub: key facts first, status/label notes behind a disclosure, suppliers as rows per task (2 columns on desktop) with the full card (vendor, price + label, date, source, pipeline step, checklist, all for/against) in a drawer, function table → matrix of marks whose rows open the words, tournament with more room and scoring/limits behind a disclosure. Dictionary: key facts, sticky search with match count, By topic / A–Z, one row per word (first sentence + example), full meaning, example and where-used link in a drawer. Personas: "Who they are" first (4 key facts, the first person of each of the 4 commonest life situations, opening the shared v4 drawer; `PersonaV4Card` exported), old description behind a disclosure; Audience CNN card and tree spaced (13px pills, 10px between branches); v5 intro behind a disclosure; "What changed from v4" as a labelled table. pageHelp and elementVersions (API Hub v4, Personas v6) updated. Test `readPass.test.tsx` opens every supplier, matrix task and word and checks every old field is reachable. Roast and next pages: `docs/research/admin-reading-roast.md`. Words above the fold at 402: API Hub 225 → 160, Dictionary 144 → 95, Personas 190 → 91.

Journal record:

Built the reading primitives and applied them to the three pages (U224); every old field checked reachable by test; roast with 19 issues (10 fixed, the rest next) and the next eight pages ordered by words on the page (AKPs 3,726 first) in `docs/research/admin-reading-roast.md`. | Done (U224)

## Files and pages touched

`src/admin/components/read/*`, `src/admin/pages/ApiHubPage.tsx`, `DictionaryPage.tsx`, `PersonasPage.tsx`, `personas/AudienceCnn.tsx`, `PersonasV4View.tsx`, `PersonasV5View.tsx`, `elementVersions.ts`(+test), `pageHelp.ts`, `docs/research/admin-reading-roast.md`

## Staging location

- Not stated in the logs for this request. See "Files and pages touched" and the CHANGE-LOG entry for what it reached.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** Dense card grids and paragraphs → summary first, rows, drawers and disclosures, nothing removed

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1479523` 2026-12-08 code / content commit recorded in the update log (U224)
- `cdf389e` 2026-12-08 Logs U224 / J313: admin reading pass

Revert: `git revert --no-commit 1479523 && git checkout HEAD -- docs/` (pageHelp is in the logs commit)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-08 — Admin reading pass: API Hub, Dictionary, Personas (U224, J313)"
- `docs/research/admin-reading-roast.md`
- `docs/update-log/patches/U224-1479523.patch`
