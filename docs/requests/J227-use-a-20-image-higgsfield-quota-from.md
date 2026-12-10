# J227 · Use a 20-image Higgsfield quota (from the product owner) to make the retreat landings /lan

| | |
| --- | --- |
| **Date** | 2026-12-01 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J227 in `docs/WORK-JOURNAL.md` |
| **Update** | U171 (`3da23af`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Use a 20-image Higgsfield quota (from the product owner) to make the retreat landings /landing1–3 feel alive and premium without AI slop; the guide stays a placeholder.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Retreat landings /landing1–3 get 20 AI-generated photographs (`public/landing/*.webp`, Higgsfield, illustrative): v1 a fixed night → blue hour → sunrise → first light backdrop crossfaded by the scroll sky, Ken Burns on the hero, a photo per week card opened as the track moves, thirty-mats under the 30 dots, morning tea at Apply; v2 five black-and-white plates ("Plate 01 — Stillness") with slow fade and scale-in; v3 photo bands with parallax (VIDEO notes kept), photos on the stacking cards, journal thumbnails, circle at the scarcity section, coast behind the waitlist. Film grain, desktop hover zoom, lazy/async images with intrinsic sizes, `fetchpriority=high` heroes; photos kept out of the service-worker precache (runtime cache `landing-photos`). the guide stays a labelled PHOTO placeholder. Top bar: "Wireframe vN · images AI-generated, illustrative".

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `3da23af` 2026-12-01 code / content commit recorded in the update log (U171)
- `d82b6c9` 2026-12-01 Logs U171/J227

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-01 — Retreat landings with AI-generated photographs (U171, J227)"
- `docs/update-log/patches/U171-3da23af.patch`
