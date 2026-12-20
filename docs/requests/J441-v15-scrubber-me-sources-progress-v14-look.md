# J441 · Design v15: the v3/v5 scrubber in the player, Data sources under Sessions on Me, Progress back to v14's look

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | The business owner, relayed by the product owner |
| **Kind** | Code (consumer, design v15 only, staging) |
| **Journal** | J441 in `docs/WORK-JOURNAL.md` |
| **Update** | U336 (`08549a2`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (Indonesian, paraphrased): "do this in the background and in v15; screenshots 3 and 4: the
business owner wants that brought to v15." Four WhatsApp screenshots from the business owner:

1. The player, production design v3 (left) beside staging v15 (right). On v3 the seek bar is circled: a thick bar
   with a warm gradient fill, a white round knob, the times under it. v15 has a thin plain white line. "Include this
   detail to our new."
2. v15 Data sources (left) and v15 Me (right: Sessions, Credits & plan, Notifications, Invite a friend, Settings,
   Help). "I need Data Sources under session inside Profile."
3. v14 Progress on a phone: "Chapter 1 done. It's a start." over a soft gold line ("4 weeks ago · Example … Today"),
   a dark next-chapter card ("Chapter 2 · Respiratory Awareness · Builds on last night", gold play, 3 min), rows
   (What works for you, Your journeys 3, Data sources), the ask bar. "What happened to this nice view? It v14"
4. v15 Progress: "You / How you've helped yourself", a boxed "Chapter 1 tonight · Why tonight matters" card with
   Play tonight, a boxed path "From low mood to emotional vitality, Chapter 0 of 25" with the milestones. "And this
   is v 15.. looks much less nice"

## Interpretation and assumptions

- v15 only (`useV15()`, `RELEASES.uiV15`). v1 to v14 and production render as before. The mobile layout freeze is
  lifted for these v15 changes only, because they were asked for explicitly.
- **Scrubber:** reuse the component v3/v5 uses rather than redraw it. It was inline markup in `PlayerPage` plus the
  `.u-scrubber` class, so it was taken out unchanged into `src/components/ui/Scrubber.tsx` and used by both players.
  The gradient is the one the business owner circled (the class's own, `#ae4b46 → #ffc500`), not a new one. v15 keeps
  its own times (elapsed and remaining, as before), set under the knob the v5 way. On v15's solid dark panel the
  class's 40% black empty track disappears, so v15 gets a light empty track (scoped CSS); fill and knob are the same.
- **Data sources on Me:** a row directly under Sessions, same row style (Lucide watch, label, a short line like
  Sessions has: how many are connected, from the v15 source store the page itself writes, "None connected yet" or
  "2 connected"), opening the existing Data sources page (`/wellness` with the Connect view). While it is open from Me
  the tab bar keeps Me selected; Back goes back to Me (in history, or to `/profile` when Me is not the page before).
  Progress's own Data sources row now reads the same store on v15 (it read the v6–v14 one), so both say the same.
- **Progress, lead's interpretation as head of product:** v14's look and structure is the base, built from v14's own
  parts (the sentence, the line, the dark next-chapter card, the quiet rows), not a copy. v15's additions stay, in
  that language:
  - The sentence says where the person is on their plan: "Your path starts here." (no plan), "Your first chapter is
    tonight.", "Chapter 1 done. It's a start." (exactly v14's), "Three nights in a row.", "It feels easier now.",
    "Halfway there.", "You made it." (on the night a milestone is reached), "N nights in a row.", "Chapter N done.
    Rest well.", "Last night felt good / okay." or "Last night was hard. You're still here." (before tonight's),
    "Welcome back. No catching up needed." (after two nights or more away), "About the same lately." (a stall).
  - The line is the person's own check-ins (Example on review samples), empty until there are two; one check-in is
    a glowing first dot with the rest of the plan dotted ahead. Long lines are smoothed a little so single nights do
    not read as steps.
  - The dark card plays the next chapter, in plain words: "Chapter 2 · Noticing your breath" (the lead decided on
    2026-12-20, J436, that the phone never shows a catalogue name like "Respiratory Awareness"). The app had no
    consumer mapping (the board's is keyed by practice id in a docs script), so `src/v15/plainNames.ts` holds the
    labels for every practice that can lead or stand in for a v15 chapter, with the board's wording where the
    practice is the same; the coach's moments use it too ("Try breathing in rhythm instead of noticing your breath
    for three nights"). Before a plan the card says "Start your first plan · Two questions, then chapter 1" with an
    arrow.
  - The milestone path is one line under the card (the five dots and "Next: Three nights in a row · 2 more nights in
    a row", the same line Create shows), and the full path is one tap behind it, as "Your path" (unboxed). Before a
    plan: "Your path: five milestones, lit as you go".
  - Coach moments: one at most, and only when it adds something to the sentence and card: the stall's suggested
    change, as a quiet line with "Talk it through". The other moments are said by the sentence and the card's why.
    The milestone moment (the sheet when one is reached) is unchanged.
  - Others (how your sessions helped other people, A167) stays below the rows, headed. The You heading at the top is
    dropped: the page opens on the sentence, as v14 does.
  - The ask: v15 keeps its floating sparkle button. Screenshot 3 shows v14's ask bar, but the floating button was the
    product owner's own ask for v15 (J426) on every menu; bringing the bar back on Progress only would make Progress
    the odd one out. Said here so it can be changed in one line if wanted.

## What was done

1. `Scrubber` taken out of the v2–v14 player unchanged; the v15 player uses it (`data-v15-scrubber`), the times under
   it; a light empty track on v15's panel only.
2. `src/v15/sources.ts`: the v15 source store (`readConsentV15`, `connectedSourcesV15`, `sourcesHint`), read by the
   page, Me and Progress. Me's Data sources row (v15); `WellnessPage` Back to Me; `TabBar` keeps Me selected.
3. `ProgressHomeV14` split into exported parts (`StoryV14`, `LineV14`, `NextCardV14`, `RowsV14`, `progressRows`),
   with v14's DOM byte-identical (checked by rendering the old and the new component with the same props in all
   three demo states). `LineV14` takes an optional caption, label and a first-dot start; `NextCardV14` an arrow icon.
4. `src/v15/progressHome.ts` (pure: the words, line, card and note for each moment) and `ProgressHomeV15.tsx`;
   `ProgressV13` renders it on v15 (lazy). `JourneyPathDetailV15` is the Your path view (tab `Path`; old
   `/wellness#journey` links open it; Create's "Next:" line and the coach's "See your path" open it).
5. Plain practice names (`plainNames.ts`) in the card and in `coach.ts`.
6. Tests, the design-system catalogue entry for `Scrubber`, the v15 "what changes" dialog words and previews, records.

## Files and pages touched

`src/components/ui/Scrubber.tsx` (new), `src/pages/PlayerPage.tsx`, `src/v15/PlayerV15.tsx`, `src/index.css`,
`src/pages/ProfilePage.tsx`, `src/pages/WellnessPage.tsx`, `src/components/ui/TabBar.tsx`, `src/v15/sources.ts` (new),
`src/v15/DataSourcesV15.tsx`, `src/v14/ProgressHomeV14.tsx`, `src/v14/progressHome.ts`, `src/v15/ProgressHomeV15.tsx`
(new), `src/v15/progressHome.ts` (new), `src/v15/plainNames.ts` (new), `src/v15/coach.ts`, `src/v15/JourneyV15.tsx`,
`src/v15/MilestonePathV15.tsx`, `src/v15/useCoachAction.ts`, `src/v13/ProgressV13.tsx`, `src/designsystem/catalogue.ts`;
tests `src/v15/progressHome.test.tsx` (new), `src/v15/player.test.tsx`, `src/v15/v15.test.ts`.
The v15 "what changes" dialog: `src/versions/versions.ts` and its previews `public/versions/v15/progress-path.webp`,
`player.webp` (re-shot) and `me-sources.webp` (new).
Screens: the player (`/play/<slug>`), Me (`/profile`), Data sources (from Me), Progress (`/wellness`), Your path.

## Staging location

Staging, design v15 (Design switcher → v15). `?journey=new|first|tonight|streak|missed|stall|easier|halfway` on
`/wellness` loads a labelled review sample. Not on production (`RELEASES.uiV15` is off there; v15 is not in
`PRODUCTION_VERSIONS`).

## Goal, baseline and "done when"

Done when, on v15: the player shows the v3/v5 seek bar and it seeks by pointer and keyboard; Me lists Data sources
right under Sessions and Back from it returns to Me; Progress reads like v14 (sentence over a line, the dark card,
quiet rows) with every review sample sensible and no catalogue name; v14 and v5 unchanged. Met (below).

## Results and numbers

- Every review sample, its sentence and card (computed, `progressHome.test.tsx`): new "Your path starts here." /
  Start your first plan; first "Chapter 1 done. It's a start." / Chapter 2 · Noticing your breath; tonight "Last
  night felt good." / Chapter 3; streak "Three nights in a row."; missed "Welcome back. No catching up needed." /
  Picks up where you left off; stall "About the same lately." plus the one coach line; easier "It feels easier
  now."; halfway "Halfway there." / Chapter 23 · Sleeping more deeply.
- Unchanged versions: v14 Progress DOM identical (old vs new component, three demo states); screenshots of v14
  Progress (375, 1440), v14 Me, v5 and v14 player differ from before by less than two runs of the same build differ
  from each other (animations), e.g. v14 Me 587 pixels before/after vs 2,063 run to run at a 10% tolerance.

## Verification

- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (1,601 passed; one failure that is not from this change: `progressSummary.test.ts` lists the pre-registered iterations and the parallel Iteration 8th work had pushed its J440 pre-registration before its registry entry), `npm run build`. v14's Progress DOM compared old vs new component in a throwaway test (identical).
- Playwright on the dev server (signed in, review samples), saved to the session scratchpad `v15-asks/`, before and
  after: v15 player mid-play at 375 and 1440; v15 Me, Data sources opened from Me, Me after Back at 375; v15
  Progress for all eight samples at 375, `first` and `tonight` at 402 and 1440; v14 Progress 375 and 1440, v14 Me,
  v5 and v14 player (unchanged). No horizontal overflow at 375.

## Commits

`08549a2` (the change), then the records commit and a merge of `origin/web_app`.

## Open questions and follow-ups

- A `Scrubber` story on the `storybook` branch (follow-up, as CLAUDE.md asks for new shared components).
- If the business owner wants v14's ask bar back on v15 Progress (instead of the floating button), it is one switch;
  the floating button was the product owner's J426 ask, so it stays until asked.
- The "What works for you" row shows no value on a plan's review samples (the demo noticing reads the sample's
  check-ins and finds no lead yet); as on v14.

## Related research, reports and patches

`docs/update-log/patches/U336-08549a2.patch`; CHANGE-LOG entry of 2026-12-20 (U336); `docs/briefs/EUGENE-CONTEXT.md`
A169 to A171 and timeline row 74; J426 (the floating ask, Others), J436 (plain practice names), J401 (the v15
player), U291 (v15 guided journeys).
