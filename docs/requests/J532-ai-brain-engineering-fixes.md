# J532 · AI brain: the engineering fixes

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J532 in `docs/WORK-JOURNAL.md` |
| **Update** | U406 (`111fccf`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Review our AI brain again, make sure it is really production grade, something that can be additional knowledge when it works." The review (J531) sorted its findings by who may fix them. This is the part an engineer may fix alone.

## Interpretation and assumptions

- Only E1 to E11 of `docs/reviews/ai-brain-2026-12/REVIEW.md`, plus the two things the review said engineering may add to safety: reviewer fields, and the misses as tests.
- Not touched, on purpose: any crisis pattern or score, which screen the backend runs, practice text, health rules, arc sizes, help lines, any screen's layout.
- The backend has never been deployed, so no stored row holds an old positional id. No reader for old ids was written.
- A kind of practice with no row in the catalogue's map for a need gets the lowest grade, "emerging": never a grade the catalogue does not give.

## What was done

**AI brain: the engineering fixes from the review (J531), E1 to E11.** Each finding was read in the code first; ten were true and are fixed, one (E10) is not reachable and is covered by a test. **Backend:** a practice’s id is its own name (`PR-V6-SLOW-BREATHING`), no longer its place in a sorted list (adding a kind moved no id of 40; before it moved all 40); the pack is refused at load when it does not hold together (a kind with no script, a missing stage, length, note or plan, no evidence grade, an unknown note, an older schema); each practice is sent with the grade the catalogue gives it for the person’s need (it was “moderate” for all; now 2 to 6 moderate and 13 to 22 emerging a plan, none strong); an offer is held inside the script’s own minutes and takes no number that is not one; the arc takes “not for me” and chapters played before their kind was kept, as the app’s does, and is held equal to the app’s over 16,640 chapters (it was 384); the config can select v6. **App:** the pack is checked when read (zod, schema `aurelia.brain-v6/2`); a refused pack, an unknown plan or an unknown note gives nothing to offer and a report, never an error in a screen; stored kinds and “not for me” carry the brain’s version, rows from before still read, and an alias table (empty today) renames or drops kinds a later pack no longer has; design 24’s minutes never leave the script (a 3-minute script asked for 10 was stretched to 10). **Generator:** the pack’s version is a hash of the pack itself (`9e8806e3d7b41641`); the evidence grades are in the pack. **Safety, no rule changed:** the generated rules carry `reviewedBy`, `reviewedAt` (both empty) and a changelog; a new test holds the file equal to its source; seven lines the screen misses (six kinds) are tests that pass while the gap is open. **Tests added:** all 256 combinations of health notes (12,288 lists, fewest 6), 200 seeded walks (12,000 picks), all six goals of design 24, the real floors of the lists.

## Findings, one by one

| # | True in the code? | Result |
| --- | --- | --- |
| E1 positional ids | Yes | Fixed: the id is the kind's name. Test: a 41st kind moves none of the 40. |
| E2 unchecked pack in the app | Yes | Fixed: `readPack`; 8 broken packs refused in a test; an unknown plan or note gives an empty list and a report. |
| E3 no version on stored state | Yes | Fixed: `v` on each stored kind and "not for me"; old rows read; alias table with a test. The half-played chapter store (design 18's) is not stamped: it goes through the alias table when read. |
| E4 version not a content hash | Yes | Fixed: hash of the serialized pack. |
| E5 no cross-reference checks | Yes | Fixed: 8 broken packs refused in the backend's test, and the older schema. |
| E6 config cannot select v6 | Yes | Fixed in the config's list. The local server still reads the variable itself. |
| E7 minutes not clamped | Yes | Fixed in design 24 and in the backend's offer. Design 18 to 22's player already used the clamped minutes. Test: no silence over 52 seconds for any goal and any minutes asked. |
| E8 three copies of the arc | Yes | Not merged into one module (the backend may not import the app). The backend's copy got the two missing inputs and the equality test went from 384 to 16,640 chapters. Still two hand-kept copies. |
| E9 one evidence grade for all | Yes | Fixed: grades come from the catalogue through the pack. |
| E10 an empty list for "fog" | No | With a plan set, the list comes from the plan's own need, and a plan can only be one of the four. A test shows a non-empty list for every plan with the need word set to "fog". Nothing changed. |
| E11 smaller points | Yes | All six goals asserted; the test that passed on nothing now requires a pick; the loosened floor is back at the real numbers (7 and 5); the 256 combinations and seeded walks are tests; a failed pick is reported. |

## Files and pages

See the update row U406. No page looks different.

## Where to see it on staging

Nothing to see: the app picks the same chapters as before (the test that compares 33,600 picks with the brain's still passes).

## Goal, baseline, done when

- **Goal:** the brain's edges do not fail silently.
- **Done when:** each true finding has a fix and a test that would fail without it.

## Results

| Check | Result |
| --- | --- |
| `brain-v6.mjs --check` | files are current, version `9e8806e3d7b41641` |
| `node scripts/v19-brain.mjs --check` | current |
| App: `src/v18` to `src/v24`, the generator's test, `src/guides` | 19 files, 172 tests passed |
| Backend: `npm run mb:check` | 20 files, 300 tests passed (295 before); security scan 15 of 15 |
| Backend brain tests alone | 29 passed (24 before) |
| Red-team pack | 40 of 40, 4 known gaps still open, unchanged |
| `npm run mb:db-test` | all passed (8, 5, 9, 21, 7, 3) |
| Typecheck, lint, build | clean; the build succeeded |

## Verification

All of the above were run in this worktree after the last change, except: `mb:check` ran before one string in `mini-backend/src/store/contract.ts` was changed, after which the backend's type check and its store and brain tests (32) were run again. The safety rules file was compared before and after: `figures`, `patterns` and `scorer` are byte-identical. **Not checked:** the full app test suite in one run; CI; the app in a browser (no screen was meant to change, and none was looked at); the simulation re-run tests; a run of the backend server; E7's fault was read in the code and is covered by a new test, it was not reproduced in the built app first.

## Commits

`111fccf` (code), then the records commit.

## Open questions

- S1 to S10 of the review: the clinical lead.
- Which crisis screen the backend runs: the product owner and the clinical lead.
- One shared module for the arc, so there are not two copies: needs a place both the app and the backend may import from.
- The saved rehearsal runs (`mini-backend/rehearsal/`) show the old positional ids and the old version; they are records and were left.

## Related documents

`docs/reviews/ai-brain-2026-12/REVIEW.md`, `docs/requests/J531-ai-brain-review-production-grade.md`.
