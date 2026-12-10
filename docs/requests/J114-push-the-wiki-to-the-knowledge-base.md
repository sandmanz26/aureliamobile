# J114 · Push the wiki to the knowledge-base repository as a knowledge base, only when asked

| | |
| --- | --- |
| **Date** | 2026-11-17 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J114 in `docs/WORK-JOURNAL.md` |
| **Update** | U087 (`d14298b`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Push the wiki to `the knowledge-base repository` as a knowledge base, only when asked: export built; push blocked (no access from this session)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Knowledge-base export: `scripts/knowledge/export.py` writes the eight wiki documents as Markdown (plus OpenAPI, images, README) for `the knowledge-base repository`; run and pushed only on request. Staging.

## Files and pages touched

`scripts/knowledge/export.py`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `d14298b` 2026-11-17 code / content commit recorded in the update log (U087)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-17 — Knowledge-base export (U087, J114)"
- `docs/update-log/patches/U087-d14298b.patch`
