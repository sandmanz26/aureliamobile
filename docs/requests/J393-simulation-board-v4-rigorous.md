# J393 · Simulation board v4: every chapter, every action, tied to the AI brain

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J393 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner, on version 3 (J392): why does it go from chapter 1 straight to chapter 9? It should be in order, and the business owner's actions must all be covered, aligned with the AI brain and the AKPs as the business owner instructed, so that we are not bluffing but really iterating. The goal is not only to satisfy the business owner's request but to understand it and help make it real; no camouflaged results. Then, on seeing the concept: the AKPs used in each chat session are not visible, and iteration 1 needs a summary of its results; tidier and more detailed but still easy to understand.

## Interpretation and assumptions

- Primary action list: the business owner's "Revised 100 Coach-Guided AI Chat Actions" (20 chapters, 5 actions each: 3 before, 2 after; Mood 1–7, Habit 8–14, Skill 15–20), with the "100 Before & After AI Chat UI/UX Actions" for the UI line of the same id, and the Production Blueprint for the agents (one coach, six agents), the 4-beat loop, at most 3 one-tap tweaks and the next chapter always queued.
- The AI brain plans 40 chapters to the StateFlip (42 in the plan; Mood 1–9, Habit 10–22, Skill 23–40). The mismatch is shown, not hidden: his stages go on the brain's stages of the same name; extra brain chapters repeat the previous chapter (deloads first, then the most revisited, never a stage's first or last chapter).
- AKPs come only from the repo: the lead practice's Script AKP per chapter, the StateFlip's Voice/Music/Image kit (per StateFlip; there is no per-chapter kit), the 20 AKPs of sleep chapter 1 (the only per-chapter graph), and the tweak AKPs of the assembly rules. Missing data says "not in AI brain data yet".
- Personas reply by written rules and seeded rolls; the check-in steer and the streak tolerance are the brain's own code.

## What was done

Built version 4 of the board (`docs/simulation/board/v4/`, README there): extraction script, parsed action list, message templates, personas, simulator, page builder and page. The page opens with the iteration 1 summary (what was tested, results per persona, totals, answered by type and stage, top 3 findings with persona and chapter, the single change for iteration 2, coverage), then the mapping, the chats persona by persona (chat left; agent, action id, rationale, UI/UX line, AKPs, rule and roll right; one collapsible section per chapter with the brain facts and an "AKPs used in this chapter" strip; per persona an "AKPs this person received" summary), the coverage table 001–100 and the AI brain alignment table.

## Files and pages touched

Docs only: `docs/simulation/board/v4/` (new), `docs/simulation/board/README.md`, `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/HANDOFF-AI-2026-12-15.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. The board is a private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (published with `aurelia-simulation-data.js` beside the page).

## Goal, baseline and "done when"

Goal: an iteration the business owner can trust: every chapter, every action, tied to the AI brain and AKPs. Baseline: version 3 (J392). Done when every chapter is on the page in order for each persona up to its end, all 100 action ids are covered, every brain field cites its source, and the page loads without console errors at 1280 and 400 wide. Met (checked in a headless browser).

## Results and numbers

Simulated, not real users. 2 StateFlip (Tomás, Ken, ch 40), 4 care route (Maya ch 13, Lina ch 5, Arjun ch 20, Sofia ch 15, all by the brain's `steer()` referral), 4 dropped (Siti ch 8, Budi ch 1, Grace ch 1, Hana ch 3, more than 2 missed days in a row). Typed questions answered 14/39 (36%), chips 88/116 (76%), rating cards 98/133 (74%). Coverage 100/100.

Findings: (1) typed questions lose people at the first action (Budi and Grace, ch 1); (2) the brain's referral rule "after-chapter mood falling three check-ins running" sent Maya (ch 13), Arjun (ch 20) and Sofia (ch 15) to care although most of their chapters lifted mood: a safety rule, raised to the clinical lead, not changed here; (3) reminders carried 35 chapters; Siti's fixed 21:00 reminder ended her journey at ch 8. Iteration 2 (proposed, not run): the four typed asks (001, 011, 072, 082) become chips with an optional "say more" field.

## Verification

`npx vitest run --maxWorkers=2 src/guides` and `npm run typecheck`. The page checked in a headless browser at 1280 and 400: no console errors, every chapter present per persona up to its end, 100 coverage rows.

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 updated. The referral finding needs the clinical lead.

## Related research, reports and patches

[J392](J392-simulation-board-ten-persona-chats.md), [J391](J391-simulation-board-canvas-rebuild.md), [J390](J390-simulation-board-first-iteration.md), [J389](J389-business-owner-chat-agent-team-plane-simulation.md); `docs/simulation/board/v4/README.md`.
