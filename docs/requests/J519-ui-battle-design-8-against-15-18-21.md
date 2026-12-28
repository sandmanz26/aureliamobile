# J519 · UI battle: design 8 against 15, 18 and 21

| | |
| --- | --- |
| **Date** | 2026-12-28 |
| **Requested by** | The business owner, through the product owner |
| **Kind** | Research (no app code) |
| **Journal** | J519 in `docs/WORK-JOURNAL.md` |
| **Update** | none |

## Original request

The business owner: "Could you please run all new screens against our design system and the oldest versions UI elements, let's say v2 to v8? And try to polish UI at scale across all UI screens? Should be easy for Claude to follow early version UI guidelines." The product owner (translated): "He asks you to make a battle for v8 compared with other screens (take 3), then make the document. I have warned him, but please do it first, with multi agent, in the background."

## Interpretation and assumptions

- A battle is a blind comparison by several separate judges, plus a measured check against the design system.
- The three others are designs 15, 18 and 21: one from each later generation.
- Nothing is changed in the app. Polishing at scale is named in the document as a possible next step.

## What was done

**A blind battle of design 8 against designs 15, 18 and 21, with a design-system check and a PDF** (the business owner asked to run the new screens against the design system and the early designs, 2 to 8, and to polish at scale; the product owner warned that the open question is taste and asked for a battle of v8 against three others, with several agents, in the background). Nothing in the app was changed. Five screens in each design (Home, Discover or Library, Progress or Journey, Me, Chat), 402 px, signed in, three chapters into a plan. **Measured by script:** colours from the system 96% in design 8, 68% in 15, 42% in 18 and 21; text on the type scale 52%, 48%, 36%, 35%; spacing on the scale 96%, 85%, 85%, 85%; small tap targets 33%, 34%, 8%, 8%. **Blind vote** (method written and committed first, `docs/reports/ui-battle/PREREG.md`; four judge roles: product designer, brand lead, tired first-time user, accessibility reviewer; 15 pairs, each in both orders; 120 of 120 judgements usable): against 15 close (53 to 57 of 120, 10 even); against 18, design 18 wins (34 to 68); against 21, design 21 wins (32 to 72); overall pick 8:10, 1:16, 1:17 of 20. Design 8 wins on a clear next action (14 to 4 against 18 and 21) and on Me; the later designs win on brand fit (16 to 2), hierarchy, consistency, and on Home and Progress. Flip rate 12%, side A share 49%, three of four judges agreed on 80% of points. **Deviation, written before judging:** the judge processes could not be started here (refused by the environment’s safety check twice; not worked around), so each role ran as two agents, one per order, fifteen pairs in one sitting. **Weak points:** AI judges, not people; a picture, not use; the measurement counts elements at the top of each page and cannot see gradients, pictures or movement; design 8 reads design 15’s sample plan; 18 and 21 share most screens, so their two results are not independent. PDF: `docs/reports/ui-battle/aurelia-ui-battle.pdf` (11 pages).

## Files and pages

`docs/reports/ui-battle/`: `PREREG.md`, `README.md`, `capture.mjs`, `measure.json`, `battle.mjs`, `pairs.mjs`, `score.mjs`, `results.json`, `summary.json`, `build-pdf.mjs`, `aurelia-ui-battle.pdf`, `img/` (20 pictures).

## Where to see it on staging

Not a page. The PDF is in the repository; the designs themselves are in the staging version picker.

## Goal, baseline, done when

- **Goal:** an answer, with numbers, to "do the new screens follow the early guidelines, and are they worse for it?"
- **Baseline:** opinion only.
- **Done when:** the measurement and the blind vote are counted by rules written first, and the document says who won what and what it cannot say.

## Results

| | Design 8 | 15 | 18 | 21 |
| --- | --- | --- | --- | --- |
| Colours from the system | 96% | 68% | 42% | 42% |
| Text on the type scale | 52% | 48% | 36% | 35% |
| Spacing on the scale | 96% | 85% | 85% | 85% |
| Small tap targets | 33% | 34% | 8% | 8% |
| Blind vote, points for 8 : for the other (of 120) | | 53 : 57, close | 34 : 68 | 32 : 72 |
| Overall pick (of 20) | | 8 : 10 | 1 : 16 | 1 : 17 |

## Verification

All 20 captures looked at; the counting script checked on a made-up result set before the vote; 120 of 120 judgements parsed; PDF pages 1, 2, 5 and 9 looked at as pictures after the vote (1 to 4 and 11 before it); `npx vitest run src/guides`.

## Commits

`17fb443`, `07e068b` (captures, measurement, document), `599cfd5` (amendment before judging), `4f03c9d` (the vote), then the records commit.

## Open questions

- Whether to bring the off-system colours, text sizes and spacing of designs 18 to 21 back to tokens (mechanical, across every screen).
- Who sets the visual direction: the product owner's advice is a designer.
- The same comparison with real people.

## Related documents

`docs/reports/ui-battle/PREREG.md`, `docs/reports/design-reasons-v19-v21/`, `docs/DESIGN-SYSTEM-HISTORY.md`.
