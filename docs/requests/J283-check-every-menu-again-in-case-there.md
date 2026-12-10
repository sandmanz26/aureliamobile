# J283 · Check every menu again, in case there is something we put there that has no meaning or tha

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Audit + code |
| **Journal** | J283 in `docs/WORK-JOURNAL.md` |
| **Update** | U204 (`5061156`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: "check every menu again, in case there is something we put there that has no meaning or that actually confuses" (after the API Hub "In use" fix). Audited every admin page, header chips, Help and version tags at 1280px and 402px: 31 issues, 22 fixed (U204), 9 left: 4 decisions in O57. Report: `docs/research/admin-audit-2026-12-04.md`.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin audit for the business owner (J283): every rail page, Reports sub-page, Help drawer and version tag checked at 1280px and 402px; 31 issues, 22 fixed: Your asks strips internal ids and file paths on screen (`withoutIds`), counts "partly done" as Partial, 8 stale asks updated in EUGENE-CONTEXT §0 and 18 linked; Competitors report added to the Reports rail; Reports overview says "one-offer test" instead of "latest"; source versions as dates, not U/J ids; Foundation review count no longer counts a superseded draft (1 → 0); Big picture / AI brain Wellness 2,180 → 2,338 (identity included, as AKPs); StateFlips status line sums to the total; "Balanced preset" explained; file names out of reader text; stale "staging only" lines; sample-data note in the Help of the 19 operations pages; version history lines for API Hub (U203, U204) and the changed pages. Report: `docs/research/admin-audit-2026-12-04.md`. Revert: `git revert 5061156` then `git checkout HEAD -- docs/`.

## Files and pages touched

`docs/research/admin-audit-2026-12-04.md`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J285; live on production after the Vercel redeploy, J287).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `5061156` 2026-12-04 code / content commit recorded in the update log (U204)
- `f1b915a` 2026-12-04 Logs for U204 / J283: admin audit

## Open questions and follow-ups

- Open items referenced: O57 (status in `docs/WORK-JOURNAL.md` Open items).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Admin audit: nothing that has no meaning or confuses (U204, J283)"
- `docs/research/admin-audit-2026-12-04.md`
- `docs/update-log/patches/U204-5061156.patch`
