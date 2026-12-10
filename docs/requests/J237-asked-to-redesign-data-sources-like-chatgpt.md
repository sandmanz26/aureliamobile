# J237 · Asked to redesign Data sources like ChatGPT Health with logos and a connect flow, and Prog

| | |
| --- | --- |
| **Date** | 2026-12-03 |
| **Requested by** | Business owner |
| **Kind** | Code |
| **Journal** | J237 in `docs/WORK-JOURNAL.md` |
| **Update** | U178 (`6e2f4bc`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Business owner asked to redesign Data sources like ChatGPT Health with logos and a connect flow, and Progress analytics like the reference, run against the AI brain; product owner asked for mobile, staging first (new design version v6)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Design v6, staging only (`RELEASES.uiV6`, not in PRODUCTION_VERSIONS): Progress → Data sources as one compact list (brand-neutral mark, name, sync status, check or +) with a portal sheet "Connect more accounts" (search, pick, Next) → "<Source> synced" (example readings, labelled) and a reusable PermissionCard (Deny / Allow once / Always allow); Progress → Your goals analytics read from the AI brain (`lib/progressModel.ts` over `sleepChapterPlan`: Chapter N of 42, score 25 → 85, mood-face chart solid/dashed, This stretch with bar strips, steps X/Y/Z, layers, What helped +N others), labelled "Example until your first check-ins"; Admin → Reports → v6 before / after (`/admin/versions/v6`). v1–v5 unchanged (screenshot diff).

## Files and pages touched

`lib/progressModel.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (not `web_prod`: it stays at ee734c5).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV6`.
- Route(s): `/admin/versions/v6`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `6e2f4bc` 2026-12-03 code / content commit recorded in the update log (U178)
- `2ae40b1` 2026-12-03 Logs U178/J237: design v6 (Data sources, Progress analytics)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-03 — Design v6: Data sources and Progress analytics (U178, J237)"
- `docs/update-log/patches/U178-6e2f4bc.patch`
