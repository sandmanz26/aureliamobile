# J314 · API Hub v5: make it breathe

| | |
| --- | --- |
| **Date** | 2026-12-08 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J314 in `docs/WORK-JOURNAL.md` |
| **Update** | U225 (`f81902d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: the API Hub is still too text-heavy ("no breathing room for content; it must be simplified; colour, typography and size have to do the work; hide data in drawers or pop-ups"); be radical as head of design, the first screen should read in 5 seconds. Rebuilt as API Hub v5 (U225): title + one line, seven task tiles, "Who uses what" and the tournament as compact cards, everything else in one drawer or the "i" pop-over; nothing removed (tested). Words above the fold: 402px 160 → 58, 1280px 189 → 76. | Done (U225)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

API Hub v5 (J314), "make it breathe". First screen: 32px title, the version chip, an "i" button and one line ("Who can do each AI job, and at what price. None connected yet."); seven task tiles (Script, Voice, Music, Image, Video, Analysis, Embeddings), each with a 48px Lucide icon on its own accent (s1, s5, s6, s4, s2, s3, ink-2; the same colour wherever the task appears), the name at 20px, the supplier count at 40px with an uppercase SUPPLIERS label, and the planned default in 13px ("No default" when the cost model has none); 2 columns on a phone, 4 on desktop, 24px padding, 40/48px between sections. "Who uses what" collapsed to one column of function-coloured dots per task with a legend; "Matrix" opens the full matrix (rows open each use in words, Back returns). Tournament collapsed to one card with the champion per task as chips; "Open simulation" opens the slider, cost per chapter/StateFlip, the ranked arms, the explanation and the scoring/limits disclosure. Tapping a tile opens one drawer with that task's suppliers as rows (status dot, name, vendor, price big with the unit small, `~` for "about"); a row opens the full U224 card (price at 40px, status, vendor, price label, source and date, pipeline step, checklist, every for/against) nested in the same drawer with Back. The status note, figure labels, Cost report link and the summary counts (22 suppliers, 7 vendors, 4 planned defaults, 18 candidates or not integrated) sit in the "i" pop-over. `readPass.test.tsx` rewritten: notes only behind the "i", one tile per task with its count, every supplier opened from its task drawer with every field and every for/against, every matrix row opened, every tournament value (spec rule, limits, quality signals, every arm and its quality) behind Open simulation. elementVersions API Hub v5, pageHelp rewritten. Words above the fold (`main`, light): 402px 160 → 58, 1280px 189 → 76; whole page 881 → 95 words, 7,381 → 1,697px tall at 402.

## Files and pages touched

`src/admin/pages/ApiHubPage.tsx`, `src/admin/components/read/readPass.test.tsx`, `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts`

## Staging location

- Not stated in the logs for this request. See "Files and pages touched" and the CHANGE-LOG entry for what it reached.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** Header + key facts + seven supplier lists + matrix + full tournament on the page → title, one line, seven tiles, two compact cards; all detail in drawers and a pop-over

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `f81902d` 2026-12-08 code / content commit recorded in the update log (U225)
- `29f6743` 2026-12-08 Logs U225/J314: API Hub v5

Revert: `git revert --no-commit f81902d && git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-08 — API Hub v5: tiles and one drawer (U225, J314)"
- `docs/update-log/patches/U225-f81902d.patch`
