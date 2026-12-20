# J318 · v8 For you and Your journey in Aurelia's own story language

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner, as head of design |
| **Kind** | Code + review |
| **Journal** | J318 in `docs/WORK-JOURNAL.md` |
| **Update** | U229 (`5270d1d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner, as head of design: "the cards are OK now, but they replicate Spotify too much. Use a somewhat different style that fits Aurelia's own theme." Keep the interaction model (story cards, big numbers, collectible flip cards, swipe/tap, share); define an "Aurelia story" style (gold/espresso, dawn-to-dusk gradients, light leak, constellation motif, gold hairline, foil ribbon with the mark and phase colour, Mulish weight contrast) and apply it to the card, the deck, the six story cards and the controls; remove anything that reads as Spotify; roast before/after, iterate at least twice.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

v8 "For you" and "Your journey" redrawn in Aurelia's own story language (J318), staging only (v8, `RELEASES.uiV8`): the product owner found the U228 cards "OK now, but they replicate Spotify too much". Interaction kept (story cards, big numbers, collectible flip cards, swipe/tap, share, Example chip, all data); visual language replaced.

Journal record:

Built U229; two rounds (round 1: tiled motif too regular, rose sky muddy, score and share both amber, "Chapter 4" and "25 → 32" wrapping, stack invisible; round 2: fixed, cover photos warmed). Style note and findings in `docs/research/v8-wrapped-roast.md`. Production unchanged. | Done (U229)

## Files and pages touched

`docs/research/v8-wrapped-roast.md`, `src/components/wellness/{CollectibleCardV8,RecommendDeckV8,JourneyStoryV8,JourneyV8}.tsx`, `src/styles/versions.css`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV8`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `5270d1d` 2026-12-09 code / content commit recorded in the update log (U229)
- `de2fc0a` 2026-12-09 docs: log U229 / J318, Aurelia story style note and roast

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — v8 cards in Aurelia's own story style (U229, J318)"
- `docs/research/v8-wrapped-roast.md`
- `docs/update-log/patches/U229-5270d1d.patch`
