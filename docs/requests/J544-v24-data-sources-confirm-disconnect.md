# J544 · Design v24: ask before disconnecting a data source

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J544 in `docs/WORK-JOURNAL.md` |
| **Update** | U418 (`40b3254`) in `docs/UPDATE-LOG.md` |

## Original request

With a screenshot of the sheet shown after a source is connected. Translated: "I do not understand how you think; you must fix this, it is already very bad and a mess. And as head of design your result is poor too. You must fix it, remember it and not repeat the same mistakes. 1. In data sources, if you disconnect, that will surely affect the result, so why does it just disappear when a person unchecks it? There should be an alert first. 2. In the screenshot, as head of design, how can you put two identical icons in one place. 3. I am still not satisfied with the Discover result. You must study the design taste of large products, how they design, and apply that to ours. Do not rely on changing a radius or a background; that is rubbish. Study the taste of famous products, for example Apple. Not to copy, but to learn their fundamentals. Do it with several agents."

## Interpretation and assumptions

- Points 1 and 2 are this entry. Point 3 (Discover) gets its own entry: a study first, then a design, then a critique.
- The question before a disconnect is on design 24 only (older designs' layouts are frozen).
- The words in the question say only what the code does: nothing is deleted, because nothing is read from a device yet.

## What was done

**Design v24: ask before disconnecting a data source; no repeated icon or name in the connected sheet.** The product owner, with a screenshot of the connected sheet (translated): “I do not understand how you think; you must fix this, it is very bad and a mess, and as head of design your result is poor too. Fix it, remember it, and do not repeat the same mistakes. 1. In data sources, a disconnect surely affects the result, so why does it vanish the moment a person unchecks it? There must be an alert first. 2. How can you put two identical icons in one place. 3. I am still not satisfied with Discover: study the taste of large products such as Apple, their fundamentals, not to copy; do not just change a radius or a background.” Asked for several agents. **Done here (1 and 2), by a second agent, checked by the lead:** on design 24 a tap on a connected source’s check opens a question first (“Disconnect Apple Watch?”, what stops, what stays, Keep connected as the safe answer with focus on it, Escape and a tap outside keep it connected). In the connected sheet the permission card carries a shield in place of the source’s icon a second time; the title says “Connected” in place of the source’s name a third time; a line that said data had been pulled in, above a note that nothing is read yet, now says what Aurelia will use; the last button says Done, not Next. **Discover (3)** is a separate entry: a study of the fundamentals first, then the design.

## Files and pages

See the U418 row. Page: Progress → Data sources on design 24.

## Where to see it on staging

Version 24, Progress, Data sources: connect an app with +, then tap its green check.

## Goal, baseline, done when

- **Goal:** nothing that changes what the person gets happens on one stray tap; the sheet says each thing once.
- **Done when:** the question appears before a disconnect and both answers work, in the built app.

## Results

| | Before | Now |
| --- | --- | --- |
| Tap on a connected source's check | disconnected at once | a question; Keep connected is the default |
| The source's icon in the connected sheet | twice | once; the permission card has a shield |
| The source's name in the sheet | three times | once in the card, once in the question |
| The sheet's first line | "We've pulled in your data…" over "nothing is read yet" | "This is what Aurelia will use from it." |
| The last button | Next | Done |

The question's words: "Disconnect Apple Watch?" / "Aurelia will stop using your sleep summary when it talks with you. Your plan and your check-ins stay as they are. You can connect it again at any time." / Keep connected, Disconnect.

## Verification

By the agent, in the built app at 402 x 874: + on a source opened the sheet titled "Connected" with one permission mark and "Done"; the check opened the question with focus on Keep connected and the app still connected; Keep connected and Escape left it connected; Disconnect disconnected; both buttons 48px; no sideways scroll. By the lead: typecheck and lint clean, 26 tests pass (7 new), and both pictures (the sheet, the question) looked at. **Not checked:** the sheet for sources other than the one driven in a browser (the test covers the one in the screenshot); several apps connected at once; the tap-outside cancel and the return of focus in a browser; desktop; 320 and 375px; a real phone; a screen reader; the full test suite; CI. Whether the chat's opening message really reads the connected sources on design 24 was not confirmed; the question's "when it talks with you" rests on that code path. Left as it is: the green check is still the control that disconnects, which is unclear as a control.

## Commits

`40b3254` (code), then the records commit.

## Open questions

- Should a connected row get a plain "Disconnect" control in place of the check?

## Related documents

`docs/requests/J528-*.md` (Data sources shows connected apps and three more).
