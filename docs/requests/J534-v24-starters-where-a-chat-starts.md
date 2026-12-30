# J534 · Design v24: starters where a chat starts

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J534 in `docs/WORK-JOURNAL.md` |
| **Update** | U408 (`3ce90f0`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Earlier I asked that when I start a chat there must be predefined ones in a pop-up. Where is it? I do not see it."

## Interpretation and assumptions

- The sheet of J528 exists but is not on the path a person takes. That is a miss of J528's check, not a new request.
- It may also be that staging had not been reloaded; that was not looked at, because the missing path explains it.

## What was done

**Design v24: the ready-made first messages were not where a chat starts.** The product owner (translated): “I already asked that when I start a chat there must be predefined ones in a pop-up; where is it, I do not see it.” **Cause:** J528 put the sheet only on the chat page’s own field, and it was checked only by opening `/chat` directly. A person starts a chat from the field on Create or from the floating ask, and both send the words before the chat page opens, so the sheet never showed on the real path. **Fix:** going to the Create field, or opening the floating ask, now offers the same sheet once (not over words already typed or feelings already picked); a choice is sent straight to the chat; “Type my own” puts the caret back in the field. Signed out and signed in.

## Files and pages

`src/pages/HomePage.tsx`, `src/v15/AskFabV15.tsx`, `src/v24/j528.test.tsx`, `CLAUDE.md`.

## Where to see it on staging

Version 24: tap the field on Create, or the floating ask on Discover, Progress or Me.

## Goal, baseline, done when

- **Done when:** the sheet is seen from each place a chat starts, in the built app.

## Results

| Where | Before | Now |
| --- | --- | --- |
| Create field, signed out | no sheet | sheet |
| Create field, signed in | no sheet | sheet; "Type my own" returns the caret; no sheet on the second tap |
| Create, a choice | – | "Stressed" opened the chat with "I'm stressed." sent |
| Floating ask (Progress) | no sheet | sheet; "Hard to sleep" opened the chat with that sentence |
| Chat page's own field | sheet (J528) | unchanged |

## Verification

Built app, 402 x 874, design 24: the five rows above driven with a script. Typecheck and lint clean; 91 tests in the touched folders pass (1 new). **Not checked:** pictures were taken and not looked at; the floating ask on Discover and Me (same component as Progress); desktop; a real phone and its keyboard; the full test suite; CI.

## Commits

`3ce90f0` (code), then the records commit.

## Open questions

- Create already shows the same feelings as chips under the field. Keep both, or drop the chips on design 24?

## Related documents

`docs/requests/J528-v24-three-screenshots.md`.
