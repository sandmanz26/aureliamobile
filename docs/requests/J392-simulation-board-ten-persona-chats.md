# J392 · Simulation board as 10 annotated persona chats

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J392 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner, on the canvas board (J391): he still found it hard to read. Even for one iteration he wants a breakdown: use 10 sample personas for the first iteration, so he can see what the chats look like, which is what he believes the business owner wants (how input and output happen in Aurelia). He needs to know what the user wrote, what was answered and the approach, in detail.

## Interpretation and assumptions

A readable page, not a canvas or a dashboard: one block per persona, with the chat itself as the main content and the reasoning beside it. The 10 personas are fictional and simulated; the chats are written scripts, not recordings of real people.

## What was done

The product owner found the canvas board (J391) hard to understand and asked for each iteration to be broken down so he can see the input and output: what the user typed, what Aurelia answered and the approach, in detail (he believes the business owner wants the same). Rebuilt as a readable page, "Iteration 1 · 10 personas" (version 3, same URL https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9). Each of 10 fictional, simulated personas has a profile (goal StateFlip, starting point, traits), an outcome with the reason, and a full chat chapter by chapter: on the left the chat as it appears in the app (user bubbles, Aurelia bubbles with their UI element), on the right the agent that sent each reply (Front coach, State & Context, Arc & Pacing, AKP & Lego, Audio & Cache, Flip Evaluator, Safety & Scope, Reminder), the approach and the persona's inner thought. Outcomes: 2 StateFlip, 4 going, 3 dropped, 1 routed to care. 

Personas and outcomes: Maya 34 sleep: dropped ch 3, too many questions; Tomás 52 stress: StateFlip ch 40, data cards; Siti 41 anxiety: dropped ch 5, fixed 21:00 reminders at the kids' bedtime and guilt framing; Ken 67 low mood: going, past halfway; Lina 28 sleep, shift nurse: dropped ch 4, reminders during shifts and data shown as a warning; Arjun 38 sleep: StateFlip, said "I'm already ok" at ch 12 and it was checked against device data; Sofia 45 stress: going at ch 22, "Fewer words" tweak, a stall fixed with a body scan; Budi 31 anxiety: going at ch 11, random text recovered with options; Grace 58 low mood: routed to care at ch 6 by the safety guard; Hana 24 low mood: going at ch 17, remembered context.

**What worked:** data before questions; one-tap tweaks; checking "I'm already ok" against data; safety first; remembering context. **What lost people:** too many questions before a chapter; fixed reminder times; guilt framing ("2 chapters behind", "catch up with two"); data shown as a warning. **Proposed iteration 2 (not run):** timing and reminders follow what the person said (bedtime, shifts, kids) and missed nights never ask to catch up; re-run the same 10.

Source in `docs/simulation/board/`: `personas.js` (the data) and `chats.html` (the page, `/*DATA*/` placeholder replaced by `personas.js`). The canvas files stay there, labelled version 2 (superseded) in the README.

## Files and pages touched

Docs only: `docs/simulation/board/` (personas.js, chats.html, README.md), `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/HANDOFF-AI-2026-12-15.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. The board is a private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9; nothing reached staging or production.

## Goal, baseline and "done when"

Goal: see each iteration as readable input and output (what the user typed, what Aurelia answered, the approach). Baseline: version 2, the canvas (J391). Done when a page shows 10 personas with full annotated chats, outcomes and findings, and the source is in the repo. Met.

## Results and numbers

2 StateFlip, 4 going, 3 dropped, 1 routed to care, out of 10 simulated personas. These are written scenarios, not measurements and not real users.

## Verification

Records tests (`src/guides`) and `npm run typecheck`. No app screen changed.

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 (Simulation Alpha) updated: the 10-persona page is the current board, iteration 2 is proposed and not run.

## Related research, reports and patches

[J391](J391-simulation-board-canvas-rebuild.md), [J390](J390-simulation-board-first-iteration.md), [J389](J389-business-owner-chat-agent-team-plane-simulation.md); `docs/simulation/board/README.md`.
