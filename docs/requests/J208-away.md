# J208 · Away

| | |
| --- | --- |
| **Date** | 2026-11-28 |
| **Requested by** | Business owner |
| **Kind** | Code |
| **Journal** | J208 in `docs/WORK-JOURNAL.md` |
| **Update** | U150 (`a82d5b2`), U151 (`2512244`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Business owner away: give the AKP file, iterate and roast again, more AKPs, buyer report again; check cost after the wellness condition; AKP export; make every report readable (purpose, sources, conclusion)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP v2: roast v1 → iterate → roast v2 (docs/akp/AKP-ROAST.md); catalogue 1,046 → 3,106 (wellness 1,443 incl. a new voice family, product 596, business 304, brand 400 drafted from his ReadMe types, analysis 205, identity 158), 3,266 links, every StateFlip can assemble a chapter; export as xlsx/csv/json (docs/akp/, download on the catalogue tab); buyer test 9: first chapter preview built from AKPs per person (would pay 170 → 245). Patch excludes generated data.

One readable standard on 15 report and analysis pages: Summary opens on a card with What this report is for, Conclusion (≤3 numbers with Measured/Simulated/Assumed, what it means, next steps) and Where it comes from (sources with type, link to full list); copy from live data (`reportBriefs.ts`); tests keep each card complete and ≤180 words; old summaries moved to the top of Detail.

## Files and pages touched

`reportBriefs.ts`, `docs/akp/AKP-ROAST.md`, `docs/akp/`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `a82d5b2` 2026-11-28 code / content commit recorded in the update log (U150)
- `2512244` 2026-11-28 code / content commit recorded in the update log (U151)
- `fd8dc6d` 2026-11-28 Logs U151
- `6665443` 2026-11-28 Logs U150/J208

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-28 — Every report readable (U151, J208)"
- `docs/akp/AKP-ROAST.md`
- `docs/akp/`
- `docs/update-log/patches/U150-a82d5b2.patch`
- `docs/update-log/patches/U151-2512244.patch`
