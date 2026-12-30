# J537 · Design v24: chats, plans and Progress as one story

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J537 in `docs/WORK-JOURNAL.md` |
| **Update** | U411 (`c30b96f`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "If I want to check my chat sessions, where do I go? Say I chat with Aurelia 10 times, where can I check?" and then: "Does it make sense? You can think as head of product, can you not; you are very weak as head of product. I do not want this to happen again. You should have thought about it and about how it fits, in UX, with what is on Progress. Right now Progress shows a summary of one chat, while there can be many chats."

## Interpretation and assumptions

- Not asked back: built as one design, because the product owner asked for exactly that thinking.
- The model: a chat is a conversation; a plan is a need; a chat belongs to the plan of the need it is about; Progress is about all plans.
- A chat's need is read from the person's words with fixed words (no model), as in J533. A chat that names no need belongs to no plan and is listed under All chats only.
- "Kept on the device" until there is a backend: another phone does not have them.

## What was done

**Design v24: chats, plans and Progress as one story.** The product owner asked where to see their chats after ten of them, and then (translated): “you are very weak as head of product; I do not want this to happen again. You should have thought of it and of how it fits, in UX, with what is on Progress. Progress shows a summary of one chat, while there can be many.” **The model, stated once:** a chat is a conversation; a plan is a need (sleep, stress, energy…); every chat belongs to the plan of the need it is about; Progress is about all of the person’s plans, never about one chat. **Built on design 24:** every chat is kept on the device, the open one included, so a reload loses none; each is tagged with its need from the person’s words; a Chats page lists them with their plan and the time, opens any as it was left, and can delete one; it is reached from Me (a Chats row over Sessions), from Create (“Your chats · n” under the field), from Progress and from the chat’s header. Progress with more than one plan opens on all of them: one card for each plan with its own sentence, its chapters and its chats; a need the person has only talked about is a plan “not started yet”; a tap opens that plan’s own page, with “All plans” to go back and a row “Chats in this plan”. **The misses, said plainly:** the list of J535 was reachable only from inside a chat and lost on a reload, and was written up as a weak point where it was part of the feature; and plans were made only when a session was built, so two chats about two needs still showed one plan. The second was found only by walking the flow in the built app.

## Files and pages

See the U411 row. New route: `/chats`.

## Where to see it on staging

Version 24: ask two different things on Create (for example "Hard to sleep", then "Stressed"). Then: Progress (two plan cards, All chats), Me (Chats), Create ("Your chats · 2"), the chat's header (Chats).

## Goal, baseline, done when

- **Goal:** a person with ten chats finds every one of them, and Progress is about all their needs.
- **Done when:** the flow is walked in the built app from Create, through a reload.

## Results

| | Before | Now |
| --- | --- | --- |
| Where chats are found | a button inside a chat | Me, Create, Progress, the chat's header, one page |
| After a reload | gone | kept, the open one too |
| What a row says | first words, time | first words, its plan, time |
| Progress | one plan's story | every plan first; one plan's page inside |
| A need only talked about | not on Progress | a plan "not started yet", with its chats |
| Delete | no | yes (not the one that is open) |

Walk in the built app (402 x 874): two chats from Create; Progress said "2 plans, none started yet." with cards "Sleep better · 0 chapters · 1 chat · on this now" and "Feel calmer · 0 chapters · 1 chat", and "All chats 2"; the second card opened "You · Feel calmer" with "All plans" and "Chats in this plan 1"; Me said "Chats, 2 with Aurelia"; Create "Your chats · 2"; the page listed both with their plans; after a reload both were there; one opened as it was left; one deleted.

## Verification

Typecheck and lint clean; 125 tests in the touched folders pass (stored chats, the overview sentence, plans from chats). The walk above; two pictures looked at (Progress, the Chats page). **Not checked:** ten chats (two were made); a chat left while a session was being built; storage that is full or blocked; desktop; 320 and 375px; a real phone; the full test suite; CI. On Progress with several plans the next chapter's card is one tap inside a plan, not on the first screen: a choice that was not tested with anyone. The sheet in the chat's header still lists only the chats that are not open.

## Commits

`c30b96f` (code), then the records commit.

## Open questions

- With several plans, should the next chapter of the current plan also sit on Progress's first screen?
- Sessions ("Made by me") is still a sample list; it should become the person's own sessions under their plans.
- No rename or search of chats.

## Related documents

`docs/requests/J533-v24-rounder-tidied-text-plans-by-need.md`, `J535-v24-multi-chat-and-type-roles.md`.
