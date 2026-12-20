# J312 · AKP 3.0 from a red-team roast of AKP 2.1

| | |
| --- | --- |
| **Date** | 2026-12-08 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J312 in `docs/WORK-JOURNAL.md` |
| **Update** | U223 (`a61c780`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner, as the business owner asked ("stress test it a bit with red team"): roast AKP 2.1 with a red team and fix it into AKP 3.0, final; show only 3.0. Red team (14 findings) → AKP 3.0 view layer and page on staging; old proposals hidden behind `akp3`. Open for the business owner: AKP-1 (Marketing own function? default kept inside Brand), AKP-2 (Dimension level kept), who reviews the 1,549 core and the citation bar, whether Business AKPs are wanted before a feature reads them. Production unchanged until asked. U223.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP 3.0 (J312), staging only (`RELEASES.akp3`): red-team roast of AKP 2.1 in `docs/research/akp-red-team.md` (14 findings, six angles, each with severity, evidence and fix; also data in `src/admin/data/akp3/redTeam.ts`) and AKP 3.0 as a computed view in `src/admin/data/akp3/` (`akp3.ts`, `display.ts`): naming v2 adopted (2,642 ids changed once and frozen by a fingerprint test, 2,601 names fixed, 0 break a rule), tiers core 1,549 / extended 1,415 / dormant 1,094 (nothing deleted), evidence (0 evidence-backed / 1,589 practice-based / 2,469 draft), review (0 reviewed, 34 retired), Business 16 dimensions (BD05, BD18 folded into Brand), Marketing a group inside Brand (30 MK-), Phase for chapter stages. New page Admin → AI brain → **AKP 3.0** `/admin/akp-3`; with the flag on, proposals 1.0/2.0/2.1 leave the menu and their routes redirect there; AKPs shows 3.0 ids and names with tier and evidence filters and legacy ids in the drawer; Explorer, Insights (and one decimal for modelled points), Big picture show 3.0 ids/names; /admin/next naming marked "Adopted in AKP 3.0"; pageHelp + elementVersions (v1 · final). Live `akps.ts` unchanged (test). Revert: `git revert --no-commit a61c780` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U223-a61c780.patch`.

## Files and pages touched

`docs/research/akp-red-team.md`, `src/admin/data/akp3/redTeam.ts`, `src/admin/data/akp3/`, `akp3.ts`, `display.ts`, `akps.ts`, `docs/update-log/patches/U223-a61c780.patch`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Not `web_prod`, not `mobile_app` (admin only).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akp3`.
- Route(s): `/admin/akp-3`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `a61c780` 2026-12-08 code / content commit recorded in the update log (U223)
- `c8d9633` 2026-12-08 Logs U223/J312: AKP red team and AKP 3.0

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-08 — AKP 3.0 after a red team, on staging (U223, J312)"
- `docs/research/akp-red-team.md`
- `docs/update-log/patches/U223-a61c780.patch`
