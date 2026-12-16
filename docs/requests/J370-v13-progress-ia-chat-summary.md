# J370 · Design v13: Progress as Overview + Journeys with Aurelia's voice, and a Summary for every chat

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (WhatsApp feedback on v13 Progress, relayed by the product owner, who explicitly asked for these mobile changes); EUGENE-CONTEXT A106 |
| **Kind** | Code (consumer, staging only, v13 only) |
| **Journal** | J370 in `docs/WORK-JOURNAL.md` |
| **Update** | U274 (`3ab8bab`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U274-3ab8bab.patch` |

## Original request

The business owner: “Journey and Plan is having the same content with slight different data and CTAs … this is really not good UX.” and “When I enter Progress.. I feel overwhelmed.. this is my first impression.” Task 1: merge Journey and Plan into one Journeys list (one card per journey: plain name, "Chapter 7 of 20", one soft indicator, a status word with no score, one Continue; the card opens the V13Dialog with the plan, chapters done, what helped, Talk about this in chat and remove; no ×, no Open in Chat on the card); cut the tabs from four to two or three; lower the first-impression load (one headline, one visual, at most three blocks above the fold, the readings banner folded into one quiet line, the check-in in one place, the demo switcher out of product UI); bring Aurelia's voice into Overview (What I noticed with sources, Did I get that right? stored locally, What I'll adjust next from steer() and the plan, then one next step; copy for First time, Active and Rough); one card system, no truncated titles, 44px targets, light tokens with the gold accent, the review pen clear of content, no horizontal scroll at 402. Task 2: a per-chat Summary from the chat header and from each Recent row, built in a pure tested module, honest when data is missing, working for `?thread=`. Also previews, an A-row, logs and tests.

## Interpretation and assumptions

- Two tabs, Overview and Journeys; Data sources a row inside Overview that opens its own view (rationale in `docs/research/v13-design-notes.md` §22).
- The demo switcher became a collapsed "Preview state (demo)" menu at the foot of Progress rather than a StagingBar control: StagingBar is shared by every page, and this switch only means something on Progress.
- The check-in sits once, on Journeys (it feeds the plans there); Overview has none.
- Journey names in plain words are derived from the journey's domain (sleep → "Sleeping more deeply"); the catalogue title stays in the pop-up context.
- "How you felt" in a chat Summary comes from the check-ins of the journey the thread belongs to; no check-in is tied to a single thread yet, so a thread outside a journey says "No check-in for this chat yet".
- The demo insights and their source counts are example data drawn from the demo model, as the rest of v13 Progress is.

## What was done

- `src/v13/ProgressV13.tsx` rewritten: two tabs, the Overview with `AiVoiceV13`, the Data sources row, `JourneysV13`; the old journey card, detail sheet, starters, patterns and trajectory removed.
- `src/v13/journeys.ts` (cards, status words, plan ahead, removed journeys in `aurelia.v13.removedJourneys`), `src/v13/JourneysV13.tsx`.
- `src/v13/aiVoice.ts` (insights, sources, corrections in `aurelia.v13.noticedFeedback`, the adjust sentence from `steer()`), `src/v13/AiVoiceV13.tsx`; `CalmOverviewV13` takes a `voice` slot in place of "Lately".
- `src/pages/WellnessPage.tsx`: title-only header on v13, `PreviewStateMenu` at the foot.
- `src/v13/chatSummary.ts`, `src/v13/ChatSummaryV13.tsx`; `ChatHeader` gets `onSummary` (header button and menu row); `ChatPage` opens it; `RecentChatsV13` rows get a Summary button (the chevron gave way to it); `recentChats.ts` stores `playSlug` and `withStored` keeps what a reopened thread made.
- Previews: `progress-overview-voice.webp`, `progress-journeys.webp`, `chat-summary.webp` and their before images (19 to 24 KB); `versions.ts` and `v13Brief.ts` updated.

## Files and pages touched

The files above, plus `src/v13/v13.test.tsx`, `src/v13/journeyDialog.test.tsx`, new `src/v13/progressIa.test.ts`, `src/v13/chatSummaryDialog.test.tsx`. Pages: `/wellness`, `/chat`, `/home` on design v13. No file in `src/components/` was added (ChatHeader gained one optional prop).

## Staging location

Staging, design picker → v13: Progress (`/wellness`), any chat (`/chat`), Create → Recent. Gated by `useV13()`. Not on production.

## Goal, baseline and "done when"

Goal: Progress that a first visitor does not find overwhelming, and journeys shown once. Baseline: four tabs, the same three journeys on two tabs with different numbers and CTAs, a banner and a switcher above the content, 99 words above the fold at 402. Done when Journey and Plan are one list with one action per card, Progress has two tabs, the switcher is out of the header, and each chat has a Summary. Met: 89 words above the fold, two tabs, one card per journey (tested), Summary from both entry points.

## Results and numbers

Playwright at 402×874 and 1280×874: page width 402 / 1280 in every state; tap targets 44px or more on the new controls; the sample insights are labelled demo data.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (full suite). Screenshots before and after at 402×874: Progress in First time, Active and Rough; Journeys and a journey pop-up (before: Journey and Plan); chat header with Summary, the Summary pop-up, Summary from a Recent row; and at 1280.

## Commits

`3ab8bab` (the change, merged with U273 from origin/web_app); the logs commit follows it.

## Open questions and follow-ups

None waiting. A list of all chats and check-ins tied to a single thread need a backend.

## Related research, reports and patches

`docs/research/v13-design-notes.md` §22, `docs/update-log/patches/U274-3ab8bab.patch`. Follows J369 ([J369-v13-hero-height-sample-numbers.md](J369-v13-hero-height-sample-numbers.md)) and J368.
