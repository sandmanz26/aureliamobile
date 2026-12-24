# J487 · Design v17: the player and the chat

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J487 in `docs/WORK-JOURNAL.md` |
| **Update** | U375 (`b70128f`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Redesign both." (The chat and the player, asked at the end of J486.)

## Interpretation and assumptions

- The player gets a new layout, because where and how it is used (lying down, in the dark) is unlike any other screen.
- The chat keeps its layout and every behaviour: it is shared by all versions and by the Simulation Board's phone, so
  only its look changes, and only on v17.

## What was done

**Design v17: the player and the chat.** The player is the room at night, for someone lying down in the dark: dim and warm, no photograph, one 248px light that is Play and Pause and breathes while a chapter plays, a small clock, and paused “Finish and say how it felt” or “Leave without finishing”. Audio, ask sheet and the after-chapter step are v15’s. The chat keeps its layout and behaviour and takes the room’s look: a soft bubble for the person’s words, larger words from the coach, quiet round buttons, a calmer field.

## Files and pages

`src/v17/PlayerV17.tsx` (new), `src/pages/PlayerPage.tsx`, `src/styles/motion.css`, `data-chat-*` hooks in `ChatPage.tsx`,
`ChatHeader.tsx`, `ChatComposer.tsx` and `ChatMessageItem.tsx`, `src/versions/versions.ts`, `docs/design/v17-ux-audit.md` (§8).

## Where to see it on staging

Design picker → v17, signed in, at phone width: tap the light on Tonight (`/home?journey=tonight`) for the player; type
in Tonight's field for the chat.

## Goal, baseline, done when

- **Goal:** the two screens used most at night feel like the same room as Tonight.
- **Baseline:** v15's player (a bright cover photo, a 56px clock) and the chat with a bright gradient bubble.
- **Done when:** each decision names the moment it answers (audit §8), and play, pause and finish still work.

## Results

Done. The player has one light for Play and Pause, a 14px clock and no photograph.

## Verification

Types, lint, build and tests pass (two new tests). Driven in the built app at 402px: the light on Tonight opens the
player; Play starts the audio and the breathing; Pause stops the breathing and shows Finish; Finish opens the chat with
the after-chapter message; a typed question opens the chat with the soft bubble. No sideways scroll. Not checked:
desktop for these two, a real phone in a dark room, the deployed staging site.

## Commits

`b70128f`, and the commit that adds this file.

## Open questions

- The seek bar's track is faint on the night room; it uses the shared component.
- The sheets inside the chat, the Library and the desktop sidebar are still v16's.
