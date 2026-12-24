# J490 · v18 sound stays on by default

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Decision |
| **Journal** | J490 in `docs/WORK-JOURNAL.md` |
| **Update** | None (no code changed) |

## Original request

Translated from Indonesian: "Sound stays on." (The answer to J489's question: on from the start, or off until switched on?)

## Interpretation and assumptions

Sound in design v18 is on by default for everyone; the one switch turns sound and touch off and is remembered.

## What was done

Nothing in code: on was already the default. The audit (`docs/design/v18-ux-audit.md` §5) now says decided, and the
open question in J489 is closed.

## Files and pages

`docs/design/v18-ux-audit.md`, `docs/requests/J489-design-v18.md`, the logs.

## Where to see it on staging

Design picker → v18: the speaker button at the top right of Today, Start and the player shows sound on.

## Goal, baseline, done when

- **Goal:** the default is a recorded decision, not an assumption.
- **Baseline:** on by default, marked as an open question.
- **Done when:** the audit and the logs say decided.

## Results

Done.

## Verification

`src/v18` tests (they hold the default: `soundOn()` is true with nothing stored) and `src/guides` tests pass.

## Commits

The commit that adds this file.

## Open questions

None from this. Still open from J489: sound has not been heard on a real phone.

## Related documents

`docs/design/v18-ux-audit.md`, `docs/requests/J489-design-v18.md`.
