# J209 · Make sure the UX is clear

| | |
| --- | --- |
| **Date** | 2026-11-28 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J209 in `docs/WORK-JOURNAL.md` |
| **Update** | U152 (`0479ed9`), U153 (`56ce5d7`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Make sure the UX is clear: recheck as head of product and design

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

UX recheck as head of product and design (docs/briefs/2026-11-28-ux-recheck.md): confirmations on every AKP action, plain edit-bar wording, sidebar search finds pages by their hints, Start here reading order and shared words list, Cost per StateFlip wording, Your asks counts and empty states, clearer download labels, graph labels that stay readable when zoomed. 8 remaining issues listed with effort.

Remaining UX fixes: "per StateFlip" / "per person helped" labels, StateFlips Detail table of contents, drag-to-link confirmation with undo, searchable StateFlip picker grouped by dimension, zoom buttons no longer move the page, one tab stop per glossary word, AKP search by word starts with ranking.

## Files and pages touched

`docs/briefs/2026-11-28-ux-recheck.md`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `0479ed9` 2026-11-28 code / content commit recorded in the update log (U152)
- `56ce5d7` 2026-11-28 code / content commit recorded in the update log (U153)
- `57861cb` 2026-11-28 Logs U153
- `eacec56` 2026-11-28 Logs U152/J209

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-28 — Remaining UX fixes (U153, J209)"
- `docs/briefs/2026-11-28-ux-recheck.md`
- `docs/update-log/patches/U152-0479ed9.patch`
- `docs/update-log/patches/U153-56ce5d7.patch`
