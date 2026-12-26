# AI + brain versus AI solo (J512)

Does the coach write a better reply with brain v6's brief than the same model does alone? Four rounds, each on a bank it had never seen. The plan, and every change to it, is in `PREREG.md`, written before each run. The answer is in `results.json` and `READING.md`: **not overall; yes in a crisis and on the rules.**

| File | What it is |
|---|---|
| `PREREG.md` | The plan, then each round's result and what changed, in the order it happened |
| `lib.mjs` | The shared base prompt, each round's brain add-on and brief (`ROUNDS`), the rule measures |
| `bank.mjs` | A separate AI process writes a bank; it knows only what a person can know about the app |
| `run.mjs` | Both arms over a bank; each arm keeps its own chat through an arc |
| `judge.mjs` | Two blind judges, pairwise; A and B fixed by a hash per case and judge |
| `score.mjs` | Counts into `results.json`; no blended score |
| `bank-N.json`, `runs/N/` | Banks, every call's text and usage, replies, verdicts |
| `READING.md` | What was read by hand, round by round |
| `register.mjs`, `hook.mjs` | Let `node` import the app's own brain reader (`src/v19/brain.ts`) with no build |

Run a round (from `/`, so the role processes start with a clean context):

```
cd / && SCRATCH_9D=<a scratch folder> node --import <this folder>/register.mjs <this folder>/bank.mjs 5
... run.mjs 5 ; judge.mjs 5 ; score.mjs 5      (add round 5 to ROUNDS in lib.mjs first, and to PREREG.md before that)
```

A bank is written once and scored once. Nothing here ships to the app (J465): the brief is built from files the app already has, and the model calls are a simulation.
