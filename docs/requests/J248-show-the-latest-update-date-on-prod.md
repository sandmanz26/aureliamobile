# J248 · Show the latest update date on prod and staging, visible on mobile because the business ow

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code + ops |
| **Journal** | J248 in `docs/WORK-JOURNAL.md` |
| **Update** | U187 (`53d6736`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: show the latest update date on prod and staging, visible on mobile because the business owner opens it on a phone.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin header shows "Updated <date>" (the deployment's build time, `BUILD.builtAt`) beside "Data is mock", on staging and production; the header is visible on phones, unlike the sidebar badge. Revert: `git revert 53d6736`.

Journal record:

Done as U187 (admin header chip, checked at 402px); all three branches pushed.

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

- `53d6736` 2026-12-04 code / content commit recorded in the update log (U187)
- `ac3f0f9` 2026-12-03 Logs U187/J248

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Latest update date in the admin header (U187, J248)"
- `docs/update-log/patches/U187-53d6736.patch`
