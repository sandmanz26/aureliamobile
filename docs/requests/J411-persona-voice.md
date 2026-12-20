# J411 · Simulation: persona voice rule

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J411 in `docs/WORK-JOURNAL.md` |
| **Update** | U305 in `docs/UPDATE-LOG.md` |

## Original request

(In Indonesian, paraphrased.) The personas' communication in Iteration 1 has to be truly perfect. Make it a rule for every iteration or planned iteration: communication as neutral as possible, like a real human.

## Interpretation and assumptions

- "Communication" = what the personas type (typed answers, the words after a mood rating). Aurelia's own messages stay as the product writes them.
- Content only: the same seeded rolls decide who answers and what happens; only the words change, so outcomes stay identical. If a wording change ever fed a rule, it would be reported, not tuned.
- Each persona's voice profile is ours, read from their written traits.

## What was built

See U305. The rule and checklist in `docs/simulation/board/README.md` ("Persona voice"); `voices.mjs` with a profile per persona; the board's Voice line with ⓘ; `personaVoice.test.ts`.

## Verified

Generator `--check` byte-identical; outcomes unchanged; typecheck, lint, vitest, build; Playwright 1440×900 (Maya, Hana).
