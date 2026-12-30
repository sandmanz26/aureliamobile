# J529 · Design v24: the chapter as running lines

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J529 in `docs/WORK-JOURNAL.md` |
| **Update** | U404 (`53b0b3b`) in `docs/UPDATE-LOG.md` |

## Original request

With a screenshot of design 24's chapter screen, translated: "In the video player the business owner imagines, it will be like a music streaming app and there is an audiobook. So the picture is only decoration, but there is text that keeps running, like lyrics."

## Interpretation and assumptions

- Read as a request to change design 24's chapter screen now. No confirming question was asked: an assumption.
- "Audiobook" needs a narration script, a voice and audio. None exists, so only the screen is built, with the words the brain already has.

## What was done

**Design v24: the chapter screen runs its words like lyrics.** The product owner, with a screenshot of the chapter screen (translated): “the business owner imagines the player like a music app, with an audiobook; the picture is only decoration, and there is text that keeps running like lyrics.” Built on design 24 only: the picture is a 64px thumbnail beside the practice’s name; every line of the chapter is listed, the one being said larger and kept in the middle of the screen, lines already said dimmed; a tap on a line jumps there; the box fades at its top and bottom; no glide under reduce-motion; the line is still announced to a screen reader. **Said honestly:** the words are the brain’s timed lines (5 to 11 a practice, 28 to 65 words); there is no narration, no voice and no audiobook script yet, and the recording under it is still only a bed. Not asked first: read as a request to build, an assumption.

## Files and pages

`src/v24/ChapterV24.tsx`, `src/styles/motion.css`, `src/v24/j528.test.tsx`, `CLAUDE.md`.

## Where to see it on staging

Version 24 → Create or Progress → Play chapter. Tap any line to jump to it.

## Goal, baseline, done when

- **Goal:** the chapter screen reads like a player with running lyrics.
- **Baseline:** a 148px picture and one line at a time.
- **Done when:** every line is listed, the current one is in the middle, and the screen still fits a 320px phone.

## Results

| | Before | Now |
| --- | --- | --- |
| Picture | 148px high, full width | 64px thumbnail beside the name |
| Words | one line at a time | all lines (10 in the chapter checked), the current one larger and centred |
| Moving in the chapter | none | tap a line to jump there |

## Verification

Built app, design 24, 402 x 874: 10 lines listed; the current line's centre 0px from the box's centre; a tap on the fourth and on the last line moved the current line and the time left; no sideways scroll. At 320 x 568: no sideways scroll, Finish now visible. Two pictures looked at. Typecheck and lint clean; 67 tests in the touched folders pass (3 new). **Not checked:** the full test suite, CI, a real phone, a screen reader, desktop, a long practice at 15 minutes; the resize fix made after the pictures was not driven again in the built app.

## Commits

`53b0b3b` (code), then the records commit.

## Open questions

- The audiobook itself: the script layer and its guard in the brain, whose voice, which suppliers (J526).
- Should the bottom controls look like a music player's (previous line, next line, a seek bar to drag)?

## Related documents

`docs/requests/J526-ai-brain-audit-what-is-left.md`, `J528-v24-three-screenshots.md`.
