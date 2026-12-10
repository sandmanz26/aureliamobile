# J294 · A secret page reachable only by URL, /simulator, explaining to clients and investors end t

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J294 in `docs/WORK-JOURNAL.md` |
| **Update** | U210 (`d3d16f1`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: a secret page reachable only by URL, /simulator, explaining to clients and investors end to end how Aurelia works (cases, the person's steps, what the system processes), on production and staging behind its own flag, not linked anywhere.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

/simulator (both sites, `RELEASES.simulator`; J294): an unlinked pitch page for clients and investors on how Aurelia works end to end. Four cases from the one model (sleep from 25: 42 chapters, 65 days, $13.16, chapter 7 $0.23 with Relaxation Routines; persistent stress SF-EMO-11 median person; employer-invited burnout SF-MEN-03 with the team-plan journey; sleep with four hard mornings re-planned by `livePlan`: 52 chapters, 78 days, $16.10), each a Play/Next/Back step-through with a phone mock and the system diagram (active nodes, edges, data chips), an end state and a four-layer overview; Present mode with arrow keys; reduced motion respected; noindex; behind the site lock, outside sign-in, linked from nowhere. Data in `src/simulator/cases.ts` + `system.ts` with tests. Revert: `git revert --no-commit d3d16f1 && git checkout HEAD -- docs/`.

Journal record:

Built (U210): behind the site lock like the rest of the app (recommended and done), noindex, four cases from real model data.

## Files and pages touched

`src/simulator/cases.ts`, `system.ts`

## Staging location

- Both sites (staging and production), as the log states.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.simulator`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `d3d16f1` 2026-12-05 code / content commit recorded in the update log (U210)
- `3255a62` 2026-12-05 Merge secret /simulator (U210/J294) into web_app
- `57c841c` 2026-12-05 Logs U210 / J294: /simulator

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — /simulator: how Aurelia works, for clients and investors (U210, J294)"
- `docs/update-log/patches/U210-d3d16f1.patch`
