# Design v19: audit of v18, and what changed (J504, U388)

The product owner asked for the next version: iterate the UI again, fix it, improve the UX. v19 is **v18 plus the
changes below**. v1 to v18 and production are unchanged. Staging only (`RELEASES.uiV19`).

This is an expert review of the running v18 with counts from the app and from the brain's own tests. **It is not user
research: no real person has used v19.**

## 1 · What was wrong in v18

| # | Finding | How we know |
| --- | --- | --- |
| A1 | **Eight practices in a fixed rotation.** The AI brain knows 74 kinds of practice; the app played 8, the next one each night, whatever the person had answered. | `src/v18/practice.ts`: `ROTATION`, `done % list.length` |
| A2 | **A practice was never repeated.** A new kind every night, so nothing could become familiar, and nobody could say after one try whether it suits them. | same |
| A3 | **A practice that left someone heavy came back all the same**, a few nights later. There was no way to say "not for me". | same; the after-screen had one button |
| A4 | **The plan ended by counting.** "Arrived" was chapter 42, whatever the check-ins said. A person could reach "good sleep" having felt heavy every night. | `src/v15/milestones.ts`, `m5` |
| A5 | **The health answer could never be changed.** Asked once at Start; a pregnancy ends, a knee heals, somebody taps "Rather not say" in a hurry and stays on the short list for good. | named as a weak point in J498 |
| A6 | **Four health notes.** Nothing for people who cannot walk far, who get panic attacks, who hear or see badly. The brain has lines for all of them. | `HEALTH_CHOICES`; brain v5 `alt` lines |
| A7 | **The page behind the Library tab was called Discover.** | J503's own weak-point list |
| A8 | **Today named the practice, not why this one.** | screen |

## 2 · What v19 does

| # | Now | Where |
| --- | --- | --- |
| A1 | The practice comes from **brain v6**: 40 guided practices across the four plans, in three steps, with the scripts' own lines. A file in the app, no AI and no network. | `src/v19/brain.ts`, `brainPack.json` |
| A2 | **The same practice up to three chapters running**, then another kind. | the arc, `chapterFor19` |
| A3 | A practice that left the person **heavy twice rests for seven chapters**; one that left them **lighter twice comes back every third chapter**. After a chapter: **"This one is not for me"**, which rests it too. After two heavy check-ins the next chapters are three minutes and ask nothing, and the plan does not move up a step. | same; the player's after-screen |
| A4 | **Journey shows where it stands**: step 1, 2 or 3, how many of the last seven chapters left the person lighter, what works for them, what is resting. "This has changed" is said when five of the last seven were lighter, and not before the second step. Never for counting. | `StandingV19`, `flipState19` |
| A5 | **Health notes are a row in Me**: it says what is kept and opens the same question. | `HealthNotesV19` |
| A6 | **Eight notes**, as chips. The practices say the line for the note: hands instead of feet, something to hear instead of something to see. | Start, `practice19` |
| A7 | The page is called **Library** on the phone too. | `ExplorePage` |
| A8 | **One line under the practice says why**: a first easy one, the same as last time, it left you lighter before, short after heavy days. | Today |

## 3 · Measured

| | v18 | v19 | How |
| --- | --- | --- | --- |
| Guided practices the plans can play | 8 | **40** | `PRACTICES` against the pack |
| Health notes | 4 | **8** | |
| Chapters picked like the brain picks them | (no brain) | **33,600 of 33,600** | four plans × ten health states × four lengths × five answer patterns × 42 chapters (`brain.test.ts`) |
| With two or three notes: a pick the brain does not allow | (not checked) | **0** | 84 pairs and triples × plans × steps × lengths |
| Chapter length against what it says | exact | **exact**, no pause over 52 s | every practice, every length |
| The first screen of Today | 874px | **874px** | the reason is one line; the ask field stays in sight |
| Sideways scroll, 402px | 0 | **0** | twelve screens |

## 4 · Roast log (what a look at the running app found)

| # | Found | Fixed |
| --- | --- | --- |
| R1 | The eight health chips were on the **goal** question, not the health question: an edit had landed on the first list in the file. Types, tests and lint were all green. | Moved; found only because the first screen was looked at. |
| R2 | The reason under the practice wrapped to two lines and pushed the ask field under the tab bar. | Shorter words, one line, 4px less above the buttons. |
| R3 | "1 of 1 chapters so far left you lighter." | "1 of 1 so far left you lighter, after 1 chapter." And for none: "Not lighter yet, after 3 chapters." |
| R4 | A review sample (`?journey=…`) had check-ins but no kinds, so Journey showed nothing under "Works for you". | A sample's chapters get the kinds the brain would have picked. Only for example records, and the card carries the Example label. |
| R5 | A pack built without the hour offered "look at something big, go to a window" in a sleep plan as if it were day. | The sleep plan's lists are the brain's lists for 22:00. |

## 5 · Weak points

- **No real person has used it**, and nobody listened to a whole chapter by ear.
- **Every size is ours**: three in a row, seven chapters' rest, five of seven. Not from a study; a clinician has not reviewed them, nor the 29 new scripts.
- **With a pain note the sleep plan opens with gentle movement.** That is the brain's own order for pain; whether it is right at bedtime is the clinical lead's call.
- **The chat still talks about v18's eight practices.** Today and the chat can name different practices for the same night.
- **The background sound is still a twenty-second loop**, and there is no recorded voice.
- A chapter can be **shorter than the minutes chosen** when its script cannot fill them (a two-to-five-minute practice in a ten-minute plan). The screen says the real length.
- Chapters played **before v19** have no kind, so "Works for you" starts empty for someone who switches from v18.
- "Changed" is read from **self-report only**.

## 6 · On a computer (U389)

v19 carries v18's desktop layout (J503) and adds three rules of its own in `src/styles/desktop.css`, all inside a
1024px query and naming version 19: where the plan stands sits in the left column of Journey, under the person's line
(it had landed on top of the path card); the quiet line after a chapter is centred; the health sheet is a centred
dialog. Looked at 1440 × 900 and 1024 × 768, eight screens each: no sideways scroll, Today and Journey fit one screen.

![Today](v19/desktop-today.webp)
![Journey](v19/desktop-journey.webp)
![Health question](v19/desktop-health.webp)
![After a chapter](v19/desktop-after.webp)
![Health notes in Me](v19/desktop-me-sheet.webp)

Not done: Welcome is still one 520px card, and Me and Sessions leave the lower half empty on a 1920px screen (both
named in J503).

## 7 · Found on a real phone (J505, U390)

The product owner opened v19 on an iPhone and sent a capture: "the navbar is a mess". Every check until then was a
402 × 874 Chromium window.

| # | Found | Cause | Fixed |
| --- | --- | --- | --- |
| R6 | The bar sat on the home indicator and the screen's rounded corners. | `index.html` never asked for `viewport-fit=cover`, so `env(safe-area-inset-bottom)` was 0 in Safari, although the bar adds it. | The viewport asks for it; the bar, the room under the page and Today's height include the inset. |
| R7 | The first pill hugged the left edge (8px away) and looked oversized. | The pill was as wide as its tab minus 16px, from the screen edge. | Tabs inside an 8px gutter; the pill centred on its tab, at most 76px wide. |
| R8 | The labels were on two baselines. | Icons of 22px and 24px, each centred with its label. Measured: 748 / 749 / 749 / 748. | Every icon in a 24px box. Measured: 749 / 749 / 749 / 749, at 320 to 430px. |
| R9 | A white slab with a grey line under a cream page. | The bar kept the old versions' surface colour. | The page's cream, a warm hairline. |
| R10 | On a 667px-tall phone "Rest well" was cut off after a chapter. | A 148px light in a fixed-height screen; v19 added one more line. | The light is 92px under 720px tall, and that screen can scroll. |

![393px, before above, after below](v19/navbar-393-new.webp)
![With a 34px home-indicator inset, before left, after right](v19/navbar-393-inset.webp)

Not seen in real Safari: the inset was emulated in Chromium. On real phones Today is taller than the screen once the
browser's own bars and the inset are taken off, so the ask field is reached by a short scroll. The floating review pen
in the capture is the staging annotation tool, not part of the app.
