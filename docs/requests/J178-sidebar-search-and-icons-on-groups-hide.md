# J178 · Sidebar search and icons on groups; hide buyer agent results; Experimentation into Product

| | |
| --- | --- |
| **Date** | 2026-11-25 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + research |
| **Journal** | J178 in `docs/WORK-JOURNAL.md` |
| **Update** | U123 (`b99372f`), U124 (`ba6eff3`), U125 (`933b07e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Sidebar search and icons on groups; hide buyer agent results; Experimentation into Product lab; 2–3 more buyer-agent iterations; Insight Timer research again, deeper

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin sidebar: a menu search box (the `/` key, arrow keys, Enter); icons on the top-level groups only, with nested items indented; Experimentation's two feedback groups moved into Product lab; Buyer agent results hidden from the menu (the route still works).

Buyer agent runs v5 (36 personas, the app as it is at $10/$100, PRD read), v6 (60, the creator retreat at €19.99 or €39 against freemium), v7 (100, Insight-Timer-style quick wins), each adding persona variables. Played by written rules (`buyerPlay.ts`), not typed by hand. Report v5–v7 record all five inputs.

Wiki Research v3 (now the default), Insight Timer round 3: 21 features mapped to the funnel and journey; 14 ranked quick wins; what not to copy; Map of Healing against our Healing Map; their Retreats (a 10% listing fee) against Retreat-in-a-Box; a roast; 23 sources.

## Files and pages touched

`buyerPlay.ts`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `b99372f` 2026-11-25 code / content commit recorded in the update log (U123)
- `ba6eff3` 2026-11-25 code / content commit recorded in the update log (U124)
- `933b07e` 2026-11-25 code / content commit recorded in the update log (U125)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-25 — Buyer agent v5–v7 (U124, J178)"
- `docs/update-log/patches/U123-b99372f.patch`
- `docs/update-log/patches/U124-ba6eff3.patch`
- `docs/update-log/patches/U125-933b07e.patch`
