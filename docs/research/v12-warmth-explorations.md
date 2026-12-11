# Design v12: warmth explorations (12.1 to 12.4)

The brief: Aurelia should feel warm, welcoming and caring, in the words and in the elements, because it is a wellness app and the first thing it gives is a welcome. Four explorations, each with its own style, on top of v11. Layout may change; brand and theme stay (gold and espresso, Mulish, the logo, the tokens). AKPs are the reference for tone and look.

Roles held while writing this: head of product, head of design, head of brand.

## Roast, round 1: head of product, on v11

- **Home does not welcome a member.** A person who comes back sees the same "How do you want to feel?" as a stranger. There is no name, no "good evening", and no sign that Aurelia remembers yesterday.
- **The moment after a chapter is spent on us, not on them.** It runs numbers (4 → 7), then a rule ("why this change"), then a Plus offer. Selling in the most tender minute of the day reads as transactional.
- **"Chapter 4 of 42" is homework.** Forty-two is a reason to quit before starting.
- **v11 optimised the metrics, and it shows.** Dots, offers and trials are the mechanics of retention. Care is what makes people come back for the right reason.

## Roast, round 2: head of design

- Every card has the same weight, the same border and the same radius. Nothing says "start here".
- The espresso gradients are beautiful but heavy at night, the hour this app is used most. The dark card fills half the phone.
- There is a lot of chrome and very little breath: borders, chips and labels everywhere. Warmth needs light, softness and space.
- The week dots are gamification in a calm costume.
- The check-in sheet is still not a dialog (`role="dialog"`). It is the top UX readiness issue.

## Roast, round 3: head of brand

- **The voice changes from screen to screen.** Coach ("It's working, so we'll move a little faster"), engineer ("Why this change?"), salesperson ("Try Plus free") and lawyer ("Preview only: nothing is charged").
- **The brand promise is generative wellness made for you.** The product speaks about plans and chapters, not about the person.
- **Warmth is not exclamation marks.** "You're amazing!" alienates someone in pain. Warmth here means three things:
  - noticing ("you came back on a hard week");
  - permission ("if you'd like", "rest counts");
  - honesty ("this is a draft plan").
- **The AKPs already describe the warmth we want; the app does not use them.**
  - Voice: WN-WA04 *Very warm nurturing*, WN-PE04 *Friend voice*, WN-PZ07 *Self-compassion preset*.
  - Image: WI-VO2 *Sense of safety*, WI-VST3 *Warm earthy*, WI-VT3 *Warm grading*, WI-VT1 *Soft gradients*, WI-VM5 *Biophilia*.
  - Music: WM-MES2 *Warmth*, WM-SST1 *Warm & soft*.

## Roast, round 4: of this plan, before building it

- **Four palette swaps is not four explorations.** Each one needs its own idea and structure (where the welcome sits, how progress is drawn, how the voice speaks), not just another gradient.
- **Sentimentality risk.** No toxic positivity, no "journey" clichés, no fake intimacy. Every warm line must still be true.
- **Word count risk.** UX readiness already penalises v11 for words. Warmth has to come from better words, not more of them.
- **The time-of-day greeting can be wrong.** A shift worker opens the app at 07:00 after a night shift, so the greeting follows their pace setting, not only the clock.
- **Safety stays first.** Warm copy must never make the way to help harder to find, and "Get help now" stays one tap away in every variant.
- **The dashboard rule.** Every iteration updates the dashboard. Warmth cannot be honestly scored by the simulation yet, so the dashboard shows the four explorations as candidates. v11 stays the scored current design until one exploration is chosen.

## The plan

### Shared in all four (from the earlier recommendations)

| # | Feature | Where | From |
| --- | --- | --- | --- |
| 1 | **A real welcome**: their name, the time of day (or after their shift), and "How are you arriving?" with five gentle answers that tune today's chapter. | Create (signed in) | Roast 1 |
| 2 | **A soft close after a chapter**: one caring line, and tomorrow's chapter previewed. The numbers stay, smaller. | Check-in | Recommendation 4, roast 1 |
| 3 | **Plus leaves the check-in.** It is offered on the next visit, on Create, never in the minute after a chapter. | Create | Roast 1 |
| 4 | **What helped you**: the practice that lifted them most, from their own check-ins. | Progress | Recommendation 8 |
| 5 | **Gentle milestones** at chapters 7, 14 and 21, said as a moment rather than a score. | Progress | Recommendation 19 |
| 6 | **"Your sleep plan, chapter 4"** instead of "Chapter 4 of 42". | Create, Progress | Roast 1 |
| 7 | **The check-in sheet becomes a dialog**, with Escape and focus handling. | Check-in | Roast 2 |

### Four styles

| Version | Name | The idea | AKP references | Layout |
| --- | --- | --- | --- | --- |
| 12.1 | **Hearth** | A warm room in the evening: sit down, you are expected. | WI-VST3 Warm earthy, WN-WA04 Very warm nurturing, WM-MES2 Warmth | One warm card holds the welcome, the arriving question and today's chapter together. Amber light on cream, deep rounded corners, a soft glow. |
| 12.2 | **Dawn** | Light coming in: calm, open, nothing asked yet. | WI-VO2 Sense of safety, WI-VT1 Soft gradients, WI-VT3 Warm grading | A large greeting set on a sunrise wash, wide whitespace, borderless content, one quiet line of choices. |
| 12.3 | **Letter** | A note from a friend who remembers you. | WN-PE04 Friend voice, WN-PR06 Relaxed conversational prosody, WN-PZ07 Self-compassion preset | Home reads as a short first-person note from Aurelia, with the choices written into the sentence as underlined words, plus a signature. |
| 12.4 | **Garden** | Growth you can see, at your own pace. | WI-VM5 Biophilia, WI-VE1 Forests, WM-SST1 Warm & soft | Organic rounded shapes. Progress is a plant that grows a leaf for each chapter you play, in brand gold, and the welcome sits beside it. |

Brand rules kept in every variant:

- the tokens (gold, espresso, cream), Mulish and the logo;
- the 20px gutter and the radius scale;
- "Get help now" always within one tap;
- no new colours outside the token set.

### Done when

- [ ] The four versions can be picked on staging (v12.1 to v12.4). Production is unaffected.
- [ ] A member opening Create is greeted by name and time, with the arriving question, in all four.
- [ ] No Plus offer appears in the minute after a chapter in any v12 variant.
- [ ] The check-in sheet passes the dialog checks.
- [ ] Each variant has before/after previews.
- [ ] The dashboard lists the four explorations, and v11 stays the scored current design until one is chosen.

---

# Round two: after the business owner's review and the deep research

The product owner reviewed the first build of 12.1–12.4 in the browser and called it ugly and cheap. Deep research on the best wellness apps followed (full report: `reports/Premium warm wellness app design.md` in the working folder; notes in `research_notes/`). Its one-line finding: **premium in wellness means restraint plus forgiveness.** That looks like one warm hue on a neutral ground, one typeface, one visual world and one primary action per screen, with no punishment for lapses and no selling at tender moments. The precedents:

- Headspace's single Today tab;
- Oura's 2025 redesign (five tabs down to three, "lighter and more grounded");
- Apple Design Award 2024 winners Gentler Streak and Bears Gratitude;
- How We Feel's colour-as-meaning check-in;
- Calm Sleep's luminous night system by BUCK.

## Roast, round 5: the first build, judged against the research

- **It added, it never replaced.** The welcome was stacked on top of the old Home, so a member saw two headlines ("Still up, Adam?" and "How do you want to feel?"), the logo in the middle of the page, an ask field, recents, then the community shelf. That is three primary actions on one screen. Research: one Today surface, one primary action.
- **Chip clutter.** Five pill buttons for "How are you arriving?" plus filter chips further down. The research's cheap-tells table names pill and chip clutter first.
- **Cards inside cards.** The check-in sheet stacked a cream care card, a grey numbers card, a coach sentence, a "Why this change?" link and a next line: five blocks after the most tender minute of the day.
- **Gold everywhere.** Gold gradient buttons, gold-tinted cards, gold underlines and gold leaves. The research's warning for this exact palette: gold is rare, flat and meaningful, or it reads as cheap luxury.
- **The four styles were the same layout in four skins.** The Garden plant was too small to read; the Letter's choices hid inside a paragraph (a memory and reading load the W3C COGA guidance warns against for low-energy users); Dawn and Hearth were the same gradient card at two temperatures.
- **The Plus offer moved to Home.** Research: home-screen upgrade prompts are what reviewers criticise most (Finch). Monetisation belongs where the person goes to look for it.

## Roast, round 6: of the redesign plan

- A dark evening direction can fail contrast and turn gold into kitsch glow. Cream text on espresso is safe; gold is only light, never text.
- A character can become a pet to feed (Finch's trap). The emblem reacts to how you arrive; it never wilts when you miss a day.
- A colour-led check-in can sprawl the palette. The quadrants use the brand's own warm neutrals; gold marks only "you".

## The redesign: rules shared by all four

1. **One Today screen replaces Home for a member.** It holds the greeting, one reflective line, how you are arriving, tonight's one chapter, the month's totals and one quiet link to explore. The old hero, ask field, recents and shelves leave this screen: they live in Discover and Library. Research: Headspace, Oura.
2. **One primary action, one gold.** The chapter's Start button is the only gold fill on the screen. Everything else is espresso ink on cream.
3. **Type does the work.** Mulish only. Hierarchy comes from size and weight: a light display at 34–40px over 15–17px body, with one italic line per screen at most. Research: Headspace Aperçu, Oura.
4. **A two-tap check-in with words, not scores.** It leads to one sentence and a tuned chapter. Research: Daylio, How We Feel.
5. **Totals, not streaks.** "This month: 6 chapters, 53 minutes." There is no dot grid or anything to lose. Research: Gentler Streak, Finch's pause, Mobbin on streak anxiety.
6. **A quiet close.** After a chapter there is one acknowledgement, the change in plain words ("You came in at 4 and leave at 7"), tomorrow if they'd like, and Done. No numbers box, no coach rule, no offer. Research: Calm, Finch.
7. **No selling on Today or after a chapter.** Plus lives in Me and at the free limit. Research: FTC sweep, Apple 3.1.2, Finch critique.
8. **Support is always one tap away.** "Need someone now?" sits at the top of Today in every direction. Research: Wysa's always-visible SOS.

## The four directions (from the research's recommendation)

| Version | Direction | Precedent | AKP references | What makes it different |
| --- | --- | --- | --- | --- |
| 12.1 | **Morning light**, editorial calm | Oura by Instrument, Stoic | WI-VT1 Soft gradients, WI-VT3 Warm grading, WN-PR06 Relaxed conversational prosody | No cards. A wash of light at the top that follows the hour, a large light greeting, one italic line, hairline separators. |
| 12.2 | **Hearth**, character warmth | Gentler Streak, Bears Gratitude | WI-VO2 Sense of safety, WN-WA04 Very warm nurturing, WM-MES2 Warmth | One owned emblem: an amber glow that settles or brightens with how you arrive and greets you after each chapter. It is never a pet to feed. |
| 12.3 | **Evening ritual**, dark espresso | Calm Sleep by BUCK, Endel | WI-LFT1 Low-key lighting, WN-PZ01 Sleep narrator preset, WM-SE3 Night rain | An espresso ground with cream type; gold appears only as candlelight. Wind-down framing. |
| 12.4 | **Emotional landscape**, colour as meaning | How We Feel, Headspace 2024 | WI-VF1 Color fields, WI-VM4 Chromotherapy, WN-PZ07 Self-compassion preset | The check-in is a 2×2 map of energy against pleasantness in warm neutrals; you pick a place, then a word. Gold marks only "you". |

---

# Round four: self-roast of round three, with scores

The product owner's verdict on round three (Glow, the deck under the orb): still "a stack of text". Scored honestly, 1–10, by the head of design and head of creative:

| | Identity | Craft | Warmth | Hierarchy | Mobile feel | Overall |
| --- | --- | --- | --- | --- | --- | --- |
| 12.1 Sunrise | 5 | 5 | 6 | 4 | 5 | **5** |
| 12.2 Glow | 6 | 5 | 6 | 3 | 5 | **5** |
| 12.3 Night sky | 6 | 5 | 6 | 4 | 6 | **5.5** |
| 12.4 Feeling field | 6 | 5 | 5 | 4 | 6 | **5** |

## What is still wrong
- **The hero is the only designed thing; the deck is a document.** The page puts one visual idea on top, then a sheet of centred paragraphs, a coloured label, a 30px title, a grey line and a button. That is the "stack of text" the product owner sees. A premium app treats every block as a composed object, not a paragraph.
- **Too many sentences at once.** Greeting, a noticing line, a reply line, a label, the practice name and the plan sentence: six lines of type in a row with nothing visual between them.
- **No imagery of our own.** Everything is gradients and CSS shapes. Calm has its photography, Headspace its illustration, Endel its generative art. Aurelia has nothing that says "this is Aurelia" at a glance.
- **Tonight's chapter has no face.** It is the one thing we want them to do, and it is a name in thin type. It should be the most beautiful object on the screen: an artwork card you want to touch.
- **The deck duplicates the hero.** Glow puts the greeting in the deck, below the orb, so the eye goes orb → empty hint → wall of text.
- **The totals line is the weakest line on the screen.** It is a sentence where a small, warm visual would do.

## Round four plan
1. **Own the imagery.** Use eight Higgsfield artworks (≈10 credits of the 15 given), all in the brand palette with no people and no text: one full-bleed hero per world, plus one chapter artwork per world.
2. **The chapter becomes a card.** Each world gets a tall artwork card with the practice name over the image, minutes as a chip, and Begin inside the card. It becomes the object of the screen.
3. **Greeting and notice live in the hero, over the art.** The deck holds only the card and the check-in, with no paragraphs.
4. **The arriving answer shows as one short line under the words.** The long reply moves into a soft caption on the card.
5. **Totals become a small visual.** Rings, dots or stars that fill in by this month's chapters, plus one short line.

## Round six: quiet and real (2026-12-11)

**Owner's verdict on round five:** all four feel stiff, unnatural, "AI slop". References given: lapa.ninja (search "ai"), a dark Apple Health metric list, america.gov's composer that docks to the bottom as you scroll (asked for Create and Explore), the StockMotion library, and 40 Higgsfield credits.

**Self-roast: why round five read as machine-made.** Centred stacks; ornaments that stood for nothing (a breathing flower, a spiky shape, sun rays); uppercase labels on everything; one card per thought; a gradient hero that was not a picture of anything; the product's core act (say one sentence, get a session) missing from its own home screen.

**Rules for this round.** Only what carries meaning: the person's words, a real cover, their own numbers, help. Left-aligned, sentence case, four type sizes, hairlines instead of boxes, one gold for marks that mean "you". Motion only where something changes.

**Built (src/v12, staging only).** One structure for all four: greeting + noticing line; the composer ("What would help right now?", examples people actually say, cycling; mic; sends to the chat), which docks as a pill above the tab bar once it scrolls away (portalled, `ComposerV12`, also on Explore); tonight's chapter with its real cover and one Begin; arriving as five words underlined in gold; "Your numbers" in Apple Health's form (how you left, change per chapter as before→after ranges, time for you, chapters by week), read only from their check-ins and empty until the first; help and Explore rows.
- 12.1 Paper: warm paper. 12.2 Night: warm black (Health dark). 12.3 Cover: tonight's photo leads. 12.4 Constellation: the Aurelia network artwork rendered as gold particles by StockMotion's particle hero (`public/v12/particle-hero.js`), touch polishes them.
- Higgsfield not used: the catalogue's real covers carry the photography, and the account still refuses generation on the free plan.

### Round six, app-wide (2026-12-11)

**Owner:** not only Home; every page, the chat included, has to change; work as head of design, product, brand and creative.

**System (one for the whole app, through the semantic tokens in `src/styles/versions.css`, 121–124 only):** the system face; warm paper `#F6F3EE` instead of grey; espresso ink `#22190F`; hairlines instead of drop shadows; page titles 30/35 semibold, tight; sentence case instead of uppercase labels; Discover's yellow wash removed. Your chat words sit in an espresso bubble; Aurelia's are plain text at 16/23.

**Photographs lead on every main screen (lazy `src/v12`, shared `photos.ts` / `parts.tsx`):**
- Chat (`ChatWelcomeV12`): opens on the hour's photograph with Aurelia's first line ("Adam, I'm here. Can't sleep? Tell me what's on your mind."), then three ways in, each with its own picture and the words a person would type. Replaces the grey chips and the empty-thread illustration.
- Progress (`CareProgressV12`): the month in one sentence on the evening photograph, what helped, then "In numbers" (the Health-style list). The espresso recap card stays in v11.
- Me (`MeCoverV12`): a place (dawn ridgeline) with the person's own portrait and name on it, then this month and what they are working on. Never another person's photograph under their name.
- Today and Discover as before (hero by the hour, mosaic, stories, docking composer).
- Player (v12): glass back and share buttons instead of white squares, a quiet scrim, the chapter and title in words above the scrubber, times at 12px instead of 8px.
- Daily check-in (`DailyCheckInV12`, through `DailyCheckInSheet`): the hour's photograph with "How are you, really?", five words (Heavy, Low, Okay, Good, Light) on the same 1–5 scale with a short reply, "Did yesterday's chapter help?" as It helped / Not really, an open line for a note, "Keep today". Same entry, same save; only the asking changes.

---

## Round seven: quiet luxury editorial, app-wide (2026-12-12)

**Owner:** iterate v12.1–12.4 across other pages too (not only Home and Chat), working as head of design, head of creative and head of brand — refined, modern luxury minimalism, fluid, zero AI slop; generate bespoke imagery where needed.

**What changed across the whole system (`src/styles/versions.css`, `src/v12/v12.css`):**
- **True theme lock across every screen:** `12.1 Paper` and `12.3 Cover` run warm honed travertine alabaster (`#F5F1EA` ground, `#FDFBF7` surfaces, `#1D1712` espresso ink, `#C89428` burnished gold); `12.2 Night` and `12.4 Constellation` run full app-wide obsidian espresso (`#0B0A09` ground, `#151311` cards with specular top hairline, `#F3EEE6` bone ink, `#E2B550` candlelight gold) — including the frosted glass TabBar, sticky headers, Chat cockpit, Discover, Progress, Me, Library, Session detail, Upgrade, Settings and Story.
- **Four bespoke editorial photographs generated (no people, no hands, 46–59 KB WebP):** `sleep.webp` (raw linen bedding, walnut nightstand, warm alabaster lamp — replacing the temporary Unsplash fallback), `sanctuary.webp` (Aman-style travertine colonnade & reflecting pool for Me & Upgrade), `discover.webp` (fluted smoked glass & sandalwood still life for Discover), and `progress.webp` (sunlit lime-wash plaster meditation alcove for Progress).
- **Four distinct Today directions (`TodayV12.tsx`):** `12.1 Paper` (travertine daylight gallery + floating composer), `12.2 Night` (obsidian editorial header + split nocturnal Tonight sanctuary card with wave pulse & gold Begin), `12.3 Cover` (tall cinema poster of tonight's session + editorial lookbook), `12.4 Constellation` (sculptural golden Aurelia spiral & star-node WebGL particle constellation — zero human silhouette — on pure obsidian).
- **Dedicated lazy v12 screens app-wide:** `DiscoverV12.tsx` (underlined category filter, zero gray chips, 2-col photographic grid), `LibraryV12.tsx` (photographic rows, quiet gold status dot, underlined Created/Played), `SessionDetailV12.tsx` (full-bleed hero, circular glass controls, hairline stats, refined Recreate footer), `UpgradeV12.tsx` (sanctuary twilight header, hairline Free vs Plus, calm 7-day timeline), unified `SoftCloseV12` & `CareProgressV12` (architectural Plan & Data sources rows), dark-mode-ready `DailyCheckInV12`, refined `ChatHeader` / `ChatComposer` (56px capsule, fixed viewport height inside StagingBar), breathing aura on `PlayerPage`, and scroll-to-top on tab changes (`useScrollTop`).
