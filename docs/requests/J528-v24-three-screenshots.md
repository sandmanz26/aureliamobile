# J528 · Design v24: three fixes from screenshots

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J528 in `docs/WORK-JOURNAL.md` |
| **Update** | U403 (`1945233`) in `docs/UPDATE-LOG.md` |

## Original request

Three screenshots of design 24 on staging, translated: "1: in v24, how do I skip? 2: it feels odd that so many items are sent before anything has happened; what is your logic, especially the apply changes part? 3: why does clicking Connect open a bottom sheet that shows what is already there?"

## Interpretation and assumptions

Each was unclear, so one question each was asked before building. The answers, translated:

| Screen | Answer |
| --- | --- |
| 1 | "When I play, it cannot be sped up, so how do I test it to see the result?" |
| 2 | "Give some predefined input; you can put it in a modal first, when the person starts typing." |
| 3 | "Do not show the ones already there. Like sharing on a phone: a few options are given, and to see more you tap More, which shows the ones not there yet." |

- "A few" is three apps not yet connected, after the connected ones (an assumption; `FEW_SOURCES`).
- The predefined inputs are Create's eight feelings, because their sentences already have answers of their own in the chat's rules.

## What was done

**Design v24: three things the product owner found on staging, by screenshot.** (1) Progress, the chapter card: “how do I skip?” Asked back, it meant: a playing chapter cannot be sped up, so its result cannot be tested. **Finish now** added under Pause on the chapter screen: it ends the chapter and the check-in follows (as Finish does on design 23’s player); `?speed=30` still runs one faster. (2) Chat: “help me” was answered with a whole first session, a card “Apply changes (3)” and more. Said honestly: the chat is fixed rules, not an AI; any first message the rules do not know is read as a request for a first session, and “help me” is not a line the safety screen catches. Asked for: ready-made inputs, in a modal when the person goes to type. **`StartersV24`**: going to type the first message opens, once, Create’s eight feelings as first messages (each a sentence the rules answer on their own), the help row and “Type my own”. (3) Data sources: Connect opened a sheet repeating the list on the page. Asked for: like a phone’s share sheet, a few options on the page and More for the ones not there. The page now shows connected apps and three more; **More** lists only the others; a row’s + connects that one app. All on design 24 only. **Not changed, said to the product owner:** the daily check-in sheet still opens over the chat after a reply (design 8’s, in every design); the safety screen’s patterns; the chat’s rules.

## Files and pages

`src/v24/StartersV24.tsx`, `src/v24/ChapterV24.tsx`, `src/v24/j528.test.tsx`, `src/components/chat/ChatComposer.tsx`, `src/components/wellness/DataSourcesV6.tsx`, `src/pages/ChatPage.tsx`, `src/pages/WellnessPage.tsx`, `CLAUDE.md`.

## Where to see it on staging

Version 24. Chat: open a new chat and tap the text field. Chapter: Play a chapter, then Finish now. Data sources: Progress → Data sources.

## Goal, baseline, done when

- **Goal:** a chapter's result can be reached without waiting; a first message gets an answer that fits; Connect does not repeat the page.
- **Baseline:** the three screenshots.
- **Done when:** each is seen working in the built app at 402px.

## Results

| Screen | Before | Now |
| --- | --- | --- |
| Chapter | Pause only | Pause and Finish now; the check-in follows |
| Chat, first message | free text; "help me" got a first session and three changes | eight ready-made messages, the help row, Type my own, offered once |
| Data sources | seven rows, and Connect listing the same again | connected apps and three more; More lists only the other four; + connects one app |

## Verification

Built app at 402 x 874, signed in, design 24: the sheet opened with 8 choices on the first tap in the field and not on the second; "Hard to sleep" sent "I can't sleep well." and got that rule's own answer; Data sources showed 3 rows, More listed the other 4, a row's + opened that app alone; Finish now took a playing chapter to its end. No sideways scroll on any of the eight pictures; four looked at. Typecheck and lint clean; 74 tests in the touched folders pass (5 new). **Not checked:** the full test suite, CI, a real phone, a screen reader, 320 and 375px, desktop.

## Commits

`1945233` (code), then the records commit.

## Open questions

- The daily check-in sheet still opens over the chat after a reply (design 8's behaviour). Remove it on v24?
- The chat stays fixed rules until the backend carries a model; "help me" typed by hand still gets a first session.
- Finish now counts the chapter as played. Should a chapter ended in its first seconds count?

## Related documents

`docs/requests/J524-design-v24-finished.md`, `docs/design/v24-feedback-plan.md`.
