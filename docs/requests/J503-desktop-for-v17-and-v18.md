# J503 · Desktop for v17 and v18

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J503 in `docs/WORK-JOURNAL.md` |
| **Update** | U384 (`823b4c3`, `b766a77`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Improve the desktop UI of Aurelia, starting with 18 and 19 (I forget which is last), but certainly the last two, because so far we only focused on mobile. It must not break mobile. In the background."

## Interpretation and assumptions

There is no v19; the last two are v17 and v18. Desktop is 1024px and wider.

## What was done

**v17 and v18 get a real desktop layout from 1024px up.** Two-column home and Start, a full-room player with Space and Esc, the path beside the trail, a Library grid, the plan beside the chat (from 1280px), sidebar names per version. All in `src/styles/desktop.css` and `src/desktop/`; a test fails when a rule is outside a desktop query or does not name v17 or v18. The phone is unchanged: 0 pixels differ outside the staging bar. Audit, pictures and weak points: `docs/design/v17-v18-desktop.md`. Staging only.

## Files and pages

Named in U384. Every signed-in page of v17 and v18.

## Where to see it on staging

On a computer: design picker v17 or v18, sign in, then `/home?journey=tonight`.

## Goal, baseline, done when

- **Goal:** a computer screen is used well, and the phone stays as it was.
- **Baseline:** home used 38% of the width at 1440px.
- **Done when:** no sideways scroll at 1024 to 1920px, and no difference on the phone.

## Results

Home uses 85% of the width; Journey fits one screen; reading lines are about 65 characters.

## Verification

155 related tests, types, lint, build. The agent compared 67 phone pictures. After the merge five v18 phone screens, plus v17, v15 and v5, were photographed again on the old and new builds: with motion off, no difference except the commit id and an 8-pixel notification dot. Not checked: a real person on a real computer.

## Commits

`823b4c3`, `e3d8fbf` (merge), `b766a77`, `e8943bc` (merge).

## Open questions

- Me and Sessions leave the lower half empty on a 1920px screen; Welcome is still one card.
- The phone's Library page says "Discover" while its tab says "Library".

## Related documents

`docs/design/v17-v18-desktop.md`, `docs/design/v18-ux-audit.md`.
