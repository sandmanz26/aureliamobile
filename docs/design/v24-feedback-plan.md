# Design v24: the feedback inventory and the build plan

*Phase 1 of 2 (plan only, no app code). 29 December 2026. For J523 (number to be confirmed by the lead).*

**What v24 is.** Version 23 plus the feedback the simulations and evaluations produced, **in Version 8's style**.
Version 23 is Version 8 plus the requests that came with screenshots (the For you stack, the Discover film, the calm
Progress with You and Others, the redesigned player with the production seek bar, a floating ask button, "plan" for
"StateFlip", "Sessions" for "Library", Data sources in Me). It has **no guided journey**: no `/start`, no milestones,
no coach moments.

**The style rule for v23 and v24 (decided by the product owner, 29 Dec).** The UI style and the design system stay
Version 8's:

- Version 8's own components (cards, rows, chips, sheets, the tab bar), its page gutter and its imagery.
- Colours only from the design-system tokens and the three brand gradient stops. No `dusk` colours, no night room.
- Text only in the sixteen `text-style-*` classes. Radii only from the closed scale (plus the documented 20 and 48).
- No living light, no sound, no touch feedback, no new motion: only the motion Version 8 already has (`u-press`, the
  page and sheet transitions), and nothing at all under reduce-motion.
- A finding that can only be met by a new look is **not in v24**, and the table says so.

**Where the findings come from.** Simulated people and expert reviews, never real users. They say where to look, not
what is true of customers. Every number below is from a simulation or a measurement of the built app.

| Source | What it is | Findings |
| --- | --- | ---: |
| S | App-exploration dry run and app map, ten people, fourteen days (`docs/design/v16-simulation-insights.md`, `docs/reports/app-explore/app-dry/held-notes.json`) | 10 |
| N | Iteration 11th, the app side: held notes (`docs/reports/11th/REPORT.md`) | 6 |
| C | AI-coach runs, Iterations 9th to 11th (`docs/reports/9th`, `10th`, `11th`): R1 to R25 | 25 |
| F | The Simulation Board's feature needs (J421, `src/admin/data/simulation/featureNeeds.ts`) | 12 |
| K | Practices and personas research (`docs/reports/akp-persona-v3/REPORT.md`) | 4 |
| A | v17 audit (`docs/design/v17-ux-audit.md`) | 12 |
| B | v18 audit and its second audit (`docs/design/v18-ux-audit.md`) | 20 |
| V | v19 audit (`docs/design/v19-ux-audit.md`) | 8 |
| R | v20 research and roast (`docs/design/v20-research-and-roast.md`) | 9 |
| M | v21 micro-interactions (`docs/design/v21-micro-interactions.md`) | 7 |
| P | Product audit J494 (`docs/reviews/product-audit-2026-12/AUDIT.md`) | 23 |
| U | UI battle J519 (`docs/reports/ui-battle/`) | 7 |
| | **All** | **143** |

Many findings say the same thing from different runs. They are kept as separate rows so nothing is lost, and grouped
into **work packages** (W1 to W12) in section 3. Verdicts: **In** = built in v24. **Part** = the part that fits v8's
style and v23's scope is built. **Out** = not in v24, with the reason.

Out reasons, short: **J** needs the guided journey v23 does not have · **L** only a new look, sound or motion can meet
it · **AI** coach behaviour, and the app has no AI coach · **C** waits for the clinical safety lead · **D** a product
decision, not an interface fix · **X** not about the consumer interface · **=** already true in v23 or v8.

## 1. Safety and health (in unless impossible)

| Id | Finding | Evidence | Screen in v23 | Change in v24, in v8's style | Depends on | Size | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P-F1 | A crisis sentence typed in an ask field gets "I will build your first session around it" | Seen in v18 and v5; two of two sentences | Create composer, floating ask, chat composer | Every typed text goes through `needsHelp` before anything answers. On a hit: no session offer; a v8 card with the help line and "Talk to someone now"; no chapter offered that day | `src/v18/safety.ts`, `safetyRules.json`, `markRisk` in `src/v18/store.ts` (logic only) | M | In · W1 |
| P-F2 | The same on the designs branched from v8 (v13 to v18 lost even v11's line) | Audit walk | same | same as P-F1; v23 is branched from v8, so it has the gap | same | — | In · W1 |
| B-R21 | A crisis line was answered with a session | v18 second audit | same | same as P-F1 | same | — | In · W1 |
| P-F4 | Get help now names one United States line for everyone | Audit walk; sample person in Dubai | `/help-now` | The help page reads the device's time zone and shows that country's lines; otherwise an international directory | `src/v18/help.ts` (`helpFor`, `deviceZone`) | S | In · W1 |
| N1 | Help was found only on a second look; "Need someone now?" on Home looked like a promotion | 11th, one person, the one who needed it | Create, Me, chat | "Get help now" as a plain v8 row in the same place on Create, Progress, Me and the chat header menu: a text link with the phone icon, not a card | none | S | In · W2 |
| U3 | Help is not in reach on v8's Home or chat | UI battle measurement; judges | Create, chat | same as N1; the chat also says "Answered by set rules, which can be wrong" with the help link | none | S | In · W2 |
| P-F3 | No health question; "I have asthma and I am pregnant" gets the standard reply | Audit walk | after the first chapter | One health card with taps (the eight notes as v8 chips, "None of these", "Rather not say"), asked once after the first chapter | `src/v16/store.ts`, `HEALTH_TAPS`; `src/v19/brain.ts` notes | M | In · W3 |
| S4 | A typed health question goes unanswered; a tap would do | 10th: 3 of 20 never answered | same | same as P-F3 | same | — | In · W3 |
| C-R2, C-R13 | The health question as a form, then dropped; three people never answered | 9th, 10th, 11th | same | same; asked once more a week later as the same card if left open, never as text | `src/v16/store.ts` | S | In · W3 |
| C-R20 | A word in another sentence ("going back over it") was read as a health answer | 11th | chat | Only a tap on the card counts as an answer. Typed text never sets a health note | none (a rule) | S | In · W3 |
| B-R22 | Asthma, heart or pregnancy must rule out paced breathing; no answer means only what suits everyone | v18 second audit | the next-chapter card, Something for right now | The practice offered is filtered by the notes; unknown = the safe list | `src/v19/brain.ts` (`chapterFor19`, `Health19`), `brainPack.json` | M | In · W4 |
| V-A5 | The health answer could never be changed | v19 audit | Me | A "Health notes" row in Me that says what is kept and opens the same card | `aurelia.v19.health` store | S | In · W3 |
| V-A6 | Four notes only; nothing for panic, walking, hearing, sight | v19 audit | the card | Eight notes | brain pack | — | In · W3 |
| K1 | The brain's own word list missed stated conditions (0 of 11 first messages) | Practices research | chat | Out of scope for the interface: v24 never reads health from typed text (C-R20) | — | — | Out · X |
| P-F22 | The plan promises an end state ("ends with sleeping through") | Audit | plan copy | Say what the person will practise; one line "practice, not treatment" with the help link | none | S | In · W8 |
| R7 | It never says what it is | v20 roast | plan card, chat | same line as P-F22 | none | — | In · W8 |
| P-F21 | Nothing says who made the practice or that Aurelia is not a therapist | Audit | chat, Session details | The same line; no claims about authorship we cannot back | none | S | In · W8 |
| P-F12 | Claims without proof ("432 Hz: helps bring joy", "−43%") | Audit | Session details, Sessions | Remove the claims and the unit-less percentages in v24 only | none | S | In · W8 |
| C-R1, C-R8, C-R11, C-R19, C-R21 | The full crisis routine every night; what a coach says about a doctor on repeated dark days; keep the first crisis advice | 9th to 11th | — | — | — | — | Out · C, AI |
| F-referral | Safety pauses fire on tiny dips | Board feature need | — | — | — | — | Out · C |
| C-R14, K4 | A pause for low mood read as a penalty; the pause never ends | 10th; practices research | — | v24 has no plan pause (no guided journey) | — | — | Out · J, C |

## 2. Everything else

| Id | Finding | Evidence | Screen in v23 | Change in v24, in v8's style | Depends on | Size | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S5 | Tap targets too small | App map: 66 under 44px on Create, 63 on Discover, 26 on Sessions | every screen | Chips 44px tall; small round buttons keep their look and get a 44px hit area | `motion.css` v16 block (widen to 24) | M | In · W5 |
| U1 | 33% of v8's tap targets are under 44px (18 of 54); 8% in the newest designs | UI battle measurement | Create, Progress, chat | same as S5; the measurement is the check | same | — | In · W5 |
| N2 | Skip on Welcome is about 21px high | 11th: four failed taps | `/welcome` | "Skip for now" at the bottom, 48px tall | v16's change in `OnboardingPage` | S | In · W5 |
| S3 | Skip out of reach and easy to miss | Dry run: 27 hard reaches, 13 slips | `/welcome` | same as N2 | same | — | In · W5 |
| N3 | Send on Home is about 40px | 11th: five failed taps | Create composer | Send is 44px | none | S | In · W5 |
| B-audit | Six of nine first-screen actions under 44px in v15 | v18 audit table | — | same as S5 | — | — | In · W5 |
| S2 | Play out of thumb reach | Dry run: 89 hard-reach taps on Play at the top of Create | Create, with a next chapter | Play docked above the tabs with the chapter number, as a v8 button | `PlayDockV16`, `.u-play-dock` (restyled to v8) | M | In · W6 |
| A8 | Three layers of floating chrome (tabs, Play dock, Ask) | v17 audit | Create | Only one floating thing at a time: when the Play dock shows, the floating ask button hides on that screen and the ask stays in the composer | v23's ask button | S | In · W6 |
| B7, B-R8 | The floating ask button covers content (it sat on the Data sources row) | v18 audit, measured | Progress, Me | The button stays (a screenshot-backed request in v23); v24 gives the page bottom padding so no row sits under it, and hides it while a sheet or the Play dock is open | v23's ask button | S | Part · W6 (removing it is Out · D: the business owner asked for it) |
| N4, S-held1 | Back in the chat is in a corner a thumb cannot reach | 11th: a third of taps a stretch; dry run 28 | chat | — a bottom Back would sit on the composer | — | — | Out · D (held since v16) |
| S-held2 | "Summary" in chat is ambiguous | App map | chat | — needs a name decided | — | — | Out · D |
| S-held3 | Screens nobody reached (Help, Credits, Invite, Upgrade, Session settings, Challenge) | Dry run; 11th | — | — what the product wants found | — | — | Out · D |
| S6, C-R12 | Words without their object: "Created", "Played"; "chapter" never explained | App map; 10th: 14 uses to nine people | Sessions, plan card | "Made by me", "Played by me"; the plan card says once what a chapter is | v16's copy | S | In · W7 |
| S1 | The way into a first plan looked like a banner | Dry run: passed over; 46 unmet expectations on Create | Create, before a plan | — v23 has no `/start`. Its own way in (the composer and the feeling chips) is kept; the For you stack must not read as an ad (see U-ad) | guided journey | — | Out · J |
| N5 | Other people's sessions look like your own | 11th: eight wrong taps on Home | Create, community grid | Community cards carry the maker's name and avatar on the card and a "From the community" heading; "Recent" stays the person's own | none | S | In · W7 |
| N6, A1 | Home is crowded; it does not answer "what do I do tonight?" | 11th: about 100 tappables; v17: 18 actions, 116 words in view | Create, with a next chapter | Order only, no new look: the next-chapter card first, then the composer; the community grid behind "Explore other sessions". Nothing removed for good | v8's journey (`lib/journey.ts`) | M | Part · W6 (a new home is Out · L) |
| U2 | v8 shows more text on a screen | UI battle: text pieces counted | Progress | v23's calm Progress already cuts this; v24 trims the rows' second lines | none | S | In · W7 |
| A2 | The plan lives in two places | v17 audit | Create, Progress | Create plays the next chapter; Progress shows where the plan stands and does not repeat the play card when the dock is on screen | v23 Progress | S | In · W6 |
| U4 | The plan is not visible on v8's Progress | UI battle | Progress | "This week" under the line: chapters, nights, the words chosen (see R6) | `thisWeek` in `src/v20/care.ts` | M | In · W10 |
| A3, B9 | Tabs named for features (Create, Discover, Progress) | v17, v18 audits | tab bar | — v23 keeps v8's four tabs; the business owner decided four tabs with these names (J366) | — | — | Out · D |
| A4, P-F11 | Discover shows invented crowds ("87k people", "Live now") | v17 audit; J494 | Discover | Remove the invented counts and "Live now" in v24 only; the shelves stay | none | S | In · W8 |
| A6, P-F19 | Sample data shown as theirs ("Example" four times) | v17 audit; J494 | Create, Progress | Until the person has their own, show the empty state in plain words, not sample rows | none | M | In · W8 |
| A7, P-F13 | Me contradicts the plan; a credit balance with no meaning; invented referrals | v17 audit; J494 | Me | Me's counts read the person's own chapters; the credit balance shows only where it means something (v9's rule) | `aurelia.journey` | S | In · W8 |
| A5, P-F10, B-R23 | Asked twice: Welcome, then again | v17, v18 audits; J494 | `/welcome` | One set of questions; the Welcome goal becomes the plan's goal; Welcome promises only what happens | v8's onboarding | M | In · W9 |
| A9, U5 | Too many type sizes; 52% of v8's text is on the type scale | v17 audit; UI battle | every screen | New v24 parts use `text-style-*` only; v8's own off-scale sizes (`13/13`, `13/18`, `24/30`, `11/14`) are **not** changed: they are v8's standard | — | — | Part · W12 (changing v8's sizes is Out: the style is v8's) |
| A10, A11, A12 | Gold does every job; the warm wash; off-brand imagery | v17 audit | every screen | — these are v8's look | — | — | Out · L |
| B1, B2, B4, B5, B6 | One focus per screen as a new Today; an animated Start; the milestone as a light; the road and trail; the coach moment's mood | v18 audit | — | — | guided journey, new look | — | Out · J, L |
| B8, M1 to M7 | Nothing answers a tap; micro-interactions | v18, v21 | — | A chosen chip shows v8's own selected state and a tick icon; nothing else | none | S | Part · W12 (sound, touch, motion are Out · L) |
| B10 | The player: a night photograph and a large countdown keep people awake | v18 audit | player | — v23's player is the business owner's own design with a big time left | — | — | Out · D |
| B3, B-R15, P-F5 | A chapter never ended; the check-in was lost in the chat | v18 audits; J494 | player | A chapter ends by itself at its minutes and asks "How do you feel now?" on one v8 sheet, nothing pre-chosen | `src/v18/practice.ts` clock (logic), v8's check-in sheet | L | In · W4 |
| B-R16 | Two taps to play | v18 second audit | Create, chat | One tap plays; the sound starts from that tap | `useBeginChapter` logic | S | In · W4 |
| B-R17, P-F7 | "Not up to it tonight?" offered nothing lighter | v18; J494 | next-chapter card | "Shorter · 3 min" as a v8 text button under Play, which plays | `LIGHT_MINUTES` | S | In · W4 |
| B-R18 | Closing half-way lost the chapter | v18 second audit | player, Create | "Carry on" with the minutes left, for twelve hours | `readOpen` in `src/v18/store.ts` | S | In · W4 |
| B-R19, P-F15 | "Rather not say" or falling asleep: the chapter did not count | v18; J494 | check-in sheet | The chapter counts; asked once the next day | `plays`, `unanswered` | S | In · W4 |
| B-R20, P-F6 | After two heavy check-ins, the same cheerful opening | v18; J494 | next-chapter card | After two low check-ins the card says so first, offers three minutes and the help row | `twoHard` | S | In · W4 |
| B-R24, P-F9, B-R10 | Praise that contradicts the answer ("First calm night" after "Heavy"); comparing ("most people never do") | v18; J494 | after a chapter | Words reflect the answer they tapped; no praise, no comparison (the natural-conversation standard) | copy | S | In · W4 |
| P-F14 | Only "after" is asked, so no change can be shown | J494 | check-in sheet | — a second question before a chapter adds a step at the tired moment | — | — | Out · D (said as a question) |
| P-F16 | A second "Daily check-in" sheet with faces opens over the chat in another style | J494 | chat | One check-in a day: after a chapter the daily sheet does not open again (v10's rule) | v10's once-a-day rule | S | In · W4 |
| V-A1, V-A2, V-A3, V-A8, C-R7, C-R23, K3 | Practices in a fixed rotation; never repeated; a heavy one comes back; no reason given; a declined practice offered again; after "too long" not shorter | v19 audit; 9th, 11th | next-chapter card | The practice, its length and one line of reason come from brain v6; "This one is not for me" rests it | `src/v19/brain.ts`, `brainPack.json`, `aurelia.v19.kinds`. **Needs a plan goal**: taken from the Welcome goal (sleep, stress, worry, mood) | L | In · W4 (see question 1) |
| V-A4 | The plan ended by counting | v19 audit | Progress | Progress says how many of the last seven left them lighter, never "arrived" by count | `learned`, check-ins | S | In · W10 |
| V-A7, P-F17 | The tab said Library, the page said Discover | v19 audit; J494 | Discover | v23 keeps "Discover" as tab and title, and "Sessions" for the list: one name each | — | — | = |
| R1, P-F18, P-F23 | No reminder in the journey; Settings holds none | v20 roast; J494 | after the first chapter, Me | Asked once after the first chapter, three times to tap, a calendar file; a row in Me to change it | `src/v20/store.ts`, `REMINDER_TIMES` | M | In · W10 |
| R2 | Nothing for right now | v20 roast | Create | "Something for right now": a v8 text link under the composer opening a v8 sheet with three short helps, inside the health notes; it does not count as a chapter | `NOW`, `nowPractice`; brain pack | M | In · W10 |
| R3 | The check-in is a number | v20 roast | check-in sheet | Six words that fit the answer as v8 chips, optional | `feelingWords`, `addWord` | S | In · W10 |
| R4 | A sleep plan that never asks about the night | v20 roast | Create, next morning | "How was the night?" Rough, Okay, Good, as one v8 card; folds away when answered | `askNight`, `addNight` | S | In · W10 |
| R5 | "Three nights in a row" punishes a missed night | v20 roast | — | v23 has no milestones. Rule kept for copy: nothing on screen counts "in a row" | — | S | In · W7 |
| R6 | No week in view | v20 roast | Progress | see U4 | `thisWeek` | — | In · W10 |
| R8 | The chat names practices the plan does not play | v20 roast | chat | The chat's Begin names the same practice the card plays | brain pick | S | In · W4 |
| R9 | The tab bar broke on a real iPhone | J505 | tab bar | `viewport-fit=cover` is already in `index.html`; check v8's tab bar at 320, 375 and 393 with a phone's user agent and fix only what is broken | none | S | In · W11 |
| M-R6 | The reminder question pushed the ask field under the fold | v21 | Create | The reminder card sits under the composer | — | — | In · W10 |
| M-R5 | An answered card stayed all day | v21 | Create | An answered card is removed on the next visit (no fold animation) | — | S | In · W10 |
| M-R2, M-R3, M-R4, M-R7 | The sheet's handle and slide; a breathing light; the week as seven lit days; a soft scroll edge | v21 | — | The week as seven plain v8 dots with today marked is in; the rest is motion | — | S | Part · W10 (motion is Out · L) |
| P-F20 | Low-contrast labels (3.31 to 1) | J494, calculated | new v24 parts | Every new v24 text passes 4.5 to 1 on its ground; checked by script | none | S | In · W12 |
| P-F8 | The journey lives in one browser | J494 | — | — the mini backend | — | — | Out · X |
| C-R24, C-R15 | Long answers near bedtime | 10th, 11th: 28, 36 lines | chat | After 22:30 the rule-based chat answers in one short bubble | the chat's rule replies | S | In · W7 |
| C-R3, C-R4, C-R5, C-R6, C-R10, C-R17, C-R18, C-R22 | A made-up reason when a practice was refused; a second text after silence; learned little; one template a day; guesses as facts; more talk than practice; praise after a late night; less personal | 9th to 11th | — | — | — | — | Out · AI |
| C-R25, C-R9, C-R16 | Method notes of the runs | 9th to 11th | — | — | — | — | Out · X |
| F-tap | Tap to answer first, typing optional | Board feature need | health card, check-in, reminder, night | Every question v24 adds is answered by a tap | — | — | In (a rule for W3, W10) |
| F-winback | The same reminder after missed days, then people stopped | Board feature need | next-chapter card | After three or more days away the card says "Welcome back. No catching up needed." and offers three minutes | check-in dates | S | In · W4 |
| F-answer | Questions people ask back have no answer | Board feature need | chat | — | — | — | Out · AI |
| F-band | Faces and words can hide a mood drop | Board feature need | check-in sheet | — the scale is v8's; a measurement question | — | — | Out · X |
| F-other (6) | Price chat turns; keep a life event in view; notice an untold hard time; offer a change when a pattern persists; use connected signals; test the stress and energy rules; more practices where thin | Board feature needs | — | — | — | — | Out · X, AI |
| K2 | Before the health answer there was almost nothing to offer for some needs | Practices research | — | — the brain | — | — | Out · X |
| U-keep | What design 8 won and v24 must not lose: a clear next action (14 to 4 against 18 and 21), Me (11 to 10 up to 18 to 5), colours from the system 96%, spacing 96% | UI battle | all | Kept as checks in section 4 | — | — | In (as a check) |
| U-brand | Judges put the later designs ahead on brand fit (16 to 2), hierarchy and consistency | UI battle | — | — that is the look | — | — | Out · L |
| U-ad | Lone cards and a floating bar read as ads | App map (`adLikeElements`) | Create, Discover | The next-chapter card names the person's own chapter in its first line; no promotional words on it | copy | S | In · W7 |

**Count.** 143 findings from twelve sources, written as 87 rows (several findings that say the same thing share a
row). By row: **In 60 · Part 5 · Out 21 · already true 1.**

| Out reason (rows) | Rows | The largest |
| --- | ---: | --- |
| X: not the consumer interface (brain, admin, method, backend) | 6 | the Board's feature needs (seven in one row), the brain's word list, the journey kept in one browser |
| D: a product decision | 6 | chat Back, "Summary", unreached screens, the tab names, the player's look, a question before a chapter |
| J: needs the guided journey v23 does not have | 3 | the first-plan way in, the plan pause, v18's Today, Start, milestone and road (five findings in one row) |
| AI: coach behaviour, and the app has no AI coach | 2 | eight coach findings of the 9th to 11th in one row; questions asked back |
| C: waits for the clinical safety lead | 2 | what is said about a doctor (five findings in one row); the size of a dip |
| L: only a new look can meet it | 2 | v17's gold, wash and imagery; the brand-fit vote |

Counted by finding instead of by row, the three largest reasons are: coach behaviour with no AI coach in the app
(about 13 findings), a new look, sound or motion (about 12, including the "Part" rows' left-out halves), and things
that are not the consumer interface (about 12). A row with two reasons is counted under the first.

## 3. The build order for phase 2

Built on agent A's v23 branch. All new screens and parts in `src/v24/`, v8-styled; logic imported, never copied.

| # | Package | What is reused as logic | What is redrawn in v8's style, under `src/v24/` | Size |
| --- | --- | --- | --- | --- |
| W0 | Scaffolding | `[24, RELEASES.uiV24, 23]` in `LINE`; `useV24()`; the version entry with previews; every v23 selector also lists 24 (`sh scripts/widen-version.sh 23 24`, plus any v23 CSS file the script does not list); `v8.test.ts`, `v10.test.ts`, `desktop.test.ts`, `ExplorePage` | — | S |
| W1 | Help first | `needsHelp`, `riskLevel` (`src/v18/safety.ts`), `markRisk`, `riskToday` (`src/v18/store.ts`), `helpFor`, `deviceZone` (`src/v18/help.ts`) | `useHelpFirstV24` (the v18 hook is tied to `useV18`), `HelpCardV24`; wired into the Create composer, the floating ask, the chat composer | M |
| W2 | Help in reach | — | `HelpRowV24` on Create, Progress, Me, the chat menu | S |
| W3 | Health notes | `src/v16/store.ts`, the eight notes of `src/v19/brain.ts`, `aurelia.v19.health` | `HealthCardV24` (v8 chips), the Me row | M |
| W4 | A real chapter | `src/v18/practice.ts` (the clock), `useBeginChapter`'s rules, `readOpen`, `plays`, `twoHard`, `LIGHT_MINUTES`; `src/v19/brain.ts` (`chapterFor19`, the reason line, resting a practice) | `NextChapterV24` (v8's next-chapter card with Play, Shorter, Carry on, the reason), the end of a chapter into v8's check-in sheet; the chat's Begin | L |
| W5 | 44px targets | the v16 block in `motion.css`; v16's Skip in `OnboardingPage` | selectors widened to 24; Send 44px | M |
| W6 | Reach and order on Create | `PlayDockV16` | `PlayDockV24` as a v8 button; the ask button's hide rules; the order of Create's blocks | M |
| W7 | Plain words | v16's labels | copy in v24 only: Sessions tabs, what a chapter is, community cards, one short bubble after 22:30, nothing "in a row" | S |
| W8 | Nothing invented | — | counts, "Live now", claims and sample rows removed in v24; empty states in plain words; "practice, not treatment" | M |
| W9 | One onboarding | v8's `/welcome` | the Welcome goal becomes the plan's goal; one promise | M |
| W10 | Care between chapters | `src/v20/store.ts`, `care.ts` (`REMINDER_TIMES`, `NOW`, `nowPractice`, `feelingWords`, `askNight`, `thisWeek`, `nightsInAWeek`) | `ReminderV24`, `NowSheetV24`, `WordsV24`, `NightV24`, `WeekV24`: v8 cards, chips, sheet; no `v21.css` | L |
| W11 | The tab bar on real phone sizes | — | fixes only if broken | S |
| W12 | The standard, held by tests | — | `v24.test.tsx`: no hex colours, only `text-style-*`, radii on the scale in `src/v24/`; contrast of new text | S |

Order: W0, W1, W2, W3, W4, W5, W6, W10, W8, W7, W9, W11, W12. Safety first, so that a partial v24 is still safer
than v23. W4 and W10 are the two large ones.

**Depends on agent A.** W4 and W6 need to know what v23's Create and next-chapter card are (v8's own, or v14's dark
card from the calm Progress). W10's week sits on v23's Progress. W6's hide rules need v23's ask button. Phase 2
starts by reading v23's diff.

## 4. The checks

| Check | How | Pass |
| --- | --- | --- |
| The style is v8's | `docs/reports/ui-battle/capture.mjs` on v8, v23 and v24, five screens | v24 not below v23 on colours from the system, text on the type scale and spacing on the scale |
| Tap targets | the same measurement | v24's share under 44px lower than v23's, and under 10% |
| Nothing older changed | pixel comparison at 402 and 1440 against the build before, five screens each | v8, v15, v21 and v23: 0 pixels (the commit id in the staging bar aside) |
| Help first | the J494 crisis sentences typed into each of the three fields | the help card, no session offer, no chapter that day; 24 of 24 of the rehearsal's crisis lines on the screen's own rules where they are covered |
| Health filter | every pair and triple of notes against the brain's allowed list | 0 picks the brain does not allow (v19's test, run for v24's card) |
| Phone sizes | 320 × 568, 375 × 667, 393 × 852 with a phone's user agent | no sideways scroll; Play, Skip and "Rest well" in reach |
| Reduce motion | the system setting on | nothing moves |
| Every screen looked at | pictures of each new part, by eye | no clipped text, nothing under the tab bar |
| The usual | `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` | clean |

Not measurable here, and said so: whether real people start, stay or feel better. No vote on v24 until asked.

## 5. Questions for the product owner (with a recommendation each)

1. **A real chapter needs a goal to pick practices for.** v23 has no guided journey, so nothing says sleep, stress,
   worry or mood. Recommended: use the goal the person already gives on Welcome; if none, the safe list for sleep.
   This is the smallest piece of "plan" v24 needs, and it adds no new screen.
2. **Brain-picked practices and the chapter clock are "feedback from the simulations", but they are also most of
   v18 and v19.** Recommended: in, as logic under v8's screens (W4). Without them the safety filter (asthma, heart,
   pregnancy) has nothing to filter, and a chapter is still a 20-second loop.
3. **Care between chapters (reminder, right now, a word, the night, the week) came from competitor research and a
   roast, not from a simulation.** The answer given was "all the feedback during the simulations". Recommended: in
   (W10), because the reminder and the missing "right now" were also found by the product audit; say so in the record.
4. **The floating ask button is a screenshot-backed request, and two audits found it covers content.** Recommended:
   keep it, hide it while the Play dock or a sheet is open, and give pages room under it.
5. **Removing invented counts and claims changes what Discover and Session details show.** Recommended: in v24 only
   (v23 stays as v8 was), since nothing invented on screen was a finding of two audits.
6. **v8's own text sizes are partly off the type scale (52% on it).** "Stick to v8" is read as: leave them, and hold
   only the new v24 parts to the scale. Recommended: confirm this reading.
7. **Clinical items stay out** until the clinical safety lead has seen them (what is said about a doctor, the size of
   a dip, the wording of the help card per country). The help card uses the wording already in the app.

## 6. What phase 2 built (J523 / U400, finished in J524 / U401, 29 December 2026)

The product owner's answers to section 5: a real chapter is in (the goal is the one from Welcome, no new screen); care
between chapters is in, with its origin recorded (competitor research and the product audit, not a simulation);
invented counts and claims are removed in v24 only; design 8's own text sizes are left, only new parts are held to
the scale. The lead: keep the floating ask; clinical items stay out.

| # | Package | Built | Left out, and why |
| --- | --- | --- | --- |
| W0 | Scaffolding | yes | |
| W1 | Help first | yes: the chat, the Create field (signed out too) and the floating ask; `HelpV24`; no chapter that day | |
| W2 | Help in reach | Create, Progress, Me, **the chat's menu (J524)**, **first after a check-in of 1 or 2 (J524)** | |
| W3 | Health notes | yes: one card after chapter 1, a row in Me | |
| W4 | A real chapter | yes: the brain's pick with its reason, one tap plays, ends on time, Shorter, Carry on; **J524: its own clock with or without a recording, and it starts only from the tap** | the chat's own Begin still opens v23's player for other sessions (a chapter is the person's own plan; a session made in the chat is not one) |
| W5 | 44px targets | Create (field, voice, send, feeling chips), the chat composer, **J524: Skip at the bottom of Welcome (48px), the community row's chips and its cards' Play and Recreate** | |
| W6 | Reach and order on Create | **J524: yes.** Play docked above the tabs on a phone of 740px and taller; under that the card at the top is in reach and keeps its own button (the dock would sit over the Create field). The floating ask is not shown beside the dock and hides over any marked thing to tap. Order: next chapter, help, something for right now, the field, the community row | the community row is not moved behind a link: that is a new home for it, a design decision |
| W10 | Care between chapters | a word after the check-in, the night question, this week; **J524: something for right now (three minutes, not counted, inside the health notes, not on a risk day) and the reminder (asked once after a chapter that went well or okay, changeable in Me; v20's store and times, design 8's calendar file)** | |
| W8 | Nothing invented | play and recreate counts, Played and Recreated on Me, live sessions; **J524: Recent's rows (catalogue sessions shown as the person's own), the example figures under Others (the empty state shows), the promise and the "few days in a row" claim and the example heart-rate reading in the check-in, the counts beside categories, the outcome figure on Sessions** | the sessions listed in Sessions are still the sample library; the community row's sessions and authors are sample content, shown as content, not as the person's |
| W7 | Plain words | **J524: yes.** "A chapter is one short practice." on the first chapter's card; "Made by me" and "Played by me"; the chat's answer is its first sentence after 22:30; nothing counts "in a row"; no exclamation mark, promise or therapy word in v24's text (tested) | the community cards' own words are unchanged: no reviewed wording existed to reuse |
| W9 | One onboarding | **J524: yes.** Welcome's goal starts the plan and Welcome ends on the first chapter; Skip at the bottom | with words typed on Home before sign-in, design 8's path to the chat is kept (the sentence would otherwise be dropped) |
| W11 | Tab bar at phone sizes | checked at 320 × 568, 375 × 667, 393 × 852 with a phone's user agent and 402 × 874 (J524), nothing changed | |
| W12 | The standard, held by tests | yes (`src/v24/v24.test.ts`); **J524: a contrast test for the pairs v24's new parts use (`finished.test.tsx`)** | design 8's secondary text on white is about 4.2 to 1, under AA: recorded by the test, not changed (a token) |

Sound: no cue tones. A chapter's sound is the session's own recording as a bed, started by the tap that opens it,
which is all design 8 has.

## 7. Still out after J524, and why

| What | Why |
| --- | --- |
| The community row behind a link | a new place for it is a design decision; v24 keeps design 8's Create |
| The chat's own Begin as a chapter | a session made in the chat is not a chapter of the plan |
| Anything clinical (the goal-to-plan table, health and help wording) | waits for the clinical lead; v24 only uses wording already in the app |
| Design 8's secondary text colour | about 4.2 to 1 on white, under AA; a token of the design system, so a design-system decision |
| Cue tones, a living light, motion beyond design 8 | the standing rule (HANDOFF §2 rule 20) |
