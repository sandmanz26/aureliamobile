# J324 · Admin density, two readiness headlines, two-level menu

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J324 in `docs/WORK-JOURNAL.md` |
| **Update** | U235 (`3ac51f3`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: tighten admin spacing everywhere, make the Dashboard dense, split readiness into model thinking readiness and production readiness, flatten the admin menu to two levels.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin density, two readiness headlines, two-level menu (J324), product owner.

Journal record:

Done as U235: thinking 65, production 2, no shared parts; menu groups Overview, Knowledge, Wellness model, People and market, Integrations, Reports, Research, the four operations groups.

## Files and pages touched

`src/admin/admin.css`, `src/admin/AdminLayout.tsx`, `src/admin/data/brainReadiness(.test).ts`, `src/admin/pages/BrainDashboardPage.tsx`, `ApiHubPage.tsx`, `DictionaryPage.tsx`, `elementVersions.ts`

## Staging location

- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `3ac51f3` 2026-12-09 code / content commit recorded in the update log (U235)
- `5ef6c52` 2026-12-09 Logs U235 / J324: admin density, two readiness numbers, two-level menu

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Denser admin, two readiness numbers, two-level menu (U235, J324)"
- `docs/update-log/patches/U235-3ac51f3.patch`
