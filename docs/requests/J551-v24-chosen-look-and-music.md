# J551 · Design v24: the chosen look as default; music before sign-in

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J551 in `docs/WORK-JOURNAL.md` |
| **Update** | U425 (`01b312e`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Update with this", followed by the Look panel's copied text (page /home, screen 410 x 861, space: dense, type: tidy, depth: soft, discover: 1 · One pick). And: "In v24 I want to add the music feature, as in a version I forget, where there is music before login." (Before that, a question on where the spacing and text settings are: answered in chat, the Look button in the staging bar on design 24 outside the admin.)

## Interpretation and assumptions

- "Update with this": make the four choices what design 24 opens with, for everyone on staging. The panel is kept so the choice can still be compared; the presets were not yet written into the base rules.
- The design with music before login is design 13 (its signed-out Create plays a 20-second calm loop). The same loop and the same behaviour were used, not a new recording.
- The control is drawn with design 8's tokens, by the standing rule for design 24.

## What was done

**Design 24 opens on the look the product owner chose, and has music on Create before sign-in.** The product owner sent the Look panel’s text (space: dense, type: tidy, depth: soft, discover: One pick) with “update with this”, and asked for the music that an earlier design had before login. **Look:** those four are now what design 24 opens with (`LOOK_CHOSEN` in `src/v24/look.ts`; the stored choice moved to `aurelia.v24.look.2` so every browser gets it); the panel stays, its old default is called “Before”, Reset returns to the chosen look, and the switch box on the Discover page itself is gone (the panel still offers the three). Spacing and type presets are phone-only, as before. **Music:** the earlier design was 13; its 20-second calm loop (`useHomeAmbientAudio`, quiet, started by the first tap where the browser will not start sound by itself, stopped by sign-in or by playing a session) now also runs on design 24’s Create before sign-in, with a “Music on / Music off” control drawn in design 8’s tokens (`SoundToggleV24`), top left beside Sign in.

## Files and pages

See the U425 row. Pages: every page of design 24 on a phone (spacing, type, cards), Discover, Create before sign-in.

## Where to see it on staging

Version 24. Sign out (or reload) and open Create: the control is top left. Discover opens on One pick. The Look button in the bar still shows every choice.

## Goal, baseline, done when

- **Goal:** design 24 is judged on the look that was chosen; a visitor hears the brand before signing in and can turn it off.
- **Done when:** seen in the built app.

## Results

| | Before | Now |
| --- | --- | --- |
| Design 24 with nothing chosen | as first built | Dense, Tidy, Soft, Discover as One pick |
| Discover | a switch box on the page | no box; the panel still offers the three |
| Create before sign-in | silent | a calm loop and a Music on / off control |

## Verification

Typecheck and lint clean; the tests of `src/v24` and `src/pages` pass (129), with new ones for the default, the control and where the music may play. Built app at 402 x 874, design 24, nothing stored: the root carried dense, tidy and soft; before sign-in the audio element was there, paused at load (the browser did not allow sound without a tap), playing at volume 0.42 after the first tap, paused after Music off, playing again after Music on, and absent after sign-in; Discover showed One pick with no switch box; no sideways scroll. Pictures looked at: Create before sign-in, Discover.

**Not checked:** the other pages on the chosen look in this build (they were looked at under these presets in J546 and J547, not again now); whether the loop is heard on a real phone; desktop; 320 and 375px; the full test suite; CI.

Weak points, said plainly: the music starts on the first tap anywhere on the page, which is how design 13 does it and what was asked for, but a person has not asked for sound at that moment; the control says "Music on" while nothing is playing yet (before that first tap); the choice of on or off lasts only for the visit; the presets are still switches on top of the base rules, not the base rules themselves.

## Commits

`01b312e` (code), then the records commit.

## Open questions

- Write the chosen presets into the base rules and remove the panel and the two unused Discover designs?
- Should music start only when the person taps the control?

## Related documents

`docs/requests/J550-icon-sets-and-gradients.md`, `docs/design/v24-spacing-scan.md`.
