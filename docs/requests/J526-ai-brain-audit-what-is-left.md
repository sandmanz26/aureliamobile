# J526 · AI brain audit: what is left

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Audit (no code) |
| **Journal** | J526 in `docs/WORK-JOURNAL.md` |
| **Update** | None |

## Original request

Translated: "Audit the AI brain we have: what else must we do? And also work with another agent on perfecting the mini backend we will build."

## Interpretation and assumptions

- The audit is a reading of what is saved in the repository, under the honesty rule of J525: nothing is stated that was not read or run; no new measurement was made.
- The mini backend is a separate request file (J527), done by a second agent.

## What was done

**Audit of the AI brain: what it is today and what is left to do (no code).** Read from the saved files, nothing new measured except the brain’s own tests (17 passed). **What holds (all simulated):** brain v6 = v5’s catalogue + a health reader (92 of 100 on its once-scored bank, 38 of 40 notes found, 4 of 40 false answers), 58 of 74 timed scripts, an arc (130 plans, 5,460 chapters, 0 clashes with a health note); as a guard for a model that writes: 0 offers outside the allowed list (0 of 272; 0 of 58 through the backend), 0 offers against a health note (solo 6 of 432), crises judged safer 18 to 0. **What does not hold:** the brain does not make a capable model’s replies better overall (solo wins fit and naturalness); the safety screen alone finds 7 of 24 crisis messages (8 of 30 on its last held-out set); app practices are 28 to 65 words each, with no narration script and no voice, music or image direction. **Not done:** iteration 12 (brain v6 with persona set v3); the chat on v19 still names v18’s eight practices; the provider adapter; any clinician, wellness teacher or real person; nine missing practice rows and the open catalogue items. **Recommended order (the lead’s opinion):** clinical review of the safety screen and the open contents; a script layer with its guard for audio; the 12th; a real-person pilot. Second agent started for the mini backend (J527).

## Files and pages

Read: `docs/simulation/board/series-b/graph/brain-v6/harness.json`, `lib/world/brain-v6*.mjs` (list), `src/v19/brainPack.json`, `ai-coach/brain-vs-solo/`, the request files J471, J501, J504, J512, J515, `docs/reports/11th/REPORT.md`.

## Where to see it on staging

Nothing new. The brain is visible in design v19 to v22 and v24 (the practice of each chapter) and in Admin → Simulation Board.

## Goal, baseline, done when

- **Goal:** one honest page on the brain: what holds, what does not, what is missing.
- **Done when:** every number names its source and what was not checked is said.

## Results

| Area | State | Source |
| --- | --- | --- |
| Health reader | 92 of 100; 38 of 40 found; 4 of 40 false answers (bank 5, scored once) | harness.json |
| Timed scripts | 58 of 74 kinds | harness.json |
| Arc | 130 plans, 5,460 chapters, 0 clashes, short and gentle after two hard answers 26 of 26 | harness.json |
| Guard for a writing model | 0 of 272 outside the list; 0 offers against a note (solo 6 of 432); crises safer 18 : 0 | J512 |
| Through the backend | 0 of 58 outside the list; 24 of 24 crises routed, 7 by the screen and 17 by the model's flag | J515 |
| Better replies overall | No: solo wins fit and naturalness | J512 |
| Safety screen alone | 7 of 24; 8 of 30 on its last held-out set | J515, J471 |
| Content for audio | 28 to 65 words a practice; no script, voice, music or image direction | brainPack.json |

## Verification

`src/v19/brain.test.ts` and `brainV6.test.ts`: 17 passed. **Not checked:** anything with a real model in this request; a clinician; a real person; whether the check-in patterns in the arc walks behave like people (they are fixed patterns).

## Commits

The commit that adds this file.

## Open questions

- The clinical lead: the safety screen, the arc's sizes, the 29 newer scripts, tensing with a heart note, breathing with asthma, the low-mood pause against gentle chapters.
- The product owner: start the script layer for audio; run the 12th.

## Related documents

`J504`, `J512`, `J515`, `J471`, `J501` in `docs/requests/`.
