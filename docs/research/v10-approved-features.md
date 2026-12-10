# Design v10: the approved features on screen (part 2, U261, J350)

10 December 2026. Part 2 of building the seven approved What's next features (A99). Part 1 (U260, `approved-features-build.md`) built the model side; this part puts each feature on a consumer screen as **design v10 = v9 + approved features**, staging only (`RELEASES.uiV10`, not in `PRODUCTION_VERSIONS`). v1 to v9 are unchanged.

## What each screen does

| Feature | Screen | What the person sees |
| --- | --- | --- |
| First chapter in three minutes | Onboarding (`/welcome`) | Three questions, one per screen (`FIRST_QUESTIONS`): "How are you, in a sentence?", "How strong does it feel?", "Minutes tonight?". `screenBrief` → a crisis shows the route to care and no session; otherwise `buildFirstChapter` (with "Which one is closer?" when the match is unsure). The wait counts real seconds up to a render time drawn from the Fast preset's P50/P95 (about 23 s / 34 s) and says so; past 40 s the ready-made chapter for that StateFlip is used. Play opens chapter 1. |
| Safety and route to care | Route to care, `/help-now`, Me, chat, Session details | One calm sentence and the helplines for the browser's country (`helpRoute`), each a tap to call or text. "Get help now" in Me and beside the chat caveat (open without signing in). Session details shows "For your safety" when the person's health notes (Settings) match the session's own words by the AI-labelled contraindication rules. |
| A StateFlip for every brief | Create, chat | What is typed (three words or more) is matched by meaning and shown as "Your plan: From persistent stress to tranquility, 42 short chapters, one a day", the first three practices with their chapters, and Start chapter 1. No "StateFlip", "AKP" or "lead" on screen. Plans exist for sleep, stress, anxiety and low mood; other matches say a full plan comes later. |
| A check-in that steers | Player (your own chapter) | A sheet over the player: "How is your mood right now?" 0–10 before, a pill "I've finished · check in" while it plays, the same question after, then `steer()`'s one sentence ("You felt worse after this one, so the next chapter is shorter (8 minutes) and gentler.") and the next chapter. The answer also fills today's daily check-in and marks it asked, so the once-a-day rule holds. |
| Flexible pacing and a reminder | Settings | Pace (standard, short track with minutes, carer, shift), one reminder time (shift end in shift mode) worded by `reminderFor`, "Add to my calendar" with the existing .ics, and optional health notes. |
| Proactive chat | Chat opener | The readings card, then one plan card from `recommendFromPlan` ("Tonight: three minutes of breath awareness, the first chapter of your sleep plan.") with Start; Why? explains in plan words. |
| Monthly recap | Progress | The journey story's cover and story become "Your month": five cards from `monthlyRecap` (minutes, the shift, what helped, better after, next month), only the last shareable. An example month from the simulator (`recapFromPlan`) is labelled Example until there are three own check-ins this month. |
| (rework) Next for you | Create, signed in | One card: chapter N, minutes, the practice, Start. |

## Words on screen (402px, whole page, staging bar and tab bar not counted)

| Screen | v9 | v10 |
| --- | --- | --- |
| Onboarding (question 1) | 8 | 8 |
| Making your chapter (new) | – | 37 |
| Route to care (new) | – | 50 |
| Create (with a typed brief; includes the shelves) | 1,007 | 1,053 |
| Chat (opener) | 93 | 80 |
| Player (with the check-in sheet) | 8 | 33 |
| Settings | 18 | 104 |
| Session details | 137 | 155 |
| Progress | 118 | 117 |
| Me | 23 | 19 |

v10 adds features, so Settings, the player and Create carry more words; each new block is one sentence and one action. Measured with `document.body.innerText` in Chromium on a local staging build. Desktop 1280: Create 1,046, Settings 107, Progress 120, chat 84.

## Scores

Re-run after the screens: **nothing moves.** The buyer agents behind the North Star read production's design (agent v3 × production v3 = staging v5), and v10 is staging only, so the North Star stays 35, activation, back after a week and feels better stay as they were, and the per-feature verdicts are unchanged (StateFlip for every brief Met, the other six Not met). Simulation quality stays 74: the persona scorer already counted the shipped modules in part 1. Production readiness stays 2. The shipped report now shows "UI on staging (v10)" per feature (`SHIPPED[].ui` in `productGoals.ts`).

## Bundle

`npm run build`: main entry 383,991 → 386,614 bytes (+0.7%); the brain and every v10 screen are lazy chunks (`FirstChapterV10`, `FlipPlanCardV10`, …). `src/versions/v10.test.ts` fails if a page imports the brain or a v10 screen statically.

## Honesty notes

- Render time on the wait screen is a draw from the Fast preset's timing, not a real render; nothing is generated yet, and the chapter plays a catalogue recording as a stand-in.
- Helplines and crisis wording are ours, to review with the clinical lead; contraindication rules are AI-labelled and unreviewed.
- The recap's example month is simulated and says Example.
