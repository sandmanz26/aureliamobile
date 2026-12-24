# Design v17: UX audit, then a free redesign

*J484 / U372, 24 December 2026. Staging only (`RELEASES.uiV17`). Code in `src/v17/`.*

Read as head of product, head of design, senior UX designer and head of brand. The audit is of Version 16 at 402px,
signed in, built and measured on 24 December 2026. **No real user was observed**: this is an expert review plus counts
taken from the running app.

## 1. What was measured

First screen only (874px tall), tab bar left out. "Actions" are links, buttons and fields in view.

| Screen | Page height | Actions in view | Words in view | Type sizes | Text colours |
| --- | ---: | ---: | ---: | ---: | ---: |
| Create, no plan | 1,809 | 10 | 68 | 7 | 5 |
| Create, with a plan | 1,757 | 18 | 116 | 8 | 9 |
| Discover | 2,943 | 13 | 37 | 5 | 5 |
| Progress | 1,263 | 6 | 67 | 9 | 6 |
| Me | 1,160 | 2 | 45 | 7 | 5 |
| Sessions | 1,138 | 27 | 60 | 7 | 4 |
| Chat | 904 | 16 | 70 | 6 | 8 |
| Player | 874 | 7 | 20 | 5 | 3 |

## 2. Findings

Severity: **High** blocks the main job; **Medium** slows or confuses; **Low** is polish.

| # | Sev. | Finding | Evidence |
| --- | --- | --- | --- |
| A1 | High | **Home does not answer “what do I do tonight?”** With a plan, Create stacks a coach card, a milestone line, the logo hero, a composer, feeling chips, Recent, a community grid and two links | 18 actions and 116 words in view; the page is two screens long; the plan is one card among eight blocks |
| A2 | High | **The plan lives in two places.** Tonight’s chapter is on Create (card and dock) and again on Progress (dark card). Neither tab is clearly “my plan” | The same chapter shown three times across two tabs |
| A3 | High | **The first tab is named for a feature, not for the person.** “Create” made sense when the product was a session maker; the product is now a guided plan | Tab label; the hero says “Create the peace you imagine” every visit, also on day 30 |
| A4 | High | **Discover shows a different product.** Live sessions with “87k people”, Trusted Creators, Recreate from Community, play counts | 2,943px; every figure is invented; none of it serves a person on a plan |
| A5 | Medium | **Two onboardings in a row.** Welcome asks three questions, then Start asks two more | `/welcome` then `/start` |
| A6 | Medium | **Sample data presented as theirs.** “Recent · Example”, “Chapter 1 · Example”, “Your sessions were played · Example” | Four “Example” labels across Create and Progress |
| A7 | Medium | **Me contradicts the plan.** “0 chapters · 0 min” beside a person on chapter 3; a credit balance of 1,323 with no meaning; a cover photo of a building | Me, first screen |
| A8 | Medium | **Three layers of floating chrome.** Tab bar, Play dock and the Ask button stack at the bottom | Create with a plan |
| A9 | Medium | **Too many type sizes and text colours.** Hierarchy comes from size alone, and there are up to nine sizes on one screen | Table above |
| A10 | Low | **Gold does every job.** Links, eyebrows, icons, the active tab, chips and the primary button all use the warm accent, so none of them stands out | Every screen |
| A11 | Low | **The warm wash is on every page.** It reads as decoration, and lowers contrast under small grey text | Every screen |
| A12 | Low | **Imagery is off brand.** Stock faces and landscapes on Discover and Me do not belong to one visual world | Discover, Me |

## 3. Principles for v17

1. **One evening, one thing.** Each screen has one primary action, in thumb reach.
2. **The plan is home.** Home is “Tonight”. It shows where you are and plays it.
3. **Three tabs, named for the person:** Tonight, Journey, Me. The library is a link, not a destination.
4. **Nothing invented on screen.** No sample history shown as theirs, no made-up counts.
5. **Quiet brand.** Off-white paper, espresso ink, gold only for the one primary action and for progress. Four type sizes.

## 4. What v17 changes (first cut)

| Finding | Change |
| --- | --- |
| A1, A2, A3 | A new home, **Tonight**: one sentence for where you are, one Play at the bottom, the next milestone, and nothing else. Before a plan it is the first question |
| A3, A8 | Three tabs: **Tonight · Journey · Me**. The Ask button is gone; asking is a field on Tonight |
| A4 | Discover leaves the tab bar and becomes **Library**, one link from Tonight |
| A6 | Tonight shows no sample history |
| A9, A10, A11 | Tonight uses four type sizes, flat off-white paper, and gold only on Play and on progress |

## 5. Second cut (J486), and what is still not done

| Finding | Change |
| --- | --- |
| A2, A4, A6 | **Journey**: one sentence, your own line and the path as five lights. Tonight's chapter is not repeated; the block about other people is gone |
| A7 | **Me**: who you are, what you are working on, help first, three short groups. No cover photo, counts or credit balance |
| A5 | **One onboarding**: Welcome's "Let's begin" goes straight to Tonight's first question |
| A11 | **Welcome and Start** use the same warm room and the same light, large headings |

Third cut (J487): the **player** and the **chat**, section 8.

Still not done: the Library keeps its Version 16 screen (on the new paper), with A4 and A12 open; the desktop sidebar
still says Create, Discover and Progress; the detail views behind Journey's rows; the sheets inside the chat.

## 6. How we would know

Measured on the new home: actions and words in view, and type sizes (section 1 gives the baseline). Whether people
start and return more often needs real users; no claim is made here.

## 7. Who it is for, and what that decides (J485)

The person opening Aurelia is not browsing. They are lying awake, wound up or low; often in bed, in a dim room, with one
hand; with little energy to read, compare or decide; sometimes ashamed of how they feel. Each visual decision in v17
answers one of those facts. This is design reasoning, not research with real users.

| The person | What the screen does |
| --- | --- |
| Has little energy to read or choose | One sentence, one action. 34px light headings, 17px body, never under 14px. Four choices at most, each with an icon |
| Is tense or cannot sleep | One warm light that breathes slowly: four seconds in, six out, about six breaths a minute. It gives the eyes a place to rest before anything is asked |
| Holds the phone in one hand | The light is 184px wide in the middle of the screen; every other target is 44px or more and in the lower half |
| May feel judged | No counts, streaks, ranks or praise on the home. "There is no wrong answer." "Not up to it tonight?" is always offered |
| May be awake at 3am | The greeting follows the hour. Before 5am it says "Still awake. That is okay." |
| May be in a bad place | "Need someone now?" is in the same corner on every state, one tap, no sign-in |
| Is sensitive to glare and movement | Warm paper (#FBF7F0 to #F6EFE4) with no pure white field; nothing moves but the light; it stands still when the device asks for reduced motion |
| Needs to trust it | No sample history and no invented numbers on the home |

**Kept on purpose.** The brand is light only (one Figma mode), so there is no dark evening theme. A dimmer evening
palette for use in bed is a brand decision, listed as an open question, not built.

**Checked.** Body and secondary text on the paper: at least 4.5 to 1. The light is a real button with a name that
includes the chapter. With reduced motion the caption says "Tap the light to begin", not "Breathe with the light".

## 8. The player and the chat (J487)

**The player is used lying down, in the dark, often with eyes closed.** That decides it:

| The moment | What the screen does |
| --- | --- |
| A dark bedroom | A dim, warm room (#24160B to #170E07). No photograph: nothing bright, nothing to look at |
| Eyes half closed, one thumb | One light, 248px wide, is Play and Pause. Close, Ask and More are 44px and quiet |
| Trying to slow down | The light breathes while the chapter plays (four seconds in, six out) and rests when paused |
| Clock-watching keeps people awake | Time is 14px under the bar ("0:16 left"), not the 56px number it was |
| Stopping early should not feel like failing | Paused: "Finish and say how it felt", and under it "Leave without finishing". No "Discard" |

The brand is light only; the player was already a dark, coloured screen in Version 15, so a night room here follows an
existing exception and adds no theme. The audio, the ask sheet and the after-chapter step are Version 15's, unchanged.

**The chat** keeps its layout and every behaviour. Only its look changes on v17: the warm room; the person's own words
in a soft bubble (#FFE9B8) where there was a bright gradient; the coach's words at 17px; round, quiet header buttons; a
lower, calmer field. The sheets that open from the chat are not restyled.

**Checked.** Driven in the built app: Tonight's light opens the player; Play starts it and the light breathes; Pause
stops the breathing and shows Finish; Finish opens the chat with the after-chapter message. Cream text on the night room
is above 7 to 1 by calculation; the smaller grey (#CDBFAE) is above 4.5 to 1.
