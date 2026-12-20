# J417 · Standing rule “Changes” for every iteration; the product owner’s plan for Iteration 3rd recorded

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner (point 2 with the business owner’s screenshots and ideas) |
| **Kind** | Code (admin, staging) + plan |
| **Journal** | J417 in `docs/WORK-JOURNAL.md` |
| **Update** | U310 in `docs/UPDATE-LOG.md` (same code commit as J416) |

## Original request

(Product owner, in Indonesian, while Iteration 2nd was being built.) 1. Remember: every iteration must say what was
changed and what was added; add it from Iteration 2nd on, named “changes”. 2. In Iteration 3rd the answers between the
user and the AI must be much more real: today people would not answer like that; improve the personas, especially in
how they answer. 3. The other screenshots are the reply variety the business owner expects in the simulation too, like
a real AI chat; make sure everything is correct and safe; use many more AKPs.

## Interpretation and assumptions

- (1) is a **standing rule**, built now: each registry entry declares `changes`: changed against the previous
  iteration, added to the board (modules, values, metrics), what stayed the same; one line each, icon, details behind ⓘ.
  Rendered as the **Changes** block at the top of Results. The first run declares `{ baseline: true }` (“Baseline”).
- (2) and (3) are the **plan for Iteration 3rd**: recorded on Iteration 2nd’s Next iteration tab, not built, with the
  business owner’s two ideas (life events, an Insight agent). The screenshots show the app’s own chat replies: an
  insight card (“Less coffee, better sleep”), a “what helps you most” ranking with bars, a weekly data-source summary
  with sparklines and an “Example readings” label, a plan card, Apply / Review changes chips.
- “Many more AKPs”: Iteration 2nd uses 52 distinct AKPs (counted from its data, pinned by a test) of 4,058 in the catalogue.
- Several changes cannot all be one iteration under the one-change rule: they are listed with Stage C and sequenced
  when Iteration 3rd is scoped (open question).

## What was built

U310 (same code commit as J416): `MODULES.changes`, `IterationEntry.changes` (`IterationChanges`, `ChangeLine`,
`ChangeIcon` in `simulation.ts`), `IterationChangesBlock` in `SimulationRegistry.tsx` at the top of Results; Iteration
2nd’s entry lists 3 changed (the card, assumption A-card, the shared engine), 5 added (Iteration 2nd vs 1st, expected vs
actual, Changes, the AI’s ideas vs Iteration 1st, three values) and 7 same; Iteration 1st reads Baseline.
`OWNER_PLAN_3` in `nextIteration.ts`, first on the Next iteration tab with an “Owner plan · 3rd” badge. Tests:
registry (every iteration after the first has changed, added and same lines; the oldest is the baseline), page (8
change lines, Baseline on Iteration 1st, the plan visible), `iteration2.test.ts` (plan order, 52 AKPs). Board README,
HANDOFF §4 / §4.8, AI-KNOWLEDGE, EUGENE-CONTEXT A163 to A166 and timeline row 72.

## Files and pages

`/admin/simulation` (staging): Results → Changes (Iteration 2nd) or Baseline (Iteration 1st); Next iteration → the
plan. Code: `src/admin/data/simulation/{simulation,nextIteration}.ts`, `src/admin/pages/{SimulationRegistry,SimulationBoardPage,SimulationScore}.tsx`.

## Goal, baseline, done when

- **Goal:** anyone opening an iteration sees at once what is new in it; Iteration 3rd’s plan is not lost.
- **Baseline:** no Changes block; the plan only in chat.
- **Done when:** both shown on staging and tested; the rule is in the board README, AI-KNOWLEDGE and HANDOFF §4.8.

## Results

Shown on staging with Iteration 2nd. Nothing in the run changed (no number moved).

## Verification

With U310: typecheck, lint, full vitest after the last change, build, both generators’ `--check`; Playwright 1440×900
of Results with the Changes block and the Next iteration tab.

## Commits

`93468c7` (code, with J416), then the records commit.

## Open questions

- How to sequence Iteration 3rd: real replies, AI reply variety, more AKPs, life events, Insight agent and Stage C are
  several changes; one per iteration, or a labelled bundle? (product owner)
- Which reply types are safe to simulate first (the plan card and data summaries show numbers: only from the run, example
  data labelled)?

## Related documents

`docs/requests/J416-iteration-2nd-insight-cards.md`, `docs/simulation/board/README.md`, HANDOFF §4.8,
`docs/briefs/EUGENE-CONTEXT.md` (A163 to A166).
