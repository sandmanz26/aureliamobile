# J524 · Design v24 finished

| | |
| --- | --- |
| **Date** | 2026-12-29 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J524 in `docs/WORK-JOURNAL.md` |
| **Update** | U401 (`ea5a283`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Finish v24."

## Interpretation and assumptions

J523 built six packages of the plan whole, three in part, and left three out. "Finish" is read as: build everything the plan still lists, close the three weak points J523 named, and leave out only what cannot be done properly, each with its reason. No question was asked; the decisions below were made by the lead and are open to change.

| Decision | Why |
| --- | --- |
| The dock shows on a phone of 740px and taller only | on a shorter phone it sat over the Create field, and the card at the top is in thumb reach there. A rule of height, not of scrolling: a first version tied to scrolling made the page jump by a button's height |
| Recent's rows are not shown in v24 | they are catalogue sessions shown as the person's own conversations |
| Others shows its empty state in v24 | the figures were examples; a label does not make them the person's |
| In the check-in: no promise about the next chapter, no "most people notice a change after a few days in a row", no example heart-rate reading | invented claims; design 8's own reminder there is replaced by v24's |
| The reminder is not asked after a check-in of 1 or 2 | nothing there should ask for the next one; it is asked after the next chapter instead |
| After a check-in of 1 or 2 the help row comes first | design 18's rule, the same row and words |
| With words typed on Home before sign-in, Welcome still leads to the chat | the sentence would otherwise be dropped |
| A chapter reached any other way than the tap opens paused | coming Back to the address started the next chapter by itself in the first walk |
| Design 8's six goals read as the brain's four plans | J523's assumption, unchanged, for the clinical lead |

## What was done

**Design v24 finished on staging.** The product owner (translated): “Finish v24.” What J523 left is built, in design 8’s parts: **Welcome ends on the first chapter** (the goal picked there is the plan’s goal; Skip is at the bottom at 48px on a phone); **Play in thumb reach on Create** on a phone of 740px and taller, with the floating ask not shown beside it and never over a thing to tap that v24 marks; **something for right now** (three minutes, does not count as a chapter) and **the reminder** asked once after the first chapter and changeable in Me; **help in the chat’s menu** and first after a low check-in; **plain words** (what a chapter is, “Made by me” and “Played by me”, one sentence from the chat after 22:30, nothing “in a row”); **nothing invented shown as a fact** in v24 (Recent’s sample rows, the example figures under Others, the claims in the check-in, category counts, the outcome figure in Sessions); a **contrast test**. Three weak points closed: a chapter runs on its own clock with or without a recording and starts only from a tap; the 60 pixels on Home in the layout comparison are the unread dot on the Me tab, a race in the comparison script (the build of `23e1847` compared with itself shows it); the walk starts at Welcome. Designs 1 to 23 unchanged (29 screens at 402px, 0 pixels). Measured: v24 colours 99%, text on the scale 77%, spacing 98%, tap targets under 44px 0 of 143. Left out, with reasons: moving the community row behind a link, the chat’s own Begin for other sessions, anything clinical, and design 8’s secondary text colour (about 4.2 to 1 on white, under AA: a token, recorded by a test, not changed).

## The eight items

| # | Item | Result |
| --- | --- | --- |
| 1 | W6 reach and order on Create | Done. At 375 × 667 the floating ask no longer sits over Play (it hides over any marked thing to tap). The community row is not moved behind a link (left out: a design decision) |
| 2 | W7 plain words | Done; the copy checklist is below. The community cards' own words are unchanged (no reviewed wording to reuse) |
| 3 | W9 one onboarding | Done, Skip at the bottom at 48px |
| 4 | W2 help in the chat's menu | Done; also first after a low check-in |
| 5 | W10 something for right now, the reminder | Done |
| 6 | W8 remaining invented claims | Done for Recent, Others, the check-in, category counts, the Sessions figure. Still sample content: the Sessions list itself and the community row's sessions |
| 7 | W12 contrast | Done; one pair of design 8 is under AA and is recorded, not changed |
| 8 | Three weak points | Done: the chapter's own clock, the cause of the 60 pixels, the walk from Welcome |

## Copy checklist (natural-conversation, checklist §5), line by line

Every line v24 newly shows. "Reused" means the wording was already reviewed in the design named.

| Line | Where | Origin | Result |
| --- | --- | --- | --- |
| "One tap. It helps choose your next chapter." | under "How do you feel now?" | new | Pass. True (the answers steer the next pick), no promise (NN2); one question with its scale (T2, C4) |
| "Thank you for saying so" / "… is a real answer. Nothing to fix right now, and this chapter still counts." | after a check-in of 1 or 2 | reused, design 18 | Pass. Reflection first, no cheer, no push (C8). The help row is first and the reminder is not asked there |
| "Noted, as it is" / "Okay is a real answer. Small and regular is what moves it." | after a 3 | reused, design 18 | Pass, with a note for the clinical lead: "is what moves it" is close to a claim |
| "Good. Keep that with you" / "Let it be as easy as it is. Nothing more to do for now." | after a 4 or 5 | reused, design 18 | Pass. Affirms the person, not the app |
| "Want a reminder for the next one?" · the times · "No thanks" | after a chapter, once | reused, design 20 | Pass. The chips answer the question (C5); no time-of-day word (C7) |
| "A reminder at {time} is in your calendar file. Open it to add it." | after a time is tapped | reused, design 20 | Pass |
| "Reminder" · "Every day at {time}" · "None" · "A new time gives a new calendar file. Remove the old one in your calendar." | Me | reused, design 20 | Pass |
| "Something for right now" · "What is it right now?" · "Cannot sleep", "Thoughts racing", "Tense" | Create | reused, design 20 | Pass. One question, its answers as rows (C5). Not shown on a day with risk (NN1) |
| "3 minutes, line by line. It does not count as a chapter." · "Right now · 3 min" · "That is it. Nothing more to do." | the sheet and its player | reused, design 20 | Pass. No outcome promised |
| "Play chapter N" · "Carry on with chapter N" | the dock | reused, v24 (J523) | Pass |
| "A chapter is one short practice." | the first chapter's card, once | new | Pass. Plain, no internal name (NN4: "chapter" is the app's own word on every screen), no promise |
| "Need someone now?" | the chat's menu; after a low check-in | reused, designs 13 to 24 | Pass. Opens the help page unchanged (NN1) |
| "Made by me" · "Played by me" | Sessions | reused, design 16 | Pass |
| "See my first chapter" · "Pick a goal first" · "Your plan starts from this. Tap anything to change it." | Welcome's last step | new | Pass. Says what the button does; no promise |
| "Skip for now" | the bottom of Welcome | reused, design 16 | Pass |
| The chat's answer after 22:30: its first sentence only | the chat | rule, nothing reworded | Pass (near sleep: short, lets the person rest) |

No line has an exclamation mark, a therapy word, praise of the app, or "in a row" (a test reads every v24 file for these). Each was read on the built screen at 402px. The calendar file's text is design 8's own (`reminderIcs`), unchanged. NN3: v24 shows no example figure, so there is no label to keep. Not checked by a person other than the lead.

## Files and pages

`src/v24/{MoreV24.tsx,words.ts,finished.test.tsx,ChapterV24.tsx,chapter.ts,NextChapterV24.tsx,CareV24.tsx}`, `src/components/wellness/ChapterCheckIn.tsx`, `src/components/chat/ChatHeader.tsx`, `src/components/ui/{Chip,SessionGridCard}.tsx`, `src/pages/{HomePage,OnboardingPage,ProfilePage,SessionsPage,ChatPage}.tsx`, `src/v15/AskFabV15.tsx`, `src/v23/{ProgressHomeV23,OthersV23}.tsx`, `src/styles/motion.css`, `src/versions/versions.ts`, `public/versions/v24/`, `docs/reports/ui-battle/capture.mjs`, `docs/design/v24-feedback-plan.md`, `CLAUDE.md`.

## Where to see it on staging

The version picker → Version 24. A new browser: sign in, Welcome, pick a goal, "See my first chapter". `?speed=30` on the chapter's address runs it faster.

## Goal, baseline, done when

- **Goal:** v24 whole: nothing of the plan left waiting that can be built properly.
- **Baseline:** J523: three packages out, three in part, three weak points.
- **Done when:** the eight items are done or left out with a reason; the walk from Welcome passes at five sizes; designs 1 to 23 are unchanged; the measurement holds (colours 99%, type 70%, spacing 97%, no small tap target).

## Results

| Five screens | Design 8 | v23 | v24 |
| --- | --- | --- | --- |
| Colours from the system | 96% | 97% | 99% |
| Text on the type scale | 52% | 64% | 77% |
| Spacing on the scale | 96% | 97% | 98% |
| Radius on the scale | 100% | 100% | 100% |
| Tap targets under 44px | 18 of 54 | 15 of 57 | 0 of 143 |

v24's two other screens: Welcome colours 85%, text 46%, spacing 100%, 0 of 2 small; the chapter colours 100%, text 100%, spacing 95%, 0 of 2 small. Welcome is design 8's own screen (the same figures as design 8, except the Skip line, which v24 puts on the scale).

Frozen layouts at 402px, the new build against a build of `23e1847`: Create, Discover, Progress, Me and Chat of designs 8, 15, 21 and 23, and Welcome, Sessions and Settings of 8, 15 and 23: 0 pixels on all 29 screens.

**The 60 pixels.** The first comparison showed 60 pixels on Home in all four designs, an 8 × 8 box on the Me tab: the unread dot, there on one side and not on the other. The build of `23e1847` compared with itself shows the same 60 pixels, so it is not a change. Cause: the comparison script visits Notifications for 600 ms before each screen, and that lazy page sometimes has not loaded by then on the first screen, so the dot is not yet cleared. With 1.5 s there every screen is 0. This is the "60 px in an 8 × 8 box" J523 saw on design 21.

## Verification

`npm run typecheck` and `npm run lint` clean; `npx vitest run --maxWorkers=2`: 303 files, 2,317 passed, 1 skipped. The built app, signed in as a new person, from Welcome, by script, at 320 × 568, 375 × 667, 393 × 852 (a phone's user agent, touch), 402 × 874 and 1440 × 900, and once at 402 with reduce-motion: Welcome (Skip at the bottom, 48px, on a phone) → a goal → "See my first chapter" → Create with chapter 1; one tap plays (the dock at 393 and 402, the card's own button at 320, 375 and 1440); the cue line, "5 min left", it ends by itself; the check-in; a word; the reminder (a calendar file is downloaded, "A reminder at 9:30 pm …"); two health notes; Done; Progress; the next morning the night question and "The same as last time"; Shorter gives 3 minutes; stopped half-way, Create says "Carry on with chapter 2"; something for right now (three choices, it ends, the chapters counted stay 1); Me (the reminder row and its times); Sessions; a risk sentence in the Create field, the chat, the floating ask and the journal line after a chapter each opened the help page, the line was not kept, and that day no chapter, dock or right-now link is offered; the chat's menu row opens the help page; after a low check-in the help row is there and the reminder is not asked; coming Back to the chapter's address leaves it paused. No sideways scroll and no thing to tap under the floating ask on 21 screens at each size. Read in a browser without a paused clock at 320: the floating ask hides while it would sit over "Good" on the night question (a picture taken under the paused clock shows it a frame late). Health filter: every single note and every pair, for right-now practices and for chapter picks (unit tests). Pictures looked at, as sheets: all 21 screens at 320, 375 and 402, the reduce-motion run, the first 11 at 393 and all at 1440 from the run before the last two small changes, and the before / after sheet. Not done: a real phone, a screen reader, a person other than the lead reading the copy.

## Commits

`ea5a283` (code), then the records commit.

## Open questions

- The clinical lead: the goal-to-plan table, and every health and help wording, "Small and regular is what moves it" included.
- The community row behind a link, and a real list of the person's own sessions and conversations: design decisions.
- Design 8's secondary text colour is under AA on white: change the token, or accept it?
- A blind comparison of design 8, v23 and v24, if wanted.
- A story for `Chip`'s `roomy` on the `storybook` branch.

## Related documents

`docs/design/v24-feedback-plan.md` (sections 6 and 7), `docs/requests/J523-design-v24.md`, `.claude/skills/natural-conversation/checklist.md`, HANDOFF §2 rule 20.
