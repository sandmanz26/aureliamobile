# J521 · Design v22

| | |
| --- | --- |
| **Date** | 2026-12-28 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J521 in `docs/WORK-JOURNAL.md` |
| **Update** | U398 (`e43a790`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Then make v22 based on the update we have learned from this."

## Interpretation and assumptions

Two things were unclear, so two questions were asked before building (J520's instruction):

| Question | Answer |
| --- | --- |
| The four dusk colours are not in the design system: nearest existing tokens, or new tokens? | New tokens |
| Which other lessons of the comparison go into v22: a clearer next step, Me as in design 8, Library and Me in the new look, a guarding test? | A clearer next step |

- "A clearer next step" is applied where the comparison showed the gap: Today, Journey and Chat. The Library already won that point and is left alone.
- The guarding test for every future version was not chosen. A test for these four colours in designs 18 to 22 is included, as every version's rules are tested.

## What was done

**Design v22 on staging: the next thing to do as a button with words, and the look’s four colours as design-system tokens** (asked: “then make v22 from what we have learned”). Two confirming questions were asked first, as instructed in J520. Answers: the four dusk colours become **new tokens** (not the nearest existing ones); of the other lessons, only **“a clearer next step”**. Built on v21 (`RELEASES.uiV22`, `src/v22/`). **Next step:** `NextV22`, a filled 52px button in the body text style, on Today (“Play chapter 3”, “Carry on with chapter 3”, or the coach’s own words), on Journey (when a step is waiting; nothing when the coach’s step is the path itself) and in the chat opener; on a day with risk it is “Talk to someone now”. The blind comparison had design 8 ahead on this point on Today, Journey and Chat (7:1, 8:0, 8:0 against design 21); the Library already won it (0:8) and is unchanged. On Today the light is 156px instead of 184px so the ask field stays in view. **Tokens:** `dusk/ink` `#331B04`, `dusk/muted` `#6B5A49`, `dusk/line` `#EADFCF`, `dusk/sand` `#E7DEC9` in `design-tokens/figma-export.json` and `tokens.css`; 87 hand-typed uses in `src/v18` to `src/v21` now read the token (same values, so no screen changed), held by a test. **Correction to what was said in chat:** `#331B04` was not invented for design 18; it is typed by hand in about 30 older files too and was already listed as an open item in the design-system history. **Not done:** Figma does not have the four variables yet (the snapshot holds 255, Figma 251); text sizes and spacing off the scale are unchanged; the older files still type `#331B04`; the design-system measurement was not run again on v22; no blind vote on v22; Chromium only, no real phone. Seen in the built app at 402px: Today, Journey and Chat in two states each, no sideways scroll. Tests: 2,271 passed; four simulation re-run tests failed with a buffer error of this machine (their generator passes when run by hand); typecheck and lint clean.

## Files and pages

`src/v22/`, `src/v18/TodayV18.tsx`, `src/v18/JourneyV18.tsx`, `src/v15/CoachOpenerV15.tsx`, `src/versions/`, `src/styles/`, `src/v21/v21.css`, `design-tokens/figma-export.json`, `src/styles/tokens.css`, `public/versions/v22/`, `docs/DESIGN-SYSTEM-HISTORY.md`, `CLAUDE.md`. Pages: `/home`, `/wellness`, `/chat`.

## Where to see it on staging

The version picker in the staging bar → Version 22. `/home?journey=tonight` shows a chapter waiting; `?journey=streak` shows a day with nothing owed.

## Goal, baseline, done when

- **Goal:** a person sees at once what the one next thing is, in words.
- **Baseline:** in the blind comparison design 8 won "clear next action" against design 21 on Today 7:1, Journey 8:0, Chat 8:0.
- **Done when:** each of the three screens has one filled button that says what it does, 52px tall, from design-system colours and text style, and designs 18 to 21 look the same as before.

## Results

| Screen | Version 21 | Version 22 |
| --- | --- | --- |
| Today | a light with an icon, the word under it | "Play chapter 3" on a button under the light |
| Journey | nothing to press at the top | "Play chapter 3" when a chapter is waiting |
| Chat | the coach's step only for some moments, 40px | the coach's step always as the one filled button, 52px |
| The four colours | typed by hand, 87 times | tokens |

Whether this closes the gap is not measured: no vote was run on v22.

## Verification

Built app at 402px, signed in, `?journey=tonight` and `?journey=streak`: the button's words and height read from the page (52px), no sideways scroll, the pictures looked at. `npm run typecheck`, `npm run lint`. `npx vitest run`: 2,271 passed; four simulation re-run tests failed with `spawnSync node ENOBUFS` (the generator's own `--check` passes by hand).

## Commits

`e43a790` (code), then the records commit.

## Open questions

- Add the four `dusk` variables in Figma (collection Aurelia Brand), or the next export drops them.
- Text sizes and spacing off the scale in designs 18 to 22.
- Run the blind vote and the measurement on v22.

## Related documents

`docs/reports/ui-battle/`, `docs/requests/J519-ui-battle-design-8-against-15-18-21.md`, `docs/DESIGN-SYSTEM-HISTORY.md`.
