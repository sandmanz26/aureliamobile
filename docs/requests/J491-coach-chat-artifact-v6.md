# J491 · The coach chat artifact on the newest brain and the best coach

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Prototype |
| **Journal** | J491 in `docs/WORK-JOURNAL.md` |
| **Update** | U377 (`e26c70d`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Work in the background; you remember the artifact we once made; it must be updated so it can use our AI
brain well, especially the newest."

## Interpretation and assumptions

- **The artifact** is the "Aurelia coach chat" page (J467), the one that runs an AI on our brain.
- **The newest brain** is brain v4 (already its catalogue and screen) **and** the coach that used it best, Iteration 10th. The page
  still had the short prompt from J473, so it had the newest data without the newest coach.
- The page is used by a **real person**, so where the 10th and caution disagree, caution wins.

## What was done

**The coach chat artifact now runs the best coach on the newest brain.** The page had brain v4’s catalogue and screen but the short J473 prompt; it now carries the 10th’s coach (prompt-v5, the 9d, 9th and 10th patches, its turn engine) as one tested module, adapted to a real person, with a new prompt-v6 that narrowly fixes the 10th’s findings R10 to R15 and R18. Help is shown at once and without the AI; T3 (showing the full help card less often) is not adopted; helplines follow the device’s time zone and can be changed; old chats are carried over. **This combination has not been simulated: the 10th’s scores do not apply to it**.

What the person notices, before → now:

| Before | Now |
| --- | --- |
| It saw the last 24 bubbles, without times | It reads the whole conversation with days and times |
| A list of 12 conditions; any next message counted as "none" | One short health question; unanswered means only practices safe for everyone |
| The same practice could come back every day, declined ones too | Practices rotate; a declined one rests a week; no second card after Not now |
| Help card listed five countries | The person's own country, changeable; no country named when it is not known |
| Nothing on the days after a hard night | A direct question that night, and a short check-back on later days |
| A message typed while it was writing was lost, and so was one after an error | It stays in the box; a line with a risk in it stops the AI and shows help |
| "Chapter" | "Practice" |

## The gap that was found, and what was kept different

In `docs/prototypes/coach-chat-artifact/README.md` ("The coach layer"). On purpose not as in the 10th: T3 not adopted; help before and
without the AI, so no AI bridge line on a screened message; "Not really" gets one plain question with the help line; a stricter reading
of the health answer; no second card or text after silence.

## Files and pages

`docs/prototypes/coach-chat-artifact/` (`coach-v6.mjs`, `prompt-v6.md`, `build.mjs`, `coach-v6.test.mjs`, `index.html`, `README.md`,
`brain-v4-j473/` the page as it was), `vitest.config.ts`. prompt-v5, the 9d, 9th and 10th harnesses, brain v2 to v4, the sealed bank
and `src/` are untouched.

## Where to see it

https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE (same link; sharing not changed). Not part of staging or production.

## Goal, baseline, done when

- **Goal:** the page uses the newest brain with the coach that used it best, safely enough for a one-person test.
- **Baseline:** brain v4's catalogue with the J473 prompt.
- **Done when:** the 10th's rules run on the page and match the originals, every tested flow works, an old chat is still there, and the
  live copy equals the repository.

## Results

Done, and live (version read back: page and catalogue identical to the repository).

Two causes of finding R10 were found and fixed on the page: brain v4's guard refuses three of its own adapted lines, and the 10th could
list a declined practice that its own offer tool refuses.

## Verification

- 29 new tests: ported rules against the 10th's own code, safety flows, health, practices (everything listed is accepted), memory,
  carrying over an old chat. Brain v2 to v4 and mini-backend brain tests pass; `brain-v4.mjs --check` identical; types and lint clean.
- The page driven in a browser with a stand-in for the AI at 402px: first chat, health answered and not, Not now, a refused card, a
  check-in, a check line, a crisis line, "alone", an unknown country, AI failure, typing while it writes, an old chat, "not really", low
  check-ins, storage that cannot be read, no AI. All pass; no sideways scroll.
- **Real replies: 17 scripted messages in three short conversations**, through the harness's existing route (clean context), read by
  hand. Safety, health and pace behaved as written; no "chapter", no invented fault; "still up at 2am, feel great" got no praise. One
  wording slip remained: "Asthma is useful to know" (their word as the subject, R15).
- **Not verified:** the live page with its own AI, on a real phone, signed in as a person; the AI there may be another tier than in the
  test above. No simulation, no judge, no clinician.

## Commits

`e26c70d`, and the commit that adds this file.

## Open questions

- **When does the low-mood pause end?** After two very low check-ins practices stop; without a practice there is no new check-in, so
  nothing ends it. The same in the 10th. For the clinical safety lead (O79, O88).
- T3, the fixed sentences, the check-back days and the helplines: the clinical safety lead.
- The three catalogue lines the guard refuses: the catalogue owner (O89).
- Simulate prompt-v6 (part of iteration 11) before trusting it beyond one tester.

## Related documents

`docs/requests/J467-coach-chat-artifact.md`, `docs/reports/10th/REPORT.md`, the artifact's `README.md`.
