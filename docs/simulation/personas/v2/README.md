# Persona set v2 (J469)

Fictional test users for the simulation only; they never reach real users. Set v1 (the ten Series B personas and
Noor) is unchanged and stays the set of the 1st to 8th runs and 9b, byte for byte. Set v2 is what 9c and later read.

| File | What it is |
| --- | --- |
| `personas.mjs` | The source: 20 people (11 upgraded from v1, 9 new). Edit here. |
| `lib.mjs` | Derivations (A-psych and natural-use formulas unchanged; `FORMULAS_V2`), attribute rows, coverage, diversity. |
| `build.mjs` | Writes `generated/<id>.json` and `generated/set.json`. `--check` for drift. |
| `gate.mjs` | The persona-quality gate Q1–Q9. `--check` exits 1 on any finding. |
| `player.mjs`, `PLAYER.md` | The AI persona player: prompt template, turn format, rules and checklist. |
| `ROAST.md` | The expert-panel roast of set v1, with evidence and severity. |
| `research.md` | Research and citations; what is still an assumption. |

```bash
node docs/simulation/personas/v2/build.mjs           # after editing personas.mjs or lib.mjs
node docs/simulation/personas/v2/gate.mjs --check    # must print "gate: 0 findings"
node docs/simulation/personas/v2/player.mjs elif     # the AI player's system prompt for one persona
```

`src/admin/data/simulation/personasV2.test.ts` runs the gate, `build.mjs --check`, the catalogue-name check, the
safety-screen record and the page view model in `npm run check`. The Personas admin page shows the set with
`?set=v2` (staging only, `RELEASES.personaSheet`).

Rules: never edit `generated/`; never tune a gate threshold to pass (the product owner decides); every number is
assumption A-v2 unless its row cites a source; English only; no digits in bank lines; no real names.
