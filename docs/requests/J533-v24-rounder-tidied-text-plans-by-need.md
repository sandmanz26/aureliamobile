# J533 · Design v24: rounder, tidied text, plans by need

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J533 in `docs/WORK-JOURNAL.md` |
| **Update** | U407 (`ed2ac44`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "I want to try making all elements have more radius so it looks more minimalist. Use the right best practice for radius. For font size, tidy it too so it is nicer to look at." And, on the open point about Progress: "On the Progress page: say I have 10 chats with the AI, normally there should be 10 sessions, right? Then Progress shows 1 only. What if those 10 sessions are different wellness cases, how do you judge that 1? I have said: think as head of product, and I feel this is not like a head of product."

## Interpretation and assumptions

Asked before building:

| Question | Answer |
| --- | --- |
| A new version 25, or directly in v24? | Directly in v24 |
| Stay inside the radius scale, or add tokens? | Add new radius tokens |
| Which tidying of text? | "Audit page by page" |

- The rule "v23 and v24 keep design 8's style" is loosened by the product owner for design 24's radius and text. Design 23 keeps it.
- A plan belongs to a need. Ten chats about sleep are one plan; a chat about stress is another. Which need a chat is about is read from the person's words with fixed words (no model): an assumption.

## What was done

**Design v24: rounder corners, tidied text, and one plan for each need.** The product owner asked for more radius on every element by best practice and for tidier font sizes, and explained the open point about Progress (translated): “say I have 10 chats with the AI, normally there should be 10 sessions; Progress shows 1 only; what if the 10 are different wellness cases, how do you judge that 1? That is not how a head of product thinks.” Three confirming questions were asked first; the answers: directly in v24, new radius tokens, audit the text page by page. **Radius:** `radius/20` and `radius/40` added as tokens (snapshot 257; not in Figma yet); on design 24 the scale steps up once (12 → 16, 16 → 20, 24 → 32, 32 → 40; 2, 4, 8 and pills stay), by re-pointing the scale’s variables, so nested corners keep inner = outer minus padding. **Text, 14 screens audited:** hand-typed sizes (11, 13, 15, 34, 44) move to the nearest step of the type scale with its line height; on the scale before → after: Create 90 → 99%, Discover 98 → 100%, Progress 85 → 97%, Me 84 → 97%, Sessions 75 → 97%, Settings 71 → 94%, Welcome 58 → 95%, Help 67 → 93%, Your journey 44 → 98%. **Plans by need (the miss, said plainly):** only the first thing a person built started a plan, with the goal picked in Welcome, so chats about different needs were all read as that one plan; this was a recorded decision of design 4 (“two journeys would need a picker nobody asked for”) that the lead never questioned. Now on design 24 a chat about another need opens that need’s own plan with its own chapters and check-ins, the others are kept, and Progress names the plan it is about and lists every plan. The admin is kept out of the new look.

## Files and pages

See the U407 row. New: `src/v24/plans.ts`, `src/v24/PlansV24.tsx`.

## Where to see it on staging

Version 24. Radius and text: every consumer screen. Plans: build a session in a chat about another need (for example choose "Stressed" as the first message), then open Progress: "Your plans".

## Goal, baseline, done when

- **Radius:** one consistent step up, nested corners still aligned, nothing typed per component.
- **Text:** each screen near 100% on the type scale, fewer different sizes.
- **Plans:** Progress never judges two needs as one.

## Results

| Screen | Text on the scale, before | After | Sizes used, before → after |
| --- | --- | --- | --- |
| Create | 90% | 99% | 7 → 5 |
| Discover | 98% | 100% | 8 → 7 |
| Progress | 85% | 97% | 8 → 7 |
| Me | 84% | 97% | 6 → 5 |
| Sessions | 75% | 97% | 6 → 5 |
| Settings | 71% | 94% | 5 → 5 |
| Notifications | 91% | 98% | 4 → 4 |
| Help | 67% | 93% | 5 → 5 |
| Welcome | 58% | 95% | 4 → 4 |
| Session details | 88% | 99% | 6 → 5 |
| Your journey | 44% | 98% | 12 → 9 |

The one line still off the scale on each screen is the staging bar's own label.

Plans, in the built app with three seeded plans: Progress said "You · Sleep better", "It feels easier lately.", chapter 4; after a tap on "Feel calmer" it said "You · Feel calmer", "Chapter 1 done. It's a start.", chapter 2; the store held the other two with their own check-ins (3 and 0).

## Verification

Typecheck and lint clean; 88 tests in the touched folders pass (3 for plans, 2 for the look, the token counts updated). Built app at 402 x 874: the text audit run on 14 screens before and after; Create and Me looked at with the new radius; Progress with three plans driven and one picture looked at. **Not checked:** the chat building a session and opening a plan, in the built app (covered by unit tests and read in the code only); the last small change (the floating ask hiding over plan rows) in the built app; desktop; 320 and 375px; a real phone; the wiki and the feature-flag console, which are not marked as admin and so also get the rounder corners on design 24; the full test suite; CI.

## Commits

`ed2ac44` (code), then the records commit.

## Open questions

- `radius/20` and `radius/40` must be added in Figma, or the next export drops them (with the four `dusk` colours: six missing there).
- Sessions ("Made by me") is still a sample list; it is not yet the person's own sessions grouped by plan.
- Should the chat ask "is this still about sleep?" when the words point at another need, before it opens a new plan?
- Design 23 still has the old radius, text and single plan.

## Related documents

`docs/DESIGN-SYSTEM-HISTORY.md` (the log entry of 2026-12-30), `docs/requests/J530-v24-room-above-the-tab-bar.md`.
