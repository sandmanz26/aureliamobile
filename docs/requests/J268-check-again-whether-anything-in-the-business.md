# J268 · Check again whether anything in the business owner's data is missing, and put every open q

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Analysis + doc |
| **Journal** | J268 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: check again whether anything in the business owner's data is missing, and put every open question for him in one file. Read all 11 workbooks tab by tab (zipfile + XML) against `scripts/akp/extract.py`, `scripts/audience/extract.py` and `src/admin/data`; coverage table and 58 questions (top 5 + WhatsApp block) in `docs/OPEN-QUESTIONS.md`. Gaps: script atlas sheet, persona screenshots, OnScripts simulation sheet, Gemini chats, 2025 repo never received; DOJO nuances/meridian duals/causal-layer tabs, UI/UX Transition Logic + DP checklist, most BAR/ELEMENTS architecture tabs unused; GoldenChip and DUAL tabs empty. Found a conflict: his 1 Dec answers put Marketing in its own function and reserve "Stage" for compute stages, so the chapter-layer rename is proposed as "Phase". No code.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Recorded in the journal row quoted above; the row holds the request and its outcome together.

## Files and pages touched

`scripts/akp/extract.py`, `scripts/audience/extract.py`, `src/admin/data`, `docs/OPEN-QUESTIONS.md`

## Staging location

- Not stated in the logs for this request (no U-entry is linked to it).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `acf2526` 2026-12-04 J268: drop a personal name from A62 so the asks check passes
- `3b805d4` 2026-12-04 J268: data coverage check and docs/OPEN-QUESTIONS.md for the business owner

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- None beyond the journal and update-log rows.
