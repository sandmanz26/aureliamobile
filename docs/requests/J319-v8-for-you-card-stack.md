# J319 · v8 For you deck reads as a stack of collectible cards

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J319 in `docs/WORK-JOURNAL.md` |
| **Update** | U230 (`cb3e821`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: "the stacking of the For you cards is barely visible"; make the deck clearly read as a stack of 3-4 collectible cards as in the reference, in the Aurelia style (2-3 real cards behind, offset, tilted, scaled, dimmer, ribbons visible, shadow between layers, next card animates forward, reduced motion respected, fits at 402px).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

v8 "For you" deck reads as a real stack of collectible cards (J319), staging only (v8, `RELEASES.uiV8`). Request: the product owner said the stacking of the "For you" cards is barely visible; make it read as 3-4 cards as in the flip-card reference (brief images 357-359), in the Aurelia style. Interpretation: real `CollectibleCardV8` cards behind the top one (up to three), not a bare edge; offsets down-right so their gold-foil ribbons show at the top-right corner. Before: one dimmed card 16px straight down at scale 0.95 plus one blank `CardStackBack` edge, so the stack read as a single card. After: `RecommendDeckV8` renders the top card and up to three real cards in one keyed list; each layer is offset 13px down and right per depth, tilted 3.5/-3/4deg, scaled 0.96/0.92/0.88 and dimmed (brightness -0.2 per depth); each back layer casts a soft espresso shadow with a faint gold top line (`.v8-stack-layer`), the top card its own shadow; keyed by item, so when the top card is swiped the next one transitions forward (320ms); reduced motion keeps the static offset and tilt with no transition. The stack is nudged 16px left so the fan fits at 402px; the hint gap grew 28 to 48px for the fan, the controls stay on screen (Play bottom 757 of 874; no horizontal scroll). Screenshots: scratchpad `shots/v8stack-front.png`, `v8stack-midswipe.png`, `v8stack-flipped.png`, `v8stack-advancing.png`, `-rm` variants. Files: `src/components/wellness/RecommendDeckV8.tsx`, `src/styles/versions.css`. Revert: `git revert --no-commit cb3e821 && git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U230-cb3e821.patch`.

Journal record:

Done in U230 (staging only, v8): up to three real cards behind the top one, 13px down-right per depth, 3-4deg tilts, 0.96/0.92/0.88, dimmer, layered shadows; next card moves forward on swipe; reduced motion static. Verified at 402x874 with screenshots (front, mid-swipe, flipped, advancing). No open item.

## Files and pages touched

`shots/v8stack-front.png`, `v8stack-midswipe.png`, `v8stack-flipped.png`, `v8stack-advancing.png`, `src/components/wellness/RecommendDeckV8.tsx`, `src/styles/versions.css`, `docs/update-log/patches/U230-cb3e821.patch`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV8`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `cb3e821` 2026-12-09 code / content commit recorded in the update log (U230)
- `74f49ca` 2026-12-09 Merge origin/web_app (U230 / J319) into U231 / J320
- `65c8002` 2026-12-09 Logs for U230 / J319: v8 For you card stack

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — v8 "For you" as a real card stack (U230, J319)"
- `docs/update-log/patches/U230-cb3e821.patch`
