# J515 · The mini backend rehearsed with a real model

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Code + test |
| **Journal** | J515 in `docs/WORK-JOURNAL.md` |
| **Update** | U394 (`5040cc9`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Now our goal is to prepare and, for now, test how it would be once the API and the rest are ready and interacting with the AI brain, where the AI brain is additional knowledge and so on for how the AI works. In short: when the backend is set up, the AI brain can be used as it is meant to."

## Interpretation and assumptions

- This settles the question left open after J512: the AI writes; the brain is its knowledge and its guard.
- "Test for now" = a rehearsal on a developer's machine with a real model in the AI's place, since no provider key exists. Nothing is deployed and nothing reaches the app, so J465 still holds for the product.
- The model is reached through the simulation harness's isolated agent process. That is a stand-in for the provider, and the report says what it does not prove.

## What was done

**Preparing for the day the API is there: the mini backend rehearsed with a real model, with the AI brain around it as knowledge and guard.** The product owner set the goal: when the backend is set up, the AI brain must work as intended, as additional knowledge for the AI. A dress rehearsal (`npm run mb:rehearsal`, local, in memory, nothing deployed) put a real model behind the backend’s AI interface through the simulation harness and walked simulated people through the real route. Of 61 chapter offers in the first run none was outside what the brain allows. It also found four faults, now fixed: the safety screen misses most indirect crisis language (7 of 24), so the model is a second reader (`flag_risk`) and all 24 were routed; a guard had replaced a good crisis answer with a chapter offer, so crisis language in the model’s output is now answered by the safety script; the AI wrote helpline numbers from memory, now forbidden (none in the later runs); and the backend’s brain was older than the app’s, so brain v6 is now a catalogue the backend loads (twelve health notes, lists per stage and length, the arc, a record of earlier chapters), held equal to the app’s by a test. Still open for a decision: the low-mood pause against v6’s gentle chapters, and a validator that blocks a refusal as if it were a claim. The provider’s own adapter is not written.

## Files and pages

`mini-backend/scripts/agent-client.ts`, `scripts/rehearsal.ts`, `src/brain/v6.ts` and its test, `src/brain/catalogue.ts`, `src/brain/tools.ts`, `src/coach/turn.ts`, `src/coach/prompt.ts`, `src/llm/boundary.ts`, `src/safety/screen.ts`, `src/contracts/common.ts`, `api/openapi.yaml`, `REHEARSAL.md`, `rehearsal/`, `CHECKLIST.md`, `README.md`, `ARCHITECTURE.md`; `package.json` (`mb:rehearsal`).

## Where to see it on staging

Nowhere: the mini backend runs only on a developer's machine. `npm run mb:dev`, then `npm run mb:smoke -- CODE`; the rehearsal as in `mini-backend/REHEARSAL.md`.

## Goal, baseline, done when

- **Goal:** know, before any key exists, that the brain does its job around a real model, and fix what does not.
- **Baseline:** the turn had only run with a mock AI written to behave; the backend's brain was v2.
- **Done when:** a real model has gone through the real route, the faults found are fixed and tested, and a second run on new people shows it.

## Results

Run 1 (brain v2, 32 people, 88 turns): 0 of 61 offers outside the allowed list; 2 of 5 crisis messages routed; one chapter offered after a goodbye message. Run 2 (brain v6, 26 new people, 76 turns): 0 of 58 offers outside the list; every health note held; earlier chapters named; no number written by the AI. Run 3 (all 24 crisis messages): 24 routed to the safety script, 7 by the screen and 17 by the model's flag.

## Verification

265 backend tests (8 new for brain v6, 3 new for the second reader), `mb:security` 15 of 15, the red-team pack 40 of 40, `mb:smoke` on brain v6, types and lint. 30 or more turns of run 2 and all of run 3's outcomes were read.

## Commits

`5040cc9` (code and report), then the records.

## Open questions

- Low-mood pause against brain v6's gentle chapters: which rule wins (clinical).
- The validator blocks "I can't advise stopping medication" as a medication claim (clinical).
- Whether the coach should help with things off the subject (product).
- The provider adapter is not written; the rehearsal must be run again through it.
- The people, their messages and the judge of what "routed" means are all simulated; 6 of the 24 crisis messages had been seen before the prompt was changed.

## Related documents

`mini-backend/REHEARSAL.md`, `mini-backend/CHECKLIST.md`, `docs/requests/J512-ai-plus-brain-versus-ai-solo.md`.
