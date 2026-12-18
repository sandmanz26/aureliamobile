# J418 · Simulation Board: Iteration 3rd, five changes at once, against Iteration 2nd

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner (with the business owner's screenshots and ideas, A163 to A166) |
| **Kind** | Code (admin, staging) + simulation run |
| **Journal** | J418 in `docs/WORK-JOURNAL.md` |
| **Update** | U311 in `docs/UPDATE-LOG.md` |

## Original request

(Product owner, in Indonesian.) "Yes, run Iteration 3rd and continue with Iteration 4th with more AKPs. If the result
does not improve after Iteration 4th, there must be a fix, and repeat Iteration 4th." Iteration 3rd = all the planned
changes at once: (a) real exchanges between the person and the AI: words, not only numbers; short and long; deflecting,
skipping, "idk", answering a different thing, rare typos, late replies; the AI must not ask the same "Mood 0–10, before
and after" every chapter; (b) AI reply variety like the real chat, with the app's own components (insight cards, "what
helps you most" bars, weekly data-source summaries with sparklines and an "Example readings" label, plan cards, Apply /
Review changes), all correct and safe; (c) more real-world life events per persona; (d) show an insight once, again only
when it changed; (e) an Insight agent that owns turning insights into actions, scored like the others. Keep the 52-AKP
pool (AKP expansion is 4th). Changes section must list a to e; report vs the control with 20-seed bands and sign tests;
expected vs actual; per-change ablations where cheap.

## Interpretation and assumptions

- **Control:** Iteration 2nd's product under Iteration 3rd's reality (same people, life events, ways of answering,
  seeds, plans, rules, scoring, cost model, learning loop). Life events and how people answer are reality, so the
  control lives through them too; only the product differs. Iteration 2nd as committed is shown for reference.
- **(a) split in two:** the person side (how answers read: content and timing only, own roll keys; proven by a null
  check under all 20 seeds) and the product side (the check-in in rotating formats: a face, a word, now and then a
  number; a merged chapter asks once; the brain reads a face or a word as a band of the 0–10 scale).
- **Assumptions (labelled, set before the first run, never tuned):** A-life (life events and their effects on play
  chance, mood before and typed-answer chance), A-voice (rates of non-answers, asides, typos, late replies, unprompted
  messages), A-card kept from Iteration 2nd as the second reality. "Changed" for an insight = its number moved by 2 or
  more. The Insight agent's shorter chapter = half, at least 3 min, on a hard day it knows of (told, or in a connected
  calendar; not on a good day); a morning reminder after a miss.
- **Two product fixes made after the first look, before results were read** (stated honestly): a good event no longer
  shortens the chapter (the coach answered "My daughter arrives today" with "Today's is shorter"); ranking bars only for
  practices with 2+ of the person's own check-ins (one check-in is not a ranking). Neither is a persona assumption.

## What was built

U311: six switches in the shared engine (`series-b/iteration1/simulate.mjs`: `MODE.life / real / formats / variety /
once / agent`; all off for 1st and 2nd, both byte-identical); `series-b/iteration3/` (`life.mjs`, `voices3.mjs`,
`simulate.mjs`, README, `sim.json`, `variant.json`); `seriesB-iteration3.json` and `-variant.json`. Board: registry entry
"Iteration 3rd" (default) with Changes a to e; modules `ablations`, `replyVariety`, `insightAgent`, `safety`,
`lifeEvents` (`SimulationThird.tsx`); `iterationCompare.ts` generalised (reality names per run, assumptions list,
ablations, `ordinal`, `realityLabel`, `ablationDiff`, the Felt uplift row); values Felt uplift and Distinct AKPs led;
expected vs actual for Iteration 2nd's expectations (`expected3`); Iteration 4th's expectations, plan and the
improvement test written before it runs (`NEXT_EXPECT_4`, `NEXT_PLAN_4`, `IMPROVEMENT_4`). Phone: plan, weekly, ranking,
titled insight and Apply cards with the app's own parts (ChapterCard, ProactiveMessage's MetricChip exported, Progress
insight card styling), unprompted messages before the coach's answer, late replies later on the clock
(`thread`, `stampChapter`, `toItems`). Brain readiness v14, no score change. Tests: `iteration3.test.ts` (voice lint for
the new lines, intent fit, formats and bands, unprompted and late, card correctness, safety guard, insight once, agent,
life, ablations, expectations, `--check`), registry, page, seriesB and iteration2 tests updated.

## Files and pages

`/admin/simulation` (staging): picker "Iteration 3rd · 18 Dec 2026 · 20 seeds" (default). Results → Changes a to e,
values, Iteration 3rd vs 2nd, expected vs actual, each change alone, how the exchanges read, Insight agent, safety line;
Simulation → the phone; Data used → life events; Learning → Iteration 3rd's own variant; Next → Iteration 4th with the
improvement test.

## Goal, baseline, done when

- **Goal:** chats that read like real people and a real coach, reply types like the app's chat, life getting in the
  way, and a fair read of what each change does.
- **Baseline:** Iteration 2nd (every chapter "Mood 0–10, before and after" → "4 → 5"; one card type; no life events).
- **Done when:** run, compared with 20 seeds and ablations, rendered with app parts, tested, recorded.

## Results (simulated, honest, not tuned)

Seed iter1, our rules + life events, control → Iteration 3rd: outcomes 2/4/4 → 2/4/4 (Maya paused at ch 27, not 29),
played 107 → 105, insights seen 41/43 → 10/41 (29 held as unchanged repeats), goal −9.30 → −3.85, mood uplift 60 → 60,
felt 60 → 61, cost $42.17 → $39.99, uplift per $ 1.42 → 1.50, Brier 0.200 → 0.198. 20 seeds: StateFlips more in 12,
fewer in 3 (p 0.035); safety pauses fewer in 13, more in 4 (p 0.049; not judged); played more in 14 (p 0.064); goal
score better 8, worse 12 (p 0.50); felt uplift 10 / 10. Each change alone: check-in formats carry the outcome move
(StateFlips +12/−4, safety pauses −13/+4, goal score worse in 13); variety and insight-once change nothing as our rules
are; the Insight agent lowers cost in 19 of 20 seeds (goal better in 5, worse in 0). Under A-card insight-once alone is
better in 8 seeds, worse in 3. Exchanges: 14 number, 37 face, 32 word check-ins; 20 plan, 19 weekly, 11 ranking and 15
insight cards, 27 Apply / Review taps; 67 late replies, 8 unprompted messages, 1 non-answer, 2 typos. Insight agent: 47
actions, −11.5 points (hold +4.35). Safety: 1,727 texts passed the guard; referral intact.

**Honest read:** more StateFlips, but mostly because the brain reads a coarser mood line and pauses fewer people; what
people felt did not change. That is a question for the clinical lead, not a win. Expected vs actual (Iteration 2nd's
tab, written for Stage C): typed answered "up" missed (16 → 16), outcomes "small move" as expected, goal "± small"
partly, control as expected.

## Verification

Typecheck, lint, simulation and board tests (139 passed) before the commit; the full suite, build, all three
generators' `--check` and Playwright 1440×900 screenshots after the last change of the session (with J419).

## Commits

`52c3bf0` (code), then the records commit.

## Open questions

- Coarser check-ins make the "falling three check-ins" referral fire less: is that acceptable, or should the brain ask a
  number when a face or a word falls? (clinical lead)
- Should the Insight agent drop an action type whose points fall (hold scores +4.35, a shorter chapter −6.23)? Needs
  real people before it decides anything.
- Life events do not write into the simulated signals (a launch week shows a quiet calendar on the weekly card).

## Related documents

`docs/simulation/board/series-b/iteration3/README.md`, `docs/simulation/board/README.md`, HANDOFF §4.8,
`docs/requests/J417-changes-rule-iteration-3rd-plan.md`, `docs/briefs/EUGENE-CONTEXT.md` (A163 to A166).
