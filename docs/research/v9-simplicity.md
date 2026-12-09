# Design v9: simplicity (A93)

The business owner on the v7/v8 app (7 Dec 2026): "it feels very overwhelming
on copy side… find Apple / Insight Timer simplicity in UI/UX and its copy
size… HealthGPT UI simplicity" and "Too complicated." The product owner asked
for the app change, mobile included. v9 = v8 + simplicity, staging only
(`RELEASES.uiV9`), not in `PRODUCTION_VERSIONS`. v1–v8 are unchanged.

Rule applied to every screen: one headline, one short line, one primary
action. Fewer cards. No jargon (StateFlip, AKP, chapter-model terms) on the
consumer side. Larger headline type and more space between sections below
`lg`; desktop gets the same removals and no layout change.

## Word count per screen (402px, visible words)

Measured in the browser on staging (Playwright, 402 × 874, the whole scroll
height; the staging bar, the tab bar and the desktop sidebar are not counted;
words in horizontally off-screen cards are not counted).

| Screen | v8 | v9 | Change |
| --- | ---: | ---: | ---: |
| Onboarding (welcome) | 63 | 9 | −86% |
| Create (Home) | 140 | 26 | −81% |
| Discover | 344 | 130 | −62% |
| Progress | 63 | 13 | −79% |
| Me | 33 | 17 | −48% |
| Chat (new thread) | 27 | 21 | −22% |
| Player | 8 | 8 | 0% (one button fewer) |
| **All** | **678** | **224** | **−67%** |

At 1280px: Create 277 → 20, Discover 739 → 254, the others as at 402.
Chat and Player were already short in v8; they change by one line and one
button.

## What was removed

- **Coins:** `CoinPill` renders nothing in v9, even with `always` (Progress
  header, the cockpit, a challenge, Invite). Me's "Credits & plan · 1,323"
  becomes "Plan" with no balance and no coin mark.
- **Share buttons:** the Player's share button and Me's share-profile button
  are hidden. Sharing stays in one place: the last card of the journey story.
- **Four ways to tell progress → one:** Progress has no tab row (Journey,
  Plan, Data sources). It opens on the journey card; Plan and Data sources are
  two buttons inside More, with "← Your journey" to come back. The
  recommended-needs deck moves off Progress (one card, one action).
- **Onboarding to three questions:** welcome → goal → how you feel → ready
  (with the wearable question). The "how sessions should sound" step is gone
  (defaults: 10 min, female voice, nature); the three-step explainer, the goal
  hints, the "Sessions" summary row, the first-message preview and the
  "kept on this device" line are hidden.
- **Create:** the rotating "Create the peace/mind/energy you imagine." headline,
  the "Not sure how to put it?" line and the whole community shelf (with its
  category chips). Recent conversations stay.
- **Discover:** Ongoing Live Sessions, Recreate from Community, Trusted
  Creators and Sessions with Biggest Impact. Kept: the hero, stories and one
  shelf for you.
- **Me:** the Posts / Played / Recreated counters and the row hints.

## Copy changes, before → after

| Screen | Before (v8) | After (v9) |
| --- | --- | --- |
| Create | "Create the *peace / mind / energy / state* you imagine." | "How do you want to feel?" |
| Create | "Not sure how to put it? Start from how you feel." | (removed; the feeling chips stay) |
| Create | "For you, from the community" + 6 category chips | (removed) |
| Discover | "Personal Journeys" | "Stories" |
| Discover | "Picked for You" | "For you" |
| Progress | Tabs "Journey · Plan · Data sources" | (no tabs; "Plan" and "Data sources" behind More) |
| Me | "Library · Sessions you made and played" | "Library" |
| Me | "Credits & plan · 1,323" | "Plan" |
| Me | "Notifications · New activity" | "Notifications" |
| Me | "6 Posts · 18,513 Played · 1,528 Recreated" | (removed) |
| Chat | "Hello [name], What are you creating today?" | "Hi [name]. How are you feeling?" |
| Chat | "Aurelia AI can make mistakes. Check important info." | "Aurelia can make mistakes." |
| Onboarding, welcome | "Let’s shape Aurelia around you. Three quick questions — about a minute." + three numbered steps (Tell Aurelia how you feel / It composes a session for you / Every chapter adapts, each with a line) | "Three quick questions." |
| Onboarding, goal | "This becomes your objective — Aurelia measures your progress against it." + a hint under each goal | "Pick one." |
| Onboarding, feeling | "Optional — pick up to 3. Your first session starts from here." | "Optional." |
| Onboarding, ready | "Here’s what Aurelia will start from. Tap anything to change it." | "Tap to change." |
| Onboarding, ready | Wearable: "Aurelia would read your heart rate during sessions and last night’s sleep. Nothing else, and you can disconnect it any time." | (question only: "Do you wear one of these?") |
| Onboarding, ready | "Your first message to Aurelia" + the brief; "Kept on this device for now." | (removed) |

## Not changed, on purpose

- The safety caveat in the chat stays, shorter.
- The journey story (v8) keeps its share card: the one place to share.
- Jargon: the v8 consumer screens already avoided StateFlip and AKP; the
  v9 pass found none left on the screens above. "Chapter" stays: it is the
  product's unit and users meet it as a word, not a model term.
- The proactive chat (A94, design v8+) applies to v9 unchanged.

## Code

`src/versions/versions.ts` (v9 and its dialog), `src/versions/releases.ts`
(`uiV9`), `src/styles/versions.css` (v8 rules and the tab-bar selector widened
to `:is([data-ui-version='8'], [data-ui-version='9'])`; v9's own rules:
`.v9-title`, section spacing below `lg`, `[data-v9-hide]`), and the screens:
`HomePage`, `ExplorePage`, `WellnessPage` + `JourneyV8`, `ProfilePage`,
`PlayerPage`, `ChatPage` + `EmptyThread`, `OnboardingPage`, `CoinPill`. Code
checks `useUiVersion() >= 9 && RELEASES.uiV9`. Admin → v9 before / after
(`/admin/versions/v9`, hidden from the menu like v8's) shows the counts and
the screenshots.
