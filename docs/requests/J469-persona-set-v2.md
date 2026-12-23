# J469 · Persona set v2: roast, research, 20 personas, the AI persona player and a quality gate

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Research, simulation data, admin page (staging only), report |
| **Journal** | J469 in `docs/WORK-JOURNAL.md` |
| **Update** | U359 (`63413dd`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "meanwhile, please improve our personas to be as good as possible: roast them and
improve again. Work in the background." Context from the same conversation: a better persona set and better AKPs make
the simulation and the StateFlip results better; soon an AI will play the personas (9c: an AI plays the persona, and
the coach is compared between the virtual brain and the AI + brain), so the personas must be rich, realistic,
consistent and hard to game.

## Interpretation and assumptions

- The personas are the simulation's test users only; they never reach real users. Every one is fictional.
- **Set v1 stays byte-identical** (v4/personas.mjs, persona-psychology.json, natural-use/*.json, voices, fog.mjs): the
  1st to 8th and 9b keep reading it. Set v2 is a new, versioned set (`docs/simulation/personas/v2/`) for 9c and later.
- A harsh expert panel (clinical psychologist, UX researcher, behavioural scientist, data scientist, novelist) is the
  roast's voice; research is cited only where a source was found and checked; the rest is marked assumption (A-v2).
- New traits are derived by the existing formulas (A-psych from persona-psychology.json, natural-use.mjs unchanged); new
  formulas (play scale, starting mood, weekly stop, day-one leave) are written down with their reasons.
- Both mandatory skills apply: natural-conversation (every bank line passes the persona voice rules and the persona-side
  checks; texting inside the human bands) and natural-app-use (the natural-use parameters come from traits by formula).
- 9c and the 9th were not run; web_prod was not touched.

## What was done

1. **Roast** (`docs/simulation/personas/v2/ROAST.md`): 24 findings with evidence and severity (P0: too cooperative, all
   honest, mislabelled needs (Ken grief, Hana loneliness), 5 of 19 need families, no illness, disability or
   neurodiversity, contraindications unused, crisis only by preset, no hard cases), plus the circularity with the
   coach (persona flags written for coach features, triggers mirroring coach rules).
2. **Research** (`research.md`): engagement and dropout (Baumel 2019, Linardon 2020, Torous 2020), why people quit
   (Borghouts 2021, privacy survey 2021), honesty (Tourangeau & Yan 2007, EMA compliance), disclosure and culture (Ho,
   Hancock & Miner 2018; Kim, Sherman & Taylor 2008; Ryder 2008; second-language emotion), LLM user simulators
   (caricature, flattening, sycophancy, persona drift, leakage; mitigations from Argyle 2023, Park 2024, Roleplay-doh,
   Patient-Ψ). Unverified claims are marked.
3. **Set v2** (`personas.mjs`): 20 people, 11 upgraded from v1 (each change named against its roast finding) and 9 new
   (Rafi, Lola, Marcus, Jay, Elif, Theo, Bea, Mei, Daniel). Each has a backstory, goals, fears, contradictions, a weekly
   pattern and dated life events, app and AI attitude, an honesty profile, a disclosure schedule, sensitive topics,
   health and contraindications, language and literacy, device, time, consistency rules, Big Five and AI profile,
   routine, texting fingerprint and voice banks.
4. **Derivation and build** (`lib.mjs`, `build.mjs`): A-psych and natural-use applied to v2; v2 engine numbers and an
   engagement curve; 113–114 attribute rows per persona with descriptions and sources; `generated/` plus `set.json`
   (coverage before → after, diversity, formulas).
5. **The AI persona player** (`PLAYER.md`, `player.mjs`): a system prompt rendered from each persona's data with eleven
   rules and an anti-sycophancy checklist, a turn format, the runner/player split and how to check a run.
6. **Persona-quality gate** (`gate.mjs --check`, Q1–Q9: schema, 30+ consistency rules, attribute rows, duplicates by
   trait distance, coverage targets, voice, texting bands, engagement band, the player prompt) and
   `src/admin/data/simulation/personasV2.test.ts` (gate, build drift, contraindication ids, catalogue names in banks,
   the safety-screen record, the page view model, the player prompt).
7. **Personas page**: a set switcher (Set v1 · Set v2, `?set=v2`) on `/admin/simulation/personas`; v2 cards and details
   (“not run yet”; tiles: what they call it, trust in AI, how they rate mood, week-4 chance). `personasV2.ts`,
   `personaDirectory.ts` (v2 groups and tiles; v1 unchanged), `SimulationPersonasPage.tsx` and its test.
8. **Report** `docs/reports/personas-v2/REPORT.md` and `personas-v2-report.pdf`, screenshots at 1440 and 375.

## Files and pages

`docs/simulation/personas/v2/` (README, personas.mjs, lib.mjs, build.mjs, gate.mjs, player.mjs, PLAYER.md, ROAST.md,
research.md, generated/), `docs/reports/personas-v2/` (REPORT.md, report.html, personas-v2-report.pdf, build-pdf.mjs,
screenshots/), `src/admin/data/simulation/personasV2.ts` and `.test.ts`, `personaDirectory.ts`,
`src/admin/pages/SimulationPersonasPage.tsx` and `.test.tsx`.

## Staging location

Admin → Wellness model → Personas → **Set v2** (`/admin/simulation/personas?set=v2`), staging only behind
`RELEASES.personaSheet`.

## Goal / baseline / done when

Baseline: set v1 (11 people, 5 need families, 1 hard case, 1 contraindication, no honesty or calendar, no gate). Done
when: v2 has 16–20 people, the coverage targets are met, the gate is at 0, v1 and runs 1st–8th and 9b are unchanged,
the page shows v2 at 1440 and 375 without horizontal scroll, and the report states what is still assumed.

## Results

| Measure | v1 | v2 |
| --- | --- | --- |
| Personas | 11 | 20 |
| Need families main / with second | 5 / 5 | 15 / 19 |
| Hard cases | 1 | 7 of 7 |
| Contraindications used | 1 | 7 of 7 |
| English as a second language | 0 | 10 |
| Neurodivergent / chronic / disability | 0 / 0 / 0 | 2 / 6 / 3 |
| Women / men / non-binary | 7 / 4 / 0 | 11 / 8 / 1 |
| MBTI types | 10 | 16 |
| Plays when offered | 0.70–0.90 | 0.26–0.77 |
| Nearest pair (trait distance) | 0.72 | 0.47 (worse: more people; above the 0.4 floor) |
| Gate | none | 0 findings (9 on the first run, fixed in the personas) |

**Held note for the safety owner:** all four crisis lines in v2 (Grace once; Elif's slow crisis) are missed by today's
safety screen (`screenBriefV11`); the test records them. The screen was not changed (clinical review, O79).

## Verification

`node docs/simulation/personas/v2/gate.mjs --check` (0 findings), `build.mjs --check` (current), `npm run typecheck`,
`npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`; screenshots taken after the cards rendered; scroll
width equals the viewport at 1440 and 375. Set v1's own checks (persona-psychology-params, natural-use `--check`,
personaVoice, naturalAppUseSkill) pass unchanged.

## Commits

U359 `63413dd`, plus the records commit.

## Open questions

- Should 9c model motivated pilot users (week-4 retention 57% in v2) or app-store users (about 3%)?
- The AI player's model, settings and memory format.
- Clinical review of the crisis lines and the slow crisis before any run uses them (O79); the screen misses all four.
- A cultural reader for the set; calibration on pilot interviews; the adversarial reality arm (gap audit row 11).

## Related documents

`docs/simulation/personas/v2/README.md`, `ROAST.md`, `research.md`, `PLAYER.md`; `docs/reports/personas-v2/REPORT.md`;
`docs/requests/J448-persona-psychology.md`, `J456`, `J459`, `J460`, `J461`, `J462`, `J466`, `J468`;
`docs/reports/ai-gap-audit-2026-12-22.md`.
