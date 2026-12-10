# J253 · Three bugs on /admin/akps (production 7830a01)

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J253 in `docs/WORK-JOURNAL.md` |
| **Update** | U190 (`4c36783`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: three bugs on /admin/akps (production 7830a01): long StateFlip list, crash when panning the graph, AKPs and Brand AKPs both active in the rail.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

/admin/akps bug fixes (no flag): (1) the graph's StateFlip picker is two linked selects, StateFlip group (dimension, e.g. Emotional (EMO)) then its StateFlips, instead of one list of all 125; changing the group picks its first StateFlip; default unchanged (SF-PHY-01); sleep chapter 1 is its own group. (2) Panning the graph crashed the page into the route error boundary: the pan's state updater read the gesture ref (`g.pan!.vx`) when React ran it, after a pointerup had cleared it (TypeError reading 'vx'); the pan start is now captured at the event (`akpGraphView.ts`, +test). (3) The admin rail matches the query string (`navMatch.ts`, +test): /admin/akps?family=brand lights only Brand AKPs (drafted), /admin/akps only AKPs. Checked at 1280px and 402px. Revert: `git revert 4c36783`.

Journal record:

Done as U190 (bug fixes, no flag; on staging, production waits for a request). Crash cause: the pan updater read a gesture ref that pointerup had already cleared.

## Files and pages touched

`akpGraphView.ts`, `navMatch.ts`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J276, U200).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `4c36783` 2026-12-04 code / content commit recorded in the update log (U190)
- `0bc1380` 2026-12-03 Logs U190/J253

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — /admin/akps fixes (U190, J253)"
- `docs/update-log/patches/U190-4c36783.patch`
