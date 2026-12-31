# J543 · Design v24: six Discover variants, free structure

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J543 in `docs/WORK-JOURNAL.md` |
| **Update** | U417 (`70998dc`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Sorry, I am still not OK with Discover. I want you to play around again. You can change the content structure. You can change the cards too, no problem, but we want Trusted Creators to stay. Try again, give 6 variants. Work as head of design. Do it in the background."

## Interpretation and assumptions

- The rule of J541 (same content, same order) is lifted for Discover by the product owner; one thing is fixed: Trusted Creators in every variant.
- The six concepts are proposals by the agent that built them, accepted by the lead after looking.
- The four looks of J541 are removed, since they were rejected.

## What was done

**Design v24: six new Discover variants with a free structure, Trusted Creators in each.** The product owner (translated): “sorry, I am still not OK with Discover. Play around again. You may change the content structure and the cards, but Trusted Creators must stay. Give 6 variants. Work as head of design. Do it in the background.” Built by a second agent in the background, then checked by the lead. The four CSS looks of J541 are removed (`discover24.css`). Six variants replace them, each its own screen (`DiscoverVariantsV24`, lazy; parts in `discoverParts.tsx`): 1 Spotlight (one session fills the first screen like a cover, then creators as portraits and a picture grid), 2 People (creators lead: face, what they make, their session ready to play), 3 Moods (five picture bubbles; the page becomes the chosen mood), 4 Deck (large cards to swipe, then shelves by time available, creators with the session they made), 5 Mosaic (tiles in different sizes, creators as a gold tile), 6 Quiet (the film, three picks, creators on an espresso panel, then the whole catalogue as a list). Every variant has a Trusted Creators section with all eight creators (tested). Nothing invented is shown: a creator’s catalogue role line carries invented counts, so the variants say “Makes sleep sessions” from the creator’s own sessions.

## Files and pages

See the U417 row. Page: `/explore` on design 24.

## Where to see it on staging

Version 24, Discover: the dashed box at the top ("Review · Discover variants"), or the Look panel.

## Goal, baseline, done when

- **Goal:** six concepts for Discover that differ in more than colour, each keeping Trusted Creators.
- **Done when:** each is driven in the built app on a phone and a desktop width and looked at.

## Results

| Variant | The concept | Where Trusted Creators sits | Its weak point |
| --- | --- | --- | --- |
| 1 · Spotlight | One session fills the first screen like a cover | Second block, portrait cards | One session before scrolling; the floating ask sits over a corner of Recreate |
| 2 · People | Creators lead, each with their session ready to play | First, as the page's title | The longest page; each creator has one session in the catalogue |
| 3 · Moods | Five picture bubbles; the page becomes that mood | Last block, makers of the mood first | Creators at the bottom; a mood with few sessions is a short page |
| 4 · Deck | Large cards to swipe, then shelves by time | After the deck, face with the session they made | "Swipe" reads wrong on desktop |
| 5 · Mosaic | Tiles in different sizes, a story tile among them | A gold tile across the grid | The densest; four of eight creators show before scrolling the tile |
| 6 · Quiet | The film, three picks, the whole catalogue as a list | An espresso panel, eight faces | The list has no pictures; creators about 1,080px down |

The agent's recommendation: Spotlight and People.

## Verification

By the agent, in the built app: at 402 x 874 and 1280 x 800, all six: no sideways scroll, eight creators in the section; on the phone no link or button under 44px; about twenty phone pictures and six desktop first screens looked at; one roast round, fixed, rebuilt, looked again. By the lead: typecheck and lint clean, 106 tests in `src/v24`, `src/styles`, `src/pages`, `src/versions` pass (each variant is rendered and must hold a Trusted Creators region with eight distinct profile links), and six phone pictures looked at (the first screen of five variants, the creators panel of Quiet). **Not checked:** the last edit (the film narrower on desktop in Quiet), made after the final build; the lower part of each page on desktop; the bottom of Deck and Quiet and Moods after another mood is tapped, on a phone; 320 and 375px; a real phone; keyboard and screen reader; the Look panel's Discover control with the new names; the full test suite; CI. In the sample catalogue two pairs of creators share a portrait photo; it shows where all eight faces are side by side.

## Commits

`70998dc` (code), then the records commit.

## Open questions

- Which variant, or which parts of which, does the product owner choose?

## Related documents

`docs/requests/J541-v24-discover-four-looks-same-structure.md`, `J538-v24-discover-four-layouts-hover-fix.md`.
