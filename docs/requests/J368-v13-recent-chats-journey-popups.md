# J368 · Design v13: Recent chats on Home, Your numbers at the end, Journey pop-ups

| | |
| --- | --- |
| **Date** | 2026-12-15 |
| **Requested by** | Product owner (mobile change explicitly requested; whether it came from the business owner is not recorded, so no EUGENE-CONTEXT A-row) |
| **Kind** | Code (consumer, staging only, v13 only) |
| **Journal** | J368 in `docs/WORK-JOURNAL.md` |
| **Update** | U272 (`49567d2`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U272-49567d2.patch` |

## Original request

1. Move "Your numbers" to the bottom of v13 Home, as on v12.4 (near the end of Today, before Need someone now? / Explore other sessions). It sat right after the next-chapter card, above the hero and composer.
2. Make "Recent" on v13 Home / Create show recent chats instead of recent sessions (it listed catalogue sessions with a creator avatar, e.g. Night Rain Sleep by its creator): icon or gold mark, the chat's title on one line, "2h ago · made a 10-min sleep chapter", a chevron; tap reopens the thread in /chat; at most 3 rows, See all if a list view exists; a gentle empty state or hide it (pick and say why); hidden when signed out; rows at least 56px, hairline dividers, Aurelia light style.
3. Progress → Journey: replace every accordion (journeys, chapters, check-ins, "When you tend to dip", "Full trajectory & check-ins") with a tappable row that opens a pop-up: bottom sheet on mobile, centred dialog on desktop, through a portal, role="dialog" with aria-modal, focus trap, Escape and backdrop to close, focus back to the trigger. Show summary, chapters, dates, the mood change in plain words and what helped; primary "Go to chat" (or contextual copy) opening /chat pre-filled through `src/v13/chatParams.ts`; secondary Close. Calm wellness voice.

Also: Changelog previews, logs, tests, screenshots at 402×874.

## Interpretation and assumptions

- "Bottom of the signed-in Home flow": after the evening suggestions shelf, the last block on the page, with the help list still directly under it.
- The chat session store holds one thread in memory, so there was no list of chats to read. v13's `/chat` now records each thread you said something in (`aurelia.v13.recentChats`, newest first, max 12; the first brief, last activity, what it made, the words only). The demo thread is never recorded. A thread reopens at `/chat?thread=<id>`; a catalogue session's conversation reopens at `/chat/<slug>`.
- "What it produced" comes from the thread's builds: "made a 12-min calm session", or "still talking" when nothing was built.
- Empty state: keep the heading with one quiet line rather than hiding it. Create is where conversations start, the line tells a new person Aurelia keeps them, and the page does not change shape after the first chat.
- No "See all": no list view of chats exists.
- Journey CTA copy: "Talk about this in chat". It uses `state=empty`, `from=journey` and `ask`, which pre-fills the composer and sends nothing. Continue (next chapter) and Story stay as quiet links inside the pop-up.
- The sheet/dialog switch is at `lg`, the breakpoint the rest of the app uses for desktop.

## What was done

- `src/v13/recentChats.ts` (records, rows, relative time; tested) and `src/v13/RecentChatsV13.tsx`; `src/pages/ChatPage.tsx` records threads and reopens `?thread=`; `src/pages/HomePage.tsx` uses it for v13 members and moves `HomeNumbersV13` to the end.
- `src/v13/V13Dialog.tsx` (the pop-up) and `src/v13/journeyDetail.ts` (plain-words mood, dates, chat URLs); `src/v13/ProgressV13.tsx` turns the journey cards, the dip pattern and the full trajectory into rows that open it.
- Tests: `recentChats.test.ts` (mapping, storage, time), `journeyDialog.test.tsx` (role, aria-modal, portal, focus in, Tab trap, Escape, backdrop, focus return, the Go-to-chat params, and the row → pop-up → /chat path); `v13.test.tsx` and the admin Changelog test updated.
- Changelog: `src/versions/versions.ts` (v13 previews: Create signed in, Create · Recent, Progress · Journey) and `src/admin/data/v13Brief.ts` (02, 09); five webp previews (22–29 KB).

## Files and pages touched

See U272. Pages: `/home` (v13, signed in), `/wellness` → Journey, `/chat`.

## Staging location

StagingBar → Design `v13` → sign in → Create (Recent, then Your numbers at the end) and Progress → Journey (tap a journey, the dip pattern or Full trajectory). Not on production.

## Goal, baseline and "done when"

Done when Recent shows your own chats and reopens them, Your numbers closes the page, and no Journey detail unfolds in place; v1–v12 unchanged; checks pass; no horizontal scroll at 402px. Met.

## Verification

`tsc -b`, `oxlint --deny-warnings` and the full Vitest suite (`--maxWorkers=2`). Screenshots at 402×874, before and after: Home top and bottom, Recent with data and empty, the Journey list, an open pop-up, the dip-pattern pop-up, chat after Talk about this in chat (composer pre-filled), and a reopened thread. Page width 402.

## Related

J362 (Your numbers on v13 Home), J363 (Overview, which moved patterns to Journey), J359 (Design v13), `docs/research/v13-design-notes.md` §20.
