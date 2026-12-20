# J278 · The business owner reads the admin on his phone; make proposal 2.1 readable there, show th

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J278 in `docs/WORK-JOURNAL.md` |
| **Update** | U201 (`bd233aa`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner (head of design/UX ask): the business owner reads the admin on his phone; make proposal 2.1 readable there, show the AFTER card's content inline instead of links, and add the missing example script ("how do we build the script… for example?").

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP proposal 2.1 reads on a phone (J278). The AFTER · 2.1 card shows each answer inline with "See all": Wellness 7 dimensions as tappable chips with a mini bar (tap = its layers and top 3 sub-branches; Script open), Business 18 as chips with counts (2 empty dashed, draft badge), the build as a vertical flow with sleep chapter 7's data, the 10 defaults one line each (new `short` in DEFAULTS). BEFORE folds to a one-line "show" below lg, sticky beside AFTER on desktop (2.1's own compare; shared Compare for 1.0/2.0 untouched). New example script for sleep chapter 7 (`src/admin/data/exampleScript.ts` + test: phases match the brief, 224 vs 225 words, AKP ids exist), shown in Build, as the Script step preview (2 lines, expands inline) and on /admin/session-builder under the worked example. 13px body, slots stacked below sm, prompt collapsible, Business cards 7–18 behind "Show all" on a phone, Wellness tree opens Script only. elementVersions v2.2. Assumption: the example is ours, labelled as such. Revert: `git revert --no-commit bd233aa` then `git checkout HEAD -- docs/`.

Journal record:

Done as U201 (staging and production share the page flag; web_prod not moved, on request). | [U201](UPDATE-LOG.md)

## Files and pages touched

`src/admin/data/exampleScript.ts`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J280).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `bd233aa` 2026-12-04 code / content commit recorded in the update log (U201)
- `4a26cab` 2026-12-04 Logs J280: U201/U202 to production
- `9d5c58a` 2026-12-04 Logs U201/J278

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — AKP proposal 2.1 reads on a phone; example script (U201, J278)"
- `docs/update-log/patches/U201-bd233aa.patch`
