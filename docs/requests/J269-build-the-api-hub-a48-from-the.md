# J269 · Build the API Hub (A48) from the business owner's prototype and add the AI-model tournamen

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J269 in `docs/WORK-JOURNAL.md` |
| **Update** | U196 (`bd692b0`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: build the API Hub (A48) from the business owner's prototype and add the AI-model tournament framework (A47) to it, since the product owner asked what it is.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin → AI brain → API Hub (staging, `RELEASES.apiHub`; A48 + A47): every AI model supplier per task (script, voice, music, image, video from the Cost report catalogue; analysis and embeddings added), with list price + source + date, pipeline step (media frameworks), status (in use = cost-model default / candidate / not integrated), integration checklist and per-function usage; then the AI-model tournament as a labelled simulation (assumed quality, list prices, computed cost per chapter and per StateFlip, quality vs cost slider).

Journal record:

Done as U196, /admin/api-hub, staging only. | [U196](UPDATE-LOG.md)

## Files and pages touched

`src/admin/data/apiHub.ts` (+ test), `src/admin/pages/ApiHubPage.tsx`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J276, U200).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.apiHub`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `bd692b0` 2026-12-04 code / content commit recorded in the update log (U196)
- `9c0865c` 2026-12-04 Merge origin/web_app (U196 API Hub) into U198
- `eb2e94d` 2026-12-04 Logs U196 / J269: API Hub

Revert: `git revert --no-commit bd692b0 && git checkout HEAD -- docs/`

## Open questions and follow-ups

- Business owner's asks referenced: A47, A48 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — API Hub and AI-model tournament (U196, J269)"
- `docs/update-log/patches/U196-bd692b0.patch`
