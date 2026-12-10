# J287 · Still saw build 4a26cab on production.

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Ops / incident |
| **Journal** | J287 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner still saw build 4a26cab on production. Cause: Vercel "Deployment rate limited — retry in 24 hours" on 03dba40 for both projects (64 commits in 24 h, each pushed to web_app + admin_cms + often web_prod). Staging deployed f1b915a (includes U204/U205) before the limit; production stays on 4a26cab until the limit resets or a manual redeploy. Proposed: batch pushes, and a Vercel ignore step so docs-only commits do not build.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Recorded in the journal row quoted above; the row holds the request and its outcome together.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Not stated in the logs for this request (no U-entry is linked to it).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `547b094` 2026-12-04 Logs J287: Vercel deploy rate limit

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- None beyond the journal and update-log rows.
