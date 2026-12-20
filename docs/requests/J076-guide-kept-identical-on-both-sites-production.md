# J076 · /guide kept identical on both sites (production promoted for it); app work staging-only vi

| | |
| --- | --- |
| **Date** | 2026-11-12 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Release + Code |
| **Journal** | J076 in `docs/WORK-JOURNAL.md` |
| **Update** | U066 (`0c52d70`), U067 (`6085b63`), U077 (`a6619b4`), U098 (`f834b1e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

`/guide` kept identical on both sites (production promoted for it); app work staging-only via `RELEASES`; Chapter card + Review sheet and Personal journeys built

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Chat: one Chapter card + Review sheet instead of the fanned deck, every version. Staging only (`RELEASES.chapterCard`).

Explore: Personal journeys shelf, See All and a story page, every version. Staging only (`RELEASES.personalJourneys`).

Feedback-group playbook in /guide gets versions: v1 Original, v2 Mission guide (plain and upbeat), v3 Quick start (one page). Staging and production (J076).

Wiki Research: round 2 on Insight Timer (behaviour, 11 journey flow charts, adopt/avoid after a roast) as the default version; Mermaid charts render lazily, kept out of the precache. Staging; production on request (J076).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Production on request (J076).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.chapterCard`, `RELEASES.personalJourneys`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `0c52d70` 2026-11-12 code / content commit recorded in the update log (U066)
- `6085b63` 2026-11-12 code / content commit recorded in the update log (U067)
- `a6619b4` 2026-11-15 code / content commit recorded in the update log (U077)
- `f834b1e` 2026-11-18 code / content commit recorded in the update log (U098)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-18 — Research round 2 (U098, J130)"
- `docs/update-log/patches/U066-0c52d70.patch`
- `docs/update-log/patches/U067-6085b63.patch`
- `docs/update-log/patches/U077-a6619b4.patch`
- `docs/update-log/patches/U098-f834b1e.patch`
