# J232 · Simplify the year-old AKP system from an AI-engineering view (universal structure, fewer d

| | |
| --- | --- |
| **Date** | 2026-12-02 |
| **Requested by** | Business owner |
| **Kind** | Code + proposal |
| **Journal** | J232 in `docs/WORK-JOURNAL.md` |
| **Update** | U174 (`b382007`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Business owner: simplify the year-old AKP system from an AI-engineering view (universal structure, fewer dimensions, 16 steps → 8, 4 functions + Analysis). Product owner: proposal page first, existing system unchanged

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP proposal for the business owner: Admin → AI brain → AKP proposal (`/admin/akp-proposal`, rail item after AKPs, Lightbulb), staging only behind `RELEASES.akpProposal`. 4 functions (Wellness, Product, Business, Brand) + Analysis as shared maths; one 8-field AKP shape (id, function, layer, name, role, transition, signal, example; optional media, legacy_id); media as a tag; Identity as person context; 16 build steps → 8 (every old step mapped); knowledge base per function with real AKPs re-expressed; gain/risk/what stays; decisions D1–D7; plan ≈10–12 AI-assisted hours. Counts read live (`data/akpProposal.ts`, tested). Changes nothing in the AKP system.

## Files and pages touched

`data/akpProposal.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpProposal`.
- Route(s): `/admin/akp-proposal`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `b382007` 2026-12-02 code / content commit recorded in the update log (U174)
- `e33b4bb` 2026-12-02 Logs U174/J232

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-02 — AKP proposal page (U174, J232)"
- `docs/update-log/patches/U174-b382007.patch`
