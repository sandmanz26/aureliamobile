# J279 · Add the build time next to the date so it is clear which build is live.

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J279 in `docs/WORK-JOURNAL.md` |
| **Update** | U202 (`a561025`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: add the build time next to the date so it is clear which build is live.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin header chip now shows the build time next to the date ("Updated 4 Dec 2026, 15:31", viewer's local time); fits at 402px. Revert: `git revert a561025`.

Journal record:

Done as U202 (staging; production on request).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J280).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `a561025` 2026-12-04 code / content commit recorded in the update log (U202)
- `4a26cab` 2026-12-04 Logs J280: U201/U202 to production
- `d70bbd4` 2026-12-04 Logs U202/J279

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Build time in the admin header (U202, J279)"
- `docs/update-log/patches/U202-a561025.patch`
