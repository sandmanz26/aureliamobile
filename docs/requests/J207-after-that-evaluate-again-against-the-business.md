# J207 · After that, evaluate again against the business owner's needs; AKPs easy to understand and

| | |
| --- | --- |
| **Date** | 2026-11-28 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J207 in `docs/WORK-JOURNAL.md` |
| **Update** | U149 (`feb5c4e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

After that, evaluate again against the business owner's needs; AKPs easy to understand and modifiable, with an interactive graph map

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Editable AKPs: add, edit, delete/restore, link, revert and reset as an edit overlay on the generated catalogue (history per change, export/import JSON), synced via /api/akp-edits (KV, per deployment; local fallback); "What is an AKP?" explainer and "Used for · helps" lines; distinct colour+shape per family; graph map with zoom, pan, fit, follow-the-path, drag-to-link and New AKP here.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `feb5c4e` 2026-11-28 code / content commit recorded in the update log (U149)
- `2575127` 2026-11-28 Logs U149/J207; refresh the status of every business-owner ask

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-28 — Editable AKPs and graph map (U149, J207)"
- `docs/update-log/patches/U149-feb5c4e.patch`
