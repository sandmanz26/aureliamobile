# Design version 18: an audit of version 15, and what was built from it

J489 / U376, 2026-12-24. Staging only (`RELEASES.uiV18`). Code: `src/v18/`.

**What this is.** The product owner asked for a version 18 that starts from an audit of version 15 alone, improves it
as far as possible while staying on brand, and leans on animation, effects, interaction and UX, with sound if it can be
made at no cost and safely. Each update was to be criticised hard ("roasted") and improved. This document is the audit,
the design reasoning, the sound rules and the roast log.

**What this is not.** No real user was observed. The findings are an expert review of version 15's screens and code,
read as a head of product, head of brand, head of design, senior UX designer and a psychologist would. Every number
below is a measurement of the built screens, not of people.

**Built on version 15.** Version 18 inherits versions 13 to 15 and nothing from 16 or 17
(`src/versions/inherits.ts`), with one exception: the 44px tap-target rule from version 16, because it is an
accessibility floor, not a design choice.

---

## 1 · Who it is for

Someone with a wellness problem: sleeping badly, wound up, worried or low. They open the app tired, often in bed,
often with one hand, with little energy to read or choose. What that means for design:

| Their state | What it asks of the screen |
| --- | --- |
| Tired, low working memory | One thing to do per screen. Short sentences. No choice that can wait. |
| Wound up (high arousal) | Slow motion, low contrast changes, nothing sudden, nothing that flashes or counts down. |
| Worried, self-critical | Nothing graded. A missed night or a low feeling is met, never scored or corrected. |
| Low (little reward felt) | Small, warm acknowledgement of what they did. No fireworks they cannot feel. |
| In control of very little | Their own pace: every guided thing can be stopped at once, every answer can be declined. |
| Possibly at risk | Help is in the same place on every screen of the journey. |

## 2 · What the audit of version 15 found

| # | Screen | What version 15 does | Why it is a problem for this person |
| --- | --- | --- | --- |
| B1 | Create, with a plan | The plan is one card at the top of a page 1,797px long, above a slogan, a prompt box, feeling chips and a Recent list. | No single focus. The thing they came for has the same weight as marketing copy. |
| B2 | Start (`/start`) | Three static forms. A tap jumps to the next one with no sign the answer was taken. The plan appears as a list. | The one moment a plan is made for them has no weight. Nothing shows the app listened. |
| B3 | Player, the end | Finish opens the chat with a typed sentence ("I finished chapter 3…") and the chat answers with "Apply changes" and "Connect a source". | The check-in is the one thing the whole plan is read from, and it is lost in a conversation about something else. The chapter has no ending. |
| B4 | Milestone | A bottom sheet with a tick, the same shape as every other dialog. | For someone who feels little reward, the one earned moment is indistinguishable from a settings prompt. |
| B5 | Path | A checklist of five rows, one tap away from Progress. | A list reads as tasks to complete. It does not show distance, or where they are. |
| B6 | Coach moments | Six different moments (tonight, missed, stall, streak, done, start) in one identical card. | "Welcome back, no catching up needed" and "three nights in a row" look the same. The tone is only in the words. |
| B7 | Ask button | A gold button floats over the bottom-right of every screen. | It covers content (measured: it sits on the Data sources row on Progress) and competes with the screen's own action. |
| B8 | Feel | The only response to a tap is a 2% shrink. No sound, no touch, nothing breathes. | The product teaches slow breathing and calm, and the interface does none of it. It tells; it never does it with them. |
| B9 | Words | "Create", "Discover", "Progress": names of features. "5 milestones", "42 chapters": numbers with no picture. | They have to translate the app's structure into their own evening. |
| B10 | Player, the look | A night-sky photograph and a large countdown. | Used lying down with eyes mostly closed; a large clock to watch keeps people awake. |

Measured on the built screens at 402 × 874 (the same script for both versions, `?journey=tonight`):

| | Version 15 | Version 18 |
| --- | --- | --- |
| Create / Today, page height | 1,797px | 880px |
| Actions on the first screen | 9 | 8 |
| Of those, under 44px tall | 6 | 0 |
| Words on the first screen | 60 | 50 |
| Taps from Finish to a saved check-in | not on a screen of its own | 2 |

The number of actions barely moved, and that is honest: version 18 is not "fewer buttons". It is one focus, one screen,
and every action large enough to hit.

## 3 · The idea: Aurelia as one living light

The brand already has a sun: the gold gradient (#FFE682 → #F2B705 → #FF881B) on white and off-white, with espresso ink
and Mulish. Version 18 makes that sun the one character of the app:

- It **breathes**, four seconds in and six out. That ratio (a longer out-breath, about six breaths a minute) is the
  pattern slow-breathing practice uses to settle the body. It is the same in the home, the player and the guided minute.
- It **answers**: a tap sends one ring of light out of it, at once.
- It **has a state**: full when there is a chapter to play, resting when tonight is done, softer after nights away,
  with small lights around it for nights in a row (company, not a count to defend).
- It **leads**: one slow minute of breathing, and the feeling scale after a chapter.

Five rules every screen was held to:

1. **Motion means something.** An animation either shows a state (lit, next, breathing in) or answers a tap. Nothing
   moves for decoration alone, except the slow light in the background and a little dust in it.
2. **Slow is the default.** The quickest answer is 160ms; everything that is not an answer takes 400ms or more.
3. **Nothing is graded.** No red, no sad face, no score, no streak that breaks. A heavy night makes the sun dimmer and
   smaller, never a different colour.
4. **Their pace.** Breathing stops on one tap. The check-in can be declined. Sound has one switch.
5. **Less motion on request.** With the phone's Reduce Motion setting every animation stops and each state still reads
   (`v18.css`, last block). The dust is not drawn at all.

## 4 · What was built, by finding

| Finding | Version 18 |
| --- | --- |
| B1 | **Today** (`TodayV18`): what Aurelia says now, one sun to tap, and the plan as a road. One screen. |
| B2 | **Start** (`StartV18`): an answer lights up for 420ms before the next question slides in. Minutes are three suns of growing size. The plan is put together in front of the person: five lights come on one after another, a note each; tap a light to read it. |
| B3 | **The chapter lands in the player** (`PlayerV18`): Finish → How do you feel now? on one scale, nothing pre-chosen → what the chapter did (the stretch to the next light fills) → Rest well. A heavy answer is reflected in the person's own word and help is offered. |
| B4 | **A light comes on** (`MomentV18`): the screen warms, the sun blooms once with three slow rings, five soft notes climb. No confetti. |
| B5 | **The road** on Today (a dot per chapter, a light per milestone, tonight in view) and **the trail** on Journey (five lights on a line that draws itself as far as they have come). |
| B6 | The sun's state follows the coach moment (`sunMood`); nights in a row are small lights around it. |
| B7 | No floating button. Asking is a field at the end of Today and Journey (`AskV18`). |
| B8 | Sound and touch (§5), the breathing sun, a guided minute (`Breathe first · 1 min`). |
| B9 | Tabs: Today, Library, Journey, Me. The plan's numbers have a picture (the road). |
| B10 | Dusk: espresso and warm light, no photograph, a small clock, the sun as Play and Pause. |

Not changed in version 18 (they keep their version 15 screens): Library, Me, the chat, the views behind Journey, Welcome.

## 5 · Sound: made in the browser, free and safe

**Cost and licence.** Every sound is drawn by the browser's own Web Audio API from sine waves. There is no audio file,
no library, no service and no licence: nothing is downloaded, nothing is paid for, nothing is sent anywhere, and it
works offline. `src/v18/sound.ts` is about 170 lines.

**The rules** (each is tested in `src/v18/v18.test.tsx`):

| Rule | Why |
| --- | --- |
| A sound only ever answers the person's own tap. Never on load, never as a reminder. | An unexpected sound is a startle, and a startle is the opposite of the product. Browsers also block sound before a tap. |
| Every note is on one five-note scale (C major pentatonic). | Any two notes together are consonant, so no combination can sound wrong or tense. |
| Nothing starts abruptly: the fastest fade-in is 12ms, most are 14 to 50ms. | No click, no beep. |
| Every note is quiet: at most 0.12 of full scale before a 0.6 master. No note's own pitch is above 800Hz. | Phone speakers are harsh up high; quiet and low is soft. |
| One switch, on every v18 screen that makes sound, remembered in the browser. It also turns off touch. | Their pace. |
| Everything stops when the tab is hidden. | Nothing keeps playing in a pocket. |

**The sounds.** A tap (tab change), a choice (two notes), a step, begin (a soft chord), the five lights (five climbing
notes), the five feelings (five neighbouring notes, so sliding along the scale is a little melody), rest (three notes
down), arrive (five slow notes for a milestone), and the breath (a tone that rises for four seconds and falls for six).

**Touch.** On phones that support it (Android; iPhones ignore the call) a choice gives a 6 to 16ms vibration.

**Decided (the product owner, 2026-12-24, J490): sound stays on by default.** A sound only follows the person’s own tap, the phone’s silent switch and volume apply, and the switch is on every v18 screen that makes sound. The default is the fallback of `readJson` in `sound.ts`; a test holds it.

## 6 · The roast log

Each update was criticised after it was built and seen on a 402px screen, then fixed. What was wrong is kept here on
purpose.

| # | Update | The roast | What changed |
| --- | --- | --- | --- |
| R1 | Sun: tap to play, hold to breathe | One control with two meanings, and one of them hidden. A tired person will trigger the wrong one. | The sun is only the action. Breathing is its own labelled chip. |
| R2 | Plan reveal as a "building your plan" step | A pretend loading screen is theatre, and a little dishonest: nothing is being computed. | No extra step. The plan screen itself assembles in about two seconds; with Reduce Motion it is simply there. |
| R3 | Dust in the light | On white paper the small sharp orange dots looked like dirt on the glass. | Fewer (18), larger, soft and out of focus, fading at the edges. |
| R4 | Today, first build | 944px tall: the ask field was hidden under the tab bar. Two rows of secondary actions and a two-line road header. | One row ("Breathe first · 1 min" and "Not up to it tonight?"), a one-line road header. 880px. |
| R5 | Today, nothing started | The four choices never appeared: an older scroll-reveal rule took their animation and left them invisible. | The entry animation is scoped so that rule cannot take it. Caught only because the screen was looked at. |
| R6 | The sky | The background light widened the page: it scrolled sideways (531px on a 402px screen). | The sky clips its own light. |
| R7 | After a chapter | The bar to the next light was already full while the words said "6 more chapters". | The stretch is measured to the next light actually ahead, in chapters or in nights. |
| R8 | Floating ask button | It sat on the trail and on the Data sources row. | Removed in version 18; asking is a field on Today and Journey. |
| R9 | Road label | It said "Tonight" under the next chapter after tonight's was already played. | "Next" once today's chapter is done. |
| R10 | Words after a check-in | "Some nights stay heavy… tomorrow is its own night" assumed it was night and cheered a little. The standard for coach words says: reflect first, no cheer, no time words. | "Heavy is a real answer. Nothing to fix right now, and this chapter still counts." The last button is Rest well in the evening and Done for now otherwise. |
| R11 | Plan facts | "7 weeks / about" read backwards. | "~7 weeks / in all". |
| R12 | Breath tone | 196 to 262Hz is below what a phone speaker plays well: on a phone it would be near silent. | 294 to 440Hz. |
| R13 | Milestone line | "Next light: Three nights in a row, 2 more nights in a row." | "Next light: 2 more nights in a row." |
| R14 | Measuring | The first measurement said version 15 had 100 actions: it counted the closed drawer. | Only what is truly visible on the first screen is counted (9 and 8). The claim "fewer actions" was dropped. |

## 7 · What is still weak

- **Sound has not been heard on a real phone.** The rules are tested as numbers; loudness and character on a small
  speaker need a person's ear.
- ~~A skipped check-in does not count the chapter.~~ Fixed in J498 (§9). It was: "Rather not say" is honest, but the plan counts chapters from
  check-ins (version 15's data model), so that chapter is not counted. Needs a decision.
- ~~A chapter does not end on its own.~~ Fixed in J498 (§9).
- **"Talk it through" opens the chat**, and the chat may ask how it felt again. The chat is version 15's.
- **Today in the "felt the same lately" state** is about 60px taller than one screen (a two-line title).
- **Dusk is dark.** The brand is light only; a dim player was judged right for a screen used in bed, as in version 17.
  It is espresso, a brand colour, not a dark theme, but it is a brand decision to confirm.
- **Library, Me, the chat, Welcome** are untouched and now look plainer beside the new screens.
- **No real user has seen any of it.**

## 8 · Checks

`npm run check` groups, the build, and the built app driven at 402px and 1440px: Today in five coach states (tonight, nights away, felt the same, nights in a row, nothing started), the guided
minute, Start to Begin, the player to a saved check-in and back to Today, a milestone, Journey. See the request file
(`docs/requests/J489-design-v18.md`) for what was run and what was not.

## 9 · The second audit (J498, 24 December): a chapter that ends

**What happened.** The product owner opened a chapter on staging and it never ended. This was known when version 18 was
handed over: §7 said "a chapter does not end on its own" and it was shipped anyway. That was the wrong call. An app whose
one action has no end is not a weak point to list; it is broken. The first walk had also stopped at a paused player, so
it never met the problem as a person does.

**What a chapter was:** a 20-second recording on a loop, called "10 min". **What it is now:** a guided practice, line by
line, exactly as long as the minutes chosen (`src/v18/practice.ts`; eight practices from brain v4, no breath holds).

This time the whole journey was walked in the built app at 402px, over a week with a moved clock: Welcome, Today, Start,
a chapter to its own end, a heavy answer, the next day, half-way and back, a declined answer, falling asleep, missed
days, a crisis line in three places, a library recording to its end, offline, reduced motion, reload, back, desktop.

| # | Found | Before | Now |
| --- | --- | --- | --- |
| R15 | A chapter never ended | 20 seconds on a loop | Ends on time, fades over four seconds, asks how they feel |
| R16 | Two taps to play | Play on Today, then Play again in the player | One tap; the chat's Begin too |
| R17 | "Not up to it tonight?" | Opened a chat that offered nothing lighter | Shorter · 3 min, which plays |
| R18 | Closing half-way lost the chapter | Start again | Carry on, with the minutes left (12 hours) |
| R19 | "Rather not say" and falling asleep | The chapter did not count | It counts; the screen goes dark; asked once, the next day |
| R20 | Two hard nights | "Why tonight matters", as after a good one | Said first, three minutes, someone to talk to |
| R21 | A crisis line | "I will build your first session around it" | Help first, no session, no chapter that day; the chat's own card too |
| R22 | Health | Never asked | One question; asthma, heart or pregnancy rule out paced breathing; no answer, only what suits everyone |
| R23 | Welcome asked what Start asks, and promised "sound, visuals and voice, built for that moment" | Four steps, then two more | Straight to Today; says only what happens |
| R24 | "First calm night" after "Heavy" | Contradicted them, compared them ("most people never do") | "First chapter. You began." Insights use the words they tapped |
| R25 | "Tonight" said at nine in the morning | On Today and the road | No time words |
| R26 | A finished chapter's player floated over Today's ask field | Covered it | Gone; Today is the place to carry on |
| R27 | The words said "out" while the light breathed in | – (found in this build) | The words stay still; a small In / Out follows the light |
| R28 | Pausing moved the light | The buttons pushed it up | Their space is always there |
| R29 | A library recording | Looped for ever too | Plays once: Done, or Play again |
| R30 | One tap to play | True on sleep and low mood, false on stress and worry: the file was set twice and the play was cancelled. The walk had used only sleep | The file is set once, before play; tested on all four plans |

**Still weak**
- The bed under the words is a 20-second loop. Ten minutes of it has not been listened to by anyone.
- The words are on screen; with closed eyes the only guide is the phone's own voice, off by default and robotic. A real
  recorded voice is what this needs.
- The practices were written from brain v4's steps by us. No teacher or clinician has read them.
- The safety net is brain v4's screen: it missed 16 of 111 held-out crisis lines. The help page asks nothing back.
- "Rather not say" to the health question cannot be changed later: there is no setting for it yet.
- A locked phone: the clock catches up when it wakes, so the end fades late. Not tried on a real phone.
- Reload signs out and opens the signed-out home; the plan is still there after signing in. Needs the backend.
- On the player the offline banner covers a header button for a moment. The help page lights the Me tab.
- **Production has neither the safety net nor the health question.** It needs an explicit request.
