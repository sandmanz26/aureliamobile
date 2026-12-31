# J549 · Design v24: a chat row says its need with a mark

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J549 in `docs/WORK-JOURNAL.md` |
| **Update** | U423 (`7935567`) in `docs/UPDATE-LOG.md` |

## Original request

A screenshot of Progress with 100 chats. Translated: "Look at the chat block; I find it very plain. Not attractive, as if bare, with nothing in it. Try playing with icons. I have said I do not want AI-slop design, have I not."

## Interpretation and assumptions

- "Play with icons": give each row a sign that carries information, not decoration. The information a row has is its need (the plan it belongs to), whether that is the person's current plan, and whether a session was built in it.
- The six icons were chosen by the lead; where Create's feelings already use an icon for the same idea (moon, waves, brain, target) the same one is used.
- No new colour, size or radius: tokens only.

## What was done

**Design v24: a chat row says its need with a mark, and its session as a chip.** The product owner, with a screenshot of Progress (translated): “look at the chat block: I find it very plain, not attractive, as if bare with nothing in it. Try playing with icons. I have said I do not want AI-slop design.” The row was two lines of text in a bordered box. **Now:** each chat row opens with the mark of its need, one icon for each of the six needs (moon for sleep, waves for calm, a brain for a clear mind, a target for focus, a pulse for the body, a sun for energy; a speech mark for a chat with no plan), the same icons Create’s feelings use where they exist. The mark is neutral, and gold-tinted only on chats of the plan the person is on, so colour says one thing. The first words are semibold; the time is smaller; a session built in that chat is a small chip with a sound mark and the session’s name. The same marks are in the plan sheet (with one for “All plans”), so a plan and its chats are recognised by the same sign. Still one tap for the whole row; no new colour, size or radius outside the system.

## Files and pages

See the U423 row. Pages: Progress, Chats, the plan sheet.

## Where to see it on staging

Version 24: Progress ("Your chats"), the Chats page, and the "All plans" pill.

## Goal, baseline, done when

- **Goal:** a chat is recognised by its need before its words are read, and the list no longer reads as bare text.
- **Done when:** seen in the built app with 100 chats over six plans.

## Results

| | Before | Now |
| --- | --- | --- |
| A chat row | two lines of text in a box | a need mark, semibold first words, plan and state, the session as a chip |
| Colour in the list | none | a gold tint on the mark of chats in the person's own plan |
| The plan sheet | names and words | the same marks beside each plan |

## Verification

Typecheck and lint clean; the tests of `src/v24`, `src/v23` and `src/pages` pass (new: six different icons and two more for "no plan" and "all plans"; the tint only for the person's plan; the row is still one button and its words are unchanged). Built app at 402 x 874 with six plans and 100 chats: the five rows on Progress carried sleep, calm, sleep, regulate, sleep, with the tint on the three sleep rows; no sideways scroll; nothing past the screen edge inside a row; two pictures looked at (the list, the plan sheet). **Not checked:** the Chats page picture (taken, not looked at); desktop; 320 and 375px; a real phone; a screen reader (the mark is hidden from it on purpose, the words carry the meaning); the full test suite; CI.

Weak points, said plainly: rows are now 72 to 102px tall, so fewer fit on a screen than before; the meaning of each icon is learned, not labelled (the plan's name is beside it); whether this is "attractive" is the product owner's judgement, not something measured.

## Commits

`7935567` (code), then the records commit.

## Open questions

- Should the same need marks be used elsewhere (the opened chat's plan line, Create's next-chapter card, Me)?

## Related documents

`docs/requests/J548-v24-progress-scales-no-auto-checkin.md`.
