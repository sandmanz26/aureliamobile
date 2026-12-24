# J485 · Design v17, the look: a calm room with one warm light

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J485 in `docs/WORK-JOURNAL.md` |
| **Update** | U373 (`cd19356`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "I want to improve it visually to the maximum and better still; think deeper about our
target user, about someone who has a wellness issue; but make sure it stays aesthetic. Work on v17."

## Interpretation and assumptions

- The target user is someone tired, worried or low, often in bed with one hand and little energy. Every visual decision
  should answer that, and say so.
- The brand stays: light only, Mulish, gold and espresso. No dark theme without a brand decision.
- The home first, since it is where every evening starts; the same paper across the app so the room does not change.

## What was done

**Design v17, the look: Tonight as a calm room with one warm light.** Designed for someone tired, worried or low, in bed with one hand: one sentence and one action (a 184px light that breathes four seconds in, six out, and plays tonight’s chapter), a greeting for the hour (“Still awake. That is okay.” before 5am), “Not up to it tonight?” always offered, an icon on each first choice, warm paper across the app, no counts or praise on the home, help in the same corner. Light only, as the brand is. Reasoning in `docs/design/v17-ux-audit.md` §7.

## Files and pages

`src/v17/TonightV17.tsx`, `src/v17/tonight.ts` (new), `src/components/ui/TabBar.tsx`, `src/styles/motion.css`,
`src/versions/versions.ts`, `docs/design/v17-ux-audit.md` (section 7), pictures in `public/versions/v17/`.

## Where to see it on staging

Design picker → v17, signed in, at phone width: `/home?journey=new`, `/home?journey=tonight`, `/home?journey=missed`.

## Goal, baseline, done when

- **Goal:** a home that calms before it asks, and asks for one thing.
- **Baseline:** v17's first cut (J484): correct structure, plain look, an empty middle.
- **Done when:** each visual decision names the fact about the person it answers (audit §7).

## Results

Done for Tonight and the tab bar. With a plan: 5 actions and 59 words in view; text never under 14px.

## Verification

Types, lint, build and tests pass (one new test: the hour's greeting, the caption with reduced motion, "Not up to it
tonight?", no praise words on the home). Driven at 402px and 1440px; both states fit one screen with no scrolling.
Contrast of body and secondary text on the paper is at least 4.5 to 1 by calculation. Not checked: a real phone, the
breathing pace with real people, the deployed staging site.

## Commits

`cd19356`, and the commit that adds this file.

## Open questions

- A dimmer evening palette for use in bed: a brand decision.
- Whether the light's breathing pace helps or distracts: needs real people.
- Carry the look to Journey, Me, Start, the chat and the player.
