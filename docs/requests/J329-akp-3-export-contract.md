# J329 · AKP 3.0 export contract and three AKP improvements

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J329 in `docs/WORK-JOURNAL.md` |
| **Update** | U240 (`96ccf90`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner approved three AKP improvements: a JSON export contract for AKP 3.0 (schema, deterministic export, test, contract flags, download links on AKP 3.0 and the Dashboard); map the 383 orphans by meaning or retire them; match persona clusters to StateFlips by meaning in the simulation quality scorer; then recompute readiness.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP 3.0 export contract, orphans mapped by meaning, persona clusters matched by meaning (J329), product owner (three AKP improvements approved).

Journal record:

Done as U240 (staging only): AKP backend readiness 84 → 95, model thinking 65 → 67, production 2, simulation quality 66 (unchanged: only 31 agents gained a meaning match); 119 orphans mapped, 264 retired.

## Files and pages touched

`src/admin/data/akp3/exportContract.ts`, `scripts/akp/export-akp3.mjs`, `public/data/akp3.json`, `public/data/akp3.schema.json`, `exportContract.test.ts`, `src/admin/data/similarity.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `96ccf90` 2026-12-09 code / content commit recorded in the update log (U240)
- `4a79096` 2026-12-09 Logs U240 / J329: AKP export contract, orphans and clusters matched by meaning

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — AKP 3.0 JSON export, orphans mapped by meaning, clusters matched by meaning (U240, J329)"
- `docs/update-log/patches/U240-96ccf90.patch`
