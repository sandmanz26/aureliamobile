# J401 · Design v15: the player from the business owner's markup

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The business owner, relayed by the product owner |
| **Kind** | Code (consumer, staging only, design v15) |
| **Journal** | J401 in `docs/WORK-JOURNAL.md` |
| **Update** | U295 in `docs/UPDATE-LOG.md` |
| **Ask** | A141 in `docs/briefs/EUGENE-CONTEXT.md` |

## Original request

The business owner shared screenshots of a competitor meditation player with his markup: a full-bleed cover with "an overlay of colour fade based on imagery hero colours"; skip back/forward crossed out in red; the author line underlined (use our own context); repeat and bookmark circled and crossed out, to be replaced by the Aurelia AI chat sparkle that flips a chat up from below; a Finish button and × Discard while paused; the transcript line shown over the faded hero. Adapt the ideas, not the look.

## Interpretation and assumptions

- An explicit mobile change, scoped to design v15 only (`useV15()`); v1–v14 and production unchanged.
- Colour: a 24px crop of the Unsplash cover is sampled on a canvas (`crossOrigin="anonymous"`; Unsplash allows it and the CSP already permits the host), the dominant saturated bucket wins, and it is darkened until white text reaches 5:1 (AA with margin). Fallback: espresso 950.
- **The app has no synced transcript.** The four script lines the player already showed are spread evenly over the session (estimated timing, labelled in code).
- Context line: `Chapter N · <StateFlip>` from the v15 journey (check-ins + 1; Bad sleep → good sleep when none is chosen).
- Finish goes to the session's chat (the after-chapter step in v15, where the simplified player has no check-in sheet). The sparkle's Send opens the same chat with the words and the context chip.
- The … menu keeps Session details, Open the chat and Share.

## What was built

See U295. Files: `src/v15/PlayerV15.tsx`, `src/v15/PlayerAskSheetV15.tsx`, `src/v15/player.ts`, `src/v15/useCoverTone.ts`, `src/v15/player.test.tsx`, `src/pages/PlayerPage.tsx`, `src/styles/versions.css`, `src/versions/versions.ts` (what-changes previews), `src/admin/pages/ChangelogPage.tsx`, `src/admin/pages/V15BeforeAfterPage.tsx`.

## Verification

Unit tests (colour extraction and fallback, AA darkening, transcript line by time, Finish visibility, sparkle sheet with the chip in a portal); typecheck, lint, full test run and build. v14 player screenshots identical before and after at 402 and 1440. Driven in a browser at 402 and 1440 on three covers (blue, olive and dark teal fades).
