# J231 · Landing v4 at /landing4

| | |
| --- | --- |
| **Date** | 2026-12-02 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J231 in `docs/WORK-JOURNAL.md` |
| **Update** | U173 (`3a45e1d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Landing v4 at /landing4: v1 (the business owner's favourite) + a strong Aurelia brand + the guide's real photo supplied by the product owner; staging only

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Retreat landing v4 `/landing4`, "Night to Dawn, Aurelia brand": v1's concept and effects (night → dawn backdrop, word-by-word manifesto, pinned 8-week timeline with sleep score 25→85, 30 dots, morning Apply) in the Aurelia brand: the sky runs espresso → brand orange → gold-50, the mark and wordmark (`AureliaLogo`) top and footer, a "Generative Wellness Care" tag, the app's gold-to-orange CTA, the score line in the brand gradient, an HTML phone showing a chapter card ("Day 7 of 10 · Chapter 19 · 5 min") and the five check-in faces, a footer "Create the mind you imagine." the guide's real photo (`public/landing/justine.webp`, supplied by the product owner) in a large Meet the guide section cropped onto her and the singing bowl (bar shelf out of frame), plus a "Your guide, the guide" chip in the hero and at Apply. No "illustrative" label on her photo. Staging only behind `RELEASES.retreatLandingV4`; /landing1 unchanged (pixel diff 0% below the bar).

## Files and pages touched

`public/landing/justine.webp`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.retreatLandingV4`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `3a45e1d` 2026-12-02 code / content commit recorded in the update log (U173)
- `c0823aa` 2026-12-02 Logs U173/J231

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-02 — Retreat landing v4: Aurelia brand + Justine (U173, J231)"
- `docs/update-log/patches/U173-3a45e1d.patch`
