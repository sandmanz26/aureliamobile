# J535 · Design v24: multi chat and type roles

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J535 in `docs/WORK-JOURNAL.md` |
| **Update** | U409 (`f4fa3e8`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "We should be able to have multi chat by now, because it is just odd if you only provide one. There must be multi chat. Then, I asked for an audit of font size, mainly from the mobile side, but why is there no change? I still see the font sizes looking a bit odd, not in line with the industry or the best design fundamentals."

## Interpretation and assumptions

- Multi chat: several conversations kept side by side, a list to go between them, and a way to start a new one. Not asked: search, rename, delete, or keeping them after a reload.
- Text: no confirming question was asked this time. "Odd" was read as a problem of hierarchy and legibility, judged by role. The six rules are the lead's choice from common mobile conventions (the two large platforms' type ramps agree on them); they are an opinion until the product owner has looked at the picture.

## What was done

**Design v24: more than one chat, and the text audited again by role.** The product owner (translated): “we should be able to have multi chat by now; it is odd that you provide only one. And I asked for an audit of font sizes, mainly on mobile, but I see no change: the sizes still look odd, not like the industry or good design fundamentals.” **Chat, what was wrong:** the app had one thread in memory; a second ask from Create was appended to the same conversation, and a door that started a new one threw the old one away. **Now:** whenever a new conversation starts, the one that was open is kept (if the person wrote in it and it answered); on design 24 an ask from Create starts a chat of its own; the chat’s header has Chats, which opens Your chats (the open one, the kept ones, New chat) and goes back to any of them with its thread, session and versions. In memory, like the thread itself: a reload starts clean, said to the product owner. **Text, why nothing was seen:** J533 only moved hand-typed sizes onto the scale (11 → 12, 13 → 14), which measures better and looks the same; that was not said clearly. **This time by role, on phones:** nothing under 12px (10px was used for content); no light weight on small text; sentences that describe at 14, not 12; every screen’s title 28 / 36 semibold (they were 24, some regular, some semibold); section labels 14 semibold; the sentence under Progress’s title 24 regular (it was 32 semibold, larger than the title). A before and after sheet of four screens was made and looked at.

## Files and pages

See the U409 row.

## Where to see it on staging

Version 24. Chats: ask something on Create, go back, ask something else, then tap Chats in the chat's header. Text: Progress, Me, Sessions, Settings, Discover on a phone.

## Goal, baseline, done when

- **Chats:** two conversations started from Create stay apart, and each can be opened again as it was left.
- **Text:** the change can be seen in a before and after picture, and each rule can be named.

## Results

Chats, driven in the built app (402 x 874): chat 1 "I can't sleep well." from Create; chat 2 "I'm stressed." from Create showed only its own words and the header said "Chats · 2"; the list showed both, the open one first; a tap went back to chat 1 with its thread; New chat gave an empty one and kept both.

| Text role | Before | Now |
| --- | --- | --- |
| Screen title (Progress, Me, Sessions, Settings, Discover) | 24, regular on some, semibold on others | 28 / 36 semibold on all |
| Sentence under Progress's title | 32 semibold (larger than the title) | 24 / 32 regular |
| Section label ("You", "This week", "Your plans", "Others") | 12 medium | 14 / 20 semibold |
| Descriptions and meta lines | 12, some light | 14 / 20 regular |
| Smallest text in the app | 10 | 12 |
| Light weight on small text | 136 places on 14 screens | none inside pages |

## Verification

Typecheck and lint clean; 111 tests in the touched folders pass (3 for chats, 3 for the type roles). Built app at 402 x 874: the chat walk above; a before and after sheet of Create, Progress, Me and Discover looked at (one fault found in it and fixed: Create's greeting had wrapped to two lines). **Not checked:** the sheet after that last fix was remade but not looked at again; sheets that open over a page (they are outside the page and keep their sizes); desktop; 320 and 375px; a real phone; a chat left while a session was being built; the full test suite; CI.

## Commits

`f4fa3e8` (code), then the records commit.

## Open questions

- Chats are lost on a reload, as the single thread always was. Keep them on the device, or wait for the backend?
- The list is reached only from inside a chat. Should Create or Me show "Your chats" too?
- Session titles in lists are still 14 with 12 under them; rows elsewhere are 16. Left alone: it needs a look, not a rule.

## Related documents

`docs/requests/J533-v24-rounder-tidied-text-plans-by-need.md`, `J534-v24-starters-where-a-chat-starts.md`.
