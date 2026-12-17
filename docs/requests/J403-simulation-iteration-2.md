# J403 · Simulation iteration 2

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner (approved) |
| **Kind** | Code (admin, staging) |
| **Journal** | J403 in `docs/WORK-JOURNAL.md` |
| **Update** | U297 in `docs/UPDATE-LOG.md` |
| **Open item** | O69 |

## Original request

Run iteration 2 of the simulation and add it to the Simulation Board: the same 10 personas with an explicit bad state each (StateFlip, severity, trigger), plans from the brain's `planForBadState`, one playbook change (the typed slot-1 question becomes chips with an optional “say more”), the same engine, rules and seed, and a control (new plans, iteration 1's playbook) so the brain-model effect and the playbook effect can be told apart.

## Interpretation and assumptions

- The pairings are ours, read from each persona's written start and traits; severity is always explicit. Table and reasons in `docs/simulation/board/iteration2/README.md`.
- The 20 → N mapping is iteration 1's rule where a stage has enough brain chapters; where it has fewer, one brain chapter carries several business-owner chapters in order; a stage a mild plan starts past hands its chapters to the next. A merged chapter decides play once and takes one check-in.
- “Say more” is optional: after a chip is tapped, a third roll under the persona's `talk` types a line. It never blocks the chapter. No weights were changed; the engine reproduces iteration 1 exactly on iteration 1's inputs.
- The control is not an iteration in the picker; its summary rides in `iteration2.json`.

## What was built

See U297 and `docs/simulation/board/iteration2/README.md`.

## Result

Goal / safety / stopped 2/4/4 → 3/4/3. Brain-model effect (iteration 1 → control): 4 outcomes changed (Siti, Ken, Lina, Arjun), totals unchanged. Playbook effect (control → iteration 2): 1 changed (Grace, stopped at ch 1 → goal at 24/24). Slot 1 answered 13/39 typed → 30/43 chips; 8 said more. Proposed for iteration 3: offer an over-long chapter at the person's own length.

## Verification

`src/admin/data/simulation/iteration2.test.ts` and the board test; full vitest, typecheck, lint, build; Playwright at 1440 and 402.
