# J223 · As head of design, brand and product

| | |
| --- | --- |
| **Date** | 2026-12-01 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J223 in `docs/WORK-JOURNAL.md` |
| **Update** | U167 (`098f533`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

As head of design, brand and product: three low-fidelity landing pages for the business owner's free 8-week digital retreat (the guide, founding cohort of 30), each with its own scroll effects, compared via a Wireframe v1/v2/v3 bar

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Retreat landing wireframes, ideation round 1: three lo-fi directions for the free 8-week digital retreat at `/landing1` (Night to Dawn: the background moves night → morning with the scroll, manifesto lit word by word, the 8 weeks as a pinned horizontal track with an illustrative sleep score 25 → 85, 30 dots that fill), `/landing2` (Quiet Editorial: serif display, numbered 01–08, live Ibiza clock, text links, line-draw rules, running section index) and `/landing3` (Immersive Invitation: full-bleed placeholder bands with parallax, sticky stacking cards, week-theme marquee, a day's journal rows, "8 of 30 places left — illustrative", waitlist). Placeholders only, no network on submit, reduced motion shows the resting state. Outside every layout, inside the site lock. Staging only (`RELEASES.retreatLanding`). Code in `src/landing/`.

## Files and pages touched

`src/landing/`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.retreatLanding`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `098f533` 2026-12-01 code / content commit recorded in the update log (U167)
- `7874950` 2026-12-01 Logs U167: point to the integrated commit
- `16964db` 2026-12-01 Logs U167/J223

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-01 — Retreat landing wireframes (U167, J223)"
- `docs/update-log/patches/U167-098f533.patch`
