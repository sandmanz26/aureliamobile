# J183 · Better buyer agent visualisation; therapeutic map and interactive Healing Map; B2B2C resea

| | |
| --- | --- |
| **Date** | 2026-11-25 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + research |
| **Journal** | J183 in `docs/WORK-JOURNAL.md` |
| **Update** | U130 (`9a6c520`), U131 (`1634d0c`), U132 (`542ade2`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Better buyer agent visualisation; therapeutic map and interactive Healing Map; B2B2C research using everything known, with the features to build, in a report

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Buyer agent report made visual. It has funnels per test (5, 6, 7), a people grid (one mark per simulated person, which opens a drawer), a who-says-yes heat map, a price ladder against $10, ranked reasons for no with quotes, a slope chart of what moved people, and a cleaner trend across tests.

Product lab, staging only (`RELEASES.therapeuticMaps`). The **Therapeutic map** shows the Product, Business and Wellness triangle with targets, the 7-step sleep process and five worlds. The **Healing Map** has three rings (9 bad states, 14 building blocks, 9 good states) and 45 links: 36 design samples, 9 research-cited, 0 learned. It has filters, zoom and a drawer.

B2B2C round 2. It adds 28 new web sources and the buyer tests, and re-ranks the channels: creator journey with a free first week, then a self-serve team plan, then codes and gifting. It lists 22 features (10 Now), on wiki pages round-2 and features and in Reports → B2B2C report (a feature board with a drawer).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.therapeuticMaps`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `9a6c520` 2026-11-25 code / content commit recorded in the update log (U130)
- `1634d0c` 2026-11-25 code / content commit recorded in the update log (U131)
- `542ade2` 2026-11-25 code / content commit recorded in the update log (U132)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-25 — Buyer visuals, therapeutic and healing maps, B2B2C round 2 (U130–U132, J183)"
- `docs/update-log/patches/U130-9a6c520.patch`
- `docs/update-log/patches/U131-1634d0c.patch`
- `docs/update-log/patches/U132-542ade2.patch`
