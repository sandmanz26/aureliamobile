# J408 · Simulation Board: the change sheet, per chapter

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The business owner (relayed by the product owner) |
| **Kind** | Code (admin Simulation Board, staging) |
| **Journal** | J408 in `docs/WORK-JOURNAL.md` |
| **Update** | U302 in `docs/UPDATE-LOG.md` |
| **Brief row** | A144 in `docs/briefs/EUGENE-CONTEXT.md` |
| **Open item** | O69 (updated) |

## Original request

(Paraphrased.) The AI chat does ping-pong with the person. The "Change this session" sheet (the chat's + sheet: "Based on your diagnosis" with "% expected" and Why?, "Experiments", Add, Apply changes) is there "to let user get inspired to choose by themselves from recommendations our AI set. This is AKPs. In high context to current chapter build-ups." Add this to Iteration 1.

## Interpretation and assumptions

- The sheet is simulated where the playbook already offers a change (30 places in the run). Same seeds, personas, sources and rules otherwise.
- **Based on your diagnosis** = the brain tweaks the playbook offers there (`brain.json` tweaks for the goal), each shown against the AKP it would replace in that chapter's build.
- **Experiments** = up to 2 Voice/Music/Image AKPs that serve the plan's StateFlip (`akpsForFlip`; for sleep also the brain's chapter-1 graph), not yet in the chapter, in a dimension the chapter has not changed yet, rotated by chapter number (assumption). Stress and anxiety plans have none in the catalogue, so their sheets show no experiments.
- **No expected %**: the brain has no measured effect for these AKPs, so none is shown (said in the ⓘ).
- **Picks** (assumption, seeded): the sheet opens if the existing change roll < tap; the diagnosis pick is the existing rule; each experiment is added if a new roll < tap × 0.5, only when a change was picked. Experiments go into that build only.

## What was built

See U302. The phone opens the real AddSheet on the change message, then shows the picks with the reply ("You'll get 2 changes"); the build row says what it swaps and tries. Behind the scenes: "Sheet · 5 suggested · 2 added" with the rows behind ⓘ. Summary: "Change sheet · 20 of 120 · suggestions added" (diagnosis 17/82, experiments 3/38; opened 27 of 30).

## Did it change outcomes?

No: 0 of 10 outcomes changed against the run before (same ends, same chapters played). No persona rule reads which AKPs are in a build, so a richer sheet cannot move play or mood yet.

## Verified

Full vitest, typecheck, lint, build; generator `--check`; Playwright at 1440×900 (summary with ⓘ, sheet open in the phone, picks, Behind-the-scenes ⓘ).
