# J265 · Do A13 and A14.

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J265 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: "do A13 and A14". A13: competitor research on Calm, Headspace and Waking Up (`docs/research/competitors-calm-headspace-wakingup.md`) and Admin → Reports → Competitors (staging). A14: Google Analytics against our admin (`docs/research/google-analytics-vs-admin.md`): no GA today; GA4 for landing-page acquisition only, our own events in the app; no loader added (CSP, consent, property ID are the business owner's decisions) | [U195](UPDATE-LOG.md)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Recorded in the journal row quoted above; the row holds the request and its outcome together.

## Files and pages touched

`docs/research/competitors-calm-headspace-wakingup.md`, `docs/research/google-analytics-vs-admin.md`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J276, U200).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `3648fb7` 2026-12-04 Logs U195 / J265

## Open questions and follow-ups

- Business owner's asks referenced: A13, A14 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Competitors report and Google Analytics research (U195, J265)"
- `docs/research/competitors-calm-headspace-wakingup.md`
- `docs/research/google-analytics-vs-admin.md`
