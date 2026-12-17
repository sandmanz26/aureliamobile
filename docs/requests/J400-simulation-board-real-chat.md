# J400 · Simulation Board: the real Aurelia chat, real time, builds

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging only) |
| **Journal** | J400 in `docs/WORK-JOURNAL.md` |
| **Update** | U294 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (in Indonesian): the simulation must use the Aurelia interface we have, so it is more real. Then, three more: (1) make the chat more real with times, so the iteration reads like life, for example Maya usually gets home from work at a certain hour and then chats to Aurelia again; (2) after the iterations, what becomes the development tool (a question, answered in the conversation, not built); (3) Aurelia can generate sessions, so that should be simulated too.

## Interpretation and assumptions

- "The interface we have" = the consumer chat in design v14, the version the product owner uses: its own ChatHeader, ChatMessageItem (bubbles and tap-to-send prompts), SessionProgressCardV2 and SessionReasoningCard (the build flow), ThinkingV13 and ChatComposer.
- Rendered in an iframe (`/__sim/chat.html`, its own Vite page) so the layout gets a true 402px viewport: the consumer layout switches on viewport `lg:` media queries, which a 402px box in a 1440px admin page would trip. Read-only: no storage writes, no network, taps blocked. Not on production; not in the PWA precache.
- Action kinds with no app equivalent (a day separator, a missed-day gap, a played/not-played notice, an insight card, the reminder notification) are small additions in the same tokens.
- **Routines are our assumption**, one per persona, written from their job and traits and shown on the page: Maya home ~19:30, bed ~23:30, phone 07:10; Tomás a 16:00 office slump (chapter as a desk break); Siti kids to bed 20:30–21:30; Ken retired, quiet evenings, bed ~21:30; Lina rotating night shifts 19:00–07:30, sleeps after her shift; Arjun codes late, winds down ~23:45; Sofia marks papers 20:00–21:30; Budi investor calls 20:00–22:00; Grace low energy, bed ~21:30; Hana library until 22:00, on her phone late.
- Time rules: before-chapter chat in the evening window; the chapter at the routine's play slot on the day it was played; the check-in right after; insights, "next" and plan changes the next morning; reminders at the time the data states ("sent at 21:00") or 21:00; day 1 is a Monday; a seeded jitter of 0–6 minutes. A reminder inside the busy window is flagged as a clash.
- Builds are derived only where certain: chapter 1 is created (before it is offered), each later chapter is prepared before it is offered, and every tweak with a `swap` rebuilds. Agents: AKP & Lego → Audio & Cache.
- No simulated outcome or number changed.

## What was built

See U294. Files: `src/admin/data/simulation/timeline.ts`, `toThread.ts` (+ tests), `autoplay.ts`, `src/admin/pages/SimulationBoardPage.tsx` (+ test), `src/sim/` (+ test), `__sim/chat.html`, `vite.config.ts`; backwards-compatible exports in `src/chat/ChatSessionContext.tsx` and `forceVersion()` in `src/versions/versions.ts`.

## Verification

Typecheck, lint, full suite, build; Playwright at 1440 and 402; consumer `/chat` (v14, 402px) screenshots byte-identical before and after.
