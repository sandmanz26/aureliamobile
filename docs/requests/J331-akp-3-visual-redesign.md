# J331 · AKP 3.0 visual redesign

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J331 in `docs/WORK-JOURNAL.md` |
| **Update** | U242 (`1d98d29`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: the page felt rigid, colourless, text-heavy with weak headings.

## Interpretation and assumptions

keep every figure and sentence; add a hero (thesis + 4,058 AKPs, backend-ready 95, 125/125 StateFlips, 0 naming errors, tier bar), one colour + Lucide icon per function (API Hub colours), tier (gold, gold tint, axis), severity and concern status; donut and stacked bars for tiers (also per function), evidence and severity; before/after cards with deltas (`Compare.nums` in `better.ts`); concern cards with a fixed/partly pill (`Concern.status`); long text in one Drawer and disclosures. Text stays on adm ink tokens.

## What was done

AKP 3.0 visual redesign (J331), staging only.

Journal record:

AKP 3.0 page redesigned visually (product owner: boring, rigid, no colour, text-heavy). Hero with four headline figures, colour and icon system, donut/stacked bars, before/after cards, concern status cards, severity list, coloured tree; detail in a drawer. Staging only. → U242.

## Files and pages touched

`src/admin/pages/brain/Akp3Page.tsx`, `src/admin/data/akp3/better.ts`, `elementVersions.ts` (v4), `pageHelp.ts`. Verified 1280/402 light/dark, no horizontal scroll. Revert: `git revert --no-commit 1d98d29` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U242-1d98d29.patch`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1d98d29` 2026-12-09 code / content commit recorded in the update log (U242)
- `a488d23` 2026-12-09 Logs U242 / J331: AKP 3.0 visual redesign

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — AKP 3.0 visual redesign (U242, J331)"
- `docs/update-log/patches/U242-1d98d29.patch`
