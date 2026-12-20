# J427 · Natural-conversation skill: the mandatory standard for coach and persona text

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Docs + skill (no app code; one guard test) |
| **Journal** | J427 in `docs/WORK-JOURNAL.md` |
| **Update** | U320 (`2c71d3c`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U320-2c71d3c.patch` |

## Original request

The product owner (Indonesian): “kemudian terkait perihal human dan naturalisasi bahasa agar benar benar real itu harus
jadi skill yang selalu kamu jadikan refrensi setiap kali kamu mau membuat iterasi. itu harus jadi standard yang benar
benar harus matang.” In English: the human, natural-language standard, so conversations are truly real, must become a
skill that is always used as the reference every time an iteration is built; it must be a standard that is truly
mature. Earlier the same day: “gunakan bahasa inggris saja” (use English only).

## Interpretation and assumptions

- “Skill” = a project skill under `.claude/skills/`, in the same format as `design-taste-frontend`, with a description
  that makes an agent load it for any iteration or conversation-text work.
- “Always a reference” = mandatory and standing: a HANDOFF §2 rule (18), a paragraph in CLAUDE.md, AI-KNOWLEDGE §0, the
  Simulation Board README, and a test so it cannot silently disappear.
- “Truly mature” = concrete and testable: every rule has a measurable check or a hand-check in a reading sheet, a
  threshold, and a do / don't example; the process says what blocks an iteration.
- Source: the naturalness deep-research report written earlier the same day (diagnosis of Iteration 4th, research
  findings, spec C1–C12, persona model, metrics N1–N28, evaluation protocol), committed verbatim as the skill's
  `reference/research.md`.
- “English only” is recorded as a product-owner decision for every persona and the coach; it settles the research
  report's open question 2 (no Indonesian texting markers such as “wkwk”).
- Scope: docs and skill only. No generator, composer, persona bank or app code changed; the N1–N28 metrics are written
  into the standard with their status “pending implementation (Phase A)”, not built here.

## What was done

1. Read CLAUDE.md, AI-KNOWLEDGE, HANDOFF §2 rules 16–17, `naturalness.mjs`, J420 and J423, the research report and the
   existing skill's frontmatter.
2. Wrote `.claude/skills/natural-conversation/`:
   - `SKILL.md` (≈ 500 lines): status and file map; the short version; §1 scope and precedence (under CLAUDE.md and
     the safety and clinical rules, above taste); §2 non-negotiables NN1–NN8 with how each is checked; §3 the coach's
     voice, turn mechanics T1–T7 (J423) and style rules C1–C12, each with its gate metric and a do / don't; §4 the
     persona realism model (texting fingerprint, mood and life events, silence stays common, J420 length mix, timing
     with “yes faster than no” and typing time, memory only from tagged facts, texture); §5 the gate (J423's 15
     checks, enforced; N1–N28 with baseline, threshold and status; Phase A and B); §6 the 10-step process with stop
     and fix; §7 the three worked examples condensed and a gallery of 15 bad patterns; §8 research basis with links;
     §9 maintenance, dated decisions and an append-only changelog.
   - `checklist.md`: the iteration checklist, the 30-turn sampling recipe and reading sheet, the blind before/after
     read on 12 fixed spots with pass criteria, the optional Turing-style sort, recording, and a product-copy checklist.
   - `examples.md`: Maya ch 1, Lina ch 2 and Ken ch 17 in full, before → after with the rules named, and 24 more bad
     patterns with fixes.
   - `reference/research.md`: the research report, verbatim with its sources.
3. Wired it in: CLAUDE.md (“The things that will mislead you”), HANDOFF §2 rule 18, AI-KNOWLEDGE §0, the Simulation
   Board README (a section above the J423 one). `docs/FOR-AI-AGENT.md` has no skill list, so it was not changed.
4. Added `src/admin/data/simulation/naturalConversationSkill.test.ts`: fails if the skill or a supporting file is
   missing, the frontmatter or its trigger words are gone, any `CHECKS` key of `naturalness.mjs` or any N1–N28 row
   (with a status) is missing from the gate table, NN1–NN8 or C1–C12 are gone, or the links from CLAUDE.md, HANDOFF
   rule 18, AI-KNOWLEDGE and the README are removed. Checked that it fails when a gate row is deleted.

## Files and pages touched

`.claude/skills/natural-conversation/SKILL.md`, `checklist.md`, `examples.md`, `reference/research.md`;
`src/admin/data/simulation/naturalConversationSkill.test.ts`; `CLAUDE.md`; `docs/HANDOFF.md` (§2 rule 18, §4, §17,
numbering); `docs/AI-KNOWLEDGE.md`; `docs/simulation/board/README.md`; the records. No page changed.

## Staging location

Nothing on screen. The skill is in the repository on `web_app` / `admin_cms`; agents load it from `.claude/skills/`.
Production not touched.

## Goal, baseline and "done when"

- Goal: every future iteration and every conversation-text change is held to one mature, testable standard.
- Baseline: rules 16 and 17 and the J423 gate (15 checks) existed; the research's C1–C12 and N1–N28 existed only in a
  scratch report.
- Done when: the skill exists with all rules, thresholds, process and examples; it is wired into the four places an
  agent reads first; a test guards it. Met.
- Next: Phase A (implement `lintNatural` N1–N28 and `strip-compare.mjs`, then the composer and persona changes,
  pre-registered), which flips each N row's status to Enforced.

## Results and numbers

- Enforced today: J423's 15 checks (0 findings on all four iterations, unchanged), `personaVoice.test.ts`,
  `audit.mjs` text checks, generators' `--check`.
- Pending Phase A: N1–N28 (N19 Phase B2). Baselines quoted from the research (Iteration 4th, seed `iter1`, simulated):
  N1 58% cross-persona templates, N3 26% reflections after a disclosure, N9 87 dawn teasers, N16 82% replies at the
  modal delay, N19 30% “Ready”.
- No simulation file, verdict or number changed.

## Verification

- `npm run typecheck`: pass. `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 213 files, 1,482 passed, 1
  skipped, 1 failed: `FeatureReviewPrintPage.test.tsx` timed out at 5 s under a machine load of about 10 (other agents
  running); it passes alone and is unrelated. `src/guides` + `src/admin/data/simulation`: 22 files, 176 passed
  (new: `naturalConversationSkill.test.ts`, 5). `npm run build`: pass.
- `naturalness.mjs --check`: exit 0 (unchanged).
- The new test was mutated (a gate row and the N17 row deleted from `SKILL.md`) and failed as intended, then restored.

## Commits

`2c71d3c` (the skill, the guard test, the wiring); the records commit after it. Renumbered twice before the push (first J425 / U318, then J426 / U319) because parallel work landed those
numbers first; no content changed.

## Open questions and follow-ups

- Phase A implementation (N1–N28, strip-and-compare, C1–C12 in the composer, persona fingerprint and timing): not
  started; it needs its own pre-registration.
- From the research's open questions: Phase B1–B3 go-ahead; Lina's “Late workouts” card for a night-shift nurse
  (`personaSignals.ts`); faces for every age vs the word scale for older personas; a gentle win-back for Grace and
  Budi. Question 2 (culture markers) is settled: English only.

## Related research, reports and patches

`.claude/skills/natural-conversation/reference/research.md`; J423 (`J423-simulator-natural-turns.md`), J420
(`J420-simulator-verdict-power-responsive.md`), J411 (persona voice); `docs/update-log/patches/U320-2c71d3c.patch`; the
CHANGE-LOG entry of 2026-12-19 (U320, J427).
