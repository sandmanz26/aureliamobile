# J291 · Never put internal memos or notes on pages the business owner sees; the site must read at

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code + standing rule |
| **Journal** | J291 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: never put internal memos or notes on pages the business owner sees; the site must read at production level. Removed "Message to send" from proposal 2.1 (U208); rule recorded in AI-KNOWLEDGE. Also asked earlier (J290 window) where the web/mobile-web UI updates are: answered (design v6/v7 on staging, /admin/versions/v6 and v7).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Recorded in the journal row quoted above; the row holds the request and its outcome together.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Not `web_prod` yet (on request).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `c14389f` 2026-12-04 Logs U208/J291

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — No internal notes on reader pages (U208, J291)"
